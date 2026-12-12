# Active System Style — VurderBoligen 3D Daylight Architectural Editorial

**Status: ACTIVE (adopted 2026-12-09, "for now").** This is the governing
production system for all work in this repo until the user explicitly
replaces or removes it. Do not silently deviate from it — if code or a
request conflicts with it, flag the conflict; a newer explicit user
instruction wins.

**Source of truth (full spec, sections 1–8):**
[`STYLE_ARVET_EDITORIAL_3D.md`](./STYLE_ARVET_EDITORIAL_3D.md) — also loaded
automatically via `instructions` in `opencode.jsonc`. Read it in full before
any design, 3D, motion, caption, or audio work. The hard rules below are a
distillation; the style file wins on detail.

## Hard rules (non-negotiable while active)

### Format & safe margins
- Norwegian vertical Reels: `1080×1920`, `60 fps`, targeting 35+ homeowners
  (`vurderboligen.no`, style of `ArvetBolig58s`).
- `TAX_SAFE`: horizontal margin `72px`; captions in the upper-mid safe zone
  (`captionTopPercent: 10.5`) — never obstruct the bottom-third dioramas /
  smartphones.

### Visual identity (`src/tax/taxTheme.ts`)
- Daylight Scandinavian architectural-editorial studio: tactile museum-scale
  dioramas on a beveled terrazzo + Nordic oak + brushed brass plinth
  (`DaylightStudioStage`), `0px` architectural HUD corners.
- Exact palette — Canvas `#EDF0E7` `#FFFFFF` `#DCE2CF`; Pine/brand `#5D726A`
  `#43544E` `#147A53` `#0F291E`; CTA/highlight `#B8C49E` (ink `#000000`)
  `#FFF7D4`; loss/warning `#B85A3F` `#D97559` `#FFF1F0`; ink/borders
  `#000000` `#292823` `#5A5954` `#DFDFDF` `#BFBFBD` `#E6EBE0`.
- Seam wrappers stay opaque `#EDF0E7` — seams must never flash black.

### Typography (`src/arvet/arvetFonts.ts`, `src/tax/taxFonts.ts`)
- `Source Serif 4` (headlines/legal), `Albert Sans` (`tabular-nums`, UI &
  captions), `IBM Plex Mono` 500/600/700 `latin`+`latin-ext` (æ ø å Æ Ø Å —
  NOK ticks, `§` citations, timestamps, step counters).

### 3D stage, lighting & post (`src/arvet/ArvetWorldStage.tsx`, `src/tax/TaxPostProcessing.tsx`)
- Telephoto cinema camera `fov 35°–41°`, driven deterministically via
  `SyncCamera` from `useCurrentFrame()`.
- `RectAreaLightUniformsLib.init()` once at module scope; `<Environment
  resolution={256} frames={1}>` + `<Lightformer>`, `environmentIntensity =
  0.82`; tightened `2048px` shadow frustum, rim `<spotLight>`,
  `ContactShadowPlane` under key props.
- Post rule (zero shader rebuilds/VRAM leaks): constant JSX props on
  `<DepthOfField>`/`<Bloom>`, mutate `dofRef`/`bloomRef` imperatively in
  `useLayoutEffect`. `<N8AO halfRes />`, DOF ramp `bokehScale → 4.5` (Scene 6
  behind smartphone), `<Bloom luminanceThreshold={1.2} mipmapBlur />`,
  `<Noise opacity={0.018} />`, `<Vignette />`, ACES Filmic tone mapping,
  `multisampling={4}` on `<EffectComposer>`.

### Smartphone & 2-step site bridge (`src/arvet/ArvetPhone3D.tsx`)
- Extruded titanium chassis `PHONE_W 2.68 · PHONE_H 5.48 · PHONE_R 0.44 ·
  BEVEL 0.05 · bevelSegments 12`, physical material (`metalness 1, roughness
  0.3, clearcoat 0.6`), glare overlay, capsule buttons, antenna bands,
  USB-C/speaker grilles, frosted camera plateau.
- Screen `roundedPlane(2.5, 5.278, 0.36)`, `720×1520` CanvasTexture
  (`anisotropy 16`), `meshBasicMaterial` color `1.17` + `toneMapped={false}`
  (crisp under ACES, below bloom `1.2`). iOS bar via `drawIosStatusBar()`
  (`09:41`, `5G`, Dynamic Island).
