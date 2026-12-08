"""【關卡 11】維護相關的測試：health、request id、除錯端點預設關閉"""

import logging
import re
import uuid

import pytest
from httpx import ASGITransport, AsyncClient
from sqlmodel.ext.asyncio.session import AsyncSession

from config import settings
from main import app


async def test_ping不碰資料庫也能回(client):
    r = await client.get("/api/ping")
    assert r.status_code == 200
    assert r.json() == {"message": "pong"}


async def test_health會回報資料庫狀態(client):
    r = await client.get("/api/health")
    assert r.status_code == 200
    body = r.json()
    assert body["status"] == "ok"
    assert body["db"] == "ok"
    # 測試資料庫是 create_all 建的，沒有 alembic_version 表，所以是 unknown
    assert body["migration"] == "unknown"


async def test_資料庫連不上時health回503(client, monkeypatch):
    # 【修正 2026-12】原本 db 是 error 也回 200：看狀態碼的監控工具（k8s 的 readinessProbe、
    # uptime 監測）永遠以為「能服務」，readiness 這個端點等於沒作用
    async def broken_connection(self, *args, **kwargs):
        raise ConnectionRefusedError("simulated: database unreachable")

    monkeypatch.setattr(AsyncSession, "connection", broken_connection)
    r = await client.get("/api/health")

    assert r.status_code == 503
    assert r.json()["status"] == "degraded"
    assert r.json()["db"] == "error"
    # liveness 不碰資料庫，照樣 200：平台不會因為資料庫短暫斷線就重啟程式
    assert (await client.get("/api/ping")).status_code == 200


async def test_每個回應都不准快取(client):
    # 【關卡 19】/api/me 被瀏覽器或 proxy 快取會把 A 的資料給 B，所以 API 一律 no-store
    res = await client.get("/api/ping")
    assert res.headers["cache-control"] == "no-store"


async def test_每個回應都有request_id(client):
    r = await client.get("/api/ping")
    assert r.headers.get("X-Request-ID")
    # 呼叫端自己帶 id 的話要原樣回傳（方便串接前端或其他服務的 log）
    r = await client.get("/api/ping", headers={"X-Request-ID": "abc123"})
    assert r.headers["X-Request-ID"] == "abc123"


@pytest.mark.parametrize(
    "request_id", [str(uuid.uuid4()), uuid.uuid4().hex, "req-123_a.b:c", "a" * 64]
)
async def test_常見格式的request_id照樣沿用(client, request_id):
    r = await client.get("/api/ping", headers={"X-Request-ID": request_id})
    assert r.headers["X-Request-ID"] == request_id


@pytest.mark.parametrize(
    "bad",
    [
        "a" * 65,  # 太長：每個請求的 log 都多一大串，量大時灌爆 log
        "line\nbreak",  # 換行：文字格式的 log 會多出一行假的紀錄
        "tab\there",
        "has space",
        'quote"d',
        "<script>",
        "",
    ],
)
async def test_不合格的request_id不採用而是自己產生一個(client, caplog, bad):
    # 【修正 2026-12】原本用戶端傳什麼就照單全收：直接寫進每一行 log、放回回應的標頭
    caplog.set_level(logging.INFO)
    r = await client.get("/api/ping", headers={"X-Request-ID": bad})

    request_id = r.headers["X-Request-ID"]
    assert re.fullmatch(r"[0-9a-f]{12}", request_id)  # 自己產生的格式
    logged = [
        rec.__dict__.get("request_id") for rec in caplog.records if rec.getMessage() == "request"
    ]
    assert logged == [request_id]  # log 裡記的也是自己產生的那個，不是用戶端給的


async def test_除錯端點預設關閉(client):
    r = await client.get("/api/_boom")
    assert r.status_code == 404


async def test_500也回JSON並帶request_id(monkeypatch):
    # 【關卡 20】沒接住的例外以前回純文字、沒有 X-Request-ID，使用者手上沒有 id 可以回報
    monkeypatch.setattr(settings, "enable_debug_endpoints", True)
    # raise_app_exceptions=False：讓例外變成 500 回應交回來，而不是直接在測試裡丟出
    transport = ASGITransport(app=app, raise_app_exceptions=False)
    async with AsyncClient(transport=transport, base_url="http://test") as c:
        r = await c.get("/api/_boom", headers={"X-Request-ID": "boom123"})
    assert r.status_code == 500
    assert r.headers["X-Request-ID"] == "boom123"
    assert r.headers["cache-control"] == "no-store"
    assert r.json() == {"detail": "Internal Server Error"}  # 不洩漏例外內容


# 【修正 2026-12】API 回應自己帶安全標頭（OWASP REST Security Cheat Sheet 的「Security Headers」）。
# 原本靠 vercel.json 的 headers 套上；C5（PR #148）把 /api 的轉發搬到 routes 之後，Vercel 不再把那些標頭加到
# /api 的回應（合併後實測）。後端自己加，不管前面是 Vercel、compose 還是別的代理都有
API_SECURITY_HEADERS = {
    "x-content-type-options": "nosniff",
    "x-frame-options": "DENY",
    "content-security-policy": "default-src 'none'; frame-ancestors 'none'",
    "referrer-policy": "no-referrer",
}


@pytest.mark.parametrize(
    ("method", "path"),
    [("get", "/api/ping"), ("get", "/api/me"), ("get", "/api/no-such-thing")],
)
async def test_API回應都帶安全標頭(client, method, path):
    res = await getattr(client, method)(path)
    for name, value in API_SECURITY_HEADERS.items():
        assert res.headers.get(name) == value, (path, name)


async def test_開發環境的docs頁不能被全擋(client):
    # /docs（Swagger UI）是 HTML，要從 CDN 載 JS、跑 inline script；套上 API 用的 CSP default-src 'none' 會變空白頁。
    # 安全標頭只加在 /api 底下（測試是 development，/docs 是開的；正式環境本來就沒有 /docs）
    r = await client.get("/docs")
    assert r.status_code == 200
    assert "default-src 'none'" not in r.headers.get("content-security-policy", "")


async def test_500的回應也帶安全標頭(monkeypatch):
    # 500 由最外層的 ServerErrorMiddleware 處理（main.py 的 unhandled_error），不經過 log_requests 加標頭的那段
    monkeypatch.setattr(settings, "enable_debug_endpoints", True)
    transport = ASGITransport(app=app, raise_app_exceptions=False)
    async with AsyncClient(transport=transport, base_url="http://test") as c:
        r = await c.get("/api/_boom")
    assert r.status_code == 500
    for name, value in API_SECURITY_HEADERS.items():
        assert r.headers.get(name) == value, name


async def test_403的回應也帶安全標頭(client, monkeypatch):
    # origin_secret.py 在最外層，擋下時也不經過 log_requests
    from pydantic import SecretStr

    monkeypatch.setattr(settings, "origin_secret", SecretStr("a" * 64))
    r = await client.get("/api/me")
    assert r.status_code == 403
    for name, value in API_SECURITY_HEADERS.items():
        assert r.headers.get(name) == value, name
