"""【關卡 4】整合測試：透過 API 測試完整流程（會用到測試資料庫）

這些測試把關卡 0～3 手動驗證過的情境，全部寫成程式。
以後改任何程式，跑一次 pytest 就知道有沒有把之前的功能改壞。
"""

import asyncio
import uuid
from datetime import datetime, timedelta, timezone

import pytest
from conftest import test_engine
from helpers import EMAIL, PASSWORD, auth_header, login, register
from sqlalchemy import text
from sqlmodel import select
from sqlmodel.ext.asyncio.session import AsyncSession

import routes.auth
from models import RefreshToken


async def count_refresh_tokens() -> int:
    """直接查測試資料庫：現在有幾筆 refresh token"""
    async with AsyncSession(test_engine) as session:
        result = await session.exec(select(RefreshToken))
        return len(result.all())


# ---------- 註冊 ----------


async def test_註冊成功(client):
    res = await register(client)

    assert res.status_code == 201
    body = res.json()
    assert body["email"] == EMAIL
    assert "hashed_password" not in body  # 回應裡不能有密碼雜湊


async def test_重複註冊回400(client):
    await register(client)
    res = await register(client)
    assert res.status_code == 400


async def test_中文密碼註冊回422(client):
    res = await register(client, password="中文密碼中文密碼")
    assert res.status_code == 422


# ---------- 登入 ----------


async def test_登入成功拿到access_token和refresh_cookie(client):
    await register(client)
    res = await login(client)

    assert res.status_code == 200
    assert "access_token" in res.json()
    assert client.cookies.get("refresh_token")  # client 會像瀏覽器一樣存下 cookie
    assert await count_refresh_tokens() == 1


async def test_密碼錯誤回401(client):
    await register(client)
    res = await login(client, password="wrong-password")
    assert res.status_code == 401


async def test_登入時密碼太短也回401而不是422(client):
    # 關卡 0：登入不套用密碼規則，不洩漏規則給攻擊者
    await register(client)
    res = await login(client, password="short")
    assert res.status_code == 401


# ---------- /me ----------


async def test_帶access_token可以取得自己的資料(client):
    await register(client)
    token = (await login(client)).json()["access_token"]

    res = await client.get("/api/me", headers=auth_header(token))

    assert res.status_code == 200
    assert res.json()["email"] == EMAIL


async def test_登入後會記錄最後登入時間(client):
    # 關卡 5：用 Alembic 新增的 last_login_at 欄位
    await register(client)
    token = (await login(client)).json()["access_token"]

    res = await client.get("/api/me", headers=auth_header(token))

    assert res.json()["last_login_at"] is not None


async def test_沒帶access_token回401(client):
    res = await client.get("/api/me")
    assert res.status_code == 401


# ---------- 關卡 1：refresh token 輪替與重複使用偵測 ----------


async def test_refresh會換發新的refresh_token(client):
    await register(client)
    await login(client)
    old_cookie = client.cookies.get("refresh_token")

    res = await client.post("/api/auth/refresh")

    assert res.status_code == 200
    assert "access_token" in res.json()
    assert client.cookies.get("refresh_token") != old_cookie  # cookie 換新了


async def test_舊的refresh_token再被使用會撤銷那次登入的所有token(client, make_client):
    # 【修正 2026-12】原名「會撤銷全部」：只有一台裝置時「那次登入的票」就是全部，斷言不變；
    # 有其他裝置時見下一個測試
    await register(client)
    await login(client)
    old_cookie = client.cookies.get("refresh_token")
    await client.post("/api/auth/refresh")  # old_cookie 被作廢，client 拿到新的

    # 模擬「小偷」：另一個 client 拿著偷來的舊 cookie
    thief = make_client(cookies={"refresh_token": old_cookie})
    res = await thief.post("/api/auth/refresh")

    assert res.status_code == 401
    assert res.json()["detail"] == "Refresh token reused"
    assert await count_refresh_tokens() == 0  # 全部被刪掉

    # 真正的使用者也被登出了
    res = await client.post("/api/auth/refresh")
    assert res.status_code == 401


