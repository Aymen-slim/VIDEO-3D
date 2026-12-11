# Queues a render on the Colab worker and pulls the finished MP4 back here.
#
# One-time setup:
#   1. Install "Google Drive for desktop" and sign in (Mirror mode recommended).
#   2. Open notebooks/ColabRenderQueue.ipynb in Colab, Runtime -> Run all, leave the tab open.
#
# Then, for every future video, just run:
#   powershell -ExecutionPolicy Bypass -File scripts\colab-render.ps1
# or:
#   npm run render:colab
#   npm run render:colab -- ArvetBolig58s
#
# NOTE: npm on Windows discards "-Flag" arguments, so configure npm-triggered
# renders with environment variables (COLAB_COMPOSITION, COLAB_DRIVE_ROOT,
# COLAB_CRF, COLAB_CONCURRENCY, COLAB_ENCODER, COLAB_VIDEO_BITRATE, COLAB_GL,
# COLAB_TIMEOUT_MINUTES, COLAB_QUEUE_ONLY=1, COLAB_NO_OPEN=1, COLAB_FORCE_PACK=1)
# or call the script directly with -Flags.
#
# The project zip is only re-uploaded when src/, public/, package files or
# scripts/ actually changed (content hash), so repeat renders start instantly.

param(
    # Composition id. Can also be given as a bare first value
    # (`npm run render:colab -- Mellomfinansiering66s`) because npm drops -Flag args.
    [string]$Composition = "",
    [string]$DriveRoot = "",
    [int]$Crf = 0,
    [int]$Concurrency = 0,
    [string]$Encoder = "",
    [string]$VideoBitrate = "",
    [string]$Gl = "",
    [int]$TimeoutMinutes = 0,
    [switch]$ForcePack,
    [switch]$QueueOnly,
    [switch]$PackOnly,
    [switch]$NoOpen
)

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

# --- Defaults ---------------------------------------------------------------
# `npm run` on Windows silently discards "-Flag" arguments, so the environment
# variables below are the supported way to configure an npm-triggered render.
if (-not $Composition) { $Composition = if ($env:COLAB_COMPOSITION) { $env:COLAB_COMPOSITION } else { "Mellomfinansiering66s" } }
if (-not $DriveRoot) { $DriveRoot = $env:COLAB_DRIVE_ROOT }
$explicitCrf = ($Crf -gt 0) -or [bool]$env:COLAB_CRF
if ($Crf -le 0) { $Crf = if ($env:COLAB_CRF) { [int]$env:COLAB_CRF } else { 18 } }
if ($Concurrency -le 0 -and $env:COLAB_CONCURRENCY) { $Concurrency = [int]$env:COLAB_CONCURRENCY }
if (-not $Encoder) { $Encoder = if ($env:COLAB_ENCODER) { $env:COLAB_ENCODER.ToLowerInvariant() } else { "auto" } } else { $Encoder = $Encoder.ToLowerInvariant() }
if (-not $VideoBitrate) { $VideoBitrate = if ($env:COLAB_VIDEO_BITRATE) { $env:COLAB_VIDEO_BITRATE } else { "18M" } }
if (-not $Gl -and $env:COLAB_GL) { $Gl = $env:COLAB_GL.ToLowerInvariant() } elseif ($Gl) { $Gl = $Gl.ToLowerInvariant() }
if ($TimeoutMinutes -le 0) { $TimeoutMinutes = if ($env:COLAB_TIMEOUT_MINUTES) { [int]$env:COLAB_TIMEOUT_MINUTES } else { 360 } }
if (-not $ForcePack -and $env:COLAB_FORCE_PACK -eq "1") { $ForcePack = $true }
if (-not $QueueOnly -and $env:COLAB_QUEUE_ONLY -eq "1") { $QueueOnly = $true }
if (-not $NoOpen -and $env:COLAB_NO_OPEN -eq "1") { $NoOpen = $true }

