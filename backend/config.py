"""【關卡 2】集中管理所有設定

原本設定散落在各檔案：database.py、security.py 各自 load_dotenv() + os.getenv()，
CORS 網址、cookie 的 secure 直接寫死在程式碼裡。

現在全部集中在這裡，好處是：
1. 一眼看到這個專案有哪些設定、預設值是什麼
2. 型別自動轉換：.env 裡都是字串，這裡會自動轉成 int、bool
3. 啟動時就檢查：必填的沒填、格式不對，後端直接起不來（fail fast），
   不會等到有人登入時才爆 500
"""

from pathlib import Path
from typing import Literal, Self

from pydantic import AliasChoices, Field, SecretStr, field_validator, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    # 告訴 pydantic-settings 去讀 backend/.env
    # （用 config.py 所在的資料夾定位，不管從哪個目錄啟動 uvicorn 都找得到）
    # 欄位名稱不分大小寫：.env 裡寫 JWT_SECRET，這裡用 jwt_secret 就能對上
    model_config = SettingsConfigDict(
        env_file=Path(__file__).parent / ".env",
        extra="ignore",  # .env 裡有這裡沒定義的變數時忽略，不要報錯
        # 【修正 2026-12】設定錯誤時，錯誤訊息不要附上輸入值。不然 JWT_SECRET 太短、DATABASE_URL 格式錯時，
        # 密鑰或資料庫密碼會跟著錯誤訊息印進 Render 的 Logs（log 會被保存、也可能被別人看到）
        hide_input_in_errors=True,
    )

    # ---- 必填（沒有預設值，.env 沒填就啟動失敗）----
    database_url: str
    # HS256 建議金鑰至少 32 bytes，太短容易被暴力破解（PyJWT 也會警告）
    jwt_secret: str = Field(min_length=32)

    # 【修正 2026-12】跑在哪裡。沒設就當成 production：預設要是安全的那一邊（fail closed）。
    # 反過來（預設 development）的話，搬到新平台忘了設，正式網站就會默默用開發用的設定：
    # cookie 沒有 Secure、/docs 公開、頻率限制把所有人算成同一個 IP，而且不會有任何錯誤訊息。
    # 本機、CI、compose、k8s（kind）明確設 development；production 的檢查在最下面的 _check_production
    environment: Literal["development", "production"] = "production"

    # ---- 選填（有預設值）----
    # 【修正 2026-12】只收 HMAC（共用一把 JWT_SECRET 的演算法）。以前是任意字串：
    # 填 none 等於不簽章；填 RS256 要公私鑰，這裡沒有，第一次簽 token 才 500
    jwt_algorithm: Literal["HS256", "HS384", "HS512"] = "HS256"
    jwt_expire_minutes: int = 30
    # 【修正 2026-12】access token 的 iss（誰簽的）與 aud（給誰用的），驗證時兩個都要對（security.py）。
    # 現在只有一種 token，看起來多餘；它防的是之後：同一把 JWT_SECRET 若也拿來簽別種 token
    # （例如忘記密碼的重設連結，aud 會是別的值），那種 token 不能被當成 access token 用。
    # 搬到別的專案時改成那個專案的名字；同一把密鑰的正式與測試環境也可以用不同的 iss 分開
    jwt_issuer: str = "jwt-auth-demo"
    jwt_audience: str = "jwt-auth-demo-api"
    refresh_token_expire_days: int = 7

    # 允許哪些前端網址呼叫 API，多個用逗號分隔
    cors_origins: str = "http://localhost:5173"

    # refresh token cookie 是否只在 HTTPS 傳送。本機是 http 要 False，正式環境一定 True。
    # 【修正 2026-12】沒設時跟著 environment 走（_check_production）；正式環境設成 false 會拒絕啟動
    cookie_secure: bool = False

    # 【關卡 4】跑測試用的資料庫。測試會清空資料表，所以一定要和 DATABASE_URL 不同！
    # 只有跑 pytest 才需要，平常啟動後端不用設定
    test_database_url: str | None = None

    # 是否把每一句 SQL 印在 terminal。學習時可以打開看，平常關掉（會印出 token 雜湊等敏感資料）
    db_echo: bool = False

    # ---- 【關卡 11】維護相關 ----
    # log 等級：DEBUG / INFO / WARNING / ERROR
    log_level: str = "INFO"
    # log 要不要輸出成 JSON（一行一筆、機器好讀）。本機看文字比較舒服，正式環境用 JSON
    log_json: bool = False
    # Sentry 的 DSN（錯誤追蹤服務給你的網址）。沒設定就不啟用，本機通常不設
    sentry_dsn: str | None = None
    # 目前跑的是哪個 commit。Render 會自動注入 RENDER_GIT_COMMIT，/api/health 會回傳它，
    # 讓你一眼確認「線上跑的是不是我剛推的那版」
    app_version: str | None = Field(
        default=None, validation_alias=AliasChoices("APP_VERSION", "RENDER_GIT_COMMIT")
    )
    # 是否開放除錯用的端點（例如故意丟例外測 Sentry）。正式環境平常關閉，要演練時再暫時打開
    enable_debug_endpoints: bool = False

    # ---- 【關卡 22】可觀測性 ----
    # 是否開放 /metrics 給 Prometheus 抓。預設關；compose 裡打開（infra/compose.yaml）。
    # /metrics 不在 /api 底下，Vercel 不會轉發，線上就算打開外面也打不到
    metrics_enabled: bool = False
    # 追蹤要送去哪（OTLP/HTTP 端點，例如 http://otel-collector:4318）。沒設就不啟用追蹤（tracing.py）。
    # 名字刻意和 OpenTelemetry SDK 讀的環境變數一樣，SDK 自己也會讀它
    otel_exporter_otlp_endpoint: str | None = None

    # ---- 【關卡 24】outbox 與訊息 ----
    # Kafka（或 Redpanda）的位址，例如 redpanda:9092。沒設就不用 Kafka：worker 把事件印到 log（outbox.py）
    kafka_bootstrap_servers: str | None = None
    # worker 沒事做時每隔幾秒再撿一次
    outbox_poll_seconds: float = 5
    # 【關卡 24-C】worker 怎麼跑：off = 不在 web 程序裡跑（compose、k8s 用獨立的 worker 服務）；
    # inline = 在 web 程序裡當背景 task 跑（Render 免費方案開不了第二個服務，render.yaml 設這個）
    outbox_worker: Literal["off", "inline"] = "off"
    # 【修正 2026-12】web 程序裡定期清掉所有人過期的 refresh token（token_cleanup.py）。
    # 測試關掉（conftest.py）：測試跑 lifespan 時不該去碰 DATABASE_URL 那個資料庫
    refresh_token_cleanup: bool = True
    # 【關卡 24-C】示範站的帳號數上限：到了註冊回 503，沒設就不限制。公開的示範站怕人灌帳號把免費方案的儲存用光
    max_users: int | None = None

    # 【關卡 17】登入與註冊的頻率限制（slowapi 的格式："10/minute"、"100/hour"）
    rate_limit_enabled: bool = True
    auth_rate_limit: str = "10/minute"
    # 【修正 2026-12】每個帳號的登入「失敗」上限，跟 IP 無關（見 rate_limit.py 的 reserve_login_attempt）。
    # OWASP 測試指南：一般門檻是 5～10 次。10 次是給常打錯字的人留空間；
    # 換算一個帳號一小時最多被猜 40 次，比 OWASP ASVS 4.0 2.2.1 的「每小時不超過 100 次」嚴
    login_failure_limit: str = "10/15 minutes"
    # 前面有幾層可信的代理（決定從 X-Forwarded-For 的哪一段取客戶端 IP，見 rate_limit.py）。
    # 本機 0；只有 Render 1；Vercel + Render 2（render.yaml 設 2）。
    # 【修正 2026-12】正式環境一定要明確設定（設 0 也算），見 _check_production
    trusted_proxy_hops: int = Field(default=0, ge=0)
    # 【修正 2026-12（C5）】Vercel 轉發時帶的秘密標頭（x-origin-secret，frontend/vercel.json 的 routes）。
    # 設了之後，沒帶或帶錯的請求回 403：別人不能跳過 Vercel 直接打 Render、自己填 X-Forwarded-For 繞過上面的
    # 每個 IP 上限（origin_secret.py）。沒設＝不檢查（本機、CI、compose）。
    # 至少 32 字：用 openssl rand -hex 32 產生（64 字），不要自己想。SecretStr：印出來是 **********，不會進 log
    origin_secret: SecretStr | None = Field(default=None, min_length=32)
    # 換秘密時放舊的那組，兩組都收，換的過程網站不中斷（RUNBOOK.md 4.1「換秘密」）。換完清掉
    origin_secret_previous: SecretStr | None = Field(default=None, min_length=32)
    # false＝只觀察：不對的請求照常放行，回應加上 x-origin-secret-check 標頭說明結果（像 CSP 的 Report-Only）。
    # 第一次啟用時先設 false，經過 Vercel 打一次、確認這個標頭是 ok，再拿掉這個設定（預設 true＝真的擋）。
    # 不要靠 log 確認：同一類每分鐘只記一次，掃描器先打的話，自己的請求可能不會被記（RUNBOOK.md 4.1 第 5 步）
    # 2026-12-08 第一次啟用直接擋，Vercel 沒帶對秘密，網站停了十幾分鐘（RUNBOOK.md 4.1）
    origin_secret_enforce: bool = True

    @field_validator("origin_secret", "origin_secret_previous", mode="before")
    @classmethod
    def _strip_secret(cls, value: object) -> object:
        """【修正 2026-12（C5）】拿掉頭尾的空白和換行，再檢查長度。

        在 Render 的 Environment 貼值時很容易多帶一個換行；留著的話每個請求都比對失敗，整個網站 403
        """
        return value.strip() if isinstance(value, str) else value

    @property
    def cors_origin_list(self) -> list[str]:
        """把 "a,b,c" 轉成 ["a", "b", "c"]"""
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]

    @property
    def is_production(self) -> bool:
        return self.environment == "production"

    @model_validator(mode="after")
    def _check_production(self) -> Self:
        """【修正 2026-12】正式環境漏設或設錯，啟動時就擋下來，不要上線後才發現

        model_fields_set 是「有明確給值的欄位」，環境變數、.env、建構參數都算（給 0 或 false 也算）。
        用它分辨「沒設」和「設成跟預設一樣的值」。
        Render 部署時新版起不來，舊版會繼續服務，網站不會壞；錯誤訊息在 Render 的 Logs。
        """
        if "cookie_secure" not in self.model_fields_set:
            self.cookie_secure = self.is_production
        if not self.is_production:
            return self

        problems = []
        if not self.cookie_secure:
            problems.append(
                "COOKIE_SECURE=false：正式環境是 https，cookie 一定要加 Secure，拿掉這個設定即可"
            )
        if "trusted_proxy_hops" not in self.model_fields_set:
            problems.append(
                "TRUSTED_PROXY_HOPS 沒設：前面有幾層代理就設幾（只有 Render 1、Vercel + Render 2、沒有代理 0），"
                "說明見 rate_limit.py"
            )
        if problems:
            # environment 也沒設的話，多半是本機的 .env 少了這行。提示放最前面：照下面第一條
            # （拿掉 COOKIE_SECURE）做還是起不來。也要寫明正式環境不能這樣做，免得有人在 Render 加 development 讓它過
            hint = (
                ""
                if "environment" in self.model_fields_set
                else "ENVIRONMENT 沒設，所以當成 production。本機開發：在 backend/.env 加一行 "
                "ENVIRONMENT=development 就好，下面不用改；正式環境：照下面每一條改，不要設 development\n"
            )
            raise ValueError(
                "正式環境的設定不安全，拒絕啟動：\n" + hint + "- " + "\n- ".join(problems)
            )
        return self


# 整個專案共用這一個 settings 物件：from config import settings
# 建立的當下就會讀 .env 並驗證，有錯就直接丟例外 → 後端啟動失敗
# pyright 看不懂 pydantic-settings「必填欄位從環境變數來」的魔法，會以為少傳參數，這一行關掉它的檢查
settings = Settings()  # pyright: ignore[reportCallIssue]
