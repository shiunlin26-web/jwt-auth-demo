"""【修正 2026-12（C5）】後端只收經過 Vercel 的請求

Render 的網址是公開的。有人跳過 Vercel 直接打 Render、自己填 X-Forwarded-For，每個 IP 的登入上限就被繞過
（rate_limit.py 假設請求一定經過 Vercel）。Vercel 轉發時帶一個秘密標頭（frontend/vercel.json 的 routes），
後端沒看到就回 403。Render 免費方案不能設 IP 白名單（Scale 方案才有），所以用 Vercel 官方文件的這個做法。
"""

import pytest
from httpx import ASGITransport, AsyncClient
from pydantic import SecretStr, ValidationError
from starlette.applications import Starlette
from starlette.requests import Request
from starlette.responses import JSONResponse
from starlette.routing import Route

from config import Settings, settings
from origin_secret import HEADER_NAME, OriginSecretMiddleware

SECRET = "a" * 64
OLD_SECRET = "b" * 64


@pytest.fixture
def configured(monkeypatch):
    monkeypatch.setattr(settings, "origin_secret", SecretStr(SECRET))
    monkeypatch.setattr(settings, "origin_secret_previous", None)


async def test_沒設秘密時不檢查_本機CI與compose照常(client):
    # ORIGIN_SECRET 沒設＝這個功能沒開（和 METRICS_ENABLED 一樣，預設關）
    r = await client.get("/api/me")
    assert r.status_code == 401  # 照常走到認證，不是 403


async def test_設了秘密_沒帶或帶錯都是403(client, configured):
    for headers in ({}, {HEADER_NAME: "wrong"}, {HEADER_NAME: SECRET[:-1]}, {HEADER_NAME: ""}):
        r = await client.get("/api/me", headers=headers)
        assert r.status_code == 403, headers
        assert r.json() == {"detail": "Forbidden"}
        assert r.headers["cache-control"] == "no-store"
    r = await client.post("/api/auth/login", json={"email": "a@b.com", "password": "x"})
    assert r.status_code == 403  # 登入也擋：這就是要防的（直接打 Render 猜密碼）


async def test_設了秘密_帶對的才放行(client, configured):
    r = await client.get("/api/me", headers={HEADER_NAME: SECRET})
    assert r.status_code == 401  # 過了這一關，接著是一般的認證


async def test_換秘密時新舊兩組都收(client, monkeypatch, configured):
    # 換的順序（RUNBOOK）：Render 先把舊的放進 ORIGIN_SECRET_PREVIOUS、新的放進 ORIGIN_SECRET，
    # 再改 Vercel；中間這段時間 Vercel 還在送舊的，不能斷
    monkeypatch.setattr(settings, "origin_secret_previous", SecretStr(OLD_SECRET))
    for secret in (SECRET, OLD_SECRET):
        r = await client.get("/api/me", headers={HEADER_NAME: secret})
        assert r.status_code == 401
    r = await client.get("/api/me", headers={HEADER_NAME: "c" * 64})
    assert r.status_code == 403


async def test_健康檢查不用秘密(client, configured):
    # Render 的健康檢查（render.yaml 的 healthCheckPath）和每天的 live-version.yml 直接打 Render，不經過 Vercel
    assert (await client.get("/api/ping")).status_code == 200
    r = await client.get("/api/health")
    assert r.status_code != 403


async def _echo_headers(request: Request) -> JSONResponse:
    return JSONResponse({"headers": dict(request.headers)})


@pytest.mark.parametrize("configured_secret", [True, False])
async def test_秘密標頭檢查完就拿掉_log與Sentry碰不到(monkeypatch, configured_secret):
    # Sentry 只過濾 Authorization、Cookie 這類它認得的標頭，自訂的 x-origin-secret 會跟著錯誤一起送出去。
    # 在最外層檢查完就從請求拿掉，後面的程式（log、Sentry、路由）都看不到它
    monkeypatch.setattr(settings, "origin_secret", SecretStr(SECRET) if configured_secret else None)
    monkeypatch.setattr(settings, "origin_secret_previous", None)
    inner = Starlette(routes=[Route("/api/echo", _echo_headers)])
    app = OriginSecretMiddleware(inner)
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as c:
        r = await c.get("/api/echo", headers={HEADER_NAME: SECRET, "x-other": "kept"})
    assert r.status_code == 200
    seen = r.json()["headers"]
    assert HEADER_NAME not in seen
    assert seen["x-other"] == "kept"


