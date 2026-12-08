"""【修正 2026-12】兩張票的「安全屬性」測試：改壞了不會有任何錯誤訊息，只有測試抓得到

- refresh cookie 的屬性：把 httponly=True 改成 False，登入、換票全部照常，但 XSS 就能把票偷走
- 過期的 refresh token：routes/auth.py 有這個分支，原本沒有測試走過
- 各種壞掉的 access token 打到真的 API：test_rules.py 只測了 decode_access_token 這個函式本身，
  這裡確認 /api/me 真的把它們擋成 401（端點換了驗證方式、少了 Depends 也抓得到）
"""

from datetime import datetime, timedelta, timezone

import jwt
import pytest
from conftest import test_engine
from helpers import auth_header, login, register
from sqlmodel import select, update
from sqlmodel.ext.asyncio.session import AsyncSession

from config import settings
from models import RefreshToken


def refresh_cookie_attributes(set_cookie: str) -> dict[str, str]:
    """把 Set-Cookie 標頭拆成 {屬性名小寫: 值}，例如 {"httponly": "", "path": "/api/auth"}"""
    parts = [p.strip() for p in set_cookie.split(";")]
    assert parts[0].startswith("refresh_token=")
    attributes = {}
    for part in parts[1:]:
        name, _, value = part.partition("=")
        attributes[name.lower()] = value
    return attributes


# ---------- refresh cookie ----------


async def test_refresh_cookie的安全屬性(client):
    await register(client)
    res = await login(client)

    attrs = refresh_cookie_attributes(res.headers["set-cookie"])
    assert "httponly" in attrs  # JS 讀不到：XSS 偷不走
    assert attrs["samesite"].lower() == "lax"  # 別的網站發起的 POST 不會帶上：擋 CSRF
    assert attrs["path"] == "/api/auth"  # 只在 /api/auth/* 帶上，其他 API 請求看不到它
    assert attrs["max-age"] == str(settings.refresh_token_expire_days * 24 * 3600)
    assert "secure" not in attrs  # 本機是 http，加了 Secure 瀏覽器就不存


async def test_正式環境的refresh_cookie加上Secure(client, monkeypatch):
    # render.yaml 設 COOKIE_SECURE=true：只走 HTTPS，被竊聽的 http 連線上不會出現
    monkeypatch.setattr(settings, "cookie_secure", True)
    await register(client)
    res = await login(client)

    assert "secure" in refresh_cookie_attributes(res.headers["set-cookie"])


async def test_換票時新的cookie屬性一樣(client):
    # login 和 refresh 共用 set_refresh_cookie；哪天有人在 refresh 另外寫一次 set_cookie 漏掉屬性，這裡會紅
    await register(client)
    await login(client)
    res = await client.post("/api/auth/refresh")

    attrs = refresh_cookie_attributes(res.headers["set-cookie"])
    assert "httponly" in attrs
    assert attrs["path"] == "/api/auth"


async def test_過期的refresh_token回401而且被刪掉(client):
    await register(client)
    await login(client)
    async with AsyncSession(test_engine) as session:
        await session.exec(
            update(RefreshToken).values(
                expires_at=datetime.now(timezone.utc) - timedelta(seconds=1)
            )
        )
        await session.commit()

    res = await client.post("/api/auth/refresh")

    assert res.status_code == 401
    assert res.json()["detail"] == "Refresh token expired"
    async with AsyncSession(test_engine) as session:
        assert (await session.exec(select(RefreshToken))).all() == []


# ---------- 壞掉的 access token ----------


def sign(payload: dict, secret: str | None = None, algorithm: str | None = None) -> str:
    return jwt.encode(
        payload, secret or settings.jwt_secret, algorithm=algorithm or settings.jwt_algorithm
    )


def unsigned_token(payload: dict) -> str:
    """alg: none 的 token：沒有簽章。有些函式庫預設會接受，是很有名的漏洞"""
    return jwt.encode(payload, key=None, algorithm="none")


def valid_payload(**overrides) -> dict:
    """和 create_access_token 簽出來的內容一樣。剛註冊的使用者 token_version 是 0"""
    now = datetime.now(timezone.utc)
    return {
        "sub": "1",
        "iat": now,
        "exp": now + timedelta(minutes=5),
        "iss": settings.jwt_issuer,
        "aud": settings.jwt_audience,
        "ver": 0,
    } | overrides


def payload_without(claim: str) -> dict:
    payload = valid_payload()
    del payload[claim]
    return payload


@pytest.mark.parametrize(
    "make_token",
    [
        pytest.param(
            lambda: sign(valid_payload(exp=datetime.now(timezone.utc) - timedelta(seconds=1))),
            id="過期",
        ),
        pytest.param(lambda: sign(valid_payload(), secret="x" * 40), id="別的密鑰簽的"),
        pytest.param(lambda: unsigned_token(valid_payload()), id="alg-none沒有簽章"),
        pytest.param(lambda: sign(valid_payload(), algorithm="HS512"), id="換了演算法"),
        pytest.param(lambda: sign(valid_payload())[:-4] + "AAAA", id="簽章被改過"),
        # 【修正 2026-12】iss（誰簽的）、aud（給誰用的）不對：同一把密鑰之後若也簽別種 token
        # （例如忘記密碼的重設連結），那種 token 不能拿來當 access token 用
        pytest.param(lambda: sign(valid_payload(iss="someone-else")), id="別人簽的"),
        pytest.param(lambda: sign(valid_payload(aud="password-reset")), id="給別的用途的"),
        pytest.param(lambda: sign(payload_without("aud")), id="沒有aud"),
        # 【修正 2026-12】版本號對不上（登出所有裝置、改密碼之後）或根本沒有
        pytest.param(lambda: sign(valid_payload(ver=1)), id="版本號不對"),
        pytest.param(lambda: sign(payload_without("ver")), id="沒有版本號"),
    ],
)
# 「換了演算法」那組故意用同一把密鑰簽 HS512，PyJWT 會警告密鑰太短；這是測試要的情境，不是問題
@pytest.mark.filterwarnings("ignore:The HMAC key")
async def test_壞掉的access_token打API回401(client, make_token):
    await register(client)  # user id 1 存在：被擋是因為 token，不是因為使用者不存在
    res = await client.get("/api/me", headers=auth_header(make_token()))

    assert res.status_code == 401
    assert res.json()["detail"] == "Invalid or expired token"  # 不說是哪一種錯，不給攻擊者線索


async def test_對照組_正常的access_token打得通(client):
    await register(client)
    res = await client.get("/api/me", headers=auth_header(sign(valid_payload())))
    assert res.status_code == 200
