# Layout check screenshots (plan part E6) with headless Microsoft Edge.
# Sizes: 1920x1080 (laptop), 2340x1080 (wide phone, landscape), 1080x2340 (tall, portrait).
# Output: docs\review\layout\<shot>-<w>x<h>.png and console-log.txt (browser errors, if any).
$ErrorActionPreference = 'Continue'
$root = Split-Path $PSScriptRoot -Parent
$edge = "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe"
if (-not (Test-Path $edge)) { $edge = "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe" }
$out = Join-Path $root 'docs\review\layout'
New-Item -ItemType Directory -Force -Path $out | Out-Null
$profileDir = Join-Path $env:TEMP 'spirit-town-edge-layout'
$page = 'file:///' + ((Join-Path $root 'index.html') -replace '\\', '/')
$log = Join-Path $out 'console-log.txt'
Set-Content -Path $log -Value "Layout screenshots ($(Get-Date -Format 'yyyy-MM-dd HH:mm'))" -Encoding utf8
# Dec 3 evening (Director): only the shots that changed, only the two landscape sizes, a shorter time budget.
$shots = @(
  @{ name = 'open';         query = '?review=open' },
  @{ name = 'pickups';      query = '?review=pickups' },
  @{ name = 'cave';         query = '?review=cave' },
  @{ name = 'menu';         query = '?screen=menu' },
  @{ name = 'station-pick'; query = '?screen=station-pick' }
)
$sizes = @(@{ w = 1920; h = 1080 }, @{ w = 2340; h = 1080 })
foreach ($s in $sizes) {
  foreach ($shot in $shots) {
    $file = Join-Path $out ("{0}-{1}x{2}.png" -f $shot.name, $s.w, $s.h)
    $errFile = Join-Path $env:TEMP 'spirit-town-layout-stderr.txt'
    $args = @('--headless=new', '--disable-gpu', '--hide-scrollbars', '--mute-audio',
              "--user-data-dir=$profileDir", "--window-size=$($s.w),$($s.h)",
              '--virtual-time-budget=3500', '--enable-logging=stderr', '--v=0',
              "--screenshot=$file", ($page + $shot.query))
    $p = Start-Process -FilePath $edge -ArgumentList $args -NoNewWindow -Wait -PassThru -RedirectStandardError $errFile
    $lines = Get-Content $errFile -ErrorAction SilentlyContinue | Where-Object { $_ -match 'CONSOLE|Uncaught|ERR_FILE|Failed to load|net::' }
    Add-Content -Path $log -Value ("--- {0} {1}x{2}: exit {3}, screenshot {4}" -f $shot.name, $s.w, $s.h, $p.ExitCode, (Test-Path $file)) -Encoding utf8
    if ($lines) { Add-Content -Path $log -Value $lines -Encoding utf8 }
  }
}
