# Rendering on Google Colab Pro (GPU queue system)

Renders run on a **Colab Pro GPU VM** using hardware-accelerated 3D WebGL and NVENC encoding. Your PC only uploads the project and downloads the finished MP4.

```
PC                                       Google Drive                        Colab (worker)
scripts/colab-render.ps1  ──zip──────▶   vurderboligen/instgram-video3D-<hash>.zip
                          ──job──────▶   vurderboligen/render-queue/*.job.json ──▶ render
out/<Composition>.mp4     ◀──mp4──────   vurderboligen/renders/<id>.mp4   ◀──
```

## One-time setup

1. **Google Drive for desktop** — install it, sign in, and use **Mirror** mode (so a real local
   folder exists, e.g. `C:\Users\<you>\Google Drive\My Drive` or `G:\My Drive`).
   Without this the scripts cannot reach Drive; `-DriveRoot "X:\My Drive"` overrides auto-detection.
2. **Start the worker in Colab** — upload [`ColabRenderQueue.ipynb`](./ColabRenderQueue.ipynb) to
   [colab.research.google.com](https://colab.research.google.com) (File → Upload notebook), select
   **Runtime → Change runtime type → L4 GPU** (recommended on Colab Pro; **A100** or **T4 High-RAM** also work),
   then `Runtime → Run all` and allow Drive access. Leave the tab open.
   The first job installs npm dependencies + Chrome for Testing and probes the GPU; later jobs reuse them.

## Every render after that

```powershell
npm run render:colab                                   # Mellomfinansiering66s (default)
npm run render:colab -- ArvetBolig58s                   # another composition (bare value!)
npm run render -- Mellomfinansiering66s                 # local render (fallback, no Colab)
powershell -File scripts\colab-render.ps1 -Composition ArvetBolig58s   # full flags
```

The trigger:

1. hashes the project and uploads only when needed — the zip is named after that hash
   (`instgram-video3D-<hash12>.zip`), so a stale copy can never be rendered by accident
   (first upload ~79 MB, later jobs reuse it). Zips older than 2 h that no queued job
   references are cleaned up automatically;
2. writes a job into `render-queue/`;
3. waits (default up to 6 h), showing `running` → `done`;
4. copies `renders/<id>.mp4` to `out/<Composition>.mp4` and opens Explorer with it selected.

### Options

| | |
|---|---|
| `-Composition <id>` | Composition to render (default `Mellomfinansiering66s`) |
| `-QueueOnly` | Queue and exit without waiting |
| `-PackOnly` | Only refresh the zip on Drive, no job |
| `-ForcePack` | Re-upload the zip even if nothing changed |
| `-DriveRoot "X:\My Drive"` | Override Drive auto-detection |
| `-Crf`, `-Concurrency`, `-TimeoutMinutes` | Quality (forces `libx264` when set) / parallelism (`auto` by default) / wait limit |
| `-Encoder <auto\|nvenc\|x264>` | Video encoder (`auto` uses `h264_nvenc` on L4/T4, `libx264` on A100/CPU) |
| `-VideoBitrate <rate>` | Target bitrate for NVENC (default `18M`) |
| `-Gl <auto\|angle-egl\|vulkan\|egl\|swangle>` | Override WebGL backend (default auto-probes `angle-egl → vulkan → egl`) |
| `-NoOpen` | Don't open Explorer when done |

### Configuring through `npm run`

**npm on Windows silently discards `-Flag` arguments** after `--`, which is why a bare value
(`npm run render:colab -- ArvetBolig58s`) is the safe form. For the rest, use environment
variables instead of flags:

```powershell
$env:COLAB_DRIVE_ROOT = "G:\My Drive"
$env:COLAB_ENCODER = "auto"         # auto | nvenc | x264
$env:COLAB_VIDEO_BITRATE = "18M"    # used with h264_nvenc
$env:COLAB_CRF = "18"               # setting COLAB_CRF switches that job to libx264
$env:COLAB_CONCURRENCY = "12"       # omit to let Colab auto-tune per GPU tier
$env:COLAB_GL = "auto"              # auto | angle-egl | vulkan | egl | swangle
$env:COLAB_TIMEOUT_MINUTES = "360"
$env:COLAB_QUEUE_ONLY = "1"         # queue and exit
$env:COLAB_NO_OPEN = "1"
$env:COLAB_FORCE_PACK = "1"
npm run render:colab
```

The script now validates the composition id and fails loudly instead of writing a broken job.

## Colab Pro tuning

- **Best Colab Pro GPU tier — L4 GPU:** **L4** gives the best speed and compute-unit value for Remotion 3D renders: **12 vCPU, 53 GB RAM, 22.5 GB VRAM, and dual NVENC** encoders.
- **GPU WebGL acceleration:** On NVIDIA runtimes, the worker switches from `headless-shell` + `swangle` (CPU) to **`--chrome-mode=chrome-for-testing`** and auto-probes **`angle-egl → vulkan → egl`** via `npx remotion gpu`, falling back to `swangle` only on CPU runtimes.
- **Hardware H.264 encoding (`h264_nvenc`) vs `libx264`:**
  - On **L4** and **T4**, the worker probes Remotion's bundled FFmpeg with a 0.1 s `h264_nvenc` encode and uses **`--hardware-acceleration=if-possible --video-bitrate=18M`**.
  - On **A100** (which has no NVENC silicon) or **CPU**, or whenever `-Crf` / `COLAB_CRF` is explicitly passed, it automatically uses **`libx264 --crf=18 --x264-preset=faster`** (passing `--crf` disables NVENC in Remotion).
- **Auto-tuned concurrency:** With `CONCURRENCY = "auto"` (and no `-Concurrency` override), the worker picks **`12` on L4**, **`10` on A100** (leaving 2 vCPUs for `libx264`), **`8` on T4 High-RAM**, and **`4` on T4 Standard**.
- Pro sessions are long, but if the runtime still recycles, reopen the notebook and `Run all` again;
  queued jobs and finished renders are in Drive, so nothing is lost.
- Clean `vurderboligen/renders/` in Drive occasionally; old MP4s are not deleted automatically.

## Troubleshooting

| Symptom | Fix |
|---|---|
| `Google Drive folder not found` | Install Drive for desktop or pass `-DriveRoot` |
| `Invalid composition id` | You passed `-Flag` args through `npm run`; npm drops them. Use `npm run render:colab -- <id>` or call the script directly |
| Job stays `running` for hours | Check the Colab tab — the worker cell must still be executing |
| `zip never finished syncing to Drive` | Drive upload was interrupted; rerun the trigger with `-ForcePack` |
| Worker died mid-job | `Run all` again; the job file is still in the queue and will re-render |
| Type errors | Run `npx tsc --noEmit` locally first — the worker renders whatever it is given |
| `NO HARDWARE GPU ACCELERATION` in worker log | Colab started on a CPU runtime; switch via `Runtime → Change runtime type → L4 GPU` and `Run all` |
