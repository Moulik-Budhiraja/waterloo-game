Add-Type -AssemblyName System.Drawing
cd $PSScriptRoot
$files=0,4,8,12,16,20,24,28 | % { if(Test-Path "lineup/$_/00.png"){Get-Item "lineup/$_/00.png"} }
$keys=Get-ChildItem qa/public/assets/things/beds-and-bedroom-furniture -Directory | Sort-Object Name | % Name
$w=768;$h=194;$sheet=New-Object Drawing.Bitmap $w,($h*$files.Count)
$g=[Drawing.Graphics]::FromImage($sheet);$g.Clear([Drawing.Color]::White);$i=0
try{foreach($f in $files){$p=[Drawing.Image]::FromFile($f.FullName);try{$j=[int]($f.Directory.Name);$y=$h*$i;$g.DrawImage($p,(New-Object Drawing.Rectangle 0,$y,768,174),(New-Object Drawing.Rectangle 0,296,768,174),[Drawing.GraphicsUnit]::Pixel);$g.DrawString(('Group '+$j+': backed bench, student, '+($keys[$j..([math]::Min($j+3,29))] -join ', ')),[Drawing.SystemFonts]::DefaultFont,[Drawing.Brushes]::Black,2,($y+176));$i++}finally{$p.Dispose()}};$sheet.Save((Join-Path $PSScriptRoot 'lineup-sheet.png'),[Drawing.Imaging.ImageFormat]::Png)}finally{$g.Dispose();$sheet.Dispose()}
