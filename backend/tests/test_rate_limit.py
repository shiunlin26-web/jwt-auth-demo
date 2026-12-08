"""【關卡 17】頻率限制：第 11 次登入回 429；客戶端 IP 從 X-Forwarded-For 正確取出"""

import asyncio

import pytest
from helpers import EMAIL, PASSWORD, login, register
from slowapi import Limiter
from starlette.requests import Request

from config import settings
from rate_limit import get_client_ip, limiter, reset_login_failures


@pytest.fixture
def rate_limited():
    """conftest 預設把限制關掉；這裡暫時打開，並清空計數，測完再關回去

    【修正 2026-12】每個帳號的失敗次數（rate_limit.py 的 reserve_login_attempt）也一起清
    """
    limiter.enabled = True
    limiter.reset()
    reset_login_failures()
    yield
    limiter.enabled = False
    limiter.reset()
    reset_login_failures()


async def test_登入超過上限回429並帶Retry_After(client, rate_limited):
    await register(client)
    # settings.auth_rate_limit 是 "10/minute"：前 10 次正常（密碼對不對都算一次），第 11 次被擋
    for _ in range(10):
        res = await login(client, password="wrong-password")
        assert res.status_code == 401
    res = await login(client)  # 密碼正確也一樣被擋：限制看的是次數，不是結果
    assert res.status_code == 429
    assert "請求太頻繁" in res.json()["detail"]
    assert "retry-after" in res.headers


async def test_429的標頭不靠slowapi的私有函式(client, rate_limited, monkeypatch):
    # 【修正 2026-12】main.py 原本呼叫 limiter._inject_headers（slowapi 的私有函式，底線開頭）補 Retry-After。
    # 私有函式升級時可以改名、改參數，不會寫進 changelog，Dependabot 的 PR 也不一定有測到。
    # 這裡把它拿掉，模擬「升級後不見了」：429 照樣要帶正確的標頭
    await register(
        client
    )  # 註冊成功的回應是 slowapi 自己補標頭（它內部用自己的函式，不關我們的事），先做完
    monkeypatch.delattr(Limiter, "_inject_headers")
    for _ in range(10):
        assert (await login(client, password="wrong-password")).status_code == 401

    res = await login(client)

    assert res.status_code == 429
    assert "請求太頻繁" in res.json()["detail"]
    assert 0 < int(res.headers["retry-after"]) <= 60  # 上限是每分鐘 10 次
    assert res.headers["x-ratelimit-limit"] == "10"
    assert res.headers["x-ratelimit-remaining"] == "0"
    assert int(res.headers["x-ratelimit-reset"]) > 0


async def test_偽造X_Forwarded_For每次換IP_同一個帳號還是會被擋(client, rate_limited, monkeypatch):
    # 【修正 2026-12】正式環境 hops=2（Vercel + Render）。有人跳過 Vercel 直接打 Render 的網址，
    # 自己填 X-Forwarded-For，Render 再接上真 IP，變成 "<自己填的>, <真 IP>"：
    # 右邊數第 2 段就是攻擊者填的值，每次換一個，以 IP 計算的限制永遠不會到。
    # 每個帳號另外算失敗次數，換 IP 也擋得住「猜同一個帳號的密碼」。
    # （C5 之後正式環境設了 ORIGIN_SECRET，這種請求會先被擋成 403；這裡測的是沒有那一層時，帳號的上限還在）
    monkeypatch.setattr(settings, "trusted_proxy_hops", 2)
    await register(client)
    responses = [
        await client.post(
            "/api/auth/login",
            json={"email": EMAIL, "password": "wrong-password"},
            headers={"X-Forwarded-For": f"6.6.{i}.1, 7.7.7.7"},
        )
        for i in range(30)
    ]
    statuses = [res.status_code for res in responses]

    assert 429 in statuses
    first_block = statuses.index(429)
    assert statuses[:first_block] == [401] * first_block
    assert first_block == 10  # settings.login_failure_limit 是每 15 分鐘 10 次
    assert int(responses[first_block].headers["retry-after"]) > 0


async def test_同時送很多個猜測_也只有10個拿去比對密碼(client, rate_limited, monkeypatch):
    # 【修正 2026-12】攻擊者不會乖乖一個一個送。檢查與記錄之間隔著 bcrypt（要等上百毫秒），
    # 如果是「先看有沒有到上限、比完密碼才記一次失敗」，同時送出的猜測全部都會通過檢查
    monkeypatch.setattr(settings, "trusted_proxy_hops", 2)
    await register(client)
    responses = await asyncio.gather(
        *(
            client.post(
                "/api/auth/login",
                json={"email": EMAIL, "password": "wrong-password"},
                headers={"X-Forwarded-For": f"6.6.{i}.1, 7.7.7.7"},
            )
            for i in range(30)
        )
    )
    statuses = sorted(res.status_code for res in responses)

    assert statuses == [401] * 10 + [429] * 20


