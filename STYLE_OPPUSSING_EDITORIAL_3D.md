# VurderBoligen 3D Daylight Architectural Editorial — Oppussing35s Production Spec

Self-contained production specification for creating new Norwegian vertical Reels (`1080×1920`, `60 fps`) in the exact style, visual polish, motion grammar, and conversion flow of **`Oppussing35s`** (`vurderboligen.no`, targeting 35+ Norwegian homeowners).

> **Reference implementation:** `src/oppussing/` (`Oppussing35Promo.tsx`, `OppussingWorldStage.tsx`, `Oppussing3DAssets.tsx`, `OppussingPhone3D.tsx`, `OppussingHUD.tsx`, `OppussingCaptions.tsx`, `oppussingMotion.ts`, `oppussing35-timeline.json`) and `scripts/generate_oppussing35_audio.py`.

---

## 1. Format, Pacing & Safe Margins

- **Canvas & Frame Rate:** `1080×1920` vertical 9:16 Reels, `60 fps`.
- **Beat Pacing:** Tight `3.9 s` (`234` frames @ `60 fps`) beats grouped into **4–5 distinct 3D diorama clips** (for `Oppussing35s`: `9` screens × `3.9 s` = `35.1 s` / `2106` frames).
- **Safe Margins (`TAX_SAFE` in `src/tax/taxTheme.ts`):**
  - Horizontal safe margin: `marginX: 72px` (`936px` usable width).
  - Top Navbar: `top: 44px`, `height: 82px` + `4px` full-width timeline bar underneath (`zIndex: 45`, stays rock-steady above seam wrappers).
  - Captions: Upper-mid safe zone (`captionTopPercent: 10.5`, `zIndex: 40`).
  - Bottom HUD card: `bottom: 132px` (`zIndex: 35`).
  - Middle viewport (`~28%–76%` height): Reserved exclusively for the 3D architectural diorama and foreground 3D smartphone — neither captions nor bottom HUD cards may ever overlap key 3D props, plaques, or the smartphone.

---

## 2. Visual Identity & Palette (`src/tax/taxTheme.ts`)

- **Aesthetic:** Daylight Scandinavian architectural-editorial studio. Tactile museum-scale dioramas resting on a beveled **terrazzo + Nordic oak + brushed brass plinth** (`DaylightStudioStage`), crisp `0px` architectural HUD corners, and high-trust editorial typography.
- **Exact `SITE_PALETTE` Hex Tokens:**
  - **Studio Canvas & Surfaces:** `#EDF0E7` (`sageLight`), `#FFFFFF` (`bgWhite`), `#DCE2CF` (`sageMid`), `#F7F6F2` (`neutralLight`)
  - **Pine / Brand / Trust:** `#5D726A` (`pineDeep`), `#43544E` (`pineDark`), `#147A53` (`logoEmerald`), `#0F291E` (`logoForest`)
  - **CTA & Highlights:** `#B8C49E` (`sageAction`, paired with `#000000` ink), `#FFF7D4` (butter/brass plaque fill)
  - **Loss / Warning:** `#B85A3F` (`terracotta`), `#D97559` (`terracottaLight`), `#FFF1F0` (`terracottaTint`), `#FFE7E1` (light sub-label on terracotta stamps)
  - **Brushed Brass Accent:** `#C8A96E` / `#D8B878`
  - **Ink & Borders:** `#000000` (`inkBlack`), `#292823` (`inkCharcoal`), `#5A5954` (`inkMuted`), `#DFDFDF` / `#BFBFBD` (`borderStrong`) / `#E6EBE0`
- **Opaque Seam Guard:** Outer `<AbsoluteFill>` and `masterFade` overlay in `<Slug>Promo.tsx` MUST stay opaque `#EDF0E7` (`SITE_PALETTE.sageLight`) so velocity-matched clip cuts never flash black or white.

---

## 3. Typography Triad (`src/arvet/arvetFonts.ts`)

- **Display Serif (`SERIF_FONT`):** `Source Serif 4` — editorial headlines inside the smartphone UI and legal/feature titles.
- **UI & Captions (`SANS_FONT`):** `Albert Sans` (`tabular-nums` on numeric displays) — kinetic captions, HUD hero numbers, and smartphone body copy.
- **Archival / Telemetry Mono (`MONO_FONT`):** `IBM Plex Mono` (`500`, `600`, `700`, `latin` + `latin-ext` for `æ ø å Æ Ø Å`) — NOK axis ticks, 3D plaque figures, HUD kickers/subtitles, navbar chapter counter (`01/09`), and form numbers.

