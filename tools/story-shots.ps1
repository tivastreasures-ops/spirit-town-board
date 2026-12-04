# Story review screenshots (Director, Dec 3): the first frame of each clip, and each fallback still page,
# at 1920x1080, with headless Microsoft Edge. Output: docs\review\story\*.png and console-log.txt.
# Uses ?storyshot=<chapter> (clip, paused at its first frame with its first caption) and &still=1 (the fallback).
$ErrorActionPreference = 'Continue'
$root = Split-Path $PSScriptRoot -Parent
$edge = "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe"
if (-not (Test-Path $edge)) { $edge = "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe" }
$out = Join-Path $root 'docs\review\story'
New-Item -ItemType Directory -Force -Path $out | Out-Null
$profileDir = Join-Path $env:TEMP 'spirit-town-edge-story'
$page = 'file:///' + ((Join-Path $root 'index.html') -replace '\\', '/')
$log = Join-Path $out 'console-log.txt'
Set-Content -Path $log -Value "Story screenshots ($(Get-Date -Format 'yyyy-MM-dd HH:mm'))" -Encoding utf8
$shots = @()
foreach ($c in 'opening', 'gathering', 'hallway', 'home') {
  $shots += @{ name = "$c-clip-first-frame"; query = "?storyshot=$c" }
  $shots += @{ name = "$c-fallback-still";   query = "?storyshot=$c&still=1" }
}
foreach ($shot in $shots) {
  $file = Join-Path $out ("{0}-1920x1080.png" -f $shot.name)
  $errFile = Join-Path $env:TEMP 'spirit-town-story-stderr.txt'
  $args = @('--headless=new', '--disable-gpu', '--hide-scrollbars', '--mute-audio', '--autoplay-policy=no-user-gesture-required',
            "--user-data-dir=$profileDir", '--window-size=1920,1080',
            '--virtual-time-budget=3000', '--enable-logging=stderr', '--v=0',
            "--screenshot=$file", ($page + $shot.query))
  $p = Start-Process -FilePath $edge -ArgumentList $args -NoNewWindow -Wait -PassThru -RedirectStandardError $errFile
  $lines = Get-Content $errFile -ErrorAction SilentlyContinue | Where-Object { $_ -match 'CONSOLE|Uncaught|ERR_FILE|Failed to load|net::' }
  Add-Content -Path $log -Value ("--- {0}: exit {1}, screenshot {2}" -f $shot.name, $p.ExitCode, (Test-Path $file)) -Encoding utf8
  if ($lines) { Add-Content -Path $log -Value $lines -Encoding utf8 }
}
