"""【關卡 17】登入頻率限制（slowapi）

為什麼：/api/auth/login 沒有限制的話，攻擊者可以無限次猜密碼（暴力破解、撞庫）。
bcrypt 很慢（關卡 13）讓猜的成本高一點，但「每個 IP 每分鐘最多幾次」才是真正的門。

slowapi 是 flask-limiter 的 FastAPI 版：
- key_func：決定「誰」算同一個人。這裡用客戶端 IP
- 限制寫在端點上：@limiter.limit("10/minute")
- 超過回 429，帶 Retry-After 標頭
- 計數存在記憶體：單一實例夠用（免費方案就是一台）；多台要改 storage_uri 指向 Redis（例如 Upstash 的免費方案）

最難的一題是「客戶端 IP 是哪個」，見 get_client_ip。

【修正 2026-12】只靠 IP 擋不住：見檔案最後的 reserve_login_attempt（每個帳號的失敗次數）。
"""

import math
import time

from fastapi import Request
from limits import parse
from limits.storage import MemoryStorage
from limits.strategies import MovingWindowRateLimiter
from slowapi import Limiter

from config import settings


def get_client_ip(request: Request) -> str:
    """從 X-Forwarded-For 取出真正的客戶端 IP

    正式環境的請求經過兩層代理：瀏覽器 → Vercel（vercel.json 的 routes 轉發）→ Render（負載平衡）→ 我們的程式。
    每一層代理都會把「它看到的來源 IP」**接在** X-Forwarded-For 的最後面，所以會長這樣：
        X-Forwarded-For: <瀏覽器>, <Vercel 的出口 IP>
    直接用 request.client.host 拿到的是最後一層代理的 IP，所有使用者看起來都是同一個人，
    限制會變成「全站每分鐘 10 次」。

    為什麼不能直接拿最左邊那個？因為最左邊是任何人都能自己填的（curl -H "X-Forwarded-For: 1.2.3.4"），
    攻擊者每次換一個假 IP 就繞過限制。只有「代理接上去的那幾段」才可信。
    所以規則是：**從右邊數，跳過 TRUSTED_PROXY_HOPS 層可信的代理，取下一個**。
    本機沒有代理：hops=0，用 request.client.host；Render 一層：1；Vercel + Render：2（render.yaml）。
    hops 設太大（比實際代理層數多）會拿到攻擊者可控的值，設太小會拿到代理的 IP，兩種都要避免，
    開 ENABLE_DEBUG_ENDPOINTS 打 /api/_ip 可以看到實際的標頭內容來決定。

    ⚠️ uvicorn 自己也會讀 X-Forwarded-For：它預設相信「連線來源是 127.0.0.1 / ::1」的請求帶的這個標頭，
    在我們拿到 request 之前就把 request.client.host 改成標頭裡的值。所以本機用 localhost 打、hops=0，
    request.client.host 其實已經是客戶端自己填的，換假 IP 就繞過（2026-10-30 帶關卡 17 時發現）。
    Dockerfile 與 k8s 的啟動參數加了 --no-proxy-headers，讓 IP 只由這個函式決定；
    本機要做頻率限制的實驗，啟動時也加 --no-proxy-headers。
    """
    hops = settings.trusted_proxy_hops
    forwarded = request.headers.get("X-Forwarded-For", "")
    ips = [ip.strip() for ip in forwarded.split(",") if ip.strip()]
    if hops > 0 and len(ips) >= hops:
        return ips[-hops]
    # 沒有代理、或標頭段數不夠（例如有人直接打 Render 網址）：用連線本身的來源
    return request.client.host if request.client else "unknown"


limiter = Limiter(
    key_func=get_client_ip,
    headers_enabled=True,  # 回應帶 X-RateLimit-Limit / Remaining / Reset 與 Retry-After
    enabled=settings.rate_limit_enabled,  # 測試時關掉（conftest.py），不然 pytest 會自己被擋
)


# ============================================================
# 【修正 2026-12】每個帳號的登入失敗次數
# ============================================================
# 為什麼 IP 限制不夠：get_client_ip 只能相信「代理接上去的那幾段」。正式環境 hops=2 是假設請求一定經過
# Vercel；有人跳過 Vercel 直接打 Render 的網址、自己填 X-Forwarded-For，Render 接上真 IP 之後
# 右邊數第 2 段就是他填的值，每次換一個，以 IP 計算的限制永遠不會到（C5 之後設了 ORIGIN_SECRET 的話，
# 這種請求會先被 origin_secret.py 擋成 403；沒設的環境還是會這樣）。
# 所以另外以「帳號」計算：同一個 email 在一段時間內失敗太多次，不管從哪個 IP 來都先擋。
#
# 取捨（OWASP Authentication Cheat Sheet 的 Account Lockout 一節）：攻擊者也可以故意打錯別人的密碼，
# 讓本人暫時登入不了。所以是「暫時擋」（15 分鐘的移動視窗自己會解開），不是鎖帳號等管理員解鎖。
#
# 這一層擋不住的：同一組常見密碼輪流試很多個帳號（password spraying），每個帳號只錯一兩次。
# 這要靠 IP 限制，前提是 X-Forwarded-For 偽造不了：2026-12 的 C5 讓 Render 只接受經過 Vercel 的請求
# （Vercel 轉發時加一個秘密標頭，後端檢查，origin_secret.py），IP 限制才重新算數。
#
# 計數存在記憶體，跟上面的 limiter 一樣：只有一台時夠用，多台要改用 Redis。
_login_failure_storage = MemoryStorage()
_login_failures = MovingWindowRateLimiter(_login_failure_storage)
_LOGIN_FAILURE_LIMIT = parse(settings.login_failure_limit)
_NAMESPACE = "login-failure"


def reserve_login_attempt(email: str) -> int | None:
    """比對密碼之前，先替這次登入佔一個「失敗」的名額。佔到了回 None；名額用完回要等幾秒（放進 Retry-After）

    為什麼是先佔、不是「先看有沒有到上限、比完密碼才記一次失敗」：比對密碼要等 bcrypt（上百毫秒），
    同時送出的猜測在那段時間裡全部都會通過檢查，上限形同虛設（tests/test_rate_limit.py 有一個同時送 30 個的測試）。
    hit() 是「檢查 + 記一次」一起做、中間沒有 await，同一個程序裡不會被別的請求插隊；
    換成 Redis 也一樣，moving window 在 Redis 裡是一個 Lua 腳本，同樣不可分割。
    登入成功再用 clear_login_failures 清掉，所以算到的只有失敗。

    密碼檢查之前就要問：被擋的期間密碼正確也一樣擋，不然攻擊者看「這次不是 429」就知道猜中了。
    不存在的 email 也照樣計數、照樣擋，回應跟存在的帳號一模一樣，不會洩漏哪些 email 有註冊。
    """
    if not limiter.enabled:
        return None
    if _login_failures.hit(_LOGIN_FAILURE_LIMIT, _NAMESPACE, email):
        return None
    stats = _login_failures.get_window_stats(_LOGIN_FAILURE_LIMIT, _NAMESPACE, email)
    return max(1, math.ceil(stats.reset_time - time.time()))


def clear_login_failures(email: str) -> None:
    """登入成功時清掉：之前打錯的幾次不再算數"""
    _login_failures.clear(_LOGIN_FAILURE_LIMIT, _NAMESPACE, email)


def reset_login_failures() -> None:
    """測試用：清掉所有帳號的計數（跟 limiter.reset() 一樣的用途）"""
    _login_failure_storage.reset()
