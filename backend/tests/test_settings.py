"""【修正 2026-12】正式環境的設定要「預設安全」：漏設時拒絕啟動或用安全的值，不是默默用開發用的值

這些測試直接建立 Settings，不讀 backend/.env（_env_file=None），也先清掉會影響結果的環境變數
（CI 與本機都設了 ENVIRONMENT=development），這樣每個測試看到的就只有自己給的設定。
"""

import os
import subprocess
import sys
from pathlib import Path

import pytest
from pydantic import ValidationError

from config import Settings

BACKEND_DIR = Path(__file__).resolve().parent.parent
REQUIRED = {"database_url": "postgresql+asyncpg://u:p@localhost/db", "jwt_secret": "x" * 32}


@pytest.fixture(autouse=True)
def clean_env(monkeypatch):
    for name in ("ENVIRONMENT", "COOKIE_SECURE", "TRUSTED_PROXY_HOPS", "JWT_ALGORITHM"):
        monkeypatch.delenv(name, raising=False)


def make_settings(**overrides) -> Settings:
    # _env_file 是 pydantic-settings 的參數，pyright 從型別看不到（和 config.py 最後一行同一個原因）
    return Settings(_env_file=None, **(REQUIRED | overrides))  # pyright: ignore[reportCallIssue]


def test_沒設ENVIRONMENT就當成正式環境():
    # 搬到新平台忘了設，拿到的是正式環境的安全預設，不是開發用的
    s = make_settings(trusted_proxy_hops=1)
    assert s.environment == "production"
    assert s.cookie_secure is True


def test_正式環境沒設TRUSTED_PROXY_HOPS就拒絕啟動():
    # 預設 0 放在代理後面，所有人的 IP 都會是代理的 IP：頻率限制把所有人算成同一個人
    with pytest.raises(ValidationError, match="TRUSTED_PROXY_HOPS"):
        make_settings(environment="production")


def test_正式環境明確設成0也可以():
    # 0 是合法的選擇（前面真的沒有代理），重點是「有想過、有寫出來」
    s = make_settings(environment="production", trusted_proxy_hops=0)
    assert s.trusted_proxy_hops == 0


def test_正式環境COOKIE_SECURE設false就拒絕啟動():
    with pytest.raises(ValidationError, match="COOKIE_SECURE"):
        make_settings(environment="production", trusted_proxy_hops=2, cookie_secure=False)


def test_開發環境cookie預設不加Secure():
    # 本機是 http，加了 Secure 瀏覽器不會送 cookie（localhost 例外，但手機連區網 IP 測試就不行）
    s = make_settings(environment="development")
    assert s.cookie_secure is False
    assert s.trusted_proxy_hops == 0


@pytest.mark.parametrize("algorithm", ["none", "RS256", "hs256"])
def test_JWT演算法只能是允許的HMAC演算法(algorithm):
    # none 是沒有簽章；RS256 要公私鑰，這裡只有一把共用的 JWT_SECRET，設了只會在第一次簽 token 時 500
    with pytest.raises(ValidationError):
        make_settings(environment="development", jwt_algorithm=algorithm)


def app_docs_urls(environment: str) -> str:
    """用另一個 Python 程序載入 main.py，回傳 app 的三個文件網址。

    main.py 在 import 時就用全域的 settings 建立 app，同一個程序裡換不了設定，所以開新程序。
    """
    # 環境變數優先於 backend/.env，所以每個會影響正式環境檢查的設定都在這裡明確給值。
    # 只把 COOKIE_SECURE 從環境變數拿掉不夠：舊的 setup 腳本會在 .env 寫 COOKIE_SECURE=false，
    # 子程序還是會讀到它，正式環境的檢查就拒絕啟動
    env = os.environ | {
        "ENVIRONMENT": environment,
        "TRUSTED_PROXY_HOPS": "0",
        "COOKIE_SECURE": "true",
    }
    result = subprocess.run(
        [
            sys.executable,
            "-c",
            "from main import app; print(app.docs_url, app.redoc_url, app.openapi_url)",
        ],
        cwd=BACKEND_DIR,
        env=env,
        capture_output=True,
        text=True,
        timeout=60,
    )
    assert result.returncode == 0, result.stderr
    return result.stdout.strip().splitlines()[-1]


def test_正式環境不公開API文件():
    # /docs 列出每個端點和欄位，等於把攻擊面的地圖送出去；正式環境的使用者用不到它
    assert app_docs_urls("production") == "None None None"


def test_開發環境有API文件():
    assert app_docs_urls("development") == "/docs /redoc /openapi.json"


def test_設定錯誤時錯誤訊息不含密鑰():
    # 啟動失敗的訊息會進 Render 的 Logs；太短的 JWT_SECRET 一樣是祕密，不能印出來
    with pytest.raises(ValidationError) as exc_info:
        make_settings(environment="development", jwt_secret="short-but-still-a-secret")
    assert "short-but-still-a-secret" not in str(exc_info.value)


def test_沒設ENVIRONMENT時拒絕啟動的訊息先說本機要加哪一行():
    # 最常見的情況是本機的 .env 少了 ENVIRONMENT。照問題清單的第一條（拿掉 COOKIE_SECURE）做還是起不來，
    # 所以提示要放最前面；同時要寫清楚正式環境不能這樣做，不然有人會在 Render 上加 development 讓它過
    with pytest.raises(ValidationError) as exc_info:
        make_settings(cookie_secure=False)
    message = str(exc_info.value)
    first_line = message.split("拒絕啟動：\n", 1)[1].splitlines()[0]
    assert "ENVIRONMENT=development" in first_line
    assert "正式環境" in first_line
