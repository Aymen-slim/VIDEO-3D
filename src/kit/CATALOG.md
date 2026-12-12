# VurderBoligen 3D Editorial Kit — Named Asset Catalog

Every reusable 3D prop, studio lighting rig, smartphone shell, procedural texture factory, motion/seam curve, 2D HUD component, shared audio file, and Python audio helper lives here so new Reels can import them directly without recreating boilerplate.

Import anything from `../kit` (TypeScript) or `editorial_audio_kit` (Python).

---

## 1. Design Tokens & Constants (`src/kit/tokens.ts`)

| Name | File | Purpose |
|---|---|---|
| `SITE_PALETTE` | `src/kit/tokens.ts` *(from `src/tax/taxTheme.ts`)* | Exact VurderBoligen hex tokens (`#EDF0E7`, `#FFFFFF`, `#5D726A`, `#147A53`, `#B8C49E`, `#B85A3F`, etc.) |
| `TAX_SAFE` | `src/kit/tokens.ts` *(from `src/tax/taxTheme.ts`)* | `1080×1920`, `marginX: 72`, `captionTopPercent: 10.5` |
| `SERIF_FONT`, `SANS_FONT`, `MONO_FONT` | `src/kit/tokens.ts` *(from `src/arvet/arvetFonts.ts`)* | `Source Serif 4`, `Albert Sans`, `IBM Plex Mono` (`latin` + `latin-ext`) |
| `BRASS_COLOR`, `BRASS_HIGHLIGHT`, `DARK_BRONZE` | `src/kit/tokens.ts` | Standard architectural metals (`#C8A96E`, `#DFC388`, `#3C3832`) |
| `INK_DEEP`, `EMERALD_DEEP`, `TERRACOTTA_DEEP` | `src/kit/tokens.ts` | High-contrast archival print inks (`#111714`, `#0B3A26`, `#9D361C`) |
| `PLINTH_TOP_Y`, `CONTACT_SHADOW_Y`, `PLAQUE_DEFAULT_Y`, `PLAQUE_DEFAULT_TILT_X`, `BACKPLANE_DEFAULT_Y`, `BACKPLANE_DEFAULT_Z` | `src/kit/tokens.ts` | Verified zero-clipping stage coordinates |

---

## 2. Deterministic Motion & Seam Grammar (`src/kit/motion.ts`)

| Name | File | Purpose |
|---|---|---|
| `getActiveScene` | `src/kit/motion.ts` | Resolves `sceneIdx`, `scene`, `localFrame`, `durationFrames`, `remainingFrames` |
| `buildDefaultSeams` | `src/kit/motion.ts` | Builds a `SeamSpec[]` ledger (`cut-left`, `zoom-push` indices, `inverse-zoom-pull` finale) |
| `getSeamTransform` | `src/kit/motion.ts` | Velocity-matched CSS `transform`, `filter: blur(...)`, and `opacity` across scene cuts |
| `waterfallEntry` | `src/kit/motion.ts` | Binary snap + `POWER4_OUT` vertical arrival cascade for HUD cards |
| `nudgeCurve` | `src/kit/motion.ts` | 3-phase slow-fast-slow spatial transition (`20% / 18% / 62%`) |
| `snappyProgress` | `src/kit/motion.ts` | Clamped `POWER4_OUT` frame interpolation |
| `dampedImpactRecoil` | `src/kit/motion.ts` | Deterministic vertical camera bounce for brass stamps & block slams |
| `lerp3` | `src/kit/motion.ts` | Clamped 3D vector linear interpolation |
| `EASE_OUT`, `EASE_IN_OUT`, `POWER3_IN`, `POWER4_IN`, `POWER4_OUT`, `EXPO_OUT` | `src/kit/motion.ts` | Standard cubic-bezier easings |

---

## 3. Procedural Geometry, Coupled PBR & Textures (`src/kit/geometry.ts`, `src/kit/materials.ts`, `src/kit/textures.ts`)

