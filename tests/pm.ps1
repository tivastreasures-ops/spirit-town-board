# Play-test fixes (Dec 3, 8 pm): commit, bring in GitHub's main (Claude merged layout-rebuild into it), syntax
# check, tests, one Cat Girl screenshot, then push to main (the live site). No force, no reset, no rebase.
# Progress: tests/main-steps.txt
$root = Split-Path $PSScriptRoot -Parent
Set-Location $root
$sd = 'safe.directory=' + ($root -replace '\\', '/')
$out = Join-Path $root 'tests\main-steps.txt'
function Log($s) { $s | Out-File -Append $out -Encoding utf8 }
function Git($a) { (cmd /c "git -c $sd $a 2>&1" | Out-String).Trim() }
"push to main at $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')" | Out-File $out -Encoding utf8
$files = 'index.html styles.css src/main.js src/game/config.js src/game/render.js src/game/assets.js src/game/audio.js src/game/rhythm-render.js src/input/rhythm-pads.js src/ui/story.js src/ui/station.js tests/ride-logic.test.js tests/pm.ps1 docs/PROGRESS.md docs/ART_DISCLOSURE.md'

Log "on branch: $(Git 'rev-parse --abbrev-ref HEAD')"
Log 'step: commit'
Log (Git "add -- $files")
Log (Git 'commit -m "Play-test fixes: automatic first-time flow (story -> 45 s first ride with Ghost Girl voice -> story 3/4 -> Quick Play -> station -> story 5), no story captions, rotate prompt only in real portrait, Rhythm Ride tap zones match the floorboards, Cat Girl drawn over arriving pickups"')
Log 'step: bring in GitHub main'
Log (Git 'fetch origin')
$m = cmd /c "git -c $sd merge --no-edit origin/main 2>&1"; $mc = $LASTEXITCODE
Log "merge exit: $mc"; Log (($m | Out-String).Trim())
if ($mc -ne 0) { Log 'MERGE FAILED: not pushed. Nothing was reset.'; Log 'END'; exit 1 }
Log 'step: syntax check'
foreach ($f in 'src/main.js', 'src/ui/story.js', 'src/ui/station.js', 'src/game/render.js', 'src/game/rhythm-render.js', 'src/input/rhythm-pads.js', 'src/game/audio.js', 'src/game/assets.js', 'src/game/config.js') {
  $c = (cmd /c "node --check $f 2>&1" | Out-String).Trim(); if ($LASTEXITCODE -ne 0) { Log "SYNTAX ERROR in ${f}: $c"; Log 'not pushed.'; Log 'END'; exit 1 }
}
Log 'syntax ok'
Log 'step: tests'
node tests\ride-logic.test.js > tests\main-test.txt 2>&1; $tc = $LASTEXITCODE
Log ("tests exit: $tc " + ((Get-Content tests\main-test.txt | Select-String 'passed,') -join ''))
Get-Content tests\main-test.txt | Select-String '^FAIL' | ForEach-Object { Log $_.Line }
if ($tc -ne 0) { Log 'TESTS FAILED: not pushed.'; Log 'END'; exit 1 }
Log 'step: one screenshot (Cat Girl with a lantern arriving)'
$edge = "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe"
if (-not (Test-Path $edge)) { $edge = "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe" }
$shot = Join-Path $root 'docs\review\layout\open-1920x1080.png'
$page = 'file:///' + ((Join-Path $root 'index.html') -replace '\\', '/') + '?review=open'
Start-Process -FilePath $edge -ArgumentList @('--headless=new', '--disable-gpu', '--hide-scrollbars', '--mute-audio', "--user-data-dir=$env:TEMP\spirit-town-edge-main", '--window-size=1920,1080', '--virtual-time-budget=3500', "--screenshot=$shot", $page) -NoNewWindow -Wait
Log (Git 'add -- docs/review/layout/open-1920x1080.png')
Log (Git 'commit -m "Screenshot: Cat Girl over an arriving lantern"')
Log 'step: push to main'
Log (Git 'push origin HEAD:main')
Log (Git 'log --oneline -3')
Log 'END'