async def test_重複使用偵測只撤銷那一次登入_其他裝置不受影響(make_client):
    # 【修正 2026-12】原本重複使用偵測會刪掉這個人「所有」的 refresh token：
    # 一台裝置的舊票被重用（被偷，或只是回應在網路上掉了、前端拿舊票重試），所有裝置一起被登出。
    # 現在每次登入的票是一組（family_id），偵測到重用只撤銷那一組。
    phone = make_client()
    laptop = make_client()
    await register(phone)
    await login(phone)
    await login(laptop)

    stolen = phone.cookies.get("refresh_token")
    await phone.post("/api/auth/refresh")  # phone 換到新票，stolen 作廢
    thief = make_client(cookies={"refresh_token": stolen})
    res = await thief.post("/api/auth/refresh")
    assert res.json()["detail"] == "Refresh token reused"

    # 被重用的那一組（phone 那次登入）整組作廢
    assert (await phone.post("/api/auth/refresh")).status_code == 401
    # 另一次登入（laptop）不受影響
    assert (await laptop.post("/api/auth/refresh")).status_code == 200


async def test_部署換版時舊版程式寫入refresh_token也不會失敗(client):
    # 【修正 2026-12】Render、k8s 換版都是先起新版（啟動時先跑遷移）、確認活著才切流量，切之前舊版還在服務。
    # 舊版的 INSERT 不知道有 family_id 這欄；資料庫沒有預設值的話，那幾十秒內舊版處理的登入、換票全部 500。
    # 這裡直接送舊版會送的那句 SQL（欄位清單和改版前的 RefreshToken 一樣）
    await register(client)
    async with test_engine.begin() as conn:
        user_id = (await conn.execute(text('SELECT id FROM "user"'))).scalar_one()
        await conn.execute(
            text(
                "INSERT INTO refreshtoken (token_hash, user_id, revoked, expires_at, created_at) "
                "VALUES ('old-version', :user_id, false, now() + interval '1 day', now())"
            ),
            {"user_id": user_id},
        )
        family_id = (
            await conn.execute(
                text("SELECT family_id FROM refreshtoken WHERE token_hash = 'old-version'")
            )
        ).scalar_one()

    assert isinstance(family_id, uuid.UUID)  # 資料庫自己補了一個，舊版發的每張票自成一組


async def test_同一個token同時refresh只有一個成功(client, make_client):
    # 關卡 1 的 with_for_update()：同時送兩個請求，只能有一個換成功
    await register(client)
    await login(client)
    cookie = client.cookies.get("refresh_token")

    a = make_client(cookies={"refresh_token": cookie})
    b = make_client(cookies={"refresh_token": cookie})
    # asyncio.gather：同時送出兩個請求，等兩個都回來（相當於 JS 的 Promise.all）
    res_a, res_b = await asyncio.gather(a.post("/api/auth/refresh"), b.post("/api/auth/refresh"))

    assert sorted([res_a.status_code, res_b.status_code]) == [200, 401]

    # 【修正 2026-12】晚到的那個被當成重複使用，整次登入作廢，連搶到的那邊拿到的新票也不能用。
    # 伺服器分不出「同一台裝置的兩個分頁」和「小偷跟本人同時用」（RFC 9700 4.14），所以保守處理；
    # 不讓同一個瀏覽器同時送兩個 refresh 是前端的責任（client.ts 的 refreshAccessToken 用 navigator.locks 排隊）
    winner = a if res_a.status_code == 200 else b
    assert (await winner.post("/api/auth/refresh")).status_code == 401


async def test_沒有cookie時refresh回401(client):
    res = await client.post("/api/auth/refresh")
    assert res.status_code == 401


async def test_DB只存refresh_token的雜湊(client):
    await register(client)
    await login(client)
    cookie = client.cookies.get("refresh_token")

    async with AsyncSession(test_engine) as session:
        rt = (await session.exec(select(RefreshToken))).one()

    assert rt.token_hash != cookie  # DB 裡不是原始字串


# ---------- 登出 ----------


async def test_登出後refresh失敗(client):
    await register(client)
    await login(client)

    res = await client.post("/api/auth/logout")
    assert res.status_code == 204
    assert await count_refresh_tokens() == 0

    res = await client.post("/api/auth/refresh")
    assert res.status_code == 401


