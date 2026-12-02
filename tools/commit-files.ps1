# Commits the listed files with a message and pushes. Writes tests\commit-result.txt with a tag.
# Usage: powershell -ExecutionPolicy Bypass -File tools\commit-files.ps1 -Tag x -Message "..." -Files a,b,c
param([string]$Tag = 'c', [string]$Message, [string[]]$Files)
$root = Split-Path $PSScriptRoot -Parent
$sd = 'safe.directory=' + ($root -replace '\\', '/')
Set-Location $root
$Files = @($Files | ForEach-Object { $_ -split ',' } | ForEach-Object { $_.Trim() } | Where-Object { $_ })
$a = cmd /c "git -c $sd add -- $($Files -join ' ') 2>&1"
$c = cmd /c "git -c $sd commit -m ""$Message"" 2>&1"
$cc = $LASTEXITCODE
$p = cmd /c "git -c $sd push origin main 2>&1"
$pc = $LASTEXITCODE
@("tag: $Tag", ('at: ' + (Get-Date -Format 'yyyy-MM-dd HH:mm:ss')), ('commit exit: ' + $cc), ($c | Out-String).Trim(),
  ('push exit: ' + $pc), ($p | Out-String).Trim(), (cmd /c "git -c $sd log --oneline -3 2>&1" | Out-String).Trim(), 'END') |
  Set-Content (Join-Path $root 'tests\commit-result.txt') -Encoding utf8
