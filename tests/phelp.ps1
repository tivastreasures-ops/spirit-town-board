# Dec 4: board help pairing step uses Win + R devicepairingwizard (matches the README).
# Commit on fixes-dec4, merge GitHub main, syntax check, tests, push branch, then push to main (fast-forward only).
# Progress: tests/help-steps.txt. No force, no reset, no rebase.
$root = Split-Path $PSScriptRoot -Parent
Set-Location $root
$sd = 'safe.directory=' + ($root -replace '\\', '/')
$out = Join-Path $root 'tests\help-steps.txt'
function Log($s) { $s | Out-File -Append $out -Encoding utf8 }
function Git($a) { (cmd /c "git -c $sd $a 2>&1" | Out-String).Trim() }
"help fix at $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')" | Out-File $out -Encoding utf8
if ((Git 'rev-parse --abbrev-ref HEAD') -ne 'fixes-dec4') { Log 'NOT on fixes-dec4: nothing pushed.'; Log 'END'; exit 1 }
Log (Git 'add -- index.html docs/PROGRESS.md tests/phelp.ps1')
Log (Git 'commit -m "Board help: pair with Win + R devicepairingwizard (the normal Bluetooth screen asks for a PIN and fails), same as the README"')
Log (Git 'fetch origin')
$m = cmd /c "git -c $sd merge --no-edit origin/main 2>&1"; $mc = $LASTEXITCODE
Log "merge exit: $mc"; Log (($m | Out-String).Trim())
if ($mc -ne 0) { Log 'MERGE FAILED: not pushed.'; Log 'END'; exit 1 }
foreach ($f in 'src/main.js', 'src/game/render.js', 'src/game/config.js') {
  $c = (cmd /c "node --check $f 2>&1" | Out-String).Trim(); if ($LASTEXITCODE -ne 0) { Log "SYNTAX ERROR in ${f}: $c"; Log 'END'; exit 1 }
}
node tests\ride-logic.test.js > tests\help-test.txt 2>&1; $tc = $LASTEXITCODE
Log ("tests exit: $tc " + ((Get-Content tests\help-test.txt | Select-String 'passed,') -join ''))
Get-Content tests\help-test.txt | Select-String '^FAIL' | ForEach-Object { Log $_.Line }
if ($tc -ne 0) { Log 'TESTS FAILED: main NOT touched.'; Log 'END'; exit 1 }
Log (Git 'push origin fixes-dec4')
$p = cmd /c "git -c $sd push origin HEAD:main 2>&1"; $pc = $LASTEXITCODE
Log "push main exit: $pc"; Log (($p | Out-String).Trim())
Log (Git 'log --oneline -2')
Log 'END'