---

## 4. 3D Studio Stage, Lighting, Post & Camera (`OppussingWorldStage.tsx`, `TaxPostProcessing.tsx`)

### Stage, Grounding & Lighting
- **Plinth:** Reuse `DaylightStudioStage` (`PLINTH_TOP = 0.48`).
- **Contact Shadows:** Ground every major prop (house, stacked columns, comparative columns, overshoot monolith) with `ContactShadowPlane` using `getArvetTextures().contactShadowMap` (`rotation={[-Math.PI / 2, 0, 0]}`, `position.y = PLINTH_TOP + 0.008`, `renderOrder={1}`, `transparent`, `depthWrite={false}`).
- **IBL & Physical Softboxes:**
  - Call `RectAreaLightUniformsLib.init()` once at module scope.
  - `<Environment resolution={256} frames={1}>` with `<Lightformer>` softboxes and `scene.environmentIntensity = 0.82`.
  - Key warm `<rectAreaLight>` (`#FFF3DC`, `intensity: 3.2`) + cool fill `<rectAreaLight>` (`#DCECE3`, `intensity: 1.9`) + rim `<spotLight>` (`intensity: 180`, `decay: 2`) + tightened `2048×2048` directional shadow frustum (`left/right/top/bottom = ±12`).

### Telephoto Camera & Action-Window Lock-Off
- **Lenses:** Telephoto perspective framing (`fov: 36°–41°`), driven deterministically via `SyncCamera` from `useCurrentFrame()`. **No idle `Math.sin` wobble** on cameras or hero props.
- **Action-Window Lock-Off (`CAMERA_ACTION_END`):** Camera push/pull animates only during the fraction of each screen where props build (`0.35–0.70`), eased with `Easing.bezier(0.65, 0, 0.35, 1)`, then locks off cleanly during the settled hold.
- **Continuous Camera Handoff Rule:** Whenever two consecutive screens share the same 3D clip (`SeamType = "none"`), the ending `pos`, `lookAt`, `fov`, `focusDist`, `focusRange`, and `bokehScale` of screen `k` MUST exactly match the starting values of screen `k + 1` so bars, plaques, and stamps add onto a rock-steady frame without any camera jump.

### Post-Processing (`src/tax/TaxPostProcessing.tsx`)
- Keep constant JSX props on `<DepthOfField>` and `<Bloom>` and mutate `dofRef` / `bloomRef` imperatively inside `useLayoutEffect` (zero shader rebuilds or VRAM leaks).
- Pass `multisampling={4}` to `<EffectComposer>`.
- Includes `<N8AO halfRes />`, `<DepthOfField>` (`bokehScale` ~`0.26–0.30` on architectural dioramas; ramped `1.2 → 4.5` on the end-card behind the foreground smartphone), `<Bloom luminanceThreshold={1.2} mipmapBlur />` (`bloomIntensity: 0.40`, lowered to `0.35` on the smartphone end card), `<Noise opacity={0.018} />`, `<Vignette />`, and ACES Filmic tone mapping.

---

## 5. Clip-Level vs. Beat-Level Seam Grammar (`oppussingMotion.ts`)

- **Core Rule — Seams Only on Complete Clip Changes:**
  - `SeamType = "none" | "cut-left" | "inverse-zoom-pull"` (add `"zoom-push"` if diving into a dossier/phone from a wide shot).
  - **Complete 3D clip changes** (e.g. `0→1` House → Stack, `3→4` Stack → Cost vs. Value, `5→6` Cost vs. Value → Ceiling) use `"cut-left"` (`exitFrames: 10` with `POWER4_IN`, `entryFrames: 15` with `POWER4_OUT`, `±115px` `translate3d`, `4.5px` optical blur).
  - **Final payoff arrival** (`7→8` Ceiling/Monolith → End Card Phone) uses `"inverse-zoom-pull"` (`exitFrames: 12` with `POWER3_IN` `1.0 → 0.82`, `entryFrames: 26` with `POWER4_OUT` `1.22 → 1.0`, `11px` blur).
  - **Within-clip beat additions** (e.g. `1→2` adding the bath bar, `2→3` adding the 630k total plaque, `4→5` landing the `−230k` stamp, `6→7` growing the overshoot monolith) MUST use `type: "none"` (`exitFrames: 0, entryFrames: 0`) — zero `translate3d`, zero `blur()`, zero opacity dip.
