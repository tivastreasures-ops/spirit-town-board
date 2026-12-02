param([string]$Tag = 'x')
# Gathers facts for wiring in the background art. Writes tests/bg-size.txt.
$root = Split-Path $PSScriptRoot -Parent
Set-Location $root
$out = Join-Path $root 'tests\bg-size.txt'
$g = 'safe.directory=C:/Users/swing/Documents/Codex/2026-11-26/new-chat-2/work/spirit-town'
"TAG $Tag $(Get-Date -Format s)" | Set-Content $out
Get-ChildItem assets\backgrounds | ForEach-Object { "$($_.Name) $($_.Length)" } | Add-Content $out
'--- main.js loads' | Add-Content $out
Select-String -Path src\main.js -Pattern 'Assets\.load|ready\(' | ForEach-Object { "$($_.LineNumber): $($_.Line.Trim())" } | Add-Content $out
'--- tests mentioning manifest' | Add-Content $out
Select-String -Path tests\*.js -Pattern 'MANIFEST|budget' | ForEach-Object { "$($_.Filename):$($_.LineNumber): $($_.Line.Trim())" } | Add-Content $out
'--- git' | Add-Content $out
git -c $g log --oneline -5 2>&1 | Add-Content $out
git -c $g status --short 2>&1 | Add-Content $out
'DONE' | Add-Content $out