async def test_登出只影響自己這台裝置(make_client):
    phone, laptop = make_client(), make_client()
    await register(phone)
    await login(phone)
    await login(laptop)

    await phone.post("/api/auth/logout")

    res = await laptop.post("/api/auth/refresh")
    assert res.status_code == 200  # 電腦不受影響


async def test_登出時送的是已經換過的舊票_那次登入的票全部作廢(make_client):
    # 【修正 2026-12】票被偷、小偷先換了票；本人按登出，送的是那張已經換過的舊票。
    # 原本登出只刪「送來的那一張」：證據刪掉了，小偷換到的新票還能一直用下去
    device = make_client()
    await register(device)
    await login(device)
    stolen = device.cookies.get("refresh_token")
    res = await make_client(cookies={"refresh_token": stolen}).post("/api/auth/refresh")
    assert res.status_code == 200  # 小偷先換
    thief = make_client(cookies={"refresh_token": res.cookies["refresh_token"]})  # 手上是換到的新票

    assert (await device.post("/api/auth/logout")).status_code == 204

    assert (await thief.post("/api/auth/refresh")).status_code == 401
    assert await count_refresh_tokens() == 0


# ---------- 關卡 3：登出所有裝置 ----------


async def test_登出所有裝置(make_client):
    phone, laptop = make_client(), make_client()
    await register(phone)
    token = (await login(phone)).json()["access_token"]
    laptop_token = (await login(laptop)).json()["access_token"]
    assert await count_refresh_tokens() == 2

    res = await phone.post("/api/auth/logout-all", headers=auth_header(token))

    assert res.status_code == 204
    assert await count_refresh_tokens() == 0
    assert (await laptop.post("/api/auth/refresh")).status_code == 401

    # 【修正 2026-12】關卡 3 原本的限制是「電腦手上的 access token 在過期前還是能用」（最多 30 分鐘）。
    # 現在登出所有裝置會把 token_version 加一，舊的 access token 立刻失效（dependencies.py）
    res = await laptop.get("/api/me", headers=auth_header(laptop_token))
    assert res.status_code == 401
    res = await phone.get("/api/me", headers=auth_header(token))
    assert res.status_code == 401  # 按下去的這台也一樣：它的 cookie 也清掉了，等於登出


async def test_登出所有裝置之後重新登入_新的access_token可以用(make_client):
    # 版本號加一之後，新發的 token 要帶新的版本號：登入、換票都是
    phone, laptop = make_client(), make_client()
    await register(phone)
    token = (await login(phone)).json()["access_token"]
    await phone.post("/api/auth/logout-all", headers=auth_header(token))

    new_token = (await login(laptop)).json()["access_token"]
    assert (await laptop.get("/api/me", headers=auth_header(new_token))).status_code == 200
    refreshed = (await laptop.post("/api/auth/refresh")).json()["access_token"]
    assert (await laptop.get("/api/me", headers=auth_header(refreshed))).status_code == 200


async def test_登出單一裝置_其他裝置的access_token照常可用(make_client):
    # 單一裝置登出只撤銷那次登入的 refresh token，不動 token_version：
    # 動了的話其他裝置每一台都要多換一次票（使用者感覺不到，但多一倍請求），換來的只是「這台的 access token 早幾分鐘失效」
    phone, laptop = make_client(), make_client()
    await register(phone)
    await login(phone)
    laptop_token = (await login(laptop)).json()["access_token"]

    assert (await phone.post("/api/auth/logout")).status_code == 204

    assert (await laptop.get("/api/me", headers=auth_header(laptop_token))).status_code == 200


async def test_登出所有裝置需要access_token(client):
    res = await client.post("/api/auth/logout-all")
    assert res.status_code == 401


# ---------- 關卡 3：修改密碼 ----------


async def change_password(client, token, current, new):
    return await client.post(
        "/api/auth/change-password",
        headers=auth_header(token),
        json={"current_password": current, "new_password": new},
    )