- **Keep `OPPUSSING_SEAMS` Full-Length:** Keep one entry per adjacent screen pair (`length = scenes.length - 1`) so `OPPUSSING_SEAMS[sceneIdx - 1]` (entry) and `OPPUSSING_SEAMS[sceneIdx]` (exit) always align cleanly; skip seam math whenever `seam.type === "none"`.
- **Smooth Prop Retirement Across `"none"` Seams:** Any temporary prop from beat `k` that shouldn't remain in beat `k + 1` (like S7's yard sign before S8's monolith rises) must fade/scale out smoothly over the first ~`10` frames of beat `k + 1` (e.g. `yardAlpha = 1 - prog(localFrame, 0, 10)`) rather than vanishing on a single frame.

---

## 6. 3D Diorama Craft & Anti-Overlap Geometry Rules (`Oppussing3DAssets.tsx`)

1. **Memoized Plaques (`Plaque`):**
   - Render crisp 3D labels via `CanvasTexture` (`anisotropy = 16`, `LinearMipmapLinearFilter`, `SRGBColorSpace`), `<meshBasicMaterial transparent toneMapped={false} depthWrite={false} />`.
   - Key `useMemo` by `JSON.stringify({ lines, canvasW, canvasH, bg, border })` and dispose the texture in `useEffect` on cleanup/change.
2. **Stacked Column + Datum Axis (S2–S4):**
   - Center the assembly (`STACK_X = -1.15`) so left tick plaques and right callout plaques sit comfortably inside `72px` safe margins.
   - Place the vertical datum pole strictly outside the column (`STACK_X - 1.85`), height `2.96` (ending below the S4 brass total plaque), with brass tick bars extending left (`STACK_X - 2.0`) and tick plaques (`0 KR`, `350K`, `630K KR`) placed cleanly to the **left** of the pole (`STACK_X - 2.68`) so they never overlap the blocks.
3. **Comparative Columns + Stamp Replacement (S5–S6):**
   - Give compared top plaques matched dimensions (`worldW={2.55}`, `worldH={0.84}`).
   - When a tilted terracotta loss stamp (`−230 000 KR / NETTO TAP`) lands over a value plaque, fade out the underlying white plaque (`valueP * (1 - clamp01(gapP * 1.5))`) so no white corner peeks out behind the tilted stamp.
   - Visually prove the shortfall with a crisp brass horizontal reference line at the taller column's cap height plus a translucent terracotta shortfall block (`opacity = 0.18 * gapP`, `depthWrite={false}`).
4. **Structural Motion & Clearance (S7–S8):**
   - Grounded vertical support pillar grows from `PLINTH_TOP` (`scale.y = beamEased`), while the horizontal ceiling beam + `NABOLAGETS TAK` plaque descends deterministically from above (`BEAM_Y + (1 - beamEased) * 4.4`) using cubic ease-out (`1 - (1 - p)^3`).
   - Place yard signs in open yard space clear of rooflines (`[1.65, PLINTH_TOP, 1.35]`).
   - Give top plaques (`6 030 000 KR / ETTER OPPUSSING`) clear vertical headroom above overshoot plaques (`230 000 KR / OVER NABOLAGETS TAK`), and position framing pines (`MiniPine`) where neither clips at the `72px` edge or behind foreground walls.

---

## 7. Realistic 3D Smartphone & 2-Step Conversion Bridge (`OppussingPhone3D.tsx`)