async def _boom(request: Request) -> JSONResponse:
    raise RuntimeError("出錯")


async def test_出錯時這一層的變數裡沒有秘密_Sentry收不到(monkeypatch, configured):
    # Sentry 預設 include_local_variables=True：例外往外傳時，經過的每一層函式的區域變數都會跟著事件送出去。
    # 標頭從請求拿掉還不夠，middleware 那一層手上的變數（原始標頭、請求帶的值、自己的秘密）也不能有秘密。
    # 這裡照 Sentry 的方式走一遍：讓裡面的 app 丟例外，看 traceback 每一層的區域變數
    inner = Starlette(routes=[Route("/api/boom", _boom)])
    app = OriginSecretMiddleware(inner)
    scope = {
        "type": "http",
        "method": "GET",
        "path": "/api/boom",
        "raw_path": b"/api/boom",
        "root_path": "",
        "scheme": "http",
        "query_string": b"",
        "headers": [(HEADER_NAME.encode(), SECRET.encode())],
        "server": ("test", 80),
        "client": ("1.2.3.4", 1),
    }

    async def receive():
        return {"type": "http.request", "body": b"", "more_body": False}

    async def send(_message):
        pass

    with pytest.raises(RuntimeError) as exc:
        await app(scope, receive, send)

    tb = exc.value.__traceback__
    while tb is not None:
        frame = tb.tb_frame
        if frame.f_code.co_filename.endswith("origin_secret.py"):
            dumped = repr(frame.f_locals)
            assert SECRET not in dumped, frame.f_code.co_name
            assert repr(SECRET.encode()) not in dumped, frame.f_code.co_name
        tb = tb.tb_next


def test_設定值頭尾的空白和換行會拿掉(monkeypatch):
    # 在 Render 貼值時很容易多帶一個換行；不拿掉的話每個請求都比對失敗，整個網站 403
    monkeypatch.setenv("ORIGIN_SECRET", "  " + SECRET + "\n")
    s = Settings()  # pyright: ignore[reportCallIssue]
    assert s.origin_secret is not None
    assert s.origin_secret.get_secret_value() == SECRET


def test_秘密太短拒絕啟動(monkeypatch):
    # 自己想的短字串猜得到；Vercel 官方範例是 openssl rand -hex 32（64 個字）
    monkeypatch.setenv("ORIGIN_SECRET", "short")
    with pytest.raises(ValidationError, match="(?i)origin_secret"):
        Settings()  # pyright: ignore[reportCallIssue]


def test_秘密太短的錯誤訊息不含輸入值(monkeypatch):
    # 設定錯誤會印進 Render 的 Logs；秘密（就算是錯的）不能跟著印出來（hide_input_in_errors）
    monkeypatch.setenv("ORIGIN_SECRET", "short-but-secret-value")
    with pytest.raises(ValidationError) as exc:
        Settings()  # pyright: ignore[reportCallIssue]
    assert "short-but-secret-value" not in str(exc.value)


@pytest.mark.parametrize(
    ("headers", "reason"),
    [
        ({}, "missing"),
        ({HEADER_NAME: "$ORIGIN_SECRET"}, "placeholder"),
        ({HEADER_NAME: "wrong"}, "mismatch"),
    ],
)
async def test_擋下時log寫是哪一種不對_不寫秘密(
    client, configured, caplog, monkeypatch, headers, reason
):
    # 2026-12-08 第一次啟用時，經過 Vercel 的請求也全部 403，從外面分不出是 Vercel 沒帶、沒代換環境變數
    # （送出字面上的 $ORIGIN_SECRET），還是值不一樣。擋下時在 log 記類別，Render 的 Logs 一看就知道
    import origin_secret

    monkeypatch.setattr(origin_secret, "_last_logged", {})  # 每分鐘一次的限制，測試之間不互相影響
    with caplog.at_level("WARNING", logger="app"):
        r = await client.get("/api/me", headers=headers)
    assert r.status_code == 403
    records = [rec for rec in caplog.records if "origin secret" in rec.getMessage()]
    assert len(records) == 1
    assert getattr(records[0], "reason", None) == reason
    assert SECRET not in caplog.text


