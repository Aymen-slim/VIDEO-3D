# VurderBoligen 3D Daylight Architectural Editorial — Style & Skill Guide

Self-contained production specification for creating new Norwegian vertical Reels (`1080×1920`, `60 fps`) in the exact style of **`ArvetBolig58s`** (`vurderboligen.no`, targeting 35+ Norwegian homeowners).

---

## 1. Visual Identity & Design Tokens (`src/tax/taxTheme.ts`)

- **Aesthetic:** Daylight Scandinavian architectural-editorial studio. Tactile museum-scale dioramas on a beveled **terrazzo + Nordic oak + brushed brass plinth** (`DaylightStudioStage`), crisp `0px` architectural HUD corners, and high-trust editorial typography.
- **Exact `SITE_PALETTE` Hex Tokens:**
  - Page / Studio Canvas: `#EDF0E7` (sage-oatmeal), `#FFFFFF` (white), `#DCE2CF` (sage-mid)
  - Pine / Brand / Trust: `#5D726A` (deep pine), `#43544E` (dark pine), `#147A53` (logo emerald), `#0F291E` (logo forest)
  - CTA & Highlights: `#B8C49E` (sage-action CTA with `#000000` ink), `#FFF7D4` (butter highlight)
  - Loss / Warning: `#B85A3F` (terracotta), `#D97559` (light terracotta), `#FFF1F0` (terracotta tint)
  - Ink & Borders: `#000000` (black), `#292823` (charcoal), `#5A5954` (muted), `#DFDFDF` / `#BFBFBD` / `#E6EBE0`
- **Safe Margins (`TAX_SAFE`):** `1080×1920`, horizontal margin `72px`, captions placed in upper-mid safe zone (`captionTopPercent: 10.5`) so bottom-third 3D dioramas and smartphones stay unobstructed.

---

## 2. Typography Triad (`src/arvet/arvetFonts.ts` + `src/tax/taxFonts.ts`)

- **Display Serif:** `Source Serif 4` (Norwegian headlines & legal titles)
- **UI & Captions:** `Albert Sans` (`tabular-nums`, crisp readability on mobile)
- **Archival / Telemetry Mono:** `IBM Plex Mono` (`500`, `600`, `700`, `latin` + `latin-ext` for `æ ø å Æ Ø Å` — used for NOK axis ticks, `§` citations, timestamps, and step counters)

---

## 3. 3D Stage, Lighting & Post-Processing (`src/arvet/ArvetWorldStage.tsx`, `src/tax/TaxPostProcessing.tsx`)

- **Camera Lenses:** Perspective telephoto cinema framing (`fov: 35°–41°`), driven deterministically via `SyncCamera` from `useCurrentFrame()`.
- **Lighting & IBL:**
  - Call `RectAreaLightUniformsLib.init()` once at module scope for physical softboxes (`<rectAreaLight>`).
  - `<Environment resolution={256} frames={1}>` with `<Lightformer>` softboxes and `scene.environmentIntensity = 0.82`.
  - Tightened `2048px` directional shadow frustum + candela rim `<spotLight>` + `ContactShadowPlane` underneath key props.
- **Post-Processing (`TaxPostProcessing`):**
  - **Rule (zero shader rebuilds / VRAM leaks):** Keep constant JSX props on `<DepthOfField>` and `<Bloom>` and mutate `dofRef` / `bloomRef` imperatively inside `useLayoutEffect`.
  - Includes `<N8AO halfRes />`, `<DepthOfField>` (ramp `bokehScale` to `4.5` on Scene 6 behind the smartphone), `<Bloom luminanceThreshold={1.2} mipmapBlur />`, subtle `<Noise opacity={0.018} />`, `<Vignette />`, and `<ToneMapping mode={ToneMappingMode.ACES_FILMIC} />`.
  - Pass `multisampling={4}` to `<EffectComposer>` for smooth anti-aliased smartphone & brass edges.

---

## 4. Realistic 3D Smartphone & 2-Step Site Bridge (`src/arvet/ArvetPhone3D.tsx`)

- **Hardware Geometry:** Extruded rounded titanium chassis (`PHONE_W = 2.68`, `PHONE_H = 5.48`, `PHONE_R = 0.44`, `BEVEL = 0.05`, `bevelSegments = 12`) with `meshPhysicalMaterial` (`metalness: 1`, `roughness: 0.3`, `clearcoat: 0.6`), black cover glass bezel, diagonal glare overlay (`AdditiveBlending`), capsule side buttons (action, volume rocker, power), antenna bands, USB-C + speaker grilles, and frosted back camera plateau.
- **Rounded OLED Screen:** `roundedPlane(2.5, 5.278, 0.36)` mapped to a `720×1520` `CanvasTexture` (`anisotropy = 16`, `LinearMipmapLinearFilter`). Boost `meshBasicMaterial` `color={new THREE.Color(1.17, 1.17, 1.17)}` with `toneMapped={false}` so ACES Filmic keeps white UI crisp while staying below bloom threshold `1.2`.
- **iOS Status Bar:** Drawn via `drawIosStatusBar()` (time `09:41`, signal bars, `5G`, battery glyph, and Dynamic Island with radial lens reflection).
- **Conversion Flow:**
  - `uiProgress 0.00–0.68`: Live replica of the target `vurderboligen.no/verktoy/...` calculator.
  - `0.68–0.80`: Interactive tap on the `#B8C49E` CTA button.
  - `0.80–1.00`: Transition to `/koble-til-megler` Step 5 (*«0 kr · Under 60 sek · Vi spør aldri om e-post»*).