| Name | File | Purpose |
|---|---|---|
| `getBeveledBoxGeometry` | `src/kit/geometry.ts` | Cached machined solid block with exact outer bounds, beveled arrises, world-density UVs & crease normals |
| `getMiteredFrameGeometry` | `src/kit/geometry.ts` | Closed 4-rail sculpted mitered frame (`gallery`, `liner`, `tray`) with along-rail `u` so brushed grains follow miters |
| `getFlutedShaftGeometry` | `src/kit/geometry.ts` | Unit-height 4-sided concave cove-fluted architectural column shaft (zero per-frame geometry churn) |
| `getGabledBlockGeometry` | `src/kit/geometry.ts` | Extruded beveled monolithic gabled volume with world-density box UVs |
| `getRoundedPlaneGeometry`, `createRoundedRectShape`, `createChamferRectShape`, `applyWorldBoxUVs`, `computeCreaseNormals`, `getCachedGeometry` | `src/kit/geometry.ts` | Shared procedural modeling, UV projection, crease-angle normal & cache helpers |
| `getKitPbrLibrary` | `src/kit/materials.ts` | Lazily generated seamless causal PBR map bundles (`map`, toroidal Sobel `normalMap`, `roughnessMap`) for terrazzo, pale/turned Nordic oak, brushed brass, dark bronze, brushed titanium, mineral stucco, matte lacquer, linen bookcloth, velvet, painted timber, birch bark, paper micro-tooth, birch leaf spray & scale ruler |
| `getTaxEditorialTextures` | `src/kit/textures.ts` *(from `src/tax/taxTextures.ts`)* | Legacy shared Terrazzo & Nordic Oak PBR map sets |
| `getStudioTextures` | `src/kit/textures.ts` *(from `src/three/textures.ts`)* | Lawn, driveway, timber, slate PBR maps |
| `getContactShadowMap` | `src/kit/textures.ts` | Cached dual-stage soft radial AO ground shadow texture |
| `createEngravedPlaqueTexture` | `src/kit/textures.ts` | `640×250` crisp archival front lectern plaque with inset hairline rule |
| `createBrassSealTexture` | `src/kit/textures.ts` | `512×512` radial spun-brass notary seal face with guilloché dentil chapter ring |
| `createKeyTagTexture` | `src/kit/textures.ts` | `512×256` brass-bordered architectural key fob tag |
| `createRuleTabletTexture` | `src/kit/textures.ts` | `512×360` rule-monolith front tablet (`eyebrow`, `value`, `footer`, `accent`) |
| `createBackplaneTexture` | `src/kit/textures.ts` | `1400×900` archival cotton-rag chart board with registration crosshairs |
| `createDossierTexture` | `src/kit/textures.ts` | `1024×1280` archival legal/financial certificate with dashed seal target |
| `drawArchivalPaper`, `drawRegistrationMarks`, `drawSharpRect`, `makeCanvas`, `toCanvasTexture`, `mulberry32` | `src/kit/textures.ts` | Deterministic canvas drawing primitives |

---

## 4. Studio Stage, Lighting & Shell (`src/kit/stage/`)