async def test_同一類每分鐘只記一次_被灌也不會讓log爆掉(client, configured, caplog, monkeypatch):
    import origin_secret

    monkeypatch.setattr(origin_secret, "_last_logged", {})
    with caplog.at_level("WARNING", logger="app"):
        for _ in range(5):
            await client.get("/api/me")
    assert len([rec for rec in caplog.records if "origin secret" in rec.getMessage()]) == 1


async def test_只觀察模式_不對也放行_但log照記(client, configured, caplog, monkeypatch):
    # 上線新防護的常見做法（像 CSP 的 Report-Only）：ORIGIN_SECRET_ENFORCE=false 時只記不擋。
    # 先開這個模式、確認經過 Vercel 的請求回應標頭 x-origin-secret-check 是 ok，再切成真的擋，
    # 網站不會因為設定沒對好而停掉（不靠 log：同一類每分鐘只記一次，見 RUNBOOK.md 4.1）
    import origin_secret

    monkeypatch.setattr(origin_secret, "_last_logged", {})
    monkeypatch.setattr(settings, "origin_secret_enforce", False)
    with caplog.at_level("WARNING", logger="app"):
        r = await client.get("/api/me", headers={HEADER_NAME: "$ORIGIN_SECRET"})
    assert r.status_code == 401  # 放行，走到一般的認證
    records = [rec for rec in caplog.records if "origin secret" in rec.getMessage()]
    assert len(records) == 1
    assert getattr(records[0], "reason", None) == "placeholder"
    assert getattr(records[0], "mode", None) == "observe"


async def test_只觀察模式也會拿掉標頭(monkeypatch):
    monkeypatch.setattr(settings, "origin_secret", SecretStr(SECRET))
    monkeypatch.setattr(settings, "origin_secret_previous", None)
    monkeypatch.setattr(settings, "origin_secret_enforce", False)
    inner = Starlette(routes=[Route("/api/echo", _echo_headers)])
    app = OriginSecretMiddleware(inner)
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as c:
        r = await c.get("/api/echo", headers={HEADER_NAME: "wrong"})
    assert r.status_code == 200
    assert HEADER_NAME not in r.json()["headers"]


@pytest.mark.parametrize(
    ("headers", "check"),
    [
        ({HEADER_NAME: SECRET}, "ok"),
        ({}, "missing"),
        ({HEADER_NAME: "$ORIGIN_SECRET"}, "placeholder"),
        ({HEADER_NAME: "wrong"}, "mismatch"),
    ],
)
async def test_只觀察模式_回應標頭直接告訴你結果(client, configured, monkeypatch, headers, check):
    # PR #150 審查：log 每分鐘一次，掃描器先打的話，自己那次經過 Vercel 的請求不會被記，
    # 「log 裡沒有＝Vercel 帶對了」會判斷錯、切成真的擋又停站。只觀察模式把結果放進回應標頭，
    # 從外面打一次正式網址就知道，不用翻 log、也不會被別人的請求干擾。真的擋的時候不加（不給外人看）
    monkeypatch.setattr(settings, "origin_secret_enforce", False)
    r = await client.get("/api/me", headers=headers)
    assert r.status_code == 401
    assert r.headers.get("x-origin-secret-check") == check


async def test_真的擋的時候不加檢查結果標頭(client, configured):
    r = await client.get("/api/me", headers={HEADER_NAME: SECRET})
    assert "x-origin-secret-check" not in r.headers
    r = await client.get("/api/me")
    assert "x-origin-secret-check" not in r.headers


async def test_log的路徑截短並轉義_不能偽造多行log(client, configured, caplog, monkeypatch):
    # 路徑是攻擊者能控制的（%0a 解碼成換行），文字格式的 log 直接寫進去就能偽造一行假的紀錄
    import origin_secret

    monkeypatch.setattr(origin_secret, "_last_logged", {})
    with caplog.at_level("WARNING", logger="app"):
        await client.get("/api/x%0aFAKE" + "a" * 500)
    record = next(rec for rec in caplog.records if "origin secret" in rec.getMessage())
    path = record.__dict__["path"]  # extra 加的欄位掛在 record 上
    assert "\n" not in path
    assert len(path) <= 210
