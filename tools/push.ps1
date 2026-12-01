# Pushes the local main branch to GitHub and writes the result to tests\push-result.txt.
# Uses a one-off safe.directory flag (the folder is owned by another Windows account), so no Git settings change.
$root = Split-Path $PSScriptRoot -Parent
$sd = 'safe.directory=' + ($root -replace '\\', '/')
Set-Location $root
$r = git -c $sd push -u origin main 2>&1 | Out-String
$code = $LASTEXITCODE
@('tag: push1', ('at: ' + (Get-Date -Format 'yyyy-MM-dd HH:mm:ss')), ('exit: ' + $code), $r.Trim(),
  ('ahead/behind after: ' + (git -c $sd rev-list --left-right --count main...origin/main 2>&1)), 'END') |
  Set-Content (Join-Path $root 'tests\push-result.txt') -Encoding utf8