| Name | File | Purpose |
|---|---|---|
| `EditorialPromoShell` | `src/kit/stage/EditorialPromoShell.tsx` | Full 9:16 composition wrapper: `#EDF0E7` matte, seam wrapper, `ThreeCanvas`, navbar, captions, `AudioTrack` |
| `DaylightStudioStage` | `src/kit/stage/DaylightStudioStage.tsx` | Kit-scoped smooth cyclorama, multi-scale drafting grid floor with crosshairs, recessed shadow toe-kick, beveled seamless terrazzo + Nordic oak + brushed brass plinth with hairline metric scale inlay |
| `StudioIBL` | `src/kit/stage/StudioIBL.tsx` | Baked asymmetric softbox dome + kicker strip + negative-fill flags (`resolution=256, frames=1`, `environmentIntensity = 0.82`) |
| `StudioLights` | `src/kit/stage/StudioLights.tsx` | Calibrated ~2.9:1 key/fill `RectAreaLight` softboxes, candela rim `spotLight`, tightened `2048px` raking shadow sun with optional perceptual intensity props |
| `SyncCamera` (+ `CamPose`) | `src/kit/stage/SyncCamera.tsx` | Deterministic perspective camera + `fov` sync |
| `TaxPostProcessing` | `src/kit/stage/index.ts` *(from `src/tax/TaxPostProcessing.tsx`)* | `N8AO halfRes`, imperative `DepthOfField`, `Bloom (1.2)`, `Noise`, `Vignette`, `ACES_FILMIC` |

---

## 5. Named 3D Architectural Props (`src/kit/props/`)

| Name | File | Purpose |
|---|---|---|
| `NorwegianHouse` | `src/kit/props/index.ts` *(from `src/three/NorwegianHouse.tsx`)* | Classic Norwegian detached house (`enebolig`) with warm lit windows & porch |
| `BorettslagBuilding`, `buildBorettslagPlan` | `src/kit/props/BorettslagBuilding.tsx` | Seeded plan-driven 3-story Scandinavian apartment building (*borettslag*) with recessed front/side window apertures, slatted vertical oak batten bay, entry alcove, return-wrapped balconies & parapet roof |
| `ScandinavianPine` | `src/kit/props/index.ts` *(from `src/three/YardEnvironment.tsx`)* | Stylized Nordic spruce/pine tree |
| `NordicBirch` | `src/kit/props/NordicBirch.tsx` | Seeded queue-grown silver birch (*bjørk*) with flared root collar, radius-normalized lenticel bark & crown-volume-normal blended leaf-sprig cards |
| `StylizedNordicCar` | `src/kit/props/index.ts` *(from `src/three/YardEnvironment.tsx`)* | Minimalist electric vehicle on driveway (pass `position={[0, 0, 0]}`) |
| `NordicStreetlamp` | `src/kit/props/index.ts` *(from `src/three/YardEnvironment.tsx`)* | Warm Nordic streetlamp |
| `MiniFenceRow` | `src/kit/props/MiniFenceRow.tsx` | Peaked chamfered Nordic *stakittgjerde* picket fence with mitered post caps |
| `BrassKeyOnTray` | `src/kit/props/BrassKeyOnTray.tsx` | Mitered Nordic oak & recessed woven-velvet presentation tray + sculpted brushed-brass house key (flush emerald cloisonné crest, turned collar, continuous chamfered bitting) & fob tag |
| `LecternPlaque` | `src/kit/props/LecternPlaque.tsx` | Mitered angled lectern plaque with recessed brass inner fillet & glare-calibrated matte face |
| `BrassBackplane` | `src/kit/props/BrassBackplane.tsx` | Continuous 4-rail mitered brushed-brass & deep-pine gallery board with datum-grounded stanchions |
| `FlutedColumn` | `src/kit/props/FlutedColumn.tsx` | Unit-scaled 4-sided concave fluted column with bracketed brass corner tension rods, stepped bronze/brass plinth & mitered crown diffuser |
| `BrassDeltaBracket` | `src/kit/props/FlutedColumn.tsx` | Turned brushed-brass elevation caliper gauge with finial cones, pointed jaws & quarter-span graduations |
| `OakGalleryTable` | `src/kit/props/OakGalleryTable.tsx` | Beveled quartersawn Nordic oak gallery desk with brass edge belt, structural apron rails & turned sabot legs (`y = 1.60`) |
| `GlassHousePaperweight` | `src/kit/props/GlassHousePaperweight.tsx` | Monolithic beveled frosted-crystal gabled house paperweight with refracted brass hearth core, standing-seam roof, fluted brass tri-scale ruler & turned fountain pen |
| `DossierEaselAndStamp` | `src/kit/props/DossierEaselAndStamp.tsx` | Grounded brass A-frame easel + woven-bookcloth dossier with L-shaped pinned brass corners, layered sheets, coin-edge brass seal & continuous `LatheGeometry` turned-oak/brass stamp |
| `ContactShadowPlane` | `src/kit/props/ContactShadowPlane.tsx` | Dual-stage soft radial AO quad under props |
| `LaserSparksBurst` | `src/kit/props/LaserSparksBurst.tsx` | Deterministic velocity-aligned ballistic glowing ember streaks (`toneMapped={false}`) |
| `NorwayMap3D`, `NORWEGIAN_CITIES` | `src/kit/props/index.ts` *(from `src/three/NorwayMap3D.tsx`)* | 3D extruded Norway map with city markers |
| `PerimeterLaser`, `PlotSubdivisionFX` | `src/kit/props/index.ts` *(from `src/three/LaserAndHologram.tsx`)* | Laser slice & subdivision VFX |
| `RenovationProps` | `src/kit/props/index.ts` *(from `src/three/RenovationProps.tsx`)* | Renovation tools & props |

