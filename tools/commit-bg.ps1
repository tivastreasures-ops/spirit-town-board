# Commits the background-art wiring and pushes. Writes tests\commit-result.txt.
$root = Split-Path $PSScriptRoot -Parent
$sd = 'safe.directory=' + ($root -replace '\\', '/')
Set-Location $root
$files = @('src/game/assets.js', 'src/game/render.js', 'src/main.js', 'tests/ride-logic.test.js', 'tests/bg-check.ps1', 'tests/bg-rows.ps1',
           'docs/PROGRESS.md', 'docs/ART_DISCLOSURE.md', 'tools/commit-bg.ps1',
           'docs/review/build-02/open-1920x1080.png', 'docs/review/build-02/cave-1920x1080.png', 'docs/review/build-02/alt-1920x1080.png')
$a = git -c $sd add -- $files 2>&1 | Out-String
$c = git -c $sd commit -m 'Wire in the 12/1 ride backgrounds (sky, far/near hills, meadow) with fade-in and drawn fallbacks' 2>&1 | Out-String
$cc = $LASTEXITCODE
$p = git -c $sd push origin main 2>&1 | Out-String
$pc = $LASTEXITCODE
@('tag: cbg1', ('at: ' + (Get-Date -Format 'yyyy-MM-dd HH:mm:ss')), $a.Trim(), ('commit exit: ' + $cc), $c.Trim(),
  ('push exit: ' + $pc), $p.Trim(), (git -c $sd log --oneline -3 2>&1 | Out-String).Trim(), 'END') |
  Set-Content (Join-Path $root 'tests\commit-result.txt') -Encoding utf8
