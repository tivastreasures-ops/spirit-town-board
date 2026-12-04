# Plan part E: commits the layout rebuild to the branch `layout-rebuild` (NOT main), merges GitHub's main into it,
# runs the tests, takes the layout screenshots (docs/review/layout/, 3 sizes), and pushes the branch.
# main and the live site are not touched. The working copy stays on layout-rebuild afterwards.
# Progress: tests/branch-steps.txt. No force, no reset, no rebase.
$root = Split-Path $PSScriptRoot -Parent
Set-Location $root
$sd = 'safe.directory=' + ($root -replace '\\', '/')
$out = Join-Path $root 'tests\branch-steps.txt'
function Log($s) { $s | Out-File -Append $out -Encoding utf8 }
function Git($a) { (cmd /c "git -c $sd $a 2>&1" | Out-String).Trim() }
"branch push at $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')" | Out-File $out -Encoding utf8
$files = 'index.html styles.css src/main.js src/game/config.js src/game/render.js src/game/assets.js src/game/ride.js src/game/unlock.js src/game/audio.js src/ui/story.js src/ui/station.js tests/ride-logic.test.js tests/pe.ps1 tools/layout-shots.ps1 tools/story-shots.ps1 docs/PROGRESS.md docs/ART_DISCLOSURE.md'

$here = Git 'rev-parse --abbrev-ref HEAD'
Log "on branch: $here"
if ($here -ne 'layout-rebuild') {
  $exists = Git 'branch --list layout-rebuild'
  if ($exists) { Log (Git 'checkout layout-rebuild') } else { Log (Git 'checkout -b layout-rebuild') }
}
Log "now on: $(Git 'rev-parse --abbrev-ref HEAD')"
if ((Git 'rev-parse --abbrev-ref HEAD') -ne 'layout-rebuild') { Log 'COULD NOT SWITCH to layout-rebuild: nothing committed, nothing pushed.'; Log 'END'; exit 1 }

Log 'step: commit code'
Log (Git "add -- $files")
Log (Git 'commit -m "Dec 3 evening: story clips (once per save, captions, still fallback), unlock needs both first rides, station route + lantern picker, story-plate card, menu plaque, smaller cart, GRAB ring, cave back wall, junction tiles, portrait lane limit"')
Log 'step: merge GitHub main into the branch'
Log (Git 'fetch origin')
$m = cmd /c "git -c $sd merge --no-edit origin/main 2>&1"; $mc = $LASTEXITCODE
Log "merge exit: $mc"; Log (($m | Out-String).Trim())
if ($mc -ne 0) { Log 'MERGE FAILED: not pushed. Nothing was reset.'; Log 'END'; exit 1 }
Log 'step: syntax check (main.js and the screens are not loaded by the tests)'
foreach ($f in 'src/main.js', 'src/ui/story.js', 'src/ui/station.js', 'src/game/render.js', 'src/game/ride.js', 'src/game/unlock.js', 'src/game/audio.js', 'src/game/config.js') {
  $c = (cmd /c "node --check $f 2>&1" | Out-String).Trim(); if ($LASTEXITCODE -ne 0) { Log "SYNTAX ERROR in ${f}: $c"; Log 'not pushed.'; Log 'END'; exit 1 }
}
Log 'syntax ok'
Log 'step: tests'
node tests\ride-logic.test.js > tests\branch-test.txt 2>&1; $tc = $LASTEXITCODE
Log ("tests exit: $tc " + ((Get-Content tests\branch-test.txt | Select-String 'passed,') -join ''))
Get-Content tests\branch-test.txt | Select-String '^FAIL' | ForEach-Object { Log $_.Line }
if ($tc -ne 0) { Log 'TESTS FAILED: not pushed.'; Log 'END'; exit 1 }
Log 'step: layout screenshots (changed shots, 1920x1080 and 2340x1080)'
powershell -ExecutionPolicy Bypass -File tools\layout-shots.ps1
Log ((Get-ChildItem docs\review\layout -Filter *.png | Measure-Object).Count.ToString() + ' layout screenshots in the folder')
Log 'step: story screenshots (first frame + fallback still of each clip)'
powershell -ExecutionPolicy Bypass -File tools\story-shots.ps1
Log ((Get-ChildItem docs\review\story -Filter *.png -ErrorAction SilentlyContinue | Measure-Object).Count.ToString() + ' story screenshots')
Log (Git 'add -- docs/review/layout docs/review/story')
Log (Git 'commit -m "Review screenshots: layout fixes and story clips"')
Log 'step: push the branch'
Log (Git 'push -u origin layout-rebuild')
Log (Git 'log --oneline -3')
Log 'END'