---

## 6. 3D Titanium Smartphone & iOS Screen Helpers (`src/kit/phone/`)

| Name | File | Purpose |
|---|---|---|
| `TitaniumPhone3D` | `src/kit/phone/TitaniumPhone3D.tsx` | Brushed-titanium iPhone chassis + `720×1520` rounded OLED screen (`drawScreen` callback) |
| `computeCameraLockedPhoneTransform` | `src/kit/phone/TitaniumPhone3D.tsx` | Camera-locked position & deterministic yaw sweep helper |
| `drawIosStatusBar` | `src/kit/phone/screenHelpers.ts` | `09:41`, signal bars, `5G`, battery, Dynamic Island |
| `drawVurderBoligenPhoneHeader` | `src/kit/phone/screenHelpers.ts` | Page background + VurderBoligen top bar + badge |
| `drawPhoneCtaButton` | `src/kit/phone/screenHelpers.ts` | `#B8C49E` `0px`-corner CTA button with press compression & emerald tap ripple |
| `drawPhoneTapHand` | `src/kit/phone/screenHelpers.ts` | Stylized finger sliding in to tap CTA |
| `drawKobleTilMeglerStep5` | `src/kit/phone/screenHelpers.ts` | Standard `/koble-til-megler` Step 5 form («Vi spør aldri om e-postadresse») |
| `drawHomeIndicator` | `src/kit/phone/screenHelpers.ts` | Bottom iOS home indicator pill |
| `PHONE_SCREEN_W`, `PHONE_SCREEN_H` | `src/kit/phone/screenHelpers.ts` | `720 × 1520` |

---

## 7. 2D Editorial HUD, Captions & Audio (`src/kit/ui/`)

| Name | File | Purpose |
|---|---|---|
| `VurderBoligenLogoMark` | `src/kit/ui/VurderBoligenLogoMark.tsx` | Geometric house + arrow SVG mark |
| `EditorialNavbar` | `src/kit/ui/EditorialNavbar.tsx` | Persistent top navbar (`0X/0N · <topicLabel>`) + progress bar |
| `EditorialCaptions` | `src/kit/ui/EditorialCaptions.tsx` | Waterfall-cut upper-mid captions (`terracottaWords`, `emeraldWords`) |
| `EditorialHudCard` | `src/kit/ui/EditorialHudCard.tsx` | Bottom-safe `0px` editorial card wrapper with `waterfallEntry()` |
| `PhoneFooterStrip` | `src/kit/ui/PhoneFooterStrip.tsx` | Compact bottom URL strip beneath `TitaniumPhone3D` |
| `EditorialEndCard` | `src/kit/ui/EditorialEndCard.tsx` | Frame-0-composed payoff End Card with sheen CTA & 3 trust tiles |
| `RollingOdometer` | `src/kit/ui/index.ts` *(from `src/ui/RollingOdometer.tsx`)* | Mechanical vertical rolling digit counter |
| `AudioTrack` | `src/kit/ui/index.ts` *(from `src/AudioTrack.tsx`)* | Sidechain-ducked BGM + per-scene VO + frame-synced SFX |

