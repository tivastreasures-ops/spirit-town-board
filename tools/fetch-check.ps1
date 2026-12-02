# Fetches GitHub and reports what is new there, without merging. Writes tests\fetch-result.txt.
param([string]$Tag = 'f')
$root = Split-Path $PSScriptRoot -Parent
$sd = 'safe.directory=' + ($root -replace '\\', '/')
Set-Location $root
$f = cmd /c "git -c $sd fetch origin 2>&1"
@("tag: $Tag", ('at: ' + (Get-Date -Format 'yyyy-MM-dd HH:mm:ss')), ($f | Out-String).Trim(),
  '--- new on GitHub:', (cmd /c "git -c $sd log --format=%h_%an_%s main..origin/main 2>&1" | Out-String).Trim(),
  '--- files they change:', (cmd /c "git -c $sd diff --stat main...origin/main 2>&1" | Out-String).Trim(),
  '--- files both sides changed:', (cmd /c "git -c $sd diff --name-only main...origin/main 2>&1" | Out-String).Trim(),
  '--- ours since the split:', (cmd /c "git -c $sd diff --name-only origin/main...main 2>&1" | Out-String).Trim(),
  '--- uncommitted:', (cmd /c "git -c $sd status --short 2>&1" | Out-String).Trim(), 'END') |
  Set-Content (Join-Path $root 'tests\fetch-result.txt') -Encoding utf8
