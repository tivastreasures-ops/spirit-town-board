# Fetches and merges GitHub's main (no force, no rebase). Writes tests\pull-result.txt with a tag.
param([string]$Tag = 'p')
$root = Split-Path $PSScriptRoot -Parent
$sd = 'safe.directory=' + ($root -replace '\\', '/')
Set-Location $root
$log = @("tag: $Tag", ('at: ' + (Get-Date -Format 'yyyy-MM-dd HH:mm:ss')))
$log += (cmd /c "git -c $sd fetch origin 2>&1" | Out-String).Trim()
$log += '--- incoming files:'
$log += (cmd /c "git -c $sd diff --stat main..origin/main 2>&1" | Out-String).Trim()
$m = cmd /c "git -c $sd merge --no-edit origin/main 2>&1"
$log += ('merge exit: ' + $LASTEXITCODE); $log += ($m | Out-String).Trim()
$log += 'END'
$log | Set-Content (Join-Path $root 'tests\pull-result.txt') -Encoding utf8