async def test_不存在的email也一樣計數_一樣擋(client, rate_limited, monkeypatch):
    # 不存在的帳號如果不計數（或計數方式不同），攻擊者看「第 11 次是不是 429」就知道這個 email 有沒有註冊
    monkeypatch.setattr(settings, "trusted_proxy_hops", 2)
    responses = [
        await client.post(
            "/api/auth/login",
            json={"email": "nobody@example.com", "password": "wrong-password"},
            headers={"X-Forwarded-For": f"6.6.{i}.1, 7.7.7.7"},
        )
        for i in range(11)
    ]

    assert [res.status_code for res in responses] == [401] * 10 + [429]
    assert int(responses[10].headers["retry-after"]) > 0


async def test_帳號被擋時密碼正確也一樣擋_換別的帳號不受影響(client, rate_limited, monkeypatch):
    monkeypatch.setattr(settings, "trusted_proxy_hops", 2)
    await register(client)
    await register(client, email="other@example.com")
    for i in range(10):
        await client.post(
            "/api/auth/login",
            json={"email": EMAIL, "password": "wrong-password"},
            headers={"X-Forwarded-For": f"6.6.{i}.1, 7.7.7.7"},
        )

    # 被擋的期間密碼正確也回 429：不然攻擊者看「這次不是 429」就知道猜中了
    res = await client.post(
        "/api/auth/login",
        json={"email": EMAIL, "password": PASSWORD},
        headers={"X-Forwarded-For": "6.6.99.1, 7.7.7.7"},
    )
    assert res.status_code == 429
    # 算的是帳號，不是整個網站
    res = await client.post(
        "/api/auth/login",
        json={"email": "other@example.com", "password": PASSWORD},
        headers={"X-Forwarded-For": "6.6.98.1, 7.7.7.7"},
    )
    assert res.status_code == 200


async def test_登入成功會清掉這個帳號的失敗次數(client, rate_limited):
    # 打錯幾次之後登入成功，之前的失敗不再算數（不然一個常打錯密碼的人很快就被自己的紀錄擋住）
    await register(client)
    for _ in range(5):
        assert (await login(client, password="wrong-password")).status_code == 401
    assert (await login(client)).status_code == 200
    limiter.reset()  # 只清以 IP 計算的那一份，帳號的失敗次數照算
    for _ in range(5):
        assert (await login(client, password="wrong-password")).status_code == 401
    assert (await login(client)).status_code == 200


async def test_註冊也有上限(client, rate_limited):
    for i in range(10):
        res = await register(client, email=f"u{i}@example.com")
        assert res.status_code == 201
    res = await register(client, email="one-too-many@example.com")
    assert res.status_code == 429


async def test_限制關閉時不會擋(client):
    # conftest 預設 limiter.enabled = False：其他測試檔連續登入幾十次都不該被擋
    await register(client)
    for _ in range(12):
        assert (await login(client)).status_code == 200


# ---------- get_client_ip：從 X-Forwarded-For 取 IP ----------


def fake_request(xff: str | None, client_host: str = "10.0.0.1") -> Request:
    headers = [(b"x-forwarded-for", xff.encode())] if xff else []
    scope = {"type": "http", "headers": headers, "client": (client_host, 1234)}
    return Request(scope)


@pytest.mark.parametrize(
    "hops, xff, expected",
    [
        (0, None, "10.0.0.1"),  # 本機沒代理：用連線來源
        (0, "1.1.1.1", "10.0.0.1"),  # 本機卻有人自己填標頭：不理它
        (1, "1.1.1.1", "1.1.1.1"),  # 一層代理（Render）：最右邊是代理接上去的真 IP
        (2, "1.1.1.1, 2.2.2.2", "1.1.1.1"),  # Vercel + Render：右邊數第 2 段
        (2, "9.9.9.9, 1.1.1.1, 2.2.2.2", "1.1.1.1"),  # 攻擊者在最左邊塞假 IP：照樣取右邊數第 2 段
        (2, "1.1.1.1", "10.0.0.1"),  # 段數不夠（有人直接打 Render）：退回連線來源
    ],
)
def test_從X_Forwarded_For取客戶端IP(monkeypatch, hops, xff, expected):
    monkeypatch.setattr(settings, "trusted_proxy_hops", hops)
    assert get_client_ip(fake_request(xff)) == expected
