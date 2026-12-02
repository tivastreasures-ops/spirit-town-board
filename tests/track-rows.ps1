# Read-only: for each row of the track picture, report the centre pixel and the art's left/right edges.
# Used to find one repeating tie-to-tie stretch for drawing the track art in perspective. Writes tests/track-rows.txt.
Add-Type -AssemblyName System.Drawing
$root = Split-Path $PSScriptRoot -Parent
$out = Join-Path $root 'tests\track-rows.txt'
$bmp = New-Object System.Drawing.Bitmap (Join-Path $root 'assets\track-world\track-straight-large.png')
"track-rows $($bmp.Width)x$($bmp.Height) $(Get-Date -Format s)" | Set-Content $out
for ($y = 120; $y -lt $bmp.Height; $y += 2) {
  $c = $bmp.GetPixel([int]($bmp.Width / 2), $y)
  $l = 0; while ($l -lt $bmp.Width - 1 -and $bmp.GetPixel($l, $y).A -lt 128) { $l++ }
  $r = $bmp.Width - 1; while ($r -gt 0 -and $bmp.GetPixel($r, $y).A -lt 128) { $r-- }
  # Left rail: first bright lavender pixel scanning right from the left edge of the art.
  "{0}: c {1},{2},{3} art {4}-{5}" -f $y, $c.R, $c.G, $c.B, $l, $r | Add-Content $out
}
$bmp.Dispose()
'DONE' | Add-Content $out
