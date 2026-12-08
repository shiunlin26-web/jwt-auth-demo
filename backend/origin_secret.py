"""【修正 2026-12（C5）】後端只收經過 Vercel 的請求

為什麼：Render 的網址是公開的。有人跳過 Vercel、直接打 Render，再自己填 X-Forwarded-For，
每個 IP 的登入上限就被繞過（rate_limit.py 假設請求一定經過 Vercel，hops=2）；Vercel 的防火牆、次數限制也一起被繞過。
最好的做法是在網路那層只放行 Vercel 的 IP，但 Render 免費方案不能設 IP 白名單（Scale 方案才有），
Vercel 的出口 IP 也不固定，所以用 Vercel 官方文件「Restricting your origin to Vercel traffic」的做法：
Vercel 轉發時帶一個只有兩邊知道的秘密標頭（frontend/vercel.json 的 routes），這裡比對，不對就 403。

幾個細節：
- 用 hmac.compare_digest 比對：一般的 == 遇到第一個不同的字就停，從回應快慢可以一個字一個字猜出秘密
- 比對完一律把這個標頭從請求拿掉：Sentry 只過濾 Authorization、Cookie 這類它認得的標頭，
  自訂標頭會跟著錯誤一起送出去。這層放在最外面（main.py 最後加），後面的 log、Sentry、路由都看不到它
- /api/ping（Render 的健康檢查）、/api/health（live-version.yml）直接打 Render、不經過 Vercel，不檢查
- 被偷了的後果：別人又能直接打 Render，回到沒有這層的狀態；拿不到使用者的資料。換法見 RUNBOOK.md
"""

import hmac
import logging
import time

from starlette.responses import JSONResponse
from starlette.types import ASGIApp, Message, Receive, Scope, Send

from config import settings
from security_headers import API_SECURITY_HEADERS

HEADER_NAME = "x-origin-secret"
_HEADER = HEADER_NAME.encode("latin-1")
EXEMPT_PATHS = frozenset({"/api/ping", "/api/health"})

logger = logging.getLogger("app")
# 擋下時在 log 記「是哪一種不對」，同一類每分鐘最多一次：有人直接打 Render 灌請求時，log 不會跟著爆
_LOG_INTERVAL_SECONDS = 60.0
_last_logged: dict[str, float] = {}


def _accepted_secrets() -> list[bytes]:
    return [
        secret.get_secret_value().encode()
        for secret in (settings.origin_secret, settings.origin_secret_previous)
        if secret is not None
    ]


def _matches(provided: bytes, accepted: list[bytes]) -> bool:
    # 每一組都比，不提早結束：比對花的時間不透露是哪一組對上
    ok = False
    for secret in accepted:
        ok |= hmac.compare_digest(provided, secret)
    return ok


def _check(scope: Scope) -> str | None:
    """比對秘密並把標頭拿掉。沒設秘密或免檢查的路徑回 None；對了回 "ok"；不對回原因（只是類別，不含秘密）：

    - missing：沒帶（有人直接打 Render，或 Vercel 的 routes 沒生效）
    - placeholder：帶的是字面上的 $ORIGIN_SECRET（Vercel 沒把環境變數代進去：沒設、沒重新部署、或那個環境沒勾）
    - mismatch：帶了但值不一樣（兩邊貼的值不同）
    - duplicate：帶了兩個以上（不知道代理會用哪一個，不收）

    刻意寫成獨立的同步函式：Sentry 會把例外經過的每一層函式的區域變數送出去（include_local_variables）。
    秘密只出現在這個函式的變數裡，函式一結束就沒了；後面的程式出錯時，例外經過的 __call__ 手上只有原因字串。
    """
    headers = scope["headers"]
    provided = [value for name, value in headers if name == _HEADER]
    # 直接改這份 scope，不要複製一份新的往下傳：最外層處理 500 的程式（main.py 的 unhandled_error）
    # 拿的是同一份 scope，裡面的 state 有 log_requests 寫的 request_id；複製的話它就拿不到了
    scope["headers"] = [(n, v) for n, v in headers if n != _HEADER]

    accepted = _accepted_secrets()
    if not accepted or scope["path"] in EXEMPT_PATHS:
        return None
    if not provided:
        return "missing"
    if len(provided) > 1:
        return "duplicate"
    if _matches(provided[0], accepted):
        return "ok"
    if provided[0].startswith(b"$"):
        return "placeholder"
    return "mismatch"


def _log_rejection(reason: str, path: str, mode: str) -> None:
    now = time.monotonic()
    if now - _last_logged.get(reason, float("-inf")) < _LOG_INTERVAL_SECONDS:
        return
    _last_logged[reason] = now
    # 路徑是攻擊者能控制的（%0a 解碼成換行），截短並用 repr 轉義，文字格式的 log 才不會被偽造出一行假紀錄
    logger.warning(
        "origin secret rejected",
        # mode 是固定的兩個字串：直接傳 settings.origin_secret_enforce 的話，CodeQL 會因為名字有 secret
        # 把它當成敏感資料（PR #150 的 py/clear-text-logging 警告），雖然只是 true／false
        extra={"reason": reason, "path": repr(path[:200]), "mode": mode},
    )


def _with_check_header(send: Send, check: str) -> Send:
    """只觀察模式：在回應加上 X-Origin-Secret-Check，從外面打一次就知道 Vercel 帶的對不對。

    為什麼不只看 log：log 同一類每分鐘只記一次，掃描器先打的話，自己那次請求不會被記，
    「log 裡沒有＝帶對了」會判斷錯（PR #150 審查）。這個標頭只在只觀察模式加，真的擋的時候不給外人看。
    洩漏的只有「這次帶的對不對」：秘密是 64 字的亂數，靠這個一個一個猜不出來
    """

    async def wrapped(message: Message) -> None:
        if message["type"] == "http.response.start":
            headers = [*message.get("headers", []), (b"x-origin-secret-check", check.encode())]
            message = {**message, "headers": headers}
        await send(message)

    return wrapped


class OriginSecretMiddleware:
    """純 ASGI middleware：要改請求的標頭（拿掉秘密），@app.middleware("http") 那種改不到"""

    def __init__(self, app: ASGIApp) -> None:
        self.app = app

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        check = _check(scope) if scope["type"] == "http" else None
        if check is None:
            await self.app(scope, receive, send)
            return
        enforced = settings.origin_secret_enforce
        mode = "enforce" if enforced else "observe"
        if not enforced:
            # 只觀察：不管對不對都放行，結果放進回應標頭；不對的也記 log
            if check != "ok":
                _log_rejection(check, scope["path"], mode)
            await self.app(scope, receive, _with_check_header(send, check))
            return
        if check == "ok":
            await self.app(scope, receive, send)
            return
        _log_rejection(check, scope["path"], mode)
        response = JSONResponse(
            {"detail": "Forbidden"},
            status_code=403,
            # 在最外層，不經過 main.py 的 log_requests，安全標頭自己加
            headers={"Cache-Control": "no-store", **API_SECURITY_HEADERS},
        )
        await response(scope, receive, send)