async def test_改密碼成功(make_client):
    phone, laptop = make_client(), make_client()
    await register(phone)
    token = (await login(phone)).json()["access_token"]
    await login(laptop)

    res = await change_password(phone, token, PASSWORD, "new-password-1")

    assert res.status_code == 200
    assert "access_token" in res.json()
    assert (await phone.post("/api/auth/refresh")).status_code == 200  # 這台保持登入
    assert (await laptop.post("/api/auth/refresh")).status_code == 401  # 其他裝置被登出
    assert (await login(make_client())).status_code == 401  # 舊密碼不能用
    assert (await login(make_client(), password="new-password-1")).status_code == 200


async def test_改密碼後_舊的access_token立刻失效_這台拿到的新token可以用(make_client):
    # 【修正 2026-12】密碼多半是懷疑外洩才改的：別人手上的 access token 不能再用 30 分鐘
    phone, laptop = make_client(), make_client()
    await register(phone)
    token = (await login(phone)).json()["access_token"]
    laptop_token = (await login(laptop)).json()["access_token"]

    res = await change_password(phone, token, PASSWORD, "new-password-1")
    new_token = res.json()["access_token"]

    assert (await laptop.get("/api/me", headers=auth_header(laptop_token))).status_code == 401
    assert (await phone.get("/api/me", headers=auth_header(token))).status_code == 401
    assert (await phone.get("/api/me", headers=auth_header(new_token))).status_code == 200


async def test_改密碼時目前密碼錯誤回400(client):
    await register(client)
    token = (await login(client)).json()["access_token"]

    res = await change_password(client, token, "wrong-password", "new-password-1")

    # 400 而不是 401：避免前端誤以為 token 過期
    assert res.status_code == 400


async def test_新舊密碼相同回400(client):
    await register(client)
    token = (await login(client)).json()["access_token"]
    res = await change_password(client, token, PASSWORD, PASSWORD)
    assert res.status_code == 400


async def test_新密碼不符合規則回422(client):
    await register(client)
    token = (await login(client)).json()["access_token"]
    res = await change_password(client, token, PASSWORD, "中文密碼中文密碼")
    assert res.status_code == 422


# ---------- 關卡 3：登入時清理過期 token ----------


async def test_登入時會清掉過期的refresh_token(client):
    await register(client)
    await login(client)

    # 直接在 DB 塞一筆已經過期的 token
    async with AsyncSession(test_engine) as session:
        session.add(
            RefreshToken(
                token_hash="expired",
                user_id=1,
                revoked=True,
                expires_at=datetime.now(timezone.utc) - timedelta(days=1),
                family_id=uuid.uuid4(),  # 【修正 2026-12】必填欄位，這筆屬於哪次登入跟這個測試無關
            )
        )
        await session.commit()
    assert await count_refresh_tokens() == 2

    await login(client)

    # 過期那筆被清掉，剩下：第一次登入的 1 筆 + 這次登入的 1 筆
    assert await count_refresh_tokens() == 2
    async with AsyncSession(test_engine) as session:
        expired = (
            await session.exec(select(RefreshToken).where(RefreshToken.token_hash == "expired"))
        ).first()
    assert expired is None


async def test_request_log會記下是誰的請求(client, caplog):
    # 【關卡 20】只看 path 次數分不出是誰在換票；登入、換票、帶 access token 的請求要記 user_id
    await register(client)
    caplog.clear()
    res = await login(client)
    access_token = res.json()["access_token"]
    await client.post("/api/auth/refresh")
    me = await client.get("/api/me", headers=auth_header(access_token))
    await client.get("/api/ping")

    # middleware 用 extra= 加的欄位會掛在 LogRecord 上，從 __dict__ 拿
    logged = {r.__dict__["path"]: r.__dict__ for r in caplog.records if r.getMessage() == "request"}
    user_id = me.json()["id"]
    assert logged["/api/auth/login"]["user_id"] == user_id
    assert logged["/api/auth/refresh"]["user_id"] == user_id
    assert logged["/api/me"]["user_id"] == user_id
    assert "user_id" not in logged["/api/ping"]  # 不知道是誰就不記


