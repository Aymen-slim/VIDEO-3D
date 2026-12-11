# Magic-Hour Soft Pastel (Nomadland — OPUSCAR 98 No. 93) — Style Prompt

> Chalky soft-pastel strokes on grey-violet toned paper (`#7d7079`), the sky drifting from horizon gold through dusty rose to twilight violet and dusk blue over a wide Norwegian meadow while interior house windows, porch lanterns, and the phone screen glow warmer as evening falls.
> References (grammar only): Chloé Zhao's *Nomadland* (2020) / Joshua James Richards (natural magic-hour stillness, long mid-frame horizon, glowing warm shelter against cooling dusk). Copy none of its characters, vans, or shots, and never name it inside the film.
> Default size: `1080x1920` (9:16 vertical, `24 fps`). Language: Norwegian Bokmål.

## 1. Essence, and what it is not

The film lives inside a continuous **soft-pastel dusk drawing on grey-violet toned paper**: powdery chalk layered gently so paper tooth gleams through every highlight and shadow, quiet magic-hour stillness, and glowing interior warmth as twilight settles.

It is **not** oily impasto, sharp flat vector UI/architecture boxes, bare smooth digital gradients, neon sci-fi glow, or pure `#000000` ink outlines. Every line has broken chalk pressure; every surface shows `-32°..-38°` diagonal hatching and subtle mottled tooth (`±8–12%` value speckle).

## 2. Materials & rendering

- **Paper:** Grey-violet toned paper `#7d7079` (`rgb(125, 112, 121)`), pre-baked tileable tooth pattern (`512x512`) combining fine cold-press grain speckle (`±8%` brightness) and subtle laid horizontal fibre streaks. The paper pattern matrix is **anchored in world/camera space** so tooth pans and zooms with the meadow and horizon (never screen-fixed glass).
- **Sky:** Smoothly blended magic-hour twilight sky drifting chronologically across the film (`duskT` `0.0 -> 1.0`): from warm horizon gold `#f6cf7a` through dusty lower-sky rose `#c9738a` up into dusk violet `#4b3f78` and deep twilight indigo `#2b2d5c`, accented with long, thin feathered pastel cloud ribbons (`alpha 0.25–0.65`) and faint early stars in upper zenith twilight.
- **Land & grass texture:** Dry-grass ochre (`#f6cf7a` dulled ~45% toward paper `#7d7079`, around `#b89c78` / `#a68c72` and cooling to `#7c727e` in late dusk) layered under hundreds of deterministic fine upright grass strokes (`width ~W/400 ≈ 2.7 px`, `length ~H/45..H/30`, `±15%` value variation between `#2b2d5c` shadow blades and pale ochre highlight tips). Grass density and stroke height are richest in the lower foreground and thin smoothly toward the mid-frame horizon.
- **Objects & hatching:** Norwegian timber house, cutaway rooms, 3D-suggested pastel graph columns, tilstandsrapport dossier, and phone shell receive powdery fills, soft `-35°` diagonal chalk hatching, broken indigo-dusk (`#2b2d5c`) contour lines (opacity & width varied along edges), and subtle warm paper-highlight ridges.
- **Warm lamps:** House windows, porch lanterns, linen paint glow, and the calculator smartphone screen emit layered radial warm cream-gold halos (`#fcf2dc` -> `#f6cf7a`) whose intensity strengthens as ambient twilight deepens (`duskT`).

## 3. Colour logic

Palette by role (strictly harmonised around the paper ground `#7d7079`):
- **Paper ground:** `#7d7079`
- **Horizon gold / warm lamps / positive net gain (`+25 000 kr`):** `#f6cf7a`
- **Lower sky rose / over-renovation loss warning (`−75 000 kr`):** `#c9738a`
- **High sky / distant Norwegian hills / clouds:** `#4b3f78`
- **Shadows / deep twilight ink / dark framing:** `#2b2d5c`
- **Lamp core / Nordic linen paint / readable light parchment patches:** `#fcf2dc` / `#f2e9dc`
- **Muted chalky sage-pine (vurderboligen.no UI & subtle verification badge):** `#7d9b82` / `#3f6b56`

Keep text high-contrast: pale `#fcf2dc` / `#f6cf7a` over deep violet/dusk-blue sky & soft dusk chalk clouds; deep `#2b2d5c` ink on `#fcf2dc` / `#f2e9dc` parchment panels. Never place mid-value muted ink directly over raw `#7d7079` paper.

## 4. Type & subtitles

