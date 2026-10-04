param([switch]$Reserve)
$ErrorActionPreference = 'Stop'
$taskRoot = Split-Path $PSScriptRoot -Parent
$taskOutput = Join-Path $taskRoot 'public/photos'
New-Item -ItemType Directory -Force -Path $taskOutput | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $taskRoot 'src/data') | Out-Null
$taskPhotos = @()
$taskInitial = if ($Reserve) { @(Get-Content -LiteralPath (Join-Path $taskRoot 'src/data/photos.json') -Raw | ConvertFrom-Json) } else { @() }
$taskTerms = if ($Reserve) { @('ocean','beach','lake','waterfall','forest','mountain') } else { @('ocean','mountain','flowers','architecture','forest','birds') }
$taskOffset = if ($Reserve) { 12 } else { 0 }
$taskVerifiedAt = Get-Date -Format 'yyyy-MM-dd'
foreach ($taskTerm in $taskTerms) {
 if ($Reserve -and $taskPhotos.Count -ge 24) { break }
 $taskQuery = [uri]::EscapeDataString("filetype:bitmap $taskTerm incategory:CC-Zero")
 $taskUrl = "https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=$taskQuery&gsrnamespace=6&gsrlimit=12&gsroffset=$taskOffset&prop=imageinfo&iiprop=url%7Cextmetadata&iiurlwidth=640&format=json"
 $taskResponse = Invoke-RestMethod -Uri $taskUrl -Headers @{'User-Agent'='SpillsPrototype/0.1 (local CC0 fixture preparation)'}
 foreach ($taskPage in $taskResponse.query.pages.psobject.Properties.Value) {
  if ($Reserve -and $taskPhotos.Count -ge 24) { break }
  $taskInfo = $taskPage.imageinfo[0]
  $taskMetadata = $taskInfo.extmetadata
  if ($taskMetadata.LicenseShortName.value -ne 'CC0' -or $taskMetadata.Restrictions.value) {continue}
  if ($taskPage.title -match '\bMET\b|Tumblr|Unsplash|Dead|Nude|World Map|natural borders|Ocean Spray|Sea state|wood samples|chocolates|Spiral Forest') {continue}
  if ($taskPhotos.id -contains [string]$taskPage.pageid) {continue}
  if ($taskInitial.id -contains [string]$taskPage.pageid -or $taskInitial.source -contains $taskInfo.descriptionurl) {continue}
  $taskId = [string]$taskPage.pageid
  if ($taskId -notmatch '^\d+$') { continue }
  $taskFile = Join-Path $taskOutput "$taskId.jpg"
  $taskDownload = Join-Path $taskOutput "$taskId.download"
  try {
   Invoke-WebRequest -Uri $taskInfo.thumburl -OutFile $taskDownload -Headers @{'User-Agent'='SpillsPrototype/0.1'} -TimeoutSec 40
   $taskCreator = [System.Net.WebUtility]::HtmlDecode(($taskMetadata.Artist.value -replace '<[^>]+>',''))
   $taskHash = (Get-FileHash -LiteralPath $taskDownload -Algorithm SHA256).Hash.ToLowerInvariant()
   $taskInitialHashes = @($taskInitial | ForEach-Object { (Get-FileHash -LiteralPath (Join-Path $taskRoot ('public' + $_.src)) -Algorithm SHA256).Hash.ToLowerInvariant() })
   if ($taskInitialHashes -contains $taskHash -or $taskPhotos.fingerprint -contains $taskHash) { Remove-Item -LiteralPath $taskDownload; continue }
   Move-Item -LiteralPath $taskDownload -Destination $taskFile -Force
   $taskPhotos += [ordered]@{id=$taskId;title=($taskPage.title -replace '^File:','' -replace '\.[^.]+$','');src="/photos/$taskId.jpg";width=$taskInfo.thumbwidth;height=$taskInfo.thumbheight;creator=$taskCreator;source=$taskInfo.descriptionurl;license='CC0';licenseUrl=$taskMetadata.LicenseUrl.value;verifiedAt=$taskVerifiedAt;tags=@($taskTerm);pool=$(if ($Reserve) {'reserve'} else {'initial'});fingerprint=$taskHash}
  } catch {
   if (Test-Path -LiteralPath $taskDownload) { Remove-Item -LiteralPath $taskDownload }
   Write-Warning "Skipping $taskId`: download failed."
  }
  Start-Sleep -Milliseconds 150
 }
}
$taskManifest = if ($Reserve) { 'reserve-photos.json' } else { 'photos.json' }
ConvertTo-Json -InputObject @($taskPhotos) -Depth 5 | Set-Content -LiteralPath (Join-Path $taskRoot "src/data/$taskManifest") -Encoding utf8
Write-Output "Prepared $($taskPhotos.Count) source-verified CC0 fixture images."