---

## 5. Deterministic Motion & Seam Grammar (`src/arvet/arvetMotion.ts`)

- **100% Deterministic:** Every transform, material, and UI progress derives purely from `useCurrentFrame()` / `fps`. **No idle `Math.sin` wobble** on hero architectural props.
- **Vector Ledger (`ARVET_SEAMS`):**
  - Default flow: `cut-left` (velocity-matched `POWER3_IN` exit → `POWER4_OUT` entry with optical motion blur on the wrapper `<div>`).
  - Deep dives (e.g., into dossier or smartphone): `zoom-push` (`d(scale)/dt > 0` across both exit and entry).
  - Final payoff (to End Card): `inverse-zoom-pull` (`d(scale)/dt < 0`).
  - Keep wrapper background opaque `#EDF0E7` so seams never flash black.
- **HUD & Captions (`ArvetHUD.tsx`, `ArvetCaptions.tsx`):**
  - Cascade HUD elements cleanly with `waterfallEntry()`.
  - Word-by-word masked captions (`overflow: "hidden"` container) driven by ElevenLabs word timestamps.

---

## 6. Norwegian Audio Pipeline (`scripts/generate_arvet_audio.py`)

- **Voiceover:** ElevenLabs API (`/v1/text-to-speech/{voice_id}/with-timestamps`) using `model_id: "eleven_v4"`, `language_code: "no"`, default voice `3XGVM0BScQbNxcC3uOPZ` (Thomas Magne), `TEMPO = 1.08`, mastered via FFmpeg (`highpass=80`, presence EQ, `acompressor`, `loudnorm=I=-15:TP=-1.5:LRA=6`) → `48 kHz` stereo WAVs + `<slug>-timeline.json`.
- **TTS vs. Subtitle Formatting:** Spell numbers and legal sections out in `voText` (*«sju og en halv million»*, *«skatteloven paragraf ni sju»*) and map them back to crisp tabular Norwegian digits via `DISPLAY_PHRASE_REPLACEMENTS` (*«7,5 mill. kr»*, *«Skatteloven § 9-7»*).
- **Music & Foley:** `100 BPM` Scandinavian editorial beat + procedural/synthesized tactile SFX (`impact-thud`, `brass-stamp`, `slice`, `pop`, `alert-buzz`, `whoosh-fast`, `tick`, `ui-tap`, `riser-clean`).

---

## 7. Files to Copy When Starting a New Video (e.g. `Mellomfinansiering66s`)

To reproduce this style in a new Remotion composition inside this repo (or when sharing with another AI agent):
1. **Shared Core (keep as-is):** `package.json`, `remotion.config.ts`, `src/Root.tsx`, `src/theme.ts`, `src/AudioTrack.tsx`, `src/ui/RollingOdometer.tsx`, `src/tax/{taxTheme.ts,taxFonts.ts,taxTextures.ts,Tax3DAssets.tsx,TaxPostProcessing.tsx}`, `src/three/{NorwegianHouse.tsx,YardEnvironment.tsx,textures.ts}`.
2. **Template Folder to Duplicate & Adapt:** `src/arvet/*` → `src/<new-slug>/*` and `scripts/generate_arvet_audio.py` → `scripts/generate_<new-slug>_audio.py`.
3. **Requirements in Target Environment:** Node.js `20+`, Python `3.11+`, FFmpeg `7+`, and `.env` containing `ELEVENLABS_API_KEY`.

---

## 8. Verification & Render Commands

```powershell
# 1. Generate Norwegian VO, 100 BPM BGM, SFX & frame timeline
python scripts/generate_<slug>_audio.py

# 2. Type-check
npx tsc --noEmit

# 3. Inspect keyframe stills before full render
npx remotion still <CompositionId> out/stills/frame_01.png --frame=<N>

# 4. Render final 1080x1920 60fps MP4 (use >=180s timeout for initial WebGL shader compile)
npx remotion render <CompositionId> out/<CompositionId>.mp4 --codec=h264 --crf=18 --timeout=180000

# 5. Verify streams & duration
ffprobe -v error -show_entries format=duration:stream=codec_type,codec_name,width,height,r_frame_rate -of compact out/<CompositionId>.mp4
```
