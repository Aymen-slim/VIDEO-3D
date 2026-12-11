# Packs this Remotion project into a zip you can upload to Google Drive and
# unzip on Google Colab. Excludes node_modules, out, .git and .env.
#
# Usage (from anywhere):
#   powershell -ExecutionPolicy Bypass -File scripts\pack-for-colab.ps1
#   powershell ... -File scripts\pack-for-colab.ps1 -Out "D:\instgram-video3D.zip"

param(
    [string]$Out = "$env:USERPROFILE\Desktop\instgram-video3D.zip"
)

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$stage = Join-Path $env:TEMP ("colab-pack-" + [guid]::NewGuid().ToString("N"))
$stageProject = Join-Path $stage "instgram-video3D"

Write-Host "Staging $root (without node_modules / out / .git / .env) ..."
New-Item -ItemType Directory -Path $stageProject -Force | Out-Null

robocopy $root $stageProject /E /XD node_modules out .git .remotion dist pusse-opp-fellen /XF .env /NFL /NDL /NJH /NJS /NP | Out-Null
if ($LASTEXITCODE -ge 8) { throw "robocopy failed with exit code $LASTEXITCODE" }

if (Test-Path $Out) { Remove-Item $Out -Force }
Write-Host "Compressing -> $Out"

# Compress-Archive on Windows PowerShell 5.1 (.NET Framework) writes backslash
# entry names. Info-ZIP's `unzip` on Colab reports that as a warning and exits
# nonzero, which the worker treats as a failed render. bsdtar writes
# spec-compliant forward-slash entries, so use it instead.
$tar = Join-Path $env:SystemRoot "System32\tar.exe"
if (-not (Test-Path $tar)) {
    throw "tar.exe not found. Windows 10 1803+ is required to create a Colab-safe zip."
}
& $tar -a -c -f $Out -C $stage "instgram-video3D"
if ($LASTEXITCODE -ne 0) { throw "tar failed with exit code $LASTEXITCODE" }
Remove-Item $stage -Recurse -Force

$mb = [math]::Round((Get-Item $Out).Length / 1MB, 1)
Write-Host ""
Write-Host "Done: $Out ($mb MB)"
Write-Host "Next: upload it to Google Drive (e.g. MyDrive/vurderboligen/instgram-video3D.zip)"
Write-Host "and run notebooks/ColabRenderQueue.ipynb (or notebooks/ColabRender.ipynb) in https://colab.research.google.com"
