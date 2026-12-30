param([string]$folder='rig')
Add-Type -AssemblyName System.Drawing
cd $PSScriptRoot
$files=if ($folder -eq 'rig') {0,4,8,12,16,20,24,28 | % {Get-Item "../rig/$_/00.png"}} else {Get-ChildItem "$folder/*.jpg" | Sort-Object Name}
$w=600; $h=350;$sheet=New-Object Drawing.Bitmap ($w*2),([int]([math]::Ceiling($files.Count/2))*$h)
$g=[Drawing.Graphics]::FromImage($sheet); $g.Clear([Drawing.Color]::White);$i=0
try{foreach($f in $files){$p=[Drawing.Image]::FromFile($f.FullName);try{$scale=[math]::Min(($w-2)/$p.Width,($h-18)/$p.Height);$x=$w*($i%2);$y=$h*[math]::Floor($i/2);$g.DrawImage($p,[int]$x,[int]$y,[int]($p.Width*$scale),[int]($p.Height*$scale));$g.DrawString(($f.Directory.Name+'/'+$f.Name),[Drawing.SystemFonts]::DefaultFont,[Drawing.Brushes]::Black,$x,($y+$h-17));$i++}finally{$p.Dispose()}};$sheet.Save((Join-Path $PSScriptRoot ((Split-Path -Leaf $folder)+'-sheet.jpg')),[Drawing.Imaging.ImageFormat]::Jpeg)}finally{$g.Dispose();$sheet.Dispose()}
