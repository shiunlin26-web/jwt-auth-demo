#!/usr/bin/env bash
# 【工具】推之前的本機檢查（Mac / Linux 版；Windows 用 check.ps1）
#
# AGENTS.md「推之前本機跑」的指令一次跑完，最後印一張表：哪個過、哪個沒過。
# 和 CI（.github/workflows/ci.yml）跑的是同一套，本機先過，CI 就不會為了格式或 lint 紅一輪。
# 格式化是「直接改好」（ruff format、npm run format），所以跑完要看一下 git diff、一起 commit。
# 一個沒過不會停：全部跑完再看表，一次知道要修哪幾個。
# pytest 需要 backend/.env 的 TEST_DATABASE_URL（setup.sh 會建）。
#
#     bash scripts/check.sh
set -u
cd "$(dirname "$0")/.."

results=()
failed=0

# 用法：step 名稱 資料夾 指令...
step() {
  local name="$1" dir="$2"
  shift 2
  echo "==> $name"
  if (cd "$dir" && "$@"); then
    results+=("  OK    $name")
  else
    results+=("  沒過  $name")
    failed=1
  fi
}

step "ruff format"    backend  uv run ruff format .
step "ruff check"     backend  uv run ruff check .
step "pyright"        backend  uv run pyright
step "pytest"         backend  uv run pytest -q
step "prettier"       frontend npm run format
step "eslint"         frontend npm run lint
step "typecheck"      frontend npm run typecheck
step "vitest"         frontend npm test
step "build"          frontend npm run build
step "hook 的測試"    .        node --test ".claude/hooks/tests/*.test.mjs"

echo
echo "==> 結果"
printf '%s\n' "${results[@]}"
if [ "$failed" -ne 0 ]; then
  echo "有沒過的，往上捲找那一段的輸出；修好再跑一次。"
  exit 1
fi
echo "全部通過。記得 git diff 看一下格式化有沒有改到檔案，有的話一起 commit。"
