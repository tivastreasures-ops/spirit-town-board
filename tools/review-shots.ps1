# Takes review screenshots with headless Microsoft Edge (installed with Windows).
# Usage, from the project folder:  powershell -ExecutionPolicy Bypass -File tools\review-shots.ps1
# Output: docs\review\build-02\*.png, plus console-log.txt with any browser console errors.
# Optional: -Only cave,open   to retake just some shots.
param([string[]]$Only)
$ErrorActionPreference = 'Continue'
if ($Only) { $Only = @($Only | ForEach-Object { $_ -split ',' } | ForEach-Object { $_.Trim() } | Where-Object { $_ }) }
$root = Split-Path $PSScriptRoot -Parent
$edge = "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe"
if (-not (Test-Path $edge)) { $edge = "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe" }
$out = Join-Path $root 'docs\review\build-02'
New-Item -ItemType Directory -Force -Path $out | Out-Null
$profileDir = Join-Path $env:TEMP 'spirit-town-edge-profile'
$page = 'file:///' + ((Join-Path $root 'index.html') -replace '\\', '/')
$log = Join-Path $out 'console-log.txt'
if (-not $Only) { Set-Content -Path $log -Value "Console log for review screenshots ($(Get-Date -Format 'yyyy-MM-dd HH:mm'))" -Encoding utf8 }
else { Add-Content -Path $log -Value "Retake of $($Only -join ', ') ($(Get-Date -Format 'yyyy-MM-dd HH:mm'))" -Encoding utf8 }

$shots = @(
  @{ name = 'title';             query = '' },
  @{ name = 'open';              query = '?review=open' },
  @{ name = 'arch';              query = '?review=arch' },
  @{ name = 'cave';              query = '?review=cave' },
  @{ name = 'alt';               query = '?review=alt' },
  @{ name = 'exit';              query = '?review=exit' },
  @{ name = 'pickups';           query = '?review=pickups' },
  @{ name = 'placeholder-pickups'; query = '?review=pickups&placeholder=1' },
  @{ name = 'input-lab';         query = ''; page = 'input-lab.html' },
  @{ name = 'placeholder-open';  query = '?review=open&placeholder=1' },
  @{ name = 'rhythm';            query = '?review=rhythm' },
  @{ name = 'menu';              query = '?screen=menu' },
  @{ name = 'board-help';        query = '?screen=board' }
)
$sizes = @(@{ w = 1920; h = 1080 }, @{ w = 800; h = 360 })

foreach ($s in $sizes) {
  foreach ($shot in $shots) {
    if ($Only -and ($Only -notcontains $shot.name)) { continue }
    $file = Join-Path $out ("{0}-{1}x{2}.png" -f $shot.name, $s.w, $s.h)
    $errFile = Join-Path $env:TEMP 'spirit-town-edge-stderr.txt'
    $args = @('--headless=new', '--disable-gpu', '--hide-scrollbars', '--mute-audio',
              "--user-data-dir=$profileDir", "--window-size=$($s.w),$($s.h)",
              '--virtual-time-budget=6000', '--enable-logging=stderr', '--v=0',
              "--screenshot=$file", ($(if ($shot.page) { $page -replace 'index\.html$', $shot.page } else { $page }) + $shot.query))
    $p = Start-Process -FilePath $edge -ArgumentList $args -NoNewWindow -Wait -PassThru -RedirectStandardError $errFile
    $lines = Get-Content $errFile -ErrorAction SilentlyContinue | Where-Object { $_ -match 'CONSOLE|Uncaught|ERR_FILE|Failed to load|net::' }
    Add-Content -Path $log -Value ("--- {0} {1}x{2}: exit {3}, screenshot {4}" -f $shot.name, $s.w, $s.h, $p.ExitCode, (Test-Path $file)) -Encoding utf8
    if ($lines) { Add-Content -Path $log -Value $lines -Encoding utf8 }
  }
}
Get-ChildItem $out -Filter *.png | Select-Object Name, Length | Format-Table -AutoSize | Out-String | Add-Content -Path $log -Encoding utf8