async def test_email不分大小寫(client):
    # 【關卡 20】EmailStr 只把網域轉小寫；Test@ 和 test@ 以前會是兩個帳號，用別的大小寫也登不進去
    res = await register(client, email="Mixed.Case@Example.COM")
    assert res.status_code == 201
    assert res.json()["email"] == "mixed.case@example.com"  # 存進去的是小寫

    res = await register(client, email="mixed.case@example.com")
    assert res.status_code == 400  # 同一個人，不能再註冊一次

    res = await login(client, email="MIXED.CASE@example.com")
    assert res.status_code == 200  # 用哪種大小寫都登得進去


# ---------- 【修正 2026-12】同一個人有兩個請求同時在改 refresh token ----------
# 這幾個測試讓兩個請求在資料庫裡真的交錯：第一個請求換票換到一半停住（舊票改成已用、新票寫進去了，
# 還沒 commit），等第二個請求進來、在資料庫裡排隊等鎖，再讓第一個做完。
# 第二個請求是「撤銷」（重複使用偵測、登出所有裝置、改密碼）：第一個剛換出來的新票也要一起作廢。


class PausedRotation:
    def __init__(self) -> None:
        self.paused = asyncio.Event()  # 第一個請求停住了
        self.resume = asyncio.Event()  # 測試說可以繼續了


def pause_next_rotation(monkeypatch: pytest.MonkeyPatch) -> PausedRotation:
    """讓「下一次」發新票停在寫進資料庫之後、commit 之前。之後再發票就不停了"""
    state = PausedRotation()
    original = routes.auth.issue_refresh_token

    async def issue_and_pause(session, user_id, family_id=None):
        token = await original(session, user_id, family_id)
        if not state.paused.is_set():
            await session.flush()  # 真的寫進資料庫：這個交易現在握著這幾列的鎖
            state.paused.set()
            await state.resume.wait()
        return token

    monkeypatch.setattr(routes.auth, "issue_refresh_token", issue_and_pause)
    return state


async def wait_until_waiting_for_lock(request: asyncio.Task) -> None:
    """等到第二個請求在資料庫裡排隊等鎖（真的撞上第一個了）；它沒等就做完的話也不用再等"""
    async with test_engine.connect() as conn:
        for _ in range(250):
            waiting = await conn.scalar(
                text(
                    "SELECT count(*) FROM pg_stat_activity "
                    "WHERE datname = current_database() AND wait_event_type = 'Lock'"
                )
            )
            if waiting or request.done():
                return
            # 每查一次就結束這個交易：pg_stat_activity 在同一個交易裡第一次查之後就固定是那份快照，
            # 不結束的話，第一次查時第二個請求還沒開始等，之後永遠看到 0（這個測試偶爾卡住就是這樣）
            await conn.rollback()
            await asyncio.sleep(0.02)
    raise AssertionError("5 秒內第二個請求沒有在等鎖，也沒有做完")


async def test_換票換到一半時偵測到重複使用_剛換出來的新票也要作廢(make_client, monkeypatch):
    # 攻擊者只要一直換票，就常常會有一次換票「正在進行」；偵測到重複使用時如果漏掉那張新票，
    # 攻擊者就躲過了重複使用偵測
    device = make_client()
    await register(device)
    await login(device)
    stolen = device.cookies.get("refresh_token")
    await device.post("/api/auth/refresh")  # stolen 作廢，device 拿到新票
    thief = make_client(cookies={"refresh_token": stolen})
    rotation_state = pause_next_rotation(monkeypatch)

    rotation = asyncio.create_task(device.post("/api/auth/refresh"))
    await asyncio.wait_for(rotation_state.paused.wait(), 5)
    reuse = asyncio.create_task(thief.post("/api/auth/refresh"))
    await wait_until_waiting_for_lock(reuse)
    rotation_state.resume.set()

    assert (await rotation).status_code == 200  # 先開始的那個照常換到票
    assert (await reuse).json()["detail"] == "Refresh token reused"
    assert await count_refresh_tokens() == 0  # 剛換到的那張也在這一組裡，一起作廢
    assert (await device.post("/api/auth/refresh")).status_code == 401