- `uiProgress 0.00–0.68` calculator replica → `0.68–0.80` tap on `#B8C49E`
  CTA → `0.80–1.00` `/koble-til-megler` Step 5 («0 kr · Under 60 sek · Vi
  spør aldri om e-post»).

### Deterministic motion & seams (`src/arvet/arvetMotion.ts`)
- Everything derives purely from `useCurrentFrame()`/`fps`. **No idle
  `Math.sin` wobble** on hero props.
- `ARVET_SEAMS`: default `cut-left` (`POWER3_IN` exit → `POWER4_OUT` entry +
  optical blur), deep dives `zoom-push` (`d(scale)/dt > 0`), final payoff
  `inverse-zoom-pull` (`d(scale)/dt < 0`).
- HUD cascades via `waterfallEntry()`; word-by-word masked captions
  (`overflow: hidden`) from ElevenLabs word timestamps.

### Norwegian audio (`scripts/generate_arvet_audio.py`)
- ElevenLabs `eleven_v4`, `language_code: "no"`, voice
  `3XGVM0BScQbNxcC3uOPZ` (Thomas Magne), `TEMPO = 1.08`, FFmpeg master
  (`highpass=80`, presence EQ, `acompressor`,
  `loudnorm=I=-15:TP=-1.5:LRA=6`) → 48 kHz stereo WAVs + `<slug>-timeline.json`.
- `voText` spells numbers/law out («sju og en halv million», «skatteloven
  paragraf ni sju»); `DISPLAY_PHRASE_REPLACEMENTS` maps to tabular digits
  («7,5 mill. kr», «Skatteloven § 9-7»).
- `100 BPM` Scandinavian editorial beat + tactile SFX (`impact-thud`,
  `brass-stamp`, `slice`, `pop`, `alert-buzz`, `whoosh-fast`, `tick`,
  `ui-tap`, `riser-clean`).

## Starting a new video
- Keep shared core as-is: `package.json`, `remotion.config.ts`, `src/Root.tsx`,
  `src/theme.ts`, `src/AudioTrack.tsx`, `src/ui/RollingOdometer.tsx`,
  `src/tax/{taxTheme.ts,taxFonts.ts,taxTextures.ts,Tax3DAssets.tsx,TaxPostProcessing.tsx}`,
  `src/three/{NorwegianHouse.tsx,YardEnvironment.tsx,textures.ts}`.
- Duplicate & adapt: `src/arvet/*` → `src/<new-slug>/*`,
  `scripts/generate_arvet_audio.py` → `scripts/generate_<new-slug>_audio.py`.
- Environment: Node.js 20+, Python 3.11+, FFmpeg 7+, `.env` with
  `ELEVENLABS_API_KEY` (never print or commit the key).

## Verification & render (in order)
```powershell
python scripts/generate_<slug>_audio.py
npx tsc --noEmit
npx remotion still <CompositionId> out/stills/frame_01.png --frame=<N>
npx remotion render <CompositionId> out/<CompositionId>.mp4 --codec=h264 --crf=18 --timeout=180000
ffprobe -v error -show_entries format=duration:stream=codec_type,codec_name,width,height,r_frame_rate -of compact out/<CompositionId>.mp4
```
Inspect keyframe stills before any full render.

## Instagram Reel cover (always after finishing a video)
- After rendering `out/<CompositionId>.mp4`, always generate a `9:16` Instagram
  Reel cover image saved to `out/<CompositionId>-ig-cover.png` using the
  `image-generator` subagent.
- Match the VurderBoligen 3D Daylight Architectural Editorial style:
  - Soft warm off-white / light sage-stone studio background (`#EDF0E7`).
  - Centerpiece: tactile museum-scale 3D architectural diorama on a beveled
    terrazzo + Nordic oak plinth reflecting the video's topic.
  - Upper-third Norwegian editorial typography (`VURDERBOLIGEN.NO` eyebrow,
    bold topic headline, short subtitle) in `#292823` with `#147A53` pine green
    and `#B85A3F` terracotta accents; keep the bottom third uncluttered.
