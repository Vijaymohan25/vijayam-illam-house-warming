# Builds a single self-contained HTML file from index.html + style.css + main.js + assets
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$html = [IO.File]::ReadAllText((Join-Path $root 'index.html'), [Text.Encoding]::UTF8)
$css  = [IO.File]::ReadAllText((Join-Path $root 'style.css'),  [Text.Encoding]::UTF8)
$js   = [IO.File]::ReadAllText((Join-Path $root 'main.js'),    [Text.Encoding]::UTF8)

$houseBytes = [IO.File]::ReadAllBytes((Join-Path $root 'assets\house-illam-desktop.jpg'))
$houseData  = 'data:image/jpeg;base64,' + [Convert]::ToBase64String($houseBytes)

$mobileBytes = [IO.File]::ReadAllBytes((Join-Path $root 'assets\house-illam-mobile.jpg'))
$mobileData  = 'data:image/jpeg;base64,' + [Convert]::ToBase64String($mobileBytes)

$murugarBytes = [IO.File]::ReadAllBytes((Join-Path $root 'assets\murugar-hero.png'))
$murugarData  = 'data:image/png;base64,' + [Convert]::ToBase64String($murugarBytes)

$html = [System.Text.RegularExpressions.Regex]::Replace($html, '<link rel="stylesheet" href="style\.css[^"]*">', "<style>`r`n$css`r`n</style>")
$html = [System.Text.RegularExpressions.Regex]::Replace($html, '<script src="main\.js[^"]*"></script>', "<script>`r`n$js`r`n</script>")
$html = $html.Replace('<meta property="og:image" content="assets/og-image.png">', '')
$html = $html.Replace('src="assets/house-illam-desktop.jpg"', "src=`"$houseData`"")
$html = $html.Replace('srcset="assets/house-illam-mobile.jpg"', "srcset=`"$mobileData`"")
$html = $html.Replace('src="assets/murugar-hero.png"', "src=`"$murugarData`"")

$out = Join-Path $root 'Vijayam-Illam-Invitation.html'
[IO.File]::WriteAllText($out, $html, (New-Object Text.UTF8Encoding($false)))
Write-Host ("Built " + $out + " (" + ([IO.FileInfo]$out).Length + " bytes)")
