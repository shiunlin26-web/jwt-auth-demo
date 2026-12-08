"""【修正 2026-12】文件跟得上程式：列檔案清單的文件不能漏檔、故障演練的 patch 要套得上、遷移編號要是最新的

文件寫錯不會讓任何東西變紅。2026-12 加了 origin_secret.py、security_headers.py、token_cleanup.py、
ErrorPage.tsx 等檔案，搬家清單（docs/CHAIN.md 附錄 A）沒跟著加：照清單搬，後端 import 不到、起不來；
故障演練的 05.patch 在 client.ts 改過之後套不上。這裡把「新增檔案時要一起改的文件」變成會紅的檢查。

這個檔只檢查本 repo 自己的文件，搬到別的專案時不要搬（附錄 A 有寫）。
"""

import os
import re
import subprocess
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]


def tracked(*paths: str) -> list[str]:
    """git 追蹤的檔案（相對 repo 根目錄）。用 git 而不是掃資料夾：.venv、node_modules、dist 不算。

    :(glob) 讓 * 只比對一層資料夾、** 才是任意層（git 預設的 * 會跨資料夾，backend/*.py 會連 tests/ 都算進去）
    """
    result = subprocess.run(
        ["git", "ls-files", "--", *paths], cwd=REPO, check=True, capture_output=True, text=True
    )
    return result.stdout.split()


def section(path: str, start: str, end: str | None) -> str:
    """文件裡從 start 這個標題到 end 這個標題之前的內容"""
    text = (REPO / path).read_text(encoding="utf-8")
    begin = text.index(start)
    return text[begin : text.index(end, begin) if end else None]


def backticked(text: str) -> set[str]:
    """文件裡用反引號括起來的字（檔名都是這樣寫的）"""
    return set(re.findall(r"`([^`\n]+)`", text))


# ---------- 搬家清單（docs/CHAIN.md 附錄 A）----------

APPENDIX_A = section("docs/CHAIN.md", "## 附錄 A", "## 附錄 B")
# 要搬的、不搬的都要點名：新加的檔一定要有人決定「搬不搬、搬過去改什麼」
INVENTORY = [
    path
    for path in tracked("backend", "frontend", "scripts", ".github")
    if not path.startswith("backend/migrations/versions/")  # 新專案自己產生，附錄 A 有寫不要複製
]


def names_for(path: str) -> set[str]:
    """一個檔在附錄 A 裡可以怎麼寫：完整路徑、去掉 backend/ 或 frontend/ 的路徑、檔名"""
    names = {path, Path(path).name}
    for prefix in ("backend/", "frontend/"):
        if path.startswith(prefix):
            names.add(path.removeprefix(prefix))
    return names


def test_搬家清單點名每一個檔():
    # 路徑算錯、一個檔都沒找到時，下面的檢查會什麼都沒比就過
    assert {"backend/main.py", "frontend/src/main.tsx"} <= set(INVENTORY)
    mentioned = backticked(APPENDIX_A)
    missing = []
    for path in INVENTORY:
        names = names_for(path)
        # 檔名重複的（backend 和 frontend 都有 .env.example、兩個 auth.ts）只寫檔名分不出是哪個，
        # 要寫到能分辨的路徑
        if sum(Path(p).name == Path(path).name for p in INVENTORY) > 1:
            names.discard(Path(path).name)
        if not names & mentioned:
            missing.append(path)
    assert not missing, (
        "docs/CHAIN.md 附錄 A 沒提到這些檔：要搬（搬過去改什麼）還是不搬（為什麼），寫進對應的表\n"
        + "\n".join(missing)
    )


# ---------- README 的專案結構 ----------


def test_README的專案結構列出每個後端模組():
    tree = section("README.md", "## 專案結構", "\n## ")
    modules = [
        path
        for path in tracked(":(glob)backend/*.py", ":(glob)backend/routes/*.py")
        if not path.endswith("__init__.py")
    ]
    assert "backend/main.py" in modules
    missing = [path for path in modules if Path(path).name not in tree]
    assert not missing, f"README.md 的專案結構沒有：{missing}"


# ---------- HANDOFF 的文件地圖 ----------


def test_文件地圖列出每份文件():
    # HANDOFF 第 6 節是「每份文件是什麼、什麼時候看」唯一的一份（AGENTS.md 也這樣說）
    doc_map = section("docs/HANDOFF.md", "## 6. 文件地圖", "## 7.")
    docs = tracked(":(glob)docs/**/*.md", "infra/README.md")
    assert "docs/HANDOFF.md" in docs
    missing = [path for path in docs if path not in doc_map]
    assert not missing, f"docs/HANDOFF.md 第 6 節的文件地圖沒有：{missing}"


# ---------- 故障演練（docs/drills/）----------


def test_故障演練的patch套得上(tmp_path):
    # 改到 patch 碰的那幾行（例如 client.ts），patch 就套不上，學習者照 drills/README.md 做第一步就失敗。
    # 紅了就照新程式重做那個 patch（埋同一個 bug），並確認 LEARNING.md 關卡 20 的症狀與答案還對。
    #
    # 對 commit 過的版本（HEAD）檢查，不看工作目錄：演練時 patch 已經套在工作目錄上，
    # 對工作目錄檢查一定紅，錯誤訊息還會說出 bug 在哪個檔、哪一行。
    # 做法：用一個暫時的 index 讀進 HEAD，git apply --cached 只看 index
    env = {**os.environ, "GIT_INDEX_FILE": str(tmp_path / "index")}
    subprocess.run(["git", "read-tree", "HEAD"], cwd=REPO, env=env, check=True)
    patches = tracked(":(glob)docs/drills/*.patch")
    assert patches
    broken = {}
    for patch in patches:
        result = subprocess.run(
            ["git", "apply", "--cached", "--check", patch],
            cwd=REPO,
            env=env,
            capture_output=True,
            text=True,
        )
        if result.returncode != 0:
            broken[patch] = result.stderr.strip()
    assert not broken, f"套不上的 patch：{broken}"


# ---------- 文件裡的遷移編號 ----------


def test_文件裡的遷移編號跟得上():
    # 帶做、導覽、維運文件會寫「下一個遷移用幾號」和「/api/health 的 migration 會是幾號」。
    # 加了新的遷移，這些就過時了，照著打會和既有的編號撞號（2026-12：0009 被 token_version 用掉之後，
    # COACHING、TOUR 還叫人用 --rev-id 0009 練習，alembic 只發警告、遷移鏈變成循環）。
    # 紅了就把這幾份文件裡的編號改成新的。LEARNING.md 是歷史紀錄（只加註記）；
    # CHAIN.md、PLAN-FULLSTACK.md 講的是新專案（從 0001 開始），都不檢查
    versions = tracked(":(glob)backend/migrations/versions/*.py")
    latest = max(Path(path).name[:4] for path in versions)
    assert latest.isdigit()
    next_id = f"{int(latest) + 1:04d}"
    wrong = []
    for doc in ("docs/TOUR.md", "docs/COACHING.md", "docs/RUNBOOK.md"):
        text = (REPO / doc).read_text(encoding="utf-8")
        wrong += [
            f"{doc}：--rev-id {rev}（下一個是 {next_id}）"
            for rev in re.findall(r"--rev-id (\d{4})", text)
            if rev != next_id
        ]
        wrong += [
            f'{doc}："migration":"{rev}"（最新的是 {latest}）'
            for rev in re.findall(r'"migration":\s*"(\d{4})"', text)
            if rev != latest
        ]
    assert not wrong, "文件裡的遷移編號過時了：\n" + "\n".join(wrong)
