param(
    # Composition id, also accepted as a bare first value:
    #   npm run render -- Mellomfinansiering66s
    # (npm on Windows drops "-Flag" arguments, so a bare value is the safe form.)
    [string]$Composition = "",
    [string]$Crf = "",
    [switch]$SkipTypeCheck
)

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

if (-not $Composition) { $Composition = if ($env:RENDER_COMPOSITION) { $env:RENDER_COMPOSITION } else { "Mellomfinansiering66s" } }
if (-not $Crf) { $Crf = if ($env:RENDER_CRF) { $env:RENDER_CRF } else { "18" } }
if (-not $SkipTypeCheck -and $env:RENDER_SKIP_TYPECHECK -eq "1") { $SkipTypeCheck = $true }

if ($Composition -notmatch '^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$') {
    throw @"
Invalid composition id: '$Composition'

Expected a Remotion composition id such as Mellomfinansiering66s.
If you used  npm run render -- -Crf 20 , note that npm on Windows discards
-Flag arguments; pass the composition as a bare value instead:
  npm run render -- Mellomfinansiering66s
  powershell -ExecutionPolicy Bypass -File scripts\render.ps1 -Composition Mellomfinansiering66s
"@
}
if ($Crf -notmatch '^\d{1,2}$') { throw "Invalid Crf: '$Crf' (expected 0-51)" }

$outPath = Join-Path "out" "$Composition.mp4"
New-Item -ItemType Directory -Path "out" -Force | Out-Null

if (-not $SkipTypeCheck) {
    Write-Host "> tsc --noEmit"
    npx tsc --noEmit
    if ($LASTEXITCODE -ne 0) { throw "TypeScript check failed - aborting render." }
}

Write-Host "> remotion render $Composition -> $outPath"
npx remotion render $Composition $outPath --codec=h264 --crf=$Crf --timeout=180000
if ($LASTEXITCODE -ne 0) { throw "Render failed (exit $LASTEXITCODE)." }

Write-Host ""
Write-Host "> ffprobe"
ffprobe -v error -show_entries format=duration,size:stream=codec_name,codec_type,width,height,r_frame_rate,nb_frames -of compact $outPath

$full = (Resolve-Path $outPath).Path
$mb = [math]::Round((Get-Item $outPath).Length / 1MB, 1)
Write-Host ""
Write-Host "Done: $full ($mb MB)"

# Open Explorer with the file selected so it is easy to grab.
explorer.exe /select,$full
