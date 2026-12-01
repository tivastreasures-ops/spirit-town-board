# Opens the title screen in headless Edge with the "needs a click first" rule switched off,
# and saves the game's music messages from the browser console to tests\music-check.txt.
# Usage, from the project folder:  powershell -ExecutionPolicy Bypass -File tools\music-check.ps1 -Tag anyword
param([string]$Tag = '')
$root = Split-Path $PSScriptRoot -Parent
$edge = "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe"
$page = 'file:///' + ((Join-Path $root 'index.html') -replace '\\', '/')
$err = Join-Path $env:TEMP 'spirit-town-music-stderr.txt'
$out = Join-Path $root 'tests\music-check.txt'
$args = @('--headless=new', '--disable-gpu', '--autoplay-policy=no-user-gesture-required',
          "--user-data-dir=$env:TEMP\spirit-town-edge-profile-music", '--window-size=1280,720',
          '--virtual-time-budget=8000', '--enable-logging=stderr', '--v=0', '--dump-dom', $page)
Start-Process -FilePath $edge -ArgumentList $args -NoNewWindow -Wait -RedirectStandardError $err -RedirectStandardOutput "$env:TEMP\spirit-town-music-dom.txt"
$lines = Get-Content $err -ErrorAction SilentlyContinue | Where-Object { $_ -match 'Spirit Town|Uncaught|ERR_|net::' }
(@("tag: $Tag", ('run at: ' + (Get-Date -Format 'yyyy-MM-dd HH:mm:ss'))) + $lines + 'END') | Set-Content $out -Encoding utf8
