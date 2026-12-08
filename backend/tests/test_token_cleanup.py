"""【修正 2026-12】過期的 refresh token 定期清掉（token_cleanup.py）

原本只在「那個人再登入」時清他自己的（routes/auth.py 的 delete_expired_refresh_tokens）。
不再登入的人，過期的票就一直留在資料庫：佔空間，表越來越大，換票時的查詢也跟著變慢。
"""

import asyncio
import uuid
from datetime import UTC, datetime, timedelta

from conftest import test_engine
from helpers import login, register
from sqlalchemy import text
from sqlmodel import col, select
from sqlmodel.ext.asyncio.session import AsyncSession

import main
import token_cleanup
from config import settings
from main import app
from models import RefreshToken


async def add_token(token_hash: str, user_id: int, *, expired: bool) -> None:
    offset = timedelta(days=-1) if expired else timedelta(days=1)
    async with AsyncSession(test_engine) as session:
        session.add(
            RefreshToken(
                token_hash=token_hash,
                user_id=user_id,
                expires_at=datetime.now(UTC) + offset,
                family_id=uuid.uuid4(),
            )
        )
        await session.commit()


async def token_hashes() -> set[str]:
    async with AsyncSession(test_engine) as session:
        return set((await session.exec(select(col(RefreshToken.token_hash)))).all())


async def wait_until_gone(token_hash: str) -> None:
    for _ in range(100):
        if token_hash not in await token_hashes():
            return
        await asyncio.sleep(0.02)
    raise AssertionError(f"{token_hash} 一直沒被清掉")


async def test_沒再登入的人_過期的票也會被清掉(client):
    await register(client)  # user 1
    await login(client)  # 一張有效的票
    await register(client, email="b@example.com")  # user 2，之後都不登入
    await add_token("a-expired", 1, expired=True)
    await add_token("b-expired", 2, expired=True)
    await add_token("b-valid", 2, expired=False)

    task = asyncio.create_task(token_cleanup.run_refresh_token_cleanup(db_engine=test_engine))
    try:
        # 啟動時先清一次，不用等第一個間隔（Render 免費方案醒著的時間常常不到一個間隔）
        await wait_until_gone("a-expired")
        await wait_until_gone("b-expired")
    finally:
        task.cancel()

    remaining = await token_hashes()
    assert "b-valid" in remaining  # 沒過期的不動
    assert len(remaining) == 2  # b-valid + user 1 登入拿到的那張


async def test_每隔一段時間再清一次_某一次出錯也不會停(client, monkeypatch):
    await register(client)
    real_delete = token_cleanup.delete_expired_refresh_tokens
    calls = 0

    async def flaky_delete(session: AsyncSession) -> int:
        nonlocal calls
        calls += 1
        if calls == 1:
            raise ConnectionError("simulated: 資料庫暫時連不上")
        return await real_delete(session)

    monkeypatch.setattr(token_cleanup, "delete_expired_refresh_tokens", flaky_delete)
    await add_token("expired", 1, expired=True)

    task = asyncio.create_task(
        token_cleanup.run_refresh_token_cleanup(db_engine=test_engine, interval_seconds=0.05)
    )
    try:
        await wait_until_gone("expired")  # 第一次出錯，第二次清掉
        await add_token("expired-later", 1, expired=True)
        await wait_until_gone("expired-later")  # 之後還會繼續清
    finally:
        task.cancel()
    assert calls >= 3


async def delete_expired_once() -> int:
    async with AsyncSession(test_engine) as session:
        return await token_cleanup.delete_expired_refresh_tokens(session)


async def wait_until_waiting_for_lock_or_done(task: asyncio.Task) -> None:
    """等到 task 在資料庫裡排隊等鎖，或已經做完（同 test_auth.py 的 wait_until_waiting_for_lock）"""
    async with test_engine.connect() as conn:
        for _ in range(250):
            waiting = await conn.scalar(
                text(
                    "SELECT count(*) FROM pg_stat_activity "
                    "WHERE datname = current_database() AND wait_event_type = 'Lock'"
                )
            )
            if waiting or task.done():
                return
            await conn.rollback()  # 結束交易，下一次才看得到新的 pg_stat_activity
            await asyncio.sleep(0.02)
    raise AssertionError("5 秒內清理沒有在等鎖，也沒有做完")


async def test_別的交易鎖著過期的票時_清理不等它_不會互相卡死(client):
    # 登入、登出、登出所有裝置、重複使用偵測刪票時，先鎖使用者（lock_user），再照 user_id / family_id
    # 索引的順序鎖票；清理沒有鎖使用者，照資料在磁碟上的順序鎖票（expires_at 沒有索引，整張表掃）。
    # 兩個順序不一定一樣：例如換票時把舊票改成已用，新版本可能放在同一頁的後面，索引還指著原來的位置。
    # 這裡用一個交易照「相反的順序」鎖同一個人的兩張過期票，模擬那種情況
    await register(client)
    await add_token("first", 1, expired=True)  # 先寫進去，磁碟上排在前面：整張表掃時先鎖到它
    await add_token("second", 1, expired=True)

    async with test_engine.connect() as other:
        # 另一個交易先鎖住第二張（像登入的 DELETE 照索引順序先碰到它）
        await other.execute(
            text("SELECT id FROM refreshtoken WHERE token_hash = 'second' FOR UPDATE")
        )
        cleanup = asyncio.create_task(delete_expired_once())
        await wait_until_waiting_for_lock_or_done(cleanup)
        # 接著要刪第一張。清理如果已經鎖著第一張、又在等第二張，兩邊就互相等（deadlock），
        # Postgres 一秒後會中止其中一個：那個登入或登出就是 500，或這一輪清理失敗
        await other.execute(text("DELETE FROM refreshtoken WHERE token_hash = 'first'"))
        await other.commit()

    assert await cleanup == 1  # 清理跳過別人鎖著的那張，只清了第一張，沒有等
    assert await token_hashes() == {"second"}
    assert await delete_expired_once() == 1  # 跳過的那張下一輪會清掉
    assert await token_hashes() == set()


async def test_app啟動時開始定期清理_關掉時停下來(monkeypatch):
    started = asyncio.Event()
    cancelled = asyncio.Event()

    async def fake_cleanup() -> None:
        started.set()
        try:
            await asyncio.Event().wait()
        except asyncio.CancelledError:
            cancelled.set()
            raise

    monkeypatch.setattr(main, "run_refresh_token_cleanup", fake_cleanup)
    monkeypatch.setattr(settings, "refresh_token_cleanup", True)  # conftest 預設關掉
    async with app.router.lifespan_context(app):
        await asyncio.wait_for(started.wait(), timeout=1)
    assert cancelled.is_set()


async def test_設定關掉就不開清理的task():
    assert settings.refresh_token_cleanup is False  # conftest.py 關掉的
    async with app.router.lifespan_context(app):
        names = {task.get_name() for task in asyncio.all_tasks()}
    assert "refresh-token-cleanup" not in names
