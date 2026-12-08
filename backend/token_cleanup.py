"""【修正 2026-12】定期清掉過期的 refresh token

原本只有「那個人再登入」時才清他自己過期的票（routes/auth.py 的 delete_expired_refresh_tokens）。
註冊之後不再登入、或換了裝置的人，過期的票會一直留在資料庫：表越來越大，佔免費方案的儲存空間。

做法：web 程序啟動時開一個背景 task（main.py 的 lifespan，和 outbox worker 的 inline 模式同一個做法），
啟動時先清一次，之後每隔 CLEANUP_INTERVAL_SECONDS 再清一次。

- 為什麼不是排程服務（cron）：Render 的 Cron Job 要付費；GitHub Actions 的排程要另外開一個端點給它打。
  票 7 天才過期，早幾個小時晚幾個小時清都沒差，搭著 web 程序跑就夠了
- 啟動時先清一次：Render 免費方案閒置 15 分鐘就休眠，醒著的時間常常不到一個間隔；
  每次醒來（容器重新啟動）都會先清，不會因為一直等不到間隔而永遠沒清
- 間隔不能太短：Neon 閒置 5 分鐘才會休眠，每幾分鐘碰一次資料庫，免費方案的計算時數就省不下來
  （outbox.py 的 OUTBOX_POLL_SECONDS 同一個考量）
- 跑好幾個副本（k8s）時每個都會清：DELETE 本來就冪等，重複清不會出錯
- 過期的「已用過」的票也一起清：過期的票拿來換一律 401，留著它不會讓重複使用偵測多抓到什麼

整張表用 expires_at 掃一次（沒有索引）。幾小時一次、表不大，循序掃描就夠快；
表很大（幾百萬列）時再替 expires_at 加索引。
"""

import asyncio
import logging
from datetime import UTC, datetime

from sqlalchemy.ext.asyncio import AsyncEngine
from sqlmodel import col, delete, select
from sqlmodel.ext.asyncio.session import AsyncSession

from database import engine
from models import RefreshToken

logger = logging.getLogger("app.token_cleanup")

CLEANUP_INTERVAL_SECONDS = 6 * 3600


async def delete_expired_refresh_tokens(session: AsyncSession) -> int:
    """刪掉所有人已過期的 refresh token，回傳刪了幾張（會 commit）

    別的交易正鎖著的票先跳過（FOR UPDATE SKIP LOCKED），不等它：
    登入、登出這些請求是「先鎖使用者、再照 user_id / family_id 索引的順序鎖票」（routes/auth.py 的 lock_user）；
    這裡沒有鎖使用者，整張表掃、照資料在磁碟上的順序鎖票。兩邊鎖同一個人的幾張票，順序可能剛好相反，
    各拿一張、互相等（deadlock），Postgres 會中止其中一個：那個登入或登出就是 500。
    清理從來不等別人的鎖，就不可能和別人互相等。跳過的票不是被那個請求刪掉，就是下一輪再清
    """
    expired = (
        select(RefreshToken.id)
        .where(col(RefreshToken.expires_at) < datetime.now(UTC))
        .with_for_update(skip_locked=True)
    )
    result = await session.exec(delete(RefreshToken).where(col(RefreshToken.id).in_(expired)))
    await session.commit()
    return result.rowcount


async def run_refresh_token_cleanup(
    db_engine: AsyncEngine = engine, interval_seconds: float = CLEANUP_INTERVAL_SECONDS
) -> None:
    """一直跑：先清一次，之後每隔 interval_seconds 清一次。參數是給測試用的（測試資料庫、很短的間隔）

    某一次出錯（例如資料庫剛好連不上）只記 log，下一輪照常：背景 task 丟出例外就再也不會跑了，
    而且沒有人 await 它，錯誤也不會出現在任何地方
    """
    while True:
        try:
            async with AsyncSession(db_engine) as session:
                deleted = await delete_expired_refresh_tokens(session)
            if deleted:
                logger.info("expired refresh tokens deleted", extra={"deleted": deleted})
        except Exception:
            logger.exception("refresh token cleanup failed")
        await asyncio.sleep(interval_seconds)
