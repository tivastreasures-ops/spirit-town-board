# Dec 4: README note that the two moons are on purpose. Commit on fixes-dec4, push branch and main (fast-forward only).
# Progress: tests/moon-steps.txt. No force, no reset, no rebase.
$root = Split-Path $PSScriptRoot -Parent
Set-Location $root
$sd = 'safe.directory=' + ($root -replace '\\', '/')
$out = Join-Path $root 'tests\moon-steps.txt'
function Log($s) { $s | Out-File -Append $out -Encoding utf8 }
function Git($a) { (cmd /c "git -c $sd $a 2>&1" | Out-String).Trim() }
"moon note at $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')" | Out-File $out -Encoding utf8
if ((Git 'rev-parse --abbrev-ref HEAD') -ne 'fixes-dec4') { Log 'NOT on fixes-dec4: nothing pushed.'; Log 'END'; exit 1 }
Log (Git 'add -- README.md docs/PROGRESS.md tests/pmoon.ps1')
Log (Git 'commit -m "README: the two moons on the waterfall route are on purpose (one from each world)"')
Log (Git 'fetch origin')
$m = cmd /c "git -c $sd merge --no-edit origin/main 2>&1"; $mc = $LASTEXITCODE
Log "merge exit: $mc"; Log (($m | Out-String).Trim())
if ($mc -ne 0) { Log 'MERGE FAILED: not pushed.'; Log 'END'; exit 1 }
node tests\ride-logic.test.js > tests\moon-test.txt 2>&1; $tc = $LASTEXITCODE
Log ("tests exit: $tc " + ((Get-Content tests\moon-test.txt | Select-String 'passed,') -join ''))
if ($tc -ne 0) { Log 'TESTS FAILED: main NOT touched.'; Log 'END'; exit 1 }
Log (Git 'push origin fixes-dec4')
$p = cmd /c "git -c $sd push origin HEAD:main 2>&1"; $pc = $LASTEXITCODE
Log "push main exit: $pc"; Log (($p | Out-String).Trim())
Log (Git 'log --oneline -1')
Log 'END'
