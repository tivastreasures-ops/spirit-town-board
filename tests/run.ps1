# Runs the logic tests and saves the output to tests\last-run.txt.
# Usage, from the project folder:
#   powershell -ExecutionPolicy Bypass -File tests\run.ps1 -Tag anyword
# The tag and the time are written at the top of last-run.txt, so a reader can tell
# a fresh run from an old one.
param([string]$Tag = '')
$out = Join-Path $PSScriptRoot 'last-run.txt'
$header = "run tag: $Tag", ("run at: " + (Get-Date -Format 'yyyy-MM-dd HH:mm:ss'))
$lines = & node (Join-Path $PSScriptRoot 'ride-logic.test.js') 2>&1 | ForEach-Object { "$_" }
$code = $LASTEXITCODE
($header + $lines + "exit code: $code") | Set-Content -Path $out -Encoding utf8
$lines | Select-Object -Last 2
