# Reports, for each 16-row strip of a background PNG, how much of it is opaque (alpha > 200).
# Read-only: the PNG is never changed. Writes tests/bg-rows.txt.
Add-Type -AssemblyName System.Drawing
$root = Split-Path $PSScriptRoot -Parent
$out = Join-Path $root 'tests\bg-rows.txt'
"bg-rows $(Get-Date -Format s)" | Set-Content $out
foreach ($name in @('ground-meadow.png')) {
  $bmp = New-Object System.Drawing.Bitmap (Join-Path $root "assets\backgrounds\$name")
  "--- $name $($bmp.Width)x$($bmp.Height)" | Add-Content $out
  for ($y = 256; $y -lt $bmp.Height; $y += 16) {
    $op = 0; $n = 0
    for ($x = 0; $x -lt $bmp.Width; $x += 8) { $n++; if ($bmp.GetPixel($x, $y).A -gt 200) { $op++ } }
    $c = $bmp.GetPixel([int]($bmp.Width / 2), $y)
    "row {0}: {1:P0} opaque, centre rgba {2},{3},{4},{5}" -f $y, ($op / $n), $c.R, $c.G, $c.B, $c.A | Add-Content $out
  }
  $bmp.Dispose()
}
'DONE' | Add-Content $out