@pytest.mark.parametrize("action", ["logout-all", "change-password"])
async def test_換票換到一半時登出所有裝置或改密碼_剛換出來的新票也要作廢(
    make_client, monkeypatch, action
):
    phone, laptop = make_client(), make_client()
    await register(phone)
    token = (await login(phone)).json()["access_token"]
    await login(laptop)
    rotation_state = pause_next_rotation(monkeypatch)

    rotation = asyncio.create_task(laptop.post("/api/auth/refresh"))
    await asyncio.wait_for(rotation_state.paused.wait(), 5)
    if action == "logout-all":
        revoke = asyncio.create_task(phone.post("/api/auth/logout-all", headers=auth_header(token)))
    else:
        revoke = asyncio.create_task(change_password(phone, token, PASSWORD, "new-password-1"))
    await wait_until_waiting_for_lock(revoke)
    rotation_state.resume.set()

    assert (await rotation).status_code == 200
    assert (await revoke).status_code in (200, 204)
    # 電腦剛換到的新票也要作廢：「登出所有裝置」「改密碼」就是要所有其他裝置重新登入
    assert (await laptop.post("/api/auth/refresh")).status_code == 401


# ---------- 【修正 2026-12】驗密碼（bcrypt）的那一段時間裡，別的請求撤銷了登入 ----------
# bcrypt 一次一兩百毫秒，這段時間裡另一個請求可能改了密碼或登出所有裝置、已經 commit。
# 讓第一個請求停在「密碼驗過了、還沒鎖使用者」的地方，等另一個請求做完，再讓它繼續。


class PausedCheck:
    def __init__(self) -> None:
        self.paused = asyncio.Event()
        self.resume = asyncio.Event()


def pause_after_next_password_check(monkeypatch: pytest.MonkeyPatch) -> PausedCheck:
    """讓「下一次」驗密碼做完之後停住；之後再驗就不停了"""
    state = PausedCheck()
    original = routes.auth.verify_password

    async def verify_and_pause(plain: str, hashed: str) -> bool:
        ok = await original(plain, hashed)
        if not state.paused.is_set():
            state.paused.set()
            await state.resume.wait()
        return ok

    monkeypatch.setattr(routes.auth, "verify_password", verify_and_pause)
    return state


async def test_用舊密碼登入時剛好改了密碼_這個登入不能成功(make_client, monkeypatch):
    # 不擋的話：密碼外洩、本人正在改密碼，攻擊者同一時間用舊密碼登入，就拿到一組改密碼之後還有效的登入
    owner, attacker = make_client(), make_client()
    await register(owner)
    token = (await login(owner)).json()["access_token"]
    paused = pause_after_next_password_check(monkeypatch)

    attempt = asyncio.create_task(login(attacker))
    await asyncio.wait_for(paused.paused.wait(), 5)
    changed = await change_password(owner, token, PASSWORD, "new-password-1")
    assert changed.status_code == 200
    paused.resume.set()

    res = await attempt
    assert res.status_code == 401
    assert res.json()["detail"] == "Incorrect email or password"
    assert attacker.cookies.get("refresh_token") is None
    assert await count_refresh_tokens() == 1  # 只有改密碼那台剛拿到的


async def test_驗目前密碼時token被撤銷了_不能改密碼(make_client, monkeypatch):
    # 攻擊者拿著偷來的 access token 和舊密碼改密碼；本人同一時間按了「登出所有裝置」。
    # get_current_user 是在撤銷之前驗的，鎖住之後要再對一次版本號
    owner, attacker = make_client(), make_client()
    await register(owner)
    owner_token = (await login(owner)).json()["access_token"]
    stolen_token = (await login(attacker)).json()["access_token"]
    paused = pause_after_next_password_check(monkeypatch)

    attempt = asyncio.create_task(
        change_password(attacker, stolen_token, PASSWORD, "hacked-pass-1")
    )
    await asyncio.wait_for(paused.paused.wait(), 5)
    res = await owner.post("/api/auth/logout-all", headers=auth_header(owner_token))
    assert res.status_code == 204
    paused.resume.set()

    res = await attempt
    assert res.status_code == 401
    assert res.json()["detail"] == "Invalid or expired token"
    assert (await login(owner)).status_code == 200  # 密碼沒被改掉
    assert (await login(owner, password="hacked-pass-1")).status_code == 401
