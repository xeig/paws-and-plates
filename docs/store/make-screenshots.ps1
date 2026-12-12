# Captures the store screenshots (1080x1920) with headless Microsoft Edge.
# Needs the dev server running (npm run dev). Run from pet-cafe-tycoon/:
#   powershell -ExecutionPolicy Bypass -File docs/store/make-screenshots.ps1
#   powershell -ExecutionPolicy Bypass -File docs/store/make-screenshots.ps1 -Only 5-perks
# Each shot opens http://localhost:5173/?shot=<name> (see src/devShots.js),
# which clears the save itself, so one shared Edge profile is fine (a fresh
# profile per shot made headless Edge hang).
param([string]$Url = 'http://localhost:5173/', [int]$Budget = 20000, [int]$Timeout = 180, [string]$Only = '')

$edge = "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe"
if (-not (Test-Path $edge)) { $edge = "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe" }
$out = Join-Path $PSScriptRoot 'screenshots'
New-Item -ItemType Directory -Force $out | Out-Null
$tmpProfile = Join-Path $env:TEMP 'paws-plates-shots'

$shots = [ordered]@{
  '1-cafe'   = 'busy'
  '2-day'    = 'cafe'
  '3-report' = 'report'
  '4-album'  = 'album'
  '5-perks'  = 'perks'
  '6-menu'   = 'menu'
}
foreach ($name in $shots.Keys) {
  if ($Only -and $name -ne $Only) { continue }
  $file = Join-Path $out "$name.png"
  $edgeArgs = @('--headless=new', '--disable-gpu', '--hide-scrollbars', '--mute-audio',
    "--user-data-dir=`"$tmpProfile`"", '--window-size=1080,1920', '--force-device-scale-factor=1',
    "--virtual-time-budget=$Budget", "--screenshot=`"$file`"", "$($Url)?shot=$($shots[$name])")
  $p = Start-Process -FilePath $edge -ArgumentList $edgeArgs -PassThru -WindowStyle Hidden
  if (-not $p.WaitForExit($Timeout * 1000)) {
    Stop-Process -Id $p.Id -Force -ErrorAction SilentlyContinue
    Write-Warning "$name timed out after $Timeout s (run again with -Only $name)"
    continue
  }
  Write-Host "$name -> $file"
}