- **Display headings (`Source Serif 4`, Medium/Bold):** Editorial architectural typography floated in clean upper twilight sky (`16%–30%` Y) with subtle dark-violet dusk halo backing (never a sharp solid rectangle).
- **Tabular numbers & UI (`Albert Sans` & `IBM Plex Mono`):** Clean tabular numerals (`−75 000 kr`, `+25 000 kr`, `5 800 000 kr`) and micro archival citations (`NS 3600 · AVHENDINGSLOVA`).
- **Burned-in Norwegian subtitles:** Bottom safe band (`86%–92%` Y, around `y = 1660–1775`), set inside a feathered, broken-edge dusk-blue chalk cloud pill (`rgba(43,45,92,0.74)`), `40–44 px` `Albert Sans` Bold in `#fcf2dc` cream with key numbers highlighted in `#f6cf7a` horizon gold. Never sharp `0px` vector bars, never pure black boxes, never overlapping lower-half focal subjects.
- Hold every subtitle `>= max(1.8 s, spoken_duration + 0.6 s)`; export matching `subtitles_no.srt` (distinct filename from video so desktop players do not double-render).

## 5. Motion quality

- Smooth camera panning, zoom push-in, crane/horizon sweeps, and pull-backs run smoothly at **`24 fps`** (no camera judder).
- Subtle **`12 fps` quantized micro-boil** (`Math.floor(t * 12)`) is reserved strictly for sketchy foreground chalk outlines, hatching strokes, and subtle lantern flicker — never boiling the paper base or camera.
- Easing: gentle physical ease-in-out and soft spring settles (`core/lib.js`: `ss`, `eio`, `eo`, `spring`); nothing snaps robotically.

## 6. Camera grammar

- Long unbroken horizon near mid-frame (`~48–54%` height) whenever framing open land; clear upper dusk sky reserved for serif narrative headings.
- Distinct purposeful camera moves:
  1. Slow pan + gentle push-in across twilight meadow onto the *enebolig*;
  2. Cutaway horizontal glide / subtle crane revealing interior rooms;
  3. Steady horizon-datum glide past descending pastel ROI columns;
  4. Forward push-in with warm brush sweep transforming dull walls to Nordic linen white;
  5. Intimate porch-rail macro drift over the open `NS 3600` Tilstandsrapport;
  6. Gentle push-in onto the warmly lit smartphone as dusk deepens;
  7. Slow wide twilight pull-back bookending the opening meadow.

## 7. Sound palette

- **Score:** Intimate Nordic acoustic dusk — physically modelled nylon/steel folk guitar fingerpicking (`D Lydian` / `F# minor`) over a sustained warm low-mid cello fifth drone (`>= MIDI 48`, 400 Hz–2.5 kHz dipped to give Norwegian voice clean air; 20–120 Hz restrained `-3 dB`). No generic piano-and-strings clichés.
- **Ambience:** Continuous soft evening meadow breeze, subtly blooming during deliberate narrative silences before turning points.
- **Foley:** Dry powdery chalk swipes, soft cotton-paper smudge, muted heavy pastel-thuds on descending loss bars, wet bristle sweep (J-cut into linen paint turn), crisp parchment turn & quiet wooden seal thud on `NS 3600` dossier (L-cut over scene change), delicate soft glass tap on the calculator screen, and a single warm twilight bell chime on the wide bookend.

## 8. Native moves

1. **Pastel smudge cutaway:** A diagonal warm chalk-dust sweep rubs away the front timber siding of the *enebolig* to reveal cutaway pastel rooms inside.
2. **Horizon-as-datum:** The literal golden dusk horizon (`#f6cf7a`) serves as the `0 kr` line; unprofitable renovations (`Bad`, `Tak`, `Kjøkken`) sink downward into shadowed twilight soil, while simple surface painting (`+25 000 kr`) rises skyward into the golden evening light.
3. **Warm brush illumination:** As outdoor twilight darkens toward indigo `#2b2d5c`, indoor lamps, linen-painted walls, and the `vurderboligen.no` smartphone screen radiate warmer `#fcf2dc` / `#f6cf7a` chalk glow.

## 9. Pitfalls of the medium

- Never draw paper tooth or noise fixed to screen coordinates while camera pans ("looking through dirty glass").
- Never drop mid-tone ink onto `#7d7079` grey-violet without a dark cloud or warm parchment contrast cushion.
- Avoid sharp geometric vector boxes or pure black `#000000` shadows; keep broken edges and indigo shadows `#2b2d5c`.
- Never place dense chalk columns over the bottom caption band (`y > 1610`).

## 10. Engine

- Deterministic HTML5 Canvas 2D (`pusse-opp-fellen/index.html`, `main.js`, `engine/pastel.js`, `engine/scenes.js`, `engine/captions.js`, `timeline.js`), driven solely by `window.render(t)` in Lemo-Opuscar's headless Chromium pipeline (`core/render/video.mjs`, `still.mjs`, `readcheck.mjs`, `mux.sh`).

## 11. Variation space

- Seasonal Nordic twilights (amber autumn birch meadow, blue-hour snow crust, misty fjord meadow), alternate `vurderboligen.no` tools (`ArvetBolig`, `NabolagPris`), horizontal 16:9 or 9:16 Reels framing.
