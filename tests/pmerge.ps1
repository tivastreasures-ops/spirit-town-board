# Dec 4: merge fixes-dec4 into main (Director: "merge the game").
# Commits the last edits on fixes-dec4, merges GitHub's main into it, syntax check, tests, one side-view
# screenshot, pushes the branch, then pushes the same commit to main (a fast-forward). No force, no reset, no rebase.
# Progress: tests/merge-steps.txt
$root = Split-Path $PSScriptRoot -Parent
Set-Location $root
$sd = 'safe.directory=' + ($root -replace '\\', '/')
$out = Join-Path $root 'tests\merge-steps.txt'
function Log($s) { $s | Out-File -Append $out -Encoding utf8 }
function Git($a) { (cmd /c "git -c $sd $a 2>&1" | Out-String).Trim() }
"merge to main at $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')" | Out-File $out -Encoding utf8
$files = 'index.html src/game/render.js docs/PROGRESS.md tests/pmerge.ps1'

$here = Git 'rev-parse --abbrev-ref HEAD'
Log "on branch: $here"
if ($here -ne 'fixes-dec4') { Log (Git 'checkout fixes-dec4') }
if ((Git 'rev-parse --abbrev-ref HEAD') -ne 'fixes-dec4') { Log 'COULD NOT SWITCH to fixes-dec4: nothing pushed.'; Log 'END'; exit 1 }

Log 'step: commit'
Log (Git "add -- $files")
Log (Git 'commit -m "Board help: name the board Nintendo RVL-WBC-01 (was the Wii Remote number RVL-CNT-01); side view: dark ground under the rail strip"')
Log 'step: merge GitHub main'
Log (Git 'fetch origin')
$m = cmd /c "git -c $sd merge --no-edit origin/main 2>&1"; $mc = $LASTEXITCODE
Log "merge exit: $mc"; Log (($m | Out-String).Trim())
if ($mc -ne 0) { Log 'MERGE FAILED: not pushed. Nothing was reset.'; Log 'END'; exit 1 }
Log 'step: syntax check'
foreach ($f in 'src/main.js', 'src/game/render.js', 'src/game/ride.js', 'src/game/assets.js', 'src/game/config.js', 'src/input/board.js', 'src/input/rhythm-pads.js', 'src/ui/board-lab.js', 'src/ui/story.js', 'src/ui/station.js') {
  $c = (cmd /c "node --check $f 2>&1" | Out-String).Trim(); if ($LASTEXITCODE -ne 0) { Log "SYNTAX ERROR in ${f}: $c"; Log 'not pushed.'; Log 'END'; exit 1 }
}
Log 'syntax ok'
Log 'step: tests'
node tests\ride-logic.test.js > tests\merge-test.txt 2>&1; $tc = $LASTEXITCODE
Log ("tests exit: $tc " + ((Get-Content tests\merge-test.txt | Select-String 'passed,') -join ''))
Get-Content tests\merge-test.txt | Select-String '^FAIL' | ForEach-Object { Log $_.Line }
if ($tc -ne 0) { Log 'TESTS FAILED: main NOT touched.'; Log 'END'; exit 1 }

Log 'step: side-view screenshot'
$edge = "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe"
if (-not (Test-Path $edge)) { $edge = "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe" }
$file = Join-Path $root 'docs\review\dec4\side-view-1920x1080.png'
$page = 'file:///' + ($root -replace '\\', '/') + '/index.html?review=side'
Start-Process -FilePath $edge -ArgumentList @('--headless=new', '--disable-gpu', '--hide-scrollbars', '--mute-audio', "--user-data-dir=$env:TEMP\spirit-town-edge-merge", '--window-size=1920,1080', '--virtual-time-budget=9000', "--screenshot=$file", $page) -NoNewWindow -Wait
Log ("  side-view: " + (Test-Path $file))
Log (Git 'add -- docs/review/dec4/side-view-1920x1080.png tests/merge-test.txt')
Log (Git 'commit -m "Side-view screenshot after the ground fill"')

Log 'step: push the branch'
Log (Git 'push origin fixes-dec4')
Log 'step: push to main (fast-forward only)'
$p = cmd /c "git -c $sd push origin HEAD:main 2>&1"; $pc = $LASTEXITCODE
Log "push main exit: $pc"; Log (($p | Out-String).Trim())
if ($pc -ne 0) { Log 'PUSH TO MAIN REFUSED (main moved?). Nothing forced. Run this script again.' }
Log (Git 'log --oneline -3')
Log 'END'
