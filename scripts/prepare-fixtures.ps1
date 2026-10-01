$ErrorActionPreference = 'Stop'
$taskRoot = Split-Path $PSScriptRoot -Parent
$taskOutput = Join-Path $taskRoot 'public/photos'
New-Item -ItemType Directory -Force -Path $taskOutput | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $taskRoot 'src/data') | Out-Null
$taskPhotos = @()
foreach ($taskTerm in @('ocean','mountain','flowers','architecture','forest','birds')) {
 $taskQuery = [uri]::EscapeDataString("filetype:bitmap $taskTerm incategory:CC-Zero")
 $taskUrl = "https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=$taskQuery&gsrnamespace=6&gsrlimit=12&prop=imageinfo&iiprop=url%7Cextmetadata&iiurlwidth=640&format=json"
 $taskResponse = Invoke-RestMethod -Uri $taskUrl -Headers @{'User-Agent'='SpillsPrototype/0.1 (local CC0 fixture preparation)'}
 foreach ($taskPage in $taskResponse.query.pages.psobject.Properties.Value) {
  $taskInfo = $taskPage.imageinfo[0]
  $taskMetadata = $taskInfo.extmetadata
  if ($taskMetadata.LicenseShortName.value -ne 'CC0' -or $taskMetadata.Restrictions.value) {continue}
  if ($taskPage.title -match '\bMET\b|Tumblr|Unsplash|Dead|Nude|World Map|Sea state|wood samples|chocolates|Spiral Forest') {continue}
  if ($taskPhotos.id -contains [string]$taskPage.pageid) {continue}
  $taskId = [string]$taskPage.pageid
  $taskFile = Join-Path $taskOutput "$taskId.jpg"
  try {
   Invoke-WebRequest -Uri $taskInfo.thumburl -OutFile $taskFile -Headers @{'User-Agent'='SpillsPrototype/0.1'} -TimeoutSec 40
   $taskCreator = [System.Net.WebUtility]::HtmlDecode(($taskMetadata.Artist.value -replace '<[^>]+>',''))
   $taskPhotos += [ordered]@{id=$taskId;title=($taskPage.title -replace '^File:','' -replace '\.[^.]+$','');src="/photos/$taskId.jpg";width=$taskInfo.thumbwidth;height=$taskInfo.thumbheight;creator=$taskCreator;source=$taskInfo.descriptionurl;license='CC0';licenseUrl=$taskMetadata.LicenseUrl.value;verifiedAt='2026-10-01';tags=@($taskTerm)}
  } catch { Write-Warning "Skipping $taskId`: download failed." }
  Start-Sleep -Milliseconds 150
 }
}
ConvertTo-Json -InputObject @($taskPhotos) -Depth 5 | Set-Content -LiteralPath (Join-Path $taskRoot 'src/data/photos.json') -Encoding utf8
Write-Output "Prepared $($taskPhotos.Count) source-verified CC0 fixture images."