- **Hardware Geometry:** Extruded rounded titanium chassis (`PHONE_W = 2.68`, `PHONE_H = 5.48`, `PHONE_R = 0.44`, `PHONE_D = 0.2`, `BEVEL = 0.05`, `bevelSegments = 12`, `curveSegments = 48`), titanium physical material (`color: "#5b625e"`, `metalness: 1`, `roughness: 0.3`, `clearcoat: 0.6`), black cover glass, diagonal `AdditiveBlending` glare overlay, capsule buttons, antenna bands, USB-C + speaker grilles, and frosted back camera plateau.
- **Rounded OLED Screen:** `roundedPlane(2.5, 5.278, 0.36)` mapped to a `720×1520` `CanvasTexture` (`anisotropy = 16`), `meshBasicMaterial` with `color = new THREE.Color(1.17, 1.17, 1.17)` and `toneMapped={false}` (bright crisp white under ACES Filmic, just under bloom threshold `1.2`). Dispose all geometries and textures in `useEffect`.
- **Camera-Relative Framing & Portrait Bokeh (Final Scene):**
  - Camera: `fov = 36`, `focusDist = 10.6`, `focusRange = 2.8`, `bokehScale` ramping `1.2 → 4.5` via `phoneRise` (`spring({ frame: localFrame, fps, config: { damping: 16, stiffness: 115, mass: 0.95 } })`).
  - Place the phone camera-relatively at `dist = 10.6`, `riseOffsetY = (1 - phoneRise) * -5.4 + 0.08`, `scale = 0.68`, yaw `baseYaw + sweep` (`0.18 → -0.10`), with the house (`scale = 0.56`, `z = -1.8`) and both pines softly blurred in the background. The phone must clear both the top caption pill and the bottom CTA card.
- **2-Step Conversion Bridge (`uiProgress` mapped across `[12, dur - 36]`):**
  - `0.00–0.68` (**View A — Tool Replica**): `VurderBoligen` header (`Gratis verktøy` chip), tool inputs/numbers (`5 400 000 kr`, `630 000 kr`, `+400 000 kr`), terracotta result card (`−230 000 kr`), and `#B8C49E` CTA button (`Få gratis verdivurdering →` + `0 kr · Under 60 sek · Vi spør aldri om e-post`).
  - `0.52–0.80` (**Tap Interaction**): Stylized hand glides onto the CTA button (`0.52–0.67`), presses down (`tapMoment = 0.68`), and triggers an expanding emerald ripple (`0.68–0.80`).
  - `0.80–1.00` (**View B — `/koble-til-megler` Step 5**): Full 5-segment emerald rail, `STEG 5 / 5 · GRATIS VERDIVURDERING`, `Koble til megler`, `✓ Vi spør aldri om e-post` trust box, name/mobile fields, `#B8C49E` CTA, trust checklist, and `vurderboligen.no` footer.

---

## 8. Canonical Navbar, Tone-Matched HUD & Kinetic Captions (`OppussingHUD.tsx`, `OppussingCaptions.tsx`)

- **Navbar (`OppussingNavbar`):**
  - Canonical `LogoMark` (house outline `#0F291E` + rising emerald arrow `#147A53`) + two-tone `Vurder` (`#0F291E`) `Boligen` (`#147A53`) wordmark.
  - Right mono chapter tag (`01/09 · OPPUSSING FØR SALG`).
  - Full-width `4px` progress bar directly below (`#DCE2CF` track, `#147A53` fill at `frame / totalFrames`).
- **Bottom HUD Cards (`OppussingHUD`):**
  - Cascade in using `waterfallEntry()` (`POWER4_OUT` vertical settle).
  - Each card declares a semantic `tone`: `"default" | "brass" | "emerald" | "terracotta" | "cta"`.
  - Map the `6px` left border color directly from `card.tone` (`#5D726A` default, `#C8A96E` brass, `#147A53` emerald, `#B85A3F` terracotta, `#43544E` CTA on `#B8C49E` fill).
- **Masked Kinetic Captions (`OppussingCaptions`):**
  - Centered at `top: 10.5%`, `overflow: hidden` container, `0px` corners, `5px` left pine accent, smooth fade `opacity: Math.min(1, age / 5, rem / 5)`.
  - Chunk words into 3–4 word phrases (`<= 26` chars) driven by ElevenLabs word timestamps; highlight active word with semantic `TERRACOTTA_WORDS` (costs/losses) and `EMERALD_WORDS` (value/CTA) sets, or `#B8C49E` default active pill.

---

## 9. Norwegian Audio & Frame-Locked SFX Pipeline (`scripts/generate_oppussing35_audio.py`)