# --- Validate ---------------------------------------------------------------
if ($Composition -notmatch '^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$') {
    throw @"
Invalid composition id: '$Composition'

Expected a Remotion composition id such as Mellomfinansiering66s.
If you used  npm run render:colab -- -Flag value , note that npm on Windows
discards -Flag arguments; the bare value then lands in -Composition.
Use one of:
  npm run render:colab -- Mellomfinansiering66s
  powershell -ExecutionPolicy Bypass -File scripts\colab-render.ps1 -Composition Mellomfinansiering66s
"@
}
if ($DriveRoot -and -not (Test-Path -LiteralPath $DriveRoot -PathType Container)) {
    throw "DriveRoot is not a directory: $DriveRoot`nIs Google Drive for desktop running? Otherwise create it, or pass an existing path."
}
if ($Encoder -notin @("auto", "nvenc", "x264")) {
    throw "Invalid Encoder: '$Encoder' (expected: auto, nvenc, or x264)"
}
if ($Gl -and $Gl -notin @("auto", "angle-egl", "vulkan", "egl", "swangle")) {
    throw "Invalid Gl: '$Gl' (expected: auto, angle-egl, vulkan, egl, or swangle)"
}

function Resolve-DriveRoot {
    if ($DriveRoot) {
        if (-not (Test-Path $DriveRoot)) { throw "DriveRoot not found: $DriveRoot" }
        return $DriveRoot
    }
    $candidates = @(
        (Join-Path $env:USERPROFILE "Google Drive\My Drive"),
        (Join-Path $env:USERPROFILE "Google Drive"),
        "G:\My Drive",
        "H:\My Drive",
        "I:\My Drive"
    )
    foreach ($c in $candidates) {
        if (Test-Path $c) { return $c }
    }
    throw "Google Drive folder not found. Install Google Drive for desktop, or pass -DriveRoot 'X:\My Drive'."
}

function Get-ProjectHash {
    $skip = '\\(node_modules|out|\.git|pusse-opp-fellen)\\'
    $files = Get-ChildItem -Path $root -Recurse -File -Force |
        Where-Object { $_.FullName -notmatch $skip -and $_.Name -ne ".env" } |
        Sort-Object FullName
    $hashes = foreach ($f in $files) {
        (Get-FileHash -LiteralPath $f.FullName -Algorithm SHA256).Hash
    }
    $sha = [System.Security.Cryptography.SHA256]::Create()
    $bytes = [Text.Encoding]::UTF8.GetBytes(($hashes -join "|"))
    $digest = $sha.ComputeHash($bytes)
    ($digest | ForEach-Object { $_.ToString("x2") }) -join ""
}

$drive = Resolve-DriveRoot
$proj = Join-Path $drive "vurderboligen"
$queue = Join-Path $proj "render-queue"
$renders = Join-Path $proj "renders"
New-Item -ItemType Directory -Path $queue, $renders -Force | Out-Null

Write-Host "Drive   : $proj"
Write-Host "Worker  : notebooks/ColabRenderQueue.ipynb (must be running in Colab)"

# --- 1. Pack + upload only when the project actually changed -----------------
# The zip is named after the project's content hash, so a stale copy on Drive can
# never be mistaken for an up-to-date one (the job carries the exact file + sha).
$currentHash = Get-ProjectHash
$zipName = "instgram-video3D-$($currentHash.Substring(0, 12)).zip"
$zipPath = Join-Path $proj $zipName
$needPack = $ForcePack -or -not (Test-Path -LiteralPath $zipPath)

if ($needPack) {
    Write-Host "Packing project (content $($currentHash.Substring(0, 12))) - this is the slow part ..."
    $tempZip = Join-Path $env:TEMP ("colab-pack-" + [guid]::NewGuid().ToString("N") + ".zip")
    powershell -ExecutionPolicy Bypass -File (Join-Path $PSScriptRoot "pack-for-colab.ps1") -Out $tempZip
    if (-not (Test-Path $tempZip)) { throw "Packing failed - zip not created." }
    Move-Item -LiteralPath $tempZip -Destination $zipPath -Force
    Write-Host "Zip uploaded: $zipPath"
} else {
    Write-Host "Project unchanged ($($currentHash.Substring(0, 12))) - reusing zip."
}

$zipSha = (Get-FileHash -LiteralPath $zipPath -Algorithm SHA256).Hash.ToLowerInvariant()

# Drop project zips that no queued job needs and that are older than 2 hours.
$referenced = @()
Get-ChildItem $queue -Filter *.job.json -File -ErrorAction SilentlyContinue | ForEach-Object {
    try { $referenced += (Get-Content -LiteralPath $_.FullName -Raw | ConvertFrom-Json).zip } catch { }
}
Get-ChildItem $proj -Filter "instgram-video3D*.zip" -File -ErrorAction SilentlyContinue |
    Where-Object {
        $_.Name -ne $zipName -and
        $_.Name -notin $referenced -and
        $_.LastWriteTime -lt (Get-Date).AddHours(-2)
    } |
    ForEach-Object {
        Write-Host "Removing stale zip: $($_.Name)"
        Remove-Item -LiteralPath $_.FullName -Force -ErrorAction SilentlyContinue
    }

