# Dec 4 overnight fixes: board calibration, plate hover, cave walls, tunnel scale.
# Works on the branch `fixes-dec4` ONLY (main and the live site are not touched): commit, merge GitHub's main,
# syntax check, tests, screenshots of the changed screens at 1920x1080 (docs/review/dec4/), push the branch.
# Progress: tests/dec4-steps.txt. No force, no reset, no rebase.
$root = Split-Path $PSScriptRoot -Parent
Set-Location $root
$sd = 'safe.directory=' + ($root -replace '\\', '/')
$out = Join-Path $root 'tests\dec4-steps.txt'
function Log($s) { $s | Out-File -Append $out -Encoding utf8 }
function Git($a) { (cmd /c "git -c $sd $a 2>&1" | Out-String).Trim() }
"fixes-dec4 at $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')" | Out-File $out -Encoding utf8
$files = 'index.html styles.css board-lab.html src/main.js src/game/config.js src/game/render.js src/game/ride.js src/game/assets.js src/input/board.js src/input/rhythm-pads.js src/ui/board-lab.js tests/ride-logic.test.js tests/pf.ps1 docs/PROGRESS.md'

$here = Git 'rev-parse --abbrev-ref HEAD'
Log "on branch: $here"
if ($here -ne 'fixes-dec4') {
  $exists = Git 'branch --list fixes-dec4'
  if ($exists) { Log (Git 'checkout fixes-dec4') } else { Log (Git 'checkout -b fixes-dec4') }
}
if ((Git 'rev-parse --abbrev-ref HEAD') -ne 'fixes-dec4') { Log 'COULD NOT SWITCH to fixes-dec4: nothing committed, nothing pushed.'; Log 'END'; exit 1 }
Log 'now on: fixes-dec4'

Log 'step: commit'
Log (Git "add -- $files")
Log (Git 'commit -m "Dec 4 fixes: board re-centre settles and replaces the saved centre (Centred check), Rhythm Ride corner presses relative to resting weight, Board Lab corner meter, seated setup line; plates stacked (hover bug was the button:hover shorthand); cave walls meet the track and pass off screen; tunnel arch scaled by depth; side view on the waterfall route"')
Log 'step: merge GitHub main'
Log (Git 'fetch origin')
$m = cmd /c "git -c $sd merge --no-edit origin/main 2>&1"; $mc = $LASTEXITCODE
Log "merge exit: $mc"; Log (($m | Out-String).Trim())
if ($mc -ne 0) { Log 'MERGE FAILED: not pushed. Nothing was reset.'; Log 'END'; exit 1 }
Log 'step: syntax check'
foreach ($f in 'src/main.js', 'src/game/render.js', 'src/game/ride.js', 'src/game/assets.js', 'src/game/config.js', 'src/input/board.js', 'src/input/rhythm-pads.js', 'src/ui/board-lab.js') {
  $c = (cmd /c "node --check $f 2>&1" | Out-String).Trim(); if ($LASTEXITCODE -ne 0) { Log "SYNTAX ERROR in ${f}: $c"; Log 'not pushed.'; Log 'END'; exit 1 }
}
Log 'syntax ok'
Log 'step: tests'
node tests\ride-logic.test.js > tests\dec4-test.txt 2>&1; $tc = $LASTEXITCODE
Log ("tests exit: $tc " + ((Get-Content tests\dec4-test.txt | Select-String 'passed,') -join ''))
Get-Content tests\dec4-test.txt | Select-String '^FAIL' | ForEach-Object { Log $_.Line }
Get-Content tests\dec4-test.txt | Select-String 'board-test-.\.json: resting' | ForEach-Object { Log $_.Line }
if ($tc -ne 0) {
  # A branch only, never main: push it anyway so Claude can see what failed, clearly marked DO NOT MERGE.
  Log 'TESTS FAILED: pushing the BRANCH ONLY so the failures can be reviewed. DO NOT MERGE.'
  Log (Git 'add -- tests/dec4-test.txt tests/dec4-steps.txt')
  Log (Git 'commit -m "DO NOT MERGE: Dec 4 test results (some failed)"')
  Log (Git 'push -u origin fixes-dec4')
  Log 'END'; exit 1
}

Log 'step: screenshots of the changed screens (1920x1080)'
$edge = "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe"
if (-not (Test-Path $edge)) { $edge = "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe" }
$dir = Join-Path $root 'docs\review\dec4'
New-Item -ItemType Directory -Force -Path $dir | Out-Null
$base = 'file:///' + ($root -replace '\\', '/') + '/'
$shots = @(
  @{ name = 'menu-hover';          url = 'index.html?screen=menu&hover=btn-cart,btn-story&press=btn-rhythm' },
  @{ name = 'picker-pink-hover';   url = 'index.html?screen=station-pick&hover=pick-pink' },
  @{ name = 'cave';                url = 'index.html?review=cave' },
  @{ name = 'arch';                url = 'index.html?review=arch' },
  @{ name = 'side-view';           url = 'index.html?review=side' },
  @{ name = 'board-help';          url = 'index.html?screen=board' },
  @{ name = 'board-lab';           url = 'board-lab.html' }
)
foreach ($s in $shots) {
  $file = Join-Path $dir ("{0}-1920x1080.png" -f $s.name)
  $budget = if ($s.name -eq 'side-view') { 9000 } else { 3500 } # the side view waits for 13 MB of art
  Start-Process -FilePath $edge -ArgumentList @('--headless=new', '--disable-gpu', '--hide-scrollbars', '--mute-audio', "--user-data-dir=$env:TEMP\spirit-town-edge-dec4", '--window-size=1920,1080', "--virtual-time-budget=$budget", "--screenshot=$file", ($base + $s.url)) -NoNewWindow -Wait
  Log ("  {0}: {1}" -f $s.name, (Test-Path $file))
}
Log (Git 'add -- docs/review/dec4 tests/dec4-test.txt')
Log (Git 'commit -m "Dec 4 review screenshots"')
Log 'step: push the branch (not main)'
Log (Git 'push -u origin fixes-dec4')
Log (Git 'log --oneline -3')
Log 'END'
