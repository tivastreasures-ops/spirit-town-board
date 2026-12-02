# Commits the listed files, merges GitHub's main (no force, no rebase), runs the tests, and pushes only if they pass.
# Writes tests\commit-result.txt with a tag.
param([string]$Tag = 'm', [string]$Message, [string[]]$Files)
$root = Split-Path $PSScriptRoot -Parent
$sd = 'safe.directory=' + ($root -replace '\\', '/')
Set-Location $root
$Files = @($Files | ForEach-Object { $_ -split ',' } | ForEach-Object { $_.Trim() } | Where-Object { $_ })
$log = @("tag: $Tag", ('at: ' + (Get-Date -Format 'yyyy-MM-dd HH:mm:ss')))
if ($Files.Count) {
  $log += (cmd /c "git -c $sd add -- $($Files -join ' ') 2>&1" | Out-String).Trim()
  $log += (cmd /c "git -c $sd commit -m ""$Message"" 2>&1" | Out-String).Trim()
}
$log += (cmd /c "git -c $sd fetch origin 2>&1" | Out-String).Trim()
$m = cmd /c "git -c $sd merge --no-edit origin/main 2>&1"
$mc = $LASTEXITCODE
$log += ('merge exit: ' + $mc); $log += ($m | Out-String).Trim()
if ($mc -ne 0) { $log += 'MERGE FAILED: not pushed. Nothing was reset.'; $log += 'END'; $log | Set-Content (Join-Path $root 'tests\commit-result.txt') -Encoding utf8; exit 1 }
node tests\ride-logic.test.js > tests\merge-test.txt 2>&1
$tc = $LASTEXITCODE
$log += ('tests exit: ' + $tc + ' ' + ((Get-Content tests\merge-test.txt | Select-String 'passed,') -join ''))
if ($tc -ne 0) { $log += 'TESTS FAILED: not pushed.'; $log += 'END'; $log | Set-Content (Join-Path $root 'tests\commit-result.txt') -Encoding utf8; exit 1 }
$p = cmd /c "git -c $sd push origin main 2>&1"
$log += ('push exit: ' + $LASTEXITCODE); $log += ($p | Out-String).Trim()
$log += (cmd /c "git -c $sd log --oneline -4 2>&1" | Out-String).Trim()
$log += 'END'
$log | Set-Content (Join-Path $root 'tests\commit-result.txt') -Encoding utf8
