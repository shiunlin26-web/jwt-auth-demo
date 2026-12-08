"""【修正 2026-12】repo 設定檔的規矩：CI workflow、工具設定

這裡不測後端程式，測的是設定有沒有漏、有沒有被改鬆。設定檔寫錯不會有任何東西變紅，
只會在某天「該跑的檢查沒跑」時才發現（例如只改前端的 PR 不跑 e2e）。
放在後端的 pytest 是因為它每個 PR 都跑（ci.yml），和前端用 vercel.test.ts 檢查 vercel.json 是同一個做法。
"""

import re
import tomllib
from collections.abc import Iterator
from pathlib import Path
from typing import Any

import pytest
import yaml

REPO = Path(__file__).resolve().parents[2]
WORKFLOW_DIR = REPO / ".github" / "workflows"
WORKFLOWS = sorted(path.name for path in WORKFLOW_DIR.glob("*.yml"))


def load_workflow(name: str) -> dict[Any, Any]:
    return yaml.safe_load((WORKFLOW_DIR / name).read_text(encoding="utf-8"))


def triggers(workflow: dict[Any, Any]) -> dict[str, Any]:
    # PyYAML 照 YAML 1.1 把 on 讀成布林值 True（GitHub 讀成字串 "on"），兩個都找
    on = workflow.get("on", workflow.get(True))
    assert isinstance(on, dict), "workflow 沒有 on:（或不是物件的寫法）"
    return on


# ---------- B3：只改前端程式的 PR 也要跑 e2e ----------


def test_infra_只改前端程式的PR也要跑e2e():
    # e2e（infra.yml 的 e2e job）測的就是 frontend/src 的程式：登入、換票、兩個分頁、CSP 底下跑不跑得動。
    # paths 沒有它的話，改攔截器、守門員的 PR 都不會跑 e2e
    paths = triggers(load_workflow("infra.yml"))["pull_request"]["paths"]
    assert "frontend/src/**" in paths


@pytest.mark.parametrize(
    "path", ["frontend/index.html", "frontend/public/**", "frontend/tsconfig*.json"]
)
def test_infra_只改前端設定的PR也要跑e2e(path):
    # 【修正 2026-12】正式 build 會用到、e2e 會測到，但不在 frontend/src 裡的檔：
    # index.html（加一段 inline script，正式環境的 CSP 會擋，只有 security-headers.spec.ts 抓得到）、
    # public/（靜態檔）、tsconfig（改了可能 build 不過或行為變）。原本只改這些的 PR 不跑 e2e
    paths = triggers(load_workflow("infra.yml"))["pull_request"]["paths"]
    assert path in paths


# ---------- C8：workflow 的權限與 action 的版本 ----------


def test_找得到workflow():
    # 下面的測試對每個 workflow 各跑一次；一個都沒找到（例如路徑算錯）時它們會全部「沒跑」而不是紅
    assert {"ci.yml", "infra.yml"} <= set(WORKFLOWS)


@pytest.mark.parametrize("name", WORKFLOWS)
def test_每個workflow都寫明權限(name):
    # 沒寫 permissions:，GITHUB_TOKEN 的權限看 repo 設定的預設值（舊 repo 預設是可以寫）。
    # 任何一步被攻破（例如某個 action 被換成惡意版本），拿到的 token 就能推 commit、改 release。
    # 寫在最上層：之後新加的 job 也是最小權限，要多的那個 job 自己加
    workflow = load_workflow(name)
    assert "permissions" in workflow, f"{name} 最上層沒有 permissions:"
    assert workflow["permissions"] not in ("write-all", None), (
        f"{name} 的 permissions 不能是 write-all 或空的"
    )


def action_refs(node: Any) -> Iterator[str]:
    """workflow 裡所有 uses: 的值（steps 的 action、呼叫別的 workflow 的 job 都算）"""
    if isinstance(node, dict):
        for key, value in node.items():
            if key == "uses" and isinstance(value, str):
                yield value
            else:
                yield from action_refs(value)
    elif isinstance(node, list):
        for item in node:
            yield from action_refs(item)


@pytest.mark.parametrize("name", WORKFLOWS)
def test_action用commit_SHA釘住(name):
    # 版本標籤（@v7）是可以被移動的：action 的維護者（或偷到他帳號的人）把 v7 指到別的 commit，
    # 下次 CI 就跑新的程式，這邊什麼都沒改。commit SHA 改不了。
    # 後面的註解寫版本號，給人看、也讓 Dependabot 升級時一起改
    text = (WORKFLOW_DIR / name).read_text(encoding="utf-8")
    for ref in action_refs(load_workflow(name)):
        if ref.startswith(("./", "docker://")):
            continue  # 同一個 repo 裡的 action、Docker image 不在這條規則裡
        assert re.fullmatch(r"[\w.-]+/[\w./-]+@[0-9a-f]{40}", ref), (
            f"{name}：{ref} 要用 40 字元的 commit SHA 釘"
        )
        for line in text.splitlines():
            if ref in line:
                assert re.search(r"@[0-9a-f]{40}\s+#\s*v\d", line), (
                    f"{name}：{ref} 後面要用註解寫版本號"
                )


# ---------- C9：ruff 檢查的是哪一版 Python ----------


def test_ruff的目標版本跟著requires_python():
    # ruff 的 UP 規則（用新版語法）和某些檢查看 target-version 決定。寫 py310 的話，3.11 以後的寫法
    # （例如 datetime.UTC、except*）它不會建議，3.13 才有的東西也可能被當成錯。
    # ruff 沒寫 target-version 時自己讀 [project] 的 requires-python，所以最好的寫法是不寫，只留一個地方
    pyproject = tomllib.loads((REPO / "backend" / "pyproject.toml").read_text(encoding="utf-8"))
    minimum = pyproject["project"]["requires-python"].removeprefix(">=")  # "3.13"
    target = pyproject["tool"]["ruff"].get("target-version")
    assert target in (None, "py" + minimum.replace(".", "")), (
        f"ruff 的 target-version 是 {target}，requires-python 是 >={minimum}"
    )


# ---------- 【工具】推之前的本機檢查（scripts/check.ps1、check.sh） ----------

# AGENTS.md「推之前本機跑」的每一個指令，加上 hook 的測試。兩支腳本都要跑到，漏一個就和 CI 不一樣
CHECK_COMMANDS = [
    "uv run ruff format .",
    "uv run ruff check .",
    "uv run pyright",
    "uv run pytest -q",
    "npm run format",
    "npm run lint",
    "npm run typecheck",
    "npm test",
    "npm run build",
    'node --test ".claude/hooks/tests/*.test.mjs"',
]


@pytest.mark.parametrize("name", ["check.ps1", "check.sh"])
def test_推之前的檢查腳本跑齊AGENTS列的指令(name):
    text = (REPO / "scripts" / name).read_text(encoding="utf-8-sig")
    for command in CHECK_COMMANDS:
        assert command in text, f"scripts/{name} 少了 {command}"
    agents = (REPO / "AGENTS.md").read_text(encoding="utf-8")
    assert f"scripts{'\\' if name.endswith('.ps1') else '/'}{name}" in agents, (
        f"AGENTS.md 的常用指令沒寫 {name}"
    )


def test_ps1有BOM():
    # Windows PowerShell 5.1 讀沒有 BOM 的 UTF-8 檔，中文會變亂碼（doctor.ps1、setup.ps1 也有 BOM）
    assert (REPO / "scripts" / "check.ps1").read_bytes().startswith(b"\xef\xbb\xbf")