- **Voiceover:** ElevenLabs `/v1/text-to-speech/{voice_id}/with-timestamps`, `model_id: "eleven_v4"`, `language_code: "no"`, voice `3XGVM0BScQbNxcC3uOPZ` (Thomas Magne), `TEMPO = 1.12` (for `3.9 s` beats), FFmpeg master (`highpass=80`, presence EQ, `acompressor`, `loudnorm=I=-15:TP=-1.5:LRA=6`) → `48 kHz` stereo WAVs + `<slug>-timeline.json`.
- **TTS vs. Display Text:** Spell numbers and legal citations out in `voText` (*«tre hundre og femti tusen kroner»*, *«seks komma null tre»*) and map them back to crisp tabular Norwegian digits via `DISPLAY_PHRASE_REPLACEMENTS` (*«350 000 kr.»*, *«6,03 mill.»*).
- **100 BPM Editorial Bed & Frame-Locked SFX:**
  - Synthesize 100 BPM editorial BGM (`bgm-editorial.wav`) + tactile SFX (`impact-thud`, `brass-stamp`, `slice`, `pop`, `alert-buzz`, `whoosh-fast`, `tick`, `ui-tap`, `riser-clean`).
  - **SFX Sync Rule:** Lock every SFX `frame` to the exact animation completion / tap frame (e.g., `ui-tap.wav` at the exact `tapMoment = 0.68` frame of `uiProgress`), and place `whoosh-fast.wav` **only** at complete clip-change seams (`cut-left`), not on `"none"` beat transitions.

---

## 10. Scaffolding a New Video, QA Checklist & Colab Render

### Files to Reuse vs. Duplicate
1. **Shared Core (keep as-is):** `package.json`, `remotion.config.ts`, `src/Root.tsx`, `src/theme.ts`, `src/AudioTrack.tsx`, `src/ui/RollingOdometer.tsx`, `src/tax/{taxTheme.ts,taxFonts.ts,taxTextures.ts,Tax3DAssets.tsx,TaxPostProcessing.tsx}`, `src/arvet/{arvetFonts.ts,arvetTextures.ts}`, `src/three/{NorwegianHouse.tsx,YardEnvironment.tsx,textures.ts}`.
2. **Duplicate & Adapt:** `src/oppussing/*` → `src/<new-slug>/*` and `scripts/generate_oppussing35_audio.py` → `scripts/generate_<new-slug>_audio.py`. Register the new `<Composition>` in `src/Root.tsx` (`1080×1920`, `60 fps`).
3. **Environment:** Node.js `20+`, Python `3.11+`, FFmpeg `7+`, `.env` with `ELEVENLABS_API_KEY` (never print or commit).

### Verification & Render Workflow
```powershell
# 1. Generate Norwegian VO, 100 BPM BGM, SFX & timeline JSON
python scripts/generate_<slug>_audio.py

# 2. Type-check
npx tsc --noEmit

# 3. Render keyframe & seam-boundary stills and inspect every PNG
npx remotion still <CompositionId> out/stills/<slug>_s2.png --frame=<N> --timeout=180000

# 4. Preview interactively in Remotion Studio
npx remotion studio

# 5. Render on Google Colab GPU (requires Google Drive for desktop + ColabRenderQueue.ipynb running)
powershell -ExecutionPolicy Bypass -File scripts\colab-render.ps1 -Composition <CompositionId>
```

### Pre-Render Visual QA Checklist
- [ ] **No blur/slide on within-clip beats:** Frames immediately before and after `"none"` seams are razor-sharp with continuous camera framing; `"cut-left"` blur/slide appears only on full clip switches.
- [ ] **Zero 3D label/prop overlap:** Axis ticks sit outside column silhouettes; retired plaques fade out cleanly behind stamps; yard signs sit clear of roofs; all props and pines sit inside `72px` `TAX_SAFE` margins.
- [ ] **Grounded shadows:** `ContactShadowPlane` sits beneath every house, column, and monolith.
- [ ] **2-step phone bridge & bokeh:** End-card phone rises smoothly, clears top captions and bottom HUD card, ramps background `bokehScale` to `4.5`, and executes calculator → `#B8C49E` tap (`0.68`) → Step 5 (`0.80`).
- [ ] **Navbar & HUD polish:** Two-tone `VurderBoligen` logo + `4px` emerald progress bar; bottom HUD left border matches semantic `tone`.
- [ ] **SFX locked to visuals:** Every `pop`, `tick`, `impact-thud`, `slice`, `alert-buzz`, and `ui-tap` aligns to its exact visual lock frame.
