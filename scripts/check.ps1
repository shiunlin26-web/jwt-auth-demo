<#
【工具】推之前的本機檢查（Windows 版；Mac / Linux 用 check.sh）

AGENTS.md「推之前本機跑」的指令一次跑完，最後印一張表：哪個過、哪個沒過。
和 CI（.github/workflows/ci.yml）跑的是同一套，本機先過，CI 就不會為了格式或 lint 紅一輪。
格式化是「直接改好」（ruff format、npm run format），所以跑完要看一下 git diff、一起 commit。
一個沒過不會停：全部跑完再看表，一次知道要修哪幾個。
pytest 需要 backend\.env 的 TEST_DATABASE_URL（setup.ps1 會建）。

    powershell -ExecutionPolicy Bypass -File scripts\check.ps1
#>
$root = Split-Path -Parent $PSScriptRoot
$results = @()
$failed = $false

# 在 $dir 裡跑 $cmd，用結束碼判斷過了沒（npm、uv、node 失敗時結束碼不是 0）
function Step($name, $dir, [scriptblock]$cmd) {
    Write-Host "==> $name"
    Push-Location (Join-Path $root $dir)
    try {
        & $cmd
        $ok = ($LASTEXITCODE -eq 0)
    } catch {
        Write-Host $_ -ForegroundColor Red
        $ok = $false
    } finally {
        Pop-Location
    }
    if ($ok) {
        $script:results += "  OK    $name"
    } else {
        $script:results += "  沒過  $name"
        $script:failed = $true
    }
}

Step "ruff format" "backend"  { uv run ruff format . }
Step "ruff check"  "backend"  { uv run ruff check . }
Step "pyright"     "backend"  { uv run pyright }
Step "pytest"      "backend"  { uv run pytest -q }
Step "prettier"    "frontend" { npm run format }
Step "eslint"      "frontend" { npm run lint }
Step "typecheck"   "frontend" { npm run typecheck }
Step "vitest"      "frontend" { npm test }
Step "build"       "frontend" { npm run build }
Step "hook 的測試" "."        { node --test ".claude/hooks/tests/*.test.mjs" }

Write-Host ""
Write-Host "==> 結果"
foreach ($line in $results) {
    if ($line -like "*OK*") { Write-Host $line -ForegroundColor Green } else { Write-Host $line -ForegroundColor Red }
}
if ($failed) {
    Write-Host "有沒過的，往上捲找那一段的輸出；修好再跑一次。"
    exit 1
}
Write-Host "全部通過。記得 git diff 看一下格式化有沒有改到檔案，有的話一起 commit。"
