# Dec 4: Rhythm Ride tutorial pattern, on the branch `tutorial-dec4` ONLY (main is the submitted game).
# Create/switch branch, commit, merge GitHub main, syntax check, tests, screenshots, push the branch.
# Progress: tests/tut-steps.txt. No force, no reset, no rebase.
$root = Split-Path $PSScriptRoot -Parent
Set-Location $root
$sd = 'safe.directory=' + ($root -replace '\\', '/')
$out = Join-Path $root 'tests\tut-steps.txt'
function Log($s) { $s | Out-File -Append $out -Encoding utf8 }
function Git($a) { (cmd /c "git -c $sd $a 2>&1" | Out-String).Trim() }
"tutorial-dec4 at $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')" | Out-File $out -Encoding utf8
$files = 'src/main.js src/game/config.js src/game/rhythm.js src/game/rhythm-game.js src/game/rhythm-render.js tests/ride-logic.test.js tests/ptut.ps1 docs/PROGRESS.md'

$here = Git 'rev-parse --abbrev-ref HEAD'
Log "on branch: $here"
if ($here -ne 'tutorial-dec4') {
  if (Git 'branch --list tutorial-dec4') { Log (Git 'checkout tutorial-dec4') } else { Log (Git 'checkout -b tutorial-dec4') }
}
if ((Git 'rev-parse --abbrev-ref HEAD') -ne 'tutorial-dec4') { Log 'COULD NOT SWITCH to tutorial-dec4: nothing committed.'; Log 'END'; exit 1 }
Log 'step: commit'
Log (Git "add -- $files")
Log (Git 'commit -m "Rhythm Ride tutorial: fixed slow pattern (corners x4, x2, x1, alternating toes and heels, then a mix) on the beat with real rests; next corner named a beat before it lights; only that floorboard lit; misses never count"')
Log (Git 'fetch origin')
$m = cmd /c "git -c $sd merge --no-edit origin/main 2>&1"; $mc = $LASTEXITCODE
Log "merge exit: $mc"; Log (($m | Out-String).Trim())
if ($mc -ne 0) { Log 'MERGE FAILED: not pushed.'; Log 'END'; exit 1 }
foreach ($f in 'src/main.js', 'src/game/config.js', 'src/game/rhythm.js', 'src/game/rhythm-game.js', 'src/game/rhythm-render.js') {
  $c = (cmd /c "node --check $f 2>&1" | Out-String).Trim(); if ($LASTEXITCODE -ne 0) { Log "SYNTAX ERROR in ${f}: $c"; Log 'END'; exit 1 }
}
Log 'syntax ok'
cmd /c "node tests\ride-logic.test.js > tests\tut-test.txt 2>&1"; $tc = $LASTEXITCODE
Log ("tests exit: $tc " + ((Get-Content tests\tut-test.txt | Select-String 'passed,') -join ''))
Get-Content tests\tut-test.txt | Select-String '^FAIL' | ForEach-Object { Log $_.Line }
if ($tc -ne 0) { Log 'TESTS FAILED: not pushed.'; Log 'END'; exit 1 }
$edge = "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe"
if (-not (Test-Path $edge)) { $edge = "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe" }
$dir = Join-Path $root 'docs\review\dec4'
New-Item -ItemType Directory -Force -Path $dir | Out-Null
$page = 'file:///' + ($root -replace '\\', '/') + '/index.html?review=rhythm-tutorial'
foreach ($b in 4000, 5000, 7000) {
  $file = Join-Path $dir "rr-tutorial-$b-1920x1080.png"
  Start-Process -FilePath $edge -ArgumentList @('--headless=new', '--disable-gpu', '--hide-scrollbars', '--mute-audio', "--user-data-dir=$env:TEMP\spirit-town-edge-tut", '--window-size=1920,1080', "--virtual-time-budget=$b", "--screenshot=$file", $page) -NoNewWindow -Wait
  Log ("  shot ${b}: " + (Test-Path $file))
}
Log (Git 'add -- docs/review/dec4 tests/tut-test.txt')
Log (Git 'commit -m "Rhythm Ride tutorial screenshots"')
Log (Git 'push -u origin tutorial-dec4')
Log (Git 'log --oneline -3')
Log 'END'
