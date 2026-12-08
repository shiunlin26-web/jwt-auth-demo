"""【修正 2026-12】repo 設定檔的規矩：CI workflow、工具設定

這裡不測後端程式，測的是設定有沒有漏、有沒有被改鬆。設定檔寫錯不會有任何東西變紅，
只會在某天「該跑的檢查沒跑」時才發現（例如只改前端的 PR 不跑 e2e）。
放在後端的 pytest 是因為它每個 PR 都跑（ci.yml），和前端用 vercel.test.ts 檢查 vercel.json 是同一個做法。
"""

from pathlib import Path
from typing import Any

import yaml

REPO = Path(__file__).resolve().parents[2]
WORKFLOW_DIR = REPO / ".github" / "workflows"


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