---

## 8. Shared Pre-Built Audio Assets (`public/audio/kit/`)

| Asset | Path (`staticFile`) | Description |
|---|---|---|
| `bgm-editorial.wav` | `audio/kit/bgm-editorial.wav` | Mastered `100 BPM` Scandinavian editorial beat (`Gmaj7 → Em9 → Cmaj7 → D6/9`, `48 kHz` stereo) |
| `impact-thud.wav` | `audio/kit/sfx/impact-thud.wav` | Stone/oak monolith landing thud |
| `brass-stamp.wav` | `audio/kit/sfx/brass-stamp.wav` | Turned-oak & brass notary seal stamp |
| `slice.wav` | `audio/kit/sfx/slice.wav` | Crisp terracotta fee/laser slice |
| `pop.wav` | `audio/kit/sfx/pop.wav` | Nordic wooden marimba pop |
| `alert-buzz.wav` | `audio/kit/sfx/alert-buzz.wav` | Editorial minor-second tension double-ping |
| `whoosh-fast.wav` | `audio/kit/sfx/whoosh-fast.wav` | Whip-pan transition whoosh |
| `tick.wav` | `audio/kit/sfx/tick.wav` | Swiss mechanical odometer click |
| `ui-tap.wav` | `audio/kit/sfx/ui-tap.wav` | Glass tap + major pine chime (`G5 → D6`) |
| `riser-clean.wav` | `audio/kit/sfx/riser-clean.wav` | Airy swell into End Card |

---

## 9. Shared Python Audio Helper (`scripts/editorial_audio_kit.py`)

| Symbol | Purpose |
|---|---|
| `FPS`, `SAMPLE_RATE`, `SHARED_SFX_NAMES` | `60`, `48000`, and list of all 9 shared SFX filenames |
| `master_vo_wav(src_path, out_wav, tempo=1.0)` | Broadcast EQ + compressor + `loudnorm=I=-15:TP=-1.5:LRA=6` (`1.00x` or `atempo`) |
| `slice_vo_segment(master_wav, out_wav, start_sec, end_sec, ...)` | Clean silence-midpoint slicing with 12 ms edge fades |
| `write_silence_wav(path, duration_sec=0.10)` | Silent WAV for End Card (`voDurationFrames: 0`) so BGM un-ducks |
| `generate_sfx_pack(sfx_dir, seed=2027)` | Synthesizes all 9 shared editorial SFX WAVs |
| `generate_editorial_bgm(out_wav, duration_sec=62.0, seed=2027)` | Synthesizes & masters the 100 BPM Scandinavian editorial beat |
| `ensure_shared_audio_kit(root, duration_sec=62.0, seed=2027)` | Populates `public/audio/kit/` if missing without regenerating existing files |
| `build_timeline_from_existing_vo(...)` | One-call pipeline: masters & slices an existing MP3, maps word timestamps, ensures `public/audio/kit/`, and writes `<slug>-timeline.json` |

---

## Quick-Start Example for a New Reel

```tsx
import {
  EditorialPromoShell, EditorialNavbar, EditorialCaptions, EditorialEndCard,
  StudioIBL, StudioLights, SyncCamera, DaylightStudioStage, TaxPostProcessing,
  NorwegianHouse, BorettslagBuilding, LecternPlaque, TitaniumPhone3D,
  buildDefaultSeams, getActiveScene, SITE_PALETTE,
} from "../kit";
```