if ($PackOnly) {
    Write-Host ""
    Write-Host "PackOnly: project zip is on Drive, no job queued."
    Write-Host "Zip  : $zipPath ($([math]::Round((Get-Item $zipPath).Length / 1MB, 1)) MB)"
    Write-Host "Sha  : $zipSha"
    exit 0
}

# --- 2. Create the job ------------------------------------------------------
$id = "$(Get-Date -Format 'yyyyMMdd-HHmmss')-$Composition"
$job = [ordered]@{
    id           = $id
    composition  = $Composition
    zip          = $zipName
    zipSha       = $zipSha
    crf          = $Crf
    explicitCrf  = $explicitCrf
    encoder      = $Encoder
    videoBitrate = $VideoBitrate
    createdAt    = (Get-Date).ToString("o")
}
if ($Concurrency -gt 0) { $job.concurrency = $Concurrency }
if ($Gl) { $job.gl = $Gl }
$jobPath = Join-Path $queue "$id.job.json"
$jobTemp = Join-Path $queue "$id.job.json.tmp"
$utf8 = New-Object System.Text.UTF8Encoding($false)
[IO.File]::WriteAllText($jobTemp, ($job | ConvertTo-Json), $utf8)
Move-Item -LiteralPath $jobTemp -Destination $jobPath -Force

$concLabel = if ($Concurrency -gt 0) { "$Concurrency" } else { "auto" }
$encLabel = if ($explicitCrf -and $Encoder -ne "x264") { "x264 (explicit crf $Crf)" } elseif ($Encoder -eq "x264") { "x264 (crf $Crf)" } else { "$Encoder (bitrate $VideoBitrate, fallback crf $Crf)" }
Write-Host ""
Write-Host "Queued job : $id"
Write-Host "Composition: $Composition (encoder $encLabel, concurrency $concLabel)"

if ($QueueOnly) {
    Write-Host "QueueOnly: job left in $queue - the Colab worker will pick it up."
    exit 0
}

# --- 3. Wait for the worker -------------------------------------------------
$statusPath = Join-Path $renders "$id.json"
$remoteMp4 = Join-Path $renders "$id.mp4"
$deadline = (Get-Date).AddMinutes($TimeoutMinutes)
$lastStatus = ""
Write-Host "Waiting for Colab (Ctrl+C stops waiting, the job keeps rendering) ..."

while ($true) {
    if (Test-Path $statusPath) {
        $st = $null
        try { $st = Get-Content -LiteralPath $statusPath -Raw | ConvertFrom-Json } catch { }
        if ($st -and $st.status -and $st.status -ne $lastStatus) {
            $lastStatus = $st.status
            Write-Host "  status: $($st.status)"
        }
        if ($st -and $st.status -eq "done") {
            if (-not (Test-Path $remoteMp4)) {
                Start-Sleep -Seconds 5
            } else {
                $localOut = Join-Path $root "out\$Composition.mp4"
                New-Item -ItemType Directory -Path (Split-Path $localOut) -Force | Out-Null
                Copy-Item -LiteralPath $remoteMp4 -Destination $localOut -Force
                Write-Host ""
                Write-Host "Done: $localOut"
                if ($st.gpu) {
                    $perf = if ($st.renderSeconds) { " in $([math]::Round([double]$st.renderSeconds, 1))s" } else { "" }
                    $fpsTxt = if ($st.effectiveFps) { " ($($st.effectiveFps) fps)" } else { "" }
                    Write-Host "Colab: $($st.gpu) | gl=$($st.gl) ($($st.chromeMode)) | $($st.encoder) | c=$($st.concurrency)$perf$fpsTxt"
                }
                if ($st.probe) { Write-Host "Probe: $($st.probe)" }
                $mb = [math]::Round((Get-Item $localOut).Length / 1MB, 1)
                Write-Host "Size : $mb MB"
                if (-not $NoOpen) { explorer.exe /select,$localOut }
                exit 0
            }
        }
        if ($st -and $st.status -eq "failed") {
            throw "Colab render failed: $($st.error)"
        }
    }
    if ((Get-Date) -gt $deadline) {
        throw "Timed out after $TimeoutMinutes min. Is the Colab worker notebook running?"
    }
    Start-Sleep -Seconds 5
}
