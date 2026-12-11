import { clamp, eo, eio, lerp, seg, spring, ss } from "/core/lib.js";
import {
  PALETTE,
  applyAnchoredTooth,
  drawChalkLine,
  drawForegroundReeds,
  drawMagicSky,
  drawMeadow,
  drawPastelPolygon,
  drawPastelRect,
  drawPastelSmudgeVeil,
  drawSoftChalkCloud,
  drawWarmLampHalo,
  fillTonedPaper,
  mixColor,
} from "./pastel.js";
import { drawSkyTitleLockup } from "./captions.js";

/** Helper to draw soft glowing pastel birch / pine trees native to Norway. */
function drawNorwegianBirch(ctx, x, y, scale, duskT, t, seed = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Chalky birch trunk
  drawPastelPolygon(
    ctx,
    [
      [-7, 0],
      [7, 0],
      [4, -145],
      [-5, -145],
    ],
    {
      fill: PALETTE.linen,
      hatchLight: PALETTE.cream,
      hatchDark: PALETTE.paper,
      outline: PALETTE.duskBlue,
      outlineAlpha: 0.55,
      outlineWidth: 2,
      hatchDensity: 7,
      boilSeed: seed,
      boilT: t,
      rough: 1.2,
    }
  );
  // Subtle dark birch bark ticks
  drawChalkLine(ctx, -4, -40, 3, -42, PALETTE.duskBlue, 2.2, 0.55, seed + 2, t);
  drawChalkLine(ctx, -3, -88, 3, -90, PALETTE.duskBlue, 2.0, 0.55, seed + 3, t);

  // Soft autumnal dusk foliage mass in warm muted ochre/rose
  const puffs = [
    [0, -165, 48, mixColor(PALETTE.ochreWarm, PALETTE.rose, 0.35 + duskT * 0.25)],
    [-26, -138, 36, mixColor(PALETTE.ochreMuted, PALETTE.violet, duskT * 0.35)],
    [28, -142, 34, mixColor(PALETTE.gold, PALETTE.rose, 0.55 + duskT * 0.2)],
  ];
  for (let i = 0; i < puffs.length; i++) {
    const [px, py, r, col] = puffs[i];
    const pts = [];
    for (let a = 0; a < 9; a++) {
      const ang = (a / 9) * Math.PI * 2;
      const rad = r * (0.86 + 0.16 * Math.sin(a * 2.1 + seed));
      pts.push([px + Math.cos(ang) * rad, py + Math.sin(ang) * rad * 0.85]);
    }
    drawPastelPolygon(ctx, pts, {
      fill: col,
      hatchLight: PALETTE.gold,
      hatchDark: PALETTE.duskBlue,
      outline: PALETTE.duskBlue,
      outlineAlpha: 0.38,
      outlineWidth: 1.8,
      hatchDensity: 9,
      hatchAlpha: 0.28,
      boilSeed: seed + 10 + i,
      boilT: t,
      rough: 2.2,
    });
  }
  ctx.restore();
}

/**
 * Draw Norwegian Enebolig on the meadow, with progressive cutaway smudge revealing interior rooms
 * (Bad TG3, Kjøkken, Stue) and glowing magic-hour windows that warm as dusk deepens.
 */
function drawNorwegianEnebolig(
  ctx,
  cx,
  baseY,
  scale,
  { duskT = 0.2, cutaway = 0, paintWash = 0, lanternPulse = 1, t = 0, labels = [] } = {}
) {
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.scale(scale, scale);

  const w = 540;
  const h = 235;
  const x0 = -w * 0.5;
  const y0 = -h;
  const roofPeakY = y0 - 155;

  // Soft cast dusk ground shadow under foundation
  drawSoftChalkCloud(ctx, 0, 14, w * 1.15, 58, PALETTE.duskBlue, 0.42);

  // 1. Exterior stone plinth
  drawPastelRect(ctx, x0 - 10, -24, w + 20, 26, {
    fill: mixColor("#5b566a", PALETTE.duskBlue, duskT * 0.45),
    hatchLight: PALETTE.paper,
    hatchDark: PALETTE.duskBlue,
    outline: PALETTE.duskBlue,
    outlineAlpha: 0.65,
    boilSeed: 21,
    boilT: t,
  });

  // 2. Main house facade (warm Nordic off-white / soft aged ochre timber)
  drawPastelRect(ctx, x0, y0, w, h - 24, {
    fill: mixColor(PALETTE.linen, PALETTE.paper, 0.24 + duskT * 0.32),
    hatchLight: PALETTE.cream,
    hatchDark: PALETTE.violet,
    outline: PALETTE.duskBlue,
    outlineAlpha: 0.72,
    outlineWidth: 2.6,
    hatchDensity: 18,
    hatchAlpha: 0.18,
    boilSeed: 22,
    boilT: t,
  });

  // Subtle horizontal clapboard timber lines across facade
  for (let py = y0 + 28; py < -34; py += 26) {
    drawChalkLine(ctx, x0 + 6, py, x0 + w - 6, py, PALETTE.duskBlue, 1.1, 0.14, 100 + py, t);
  }

  // 3. Porch wing on left + warm glowing timber doorway & steps
  drawPastelRect(ctx, x0 + 28, y0 + 58, 92, h - 82, {
    fill: mixColor("#686578", PALETTE.duskBlue, duskT * 0.35),
    hatchLight: PALETTE.ochreWarm,
    hatchDark: PALETTE.duskBlue,
    outline: PALETTE.duskBlue,
    outlineAlpha: 0.65,
    boilSeed: 23,
    boilT: t,
  });
  // Glowing frosted door glass
  const lampPower = clamp(0.45 + duskT * 0.65) * lanternPulse;
  drawPastelRect(ctx, x0 + 52, y0 + 82, 44, 72, {
    fill: mixColor(PALETTE.gold, PALETTE.cream, 0.48),
    hatchLight: PALETTE.cream,
    hatchDark: PALETTE.rose,
    outline: PALETTE.duskBlue,
    outlineAlpha: 0.6,
    boilSeed: 24,
    boilT: t,
  });
  drawWarmLampHalo(ctx, x0 + 74, y0 + 115, 115, lampPower * 0.9, PALETTE.gold);

  // Exterior porch lantern beside front door
  drawWarmLampHalo(ctx, x0 + 132, y0 + 86, 95, lampPower * 1.1, PALETTE.gold);
  ctx.fillStyle = PALETTE.cream;
  ctx.beginPath();
  ctx.arc(x0 + 132, y0 + 86, 6, 0, Math.PI * 2);
  ctx.fill();

  // Warm living-room windows on exterior wall (dimmed behind cutaway if cutaway > 0)
  if (cutaway < 0.96) {
    ctx.save();
    ctx.globalAlpha = 1 - cutaway;
    const wins = [
      [x0 + 185, y0 + 58, 86, 82],
      [x0 + 305, y0 + 58, 86, 82],
      [x0 + 422, y0 + 58, 82, 82],
    ];
    for (let i = 0; i < wins.length; i++) {
      const [wx, wy, ww, wh] = wins[i];
      drawPastelRect(ctx, wx, wy, ww, wh, {
        fill: mixColor(PALETTE.gold, PALETTE.cream, 0.38),
        hatchLight: PALETTE.cream,
        hatchDark: PALETTE.rose,
        outline: PALETTE.duskBlue,
        outlineAlpha: 0.72,
        boilSeed: 30 + i,
        boilT: t,
      });
      drawChalkLine(ctx, wx + ww * 0.5, wy, wx + ww * 0.5, wy + wh, PALETTE.duskBlue, 2.2, 0.55, 40 + i, t);
      drawChalkLine(ctx, wx, wy + wh * 0.45, wx + ww, wy + wh * 0.45, PALETTE.duskBlue, 2.2, 0.55, 50 + i, t);
      drawWarmLampHalo(ctx, wx + ww * 0.5, wy + wh * 0.5, 110, lampPower * 0.82, PALETTE.gold);
    }
    ctx.restore();
  }

  // 4. Cutaway Interior Rooms revealed by diagonal chalk smudge (on right 72% of facade)
  if (cutaway > 0.02) {
    const cProg = ss(cutaway);
    const cutX = x0 + 148;
    const cutW = w - 160;
    const cutY = y0 + 14;
    const cutH = h - 42;
    ctx.save();
    ctx.beginPath();
    ctx.rect(cutX, cutY, cutW * cProg, cutH);
    ctx.clip();

    // Living room / Kitchen / Bad TG3 backdrop
    drawPastelRect(ctx, cutX, cutY, cutW, cutH, {
      fill: mixColor("#42385c", PALETTE.cream, paintWash * 0.72),
      hatchLight: PALETTE.gold,
      hatchDark: PALETTE.duskBlue,
      outline: PALETTE.gold,
      outlineAlpha: 0.68,
      outlineWidth: 2.2,
      hatchDensity: 14,
      boilSeed: 60,
      boilT: t,
    });

    // Room divider walls: Stue (left half) | Bad TG3 (top-right) & Kjøkken (bottom-right)
    const splitX = cutX + cutW * 0.48;
    const midY = cutY + cutH * 0.5;
    drawChalkLine(ctx, splitX, cutY, splitX, cutY + cutH, PALETTE.duskBlue, 3, 0.78, 61, t);
    drawChalkLine(ctx, splitX, midY, cutX + cutW, midY, PALETTE.duskBlue, 3, 0.78, 62, t);

    // Highlight BAD TG3 chamber in warm dusty rose warning glow
    drawPastelRect(ctx, splitX + 4, cutY + 4, cutW * 0.52 - 8, cutH * 0.5 - 8, {
      fill: mixColor(PALETTE.rose, PALETTE.duskBlue, 0.25),
      hatchLight: PALETTE.gold,
      hatchDark: PALETTE.duskBlue,
      outline: PALETTE.rose,
      outlineAlpha: 0.85,
      outlineWidth: 2.4,
      hatchDensity: 9,
      boilSeed: 63,
      boilT: t,
    });
    // Miniature pastel bathtub silhouette inside Bad
    drawPastelRect(ctx, splitX + 46, cutY + 44, 88, 28, {
      fill: PALETTE.cream,
      hatchLight: PALETTE.gold,
      hatchDark: PALETTE.paper,
      outline: PALETTE.duskBlue,
      outlineAlpha: 0.75,
      boilSeed: 64,
      boilT: t,
    });

    // Cozy warm floor lamp & sofa in Stue
    drawPastelRect(ctx, cutX + 26, cutY + cutH - 54, 110, 38, {
      fill: mixColor(PALETTE.ochreWarm, PALETTE.cream, paintWash * 0.65),
      hatchLight: PALETTE.gold,
      hatchDark: PALETTE.duskBlue,
      outline: PALETTE.duskBlue,
      outlineAlpha: 0.65,
      boilSeed: 65,
      boilT: t,
    });
    drawWarmLampHalo(ctx, cutX + cutW * 0.25, cutY + cutH * 0.48, 125, 0.75 + paintWash * 0.45, PALETTE.gold);

    // Micro interior tags (marked pass: true in TEXTS)
    ctx.font = "700 18px 'IBM Plex Mono', monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = PALETTE.cream;
    ctx.fillText("BAD TG3", splitX + cutW * 0.26, cutY + 24);
    ctx.fillText("KJØKKEN", splitX + cutW * 0.26, midY + 44);
    ctx.fillText("STUE", cutX + cutW * 0.24, cutY + 34);

    ctx.restore();
    // Moving chalk-dust smudge edge
    if (cProg > 0.03 && cProg < 0.98) {
      drawWarmLampHalo(ctx, cutX + cutW * cProg, cutY + cutH * 0.5, 90, 0.65, PALETTE.gold);
    }
  }

  // 5. Chimney & gentle curling twilight smoke
  drawPastelRect(ctx, -120, roofPeakY + 12, 34, 62, {
    fill: mixColor(PALETTE.rose, PALETTE.duskBlue, 0.45),
    hatchLight: PALETTE.gold,
    hatchDark: PALETTE.duskBlue,
    outline: PALETTE.duskBlue,
    boilSeed: 25,
    boilT: t,
  });
  // Puffs of translucent dusk smoke
  for (let s = 0; s < 5; s++) {
    const drift = ((t * 0.28 + s * 0.22) % 1);
    const sx = -103 + Math.sin(drift * 4 + s) * 14 + drift * 28;
    const sy = roofPeakY + 6 - drift * 88;
    const sr = 10 + drift * 22;
    drawSoftChalkCloud(ctx, sx, sy, sr * 2.2, sr * 1.4, PALETTE.linen, (1 - drift) * 0.26);
  }

  // 6. Pitched Nordic Slate/Terracotta Dusk Roof
  drawPastelPolygon(
    ctx,
    [
      [x0 - 30, y0 + 12],
      [0, roofPeakY],
      [x0 + w + 30, y0 + 12],
    ],
    {
      fill: mixColor("#3b3759", PALETTE.duskBlue, duskT * 0.5),
      hatchLight: mixColor(PALETTE.rose, PALETTE.paper, 0.35),
      hatchDark: PALETTE.duskBlue,
      outline: PALETTE.duskBlue,
      outlineAlpha: 0.78,
      outlineWidth: 2.8,
      hatchDensity: 22,
      hatchAlpha: 0.26,
      boilSeed: 26,
      boilT: t,
    }
  );
  // Subtle horizon-gold roof ridge catchlight
  drawChalkLine(ctx, x0 - 26, y0 + 10, 0, roofPeakY, PALETTE.gold, 2.2, 0.42 * (1 - duskT * 0.4), 27, t);

  ctx.restore();
}

/** Draw Scene 1: Magic-Hour Meadow Walk + Enebolig Cutaway Flagging −75 000 kr Bathroom Trap */
function renderScene1(ctx, assets, W, H, t, sc, labels) {
  const lt = clamp((t - sc.t0) / sc.dur);
  const horizonY = H * 0.51;
  const duskT = lerp(0.04, 0.20, lt);
  const panX = lerp(-68, 18, eio(lt));
  const zoom = lerp(1.0, 1.08, ss(lt));
  const cutaway = ss(seg(lt, 0.40, 0.62));

  fillTonedPaper(ctx, assets, W, H, panX, 0);

  ctx.save();
  ctx.translate(W * 0.5, horizonY);
  ctx.scale(zoom, zoom);
  ctx.translate(-W * 0.5, -horizonY);

  drawMagicSky(ctx, assets, W, H, horizonY, duskT, panX, t);
  drawMeadow(ctx, assets, W, H, horizonY, duskT, panX, t);

  // Flanking birch trees and Norwegian home grounded firmly across the lower meadow
  ctx.save();
  ctx.translate(-panX * 0.62, 0);
  drawNorwegianBirch(ctx, W * 0.16, horizonY + 122, 0.92, duskT, t, 11);
  drawNorwegianBirch(ctx, W * 0.86, horizonY + 114, 0.82, duskT, t, 14);
  drawNorwegianEnebolig(ctx, W * 0.51, horizonY + 235, 1.06, {
    duskT,
    cutaway,
    lanternPulse: 1,
    t,
  });

  // High-contrast dusk badge callout pointing to BAD TG3 once cutaway opens
  const badgeA = ss(seg(lt, 0.44, 0.55));
  if (badgeA > 0.02) {
    ctx.save();
    ctx.globalAlpha = badgeA;
    const bx = W * 0.56;
    const by = horizonY + 345;
    drawPastelRect(ctx, bx - 224, by - 50, 448, 96, {
      fill: "rgba(43, 45, 92, 0.94)",
      hatchLight: "rgba(201, 115, 138, 0.22)",
      hatchDark: "rgba(43, 45, 92, 0.4)",
      outline: PALETTE.rose,
      outlineAlpha: 0.95,
      outlineWidth: 2.8,
      hatchDensity: 8,
      hatchAlpha: 0.18,
      boilSeed: 81,
      boilT: t,
    });
    ctx.font = "700 20px 'IBM Plex Mono', monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#f7b4c6";
    ctx.fillText("NYTT BAD FØR SALG", bx, by - 16);
    ctx.font = "800 35px 'Albert Sans', sans-serif";
    ctx.fillStyle = PALETTE.gold;
    ctx.fillText("−75 000 KR I TAP", bx, by + 20);
    // Arrow pointing up into BAD TG3
    drawChalkLine(ctx, bx + 65, by - 52, bx + 110, horizonY + 78, PALETTE.gold, 3.0, 0.92, 82, t);
    ctx.restore();
  }
  ctx.restore();

  drawForegroundReeds(ctx, assets, W, H, duskT, panX, t);
  ctx.restore();

  applyAnchoredTooth(ctx, assets, W, H, panX, 0, 0.72);

  // Upper sky title lockup
  const titleA = ss(seg(lt, 0.04, 0.22)) * (1 - ss(seg(lt, 0.88, 1.0)));
  const tBoxes = drawSkyTitleLockup(ctx, W, 210, {
    eyebrow: sc.eyebrow,
    title: sc.title,
    subline: "Ikke puss opp badet først",
    alpha: titleA,
    t,
  });
  labels.push(...tBoxes);
}

/** Draw Scene 2: Glowing 0 kr Horizon Datum + 3 Descending Pastel Loss Pillars */
function renderScene2(ctx, assets, W, H, t, sc, labels) {
  const lt = clamp((t - sc.t0) / sc.dur);
  const horizonY = H * lerp(0.51, 0.485, ss(lt));
  const duskT = lerp(0.20, 0.40, lt);
  const panX = lerp(18, 92, eio(lt));
  const zoom = lerp(1.03, 1.07, ss(lt));

  fillTonedPaper(ctx, assets, W, H, panX, 0);

  ctx.save();
  ctx.translate(W * 0.5, horizonY);
  ctx.scale(zoom, zoom);
  ctx.translate(-W * 0.5, -horizonY);

  drawMagicSky(ctx, assets, W, H, horizonY, duskT, panX, t);
  drawMeadow(ctx, assets, W, H, horizonY, duskT, panX, t);

  // Distant silhouettes of trees + house tucked quietly along the right/left margin so land stays grounded
  ctx.save();
  ctx.globalAlpha = 0.45;
  ctx.translate(-panX * 0.55, 0);
  drawNorwegianBirch(ctx, W * 0.08, horizonY + 34, 0.46, duskT, t, 31);
  drawNorwegianBirch(ctx, W * 0.95, horizonY + 42, 0.42, duskT, t, 32);
  ctx.restore();

  // Golden 0 kr Horizon Datum Line
  drawWarmLampHalo(ctx, W * 0.5, horizonY, 540, 0.24, PALETTE.gold);
  drawChalkLine(ctx, 48, horizonY, W - 48, horizonY, PALETTE.gold, 4.2, 0.95, 91, t);

  // 0 KR Datum pill hovering neatly on left edge above line
  drawPastelRect(ctx, 64, horizonY - 56, 212, 44, {
    fill: PALETTE.duskBlue,
    hatchLight: PALETTE.gold,
    hatchDark: PALETTE.violet,
    outline: PALETTE.gold,
    outlineAlpha: 0.85,
    outlineWidth: 2,
    hatchDensity: 8,
    boilSeed: 92,
    boilT: t,
  });
  ctx.font = "700 20px 'IBM Plex Mono', monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = PALETTE.gold;
  ctx.fillText("0 KR · NULLPUNKT", 170, horizonY - 34);

  // Three staggered downward chalk pillars (timed smoothly to VO mentions around t=14s..29s)
  const pBad = spring(Math.max(0, (t - 13.8) * 1.15), 6.2, 0.72);
  const pTak = spring(Math.max(0, (t - 24.5) * 1.25), 6.2, 0.72);
  const pKjok = spring(Math.max(0, (t - 25.8) * 1.25), 6.2, 0.72);

  const cols = [
    {
      cx: W * 0.24,
      w: 224,
      h: 410,
      p: clamp(pBad, 0, 1.05),
      title: "BAD (TG3)",
      cost: "275k → +200k",
      loss: "−75 000 kr",
      seed: 101,
    },
    {
      cx: W * 0.50,
      w: 224,
      h: 410,
      p: clamp(pTak, 0, 1.05),
      title: "YTTERTAK",
      cost: "280k → +205k",
      loss: "−75 000 kr",
      seed: 102,
    },
    {
      cx: W * 0.76,
      w: 224,
      h: 278,
      p: clamp(pKjok, 0, 1.05),
      title: "KJØKKEN",
      cost: "195k → +145k",
      loss: "−50 000 kr",
      seed: 103,
    },
  ];

  for (const col of cols) {
    if (col.p <= 0.02) continue;
    const ch = col.h * col.p;
    const xL = col.cx - col.w * 0.5;
    drawPastelRect(ctx, xL, horizonY + 4, col.w, ch, {
      fill: mixColor(PALETTE.rose, PALETTE.duskBlue, 0.42),
      hatchLight: PALETTE.rose,
      hatchDark: PALETTE.duskBlue,
      outline: PALETTE.rose,
      outlineAlpha: 0.88,
      outlineWidth: 2.6,
      hatchDensity: 14,
      hatchAlpha: 0.34,
      boilSeed: col.seed,
      boilT: t,
    });

    // Label card anchored smoothly right above horizon or under pillar base
    const lblA = ss(seg(col.p, 0.25, 0.75));
    if (lblA > 0.05) {
      ctx.save();
      ctx.globalAlpha = lblA;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "700 24px 'Albert Sans', sans-serif";
      ctx.fillStyle = PALETTE.cream;
      ctx.fillText(col.title, col.cx, horizonY + 34);
      ctx.font = "600 18px 'IBM Plex Mono', monospace";
      ctx.fillStyle = PALETTE.linen;
      ctx.fillText(col.cost, col.cx, horizonY + 66);

      const ly = horizonY + ch + 44;
      drawSoftChalkCloud(ctx, col.cx, ly, 210, 56, PALETTE.duskBlue, 0.82);
      ctx.font = "800 32px 'Albert Sans', sans-serif";
      ctx.fillStyle = PALETTE.gold;
      ctx.fillText(col.loss, col.cx, ly);
      ctx.restore();
    }
  }

  // Footnote strip below tallest pillars explaining why (65–80% buyer payback)
  const noteA = ss(seg(lt, 0.30, 0.45)) * (1 - ss(seg(lt, 0.90, 1.0)));
  if (noteA > 0.02) {
    ctx.save();
    ctx.globalAlpha = noteA;
    drawSoftChalkCloud(ctx, W * 0.5, horizonY + 530, 740, 64, PALETTE.duskBlue, 0.72);
    ctx.font = "700 27px 'Albert Sans', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = PALETTE.linen;
    ctx.fillText("Kjøpere betaler kun 65–80 % tilbake for nyoppussede rom", W * 0.5, horizonY + 530);
    ctx.restore();
  }

  drawForegroundReeds(ctx, assets, W, H, duskT, panX, t);
  ctx.restore();

  applyAnchoredTooth(ctx, assets, W, H, panX, 0, 0.74);

  const titleA = ss(seg(lt, 0.04, 0.14)) * (1 - ss(seg(lt, 0.90, 1.0)));
  const tBoxes = drawSkyTitleLockup(ctx, W, 200, {
    eyebrow: sc.eyebrow,
    title: sc.title,
    subline: "Investering vs. faktisk salgsverdi",
    alpha: titleA,
    t,
  });
  labels.push(...tBoxes);
}

/** Draw Scene 3: Turn — Warm Linen-White Pastel Brush Wash & +25 000 kr Upward Pillar */
function renderScene3(ctx, assets, W, H, t, sc, labels) {
  const lt = clamp((t - sc.t0) / sc.dur);
  const horizonY = H * 0.54;
  const duskT = lerp(0.40, 0.52, lt);
  const panX = lerp(92, 65, eio(lt));
  const zoom = lerp(1.0, 1.08, ss(lt));
  // Starts subtly during quiet breath then washes rooms clean with linen-white glow
  const washP = ss(seg(t, sc.voStart - 0.15, sc.voStart + 4.4));
  const barP = spring(Math.max(0, (t - sc.voStart - 1.1) * 1.1), 5.8, 0.72);

  fillTonedPaper(ctx, assets, W, H, panX, 0);

  ctx.save();
  ctx.translate(W * 0.5, horizonY);
  ctx.scale(zoom, zoom);
  ctx.translate(-W * 0.5, -horizonY);

  drawMagicSky(ctx, assets, W, H, horizonY, duskT, panX, t);
  drawMeadow(ctx, assets, W, H, horizonY, duskT, panX, t);

  // Golden 0 kr horizon line
  drawWarmLampHalo(ctx, W * 0.30, horizonY - 110, 320, washP * 0.45, PALETTE.gold);
  drawChalkLine(ctx, 48, horizonY, W - 48, horizonY, PALETTE.gold, 4.2, 0.95, 130, t);

  // Left: Rising Golden-Sage Pillar ABOVE horizon (+25 000 kr netto)
  const barH = 265 * clamp(barP, 0, 1.05);
  if (barH > 4) {
    const bx = 138;
    const bw = 240;
    drawPastelRect(ctx, bx, horizonY - barH, bw, barH - 4, {
      fill: mixColor(PALETTE.gold, PALETTE.sageLight, 0.48),
      hatchLight: PALETTE.cream,
      hatchDark: PALETTE.sageDeep,
      outline: PALETTE.gold,
      outlineAlpha: 0.95,
      outlineWidth: 2.8,
      hatchDensity: 12,
      boilSeed: 132,
      boilT: t,
    });
    const badgeA = ss(seg(barP, 0.35, 0.85));
    if (badgeA > 0.05) {
      ctx.save();
      ctx.globalAlpha = badgeA;
      drawSoftChalkCloud(ctx, bx + bw * 0.5, horizonY - barH - 68, 290, 92, PALETTE.duskBlue, 0.82);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "800 36px 'Albert Sans', sans-serif";
      ctx.fillStyle = PALETTE.gold;
      ctx.fillText("+25 000 kr", bx + bw * 0.5, horizonY - barH - 82);
      ctx.font = "600 18px 'IBM Plex Mono', monospace";
      ctx.fillStyle = PALETTE.cream;
      ctx.fillText("65k inn → 90k ut", bx + bw * 0.5, horizonY - barH - 46);
      ctx.restore();
    }
  }
  // Caption beneath rising bar
  drawSoftChalkCloud(ctx, 258, horizonY + 46, 250, 48, PALETTE.duskBlue, 0.72);
  ctx.font = "700 22px 'Albert Sans', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = PALETTE.cream;
  ctx.fillText("MALING & OVERFLATER", 258, horizonY + 46);

  // Ghosted subtle reference beside it (Bad −75k muted into paper)
  drawPastelRect(ctx, 210, horizonY + 95, 96, 175, {
    fill: mixColor(PALETTE.rose, PALETTE.paper, 0.6),
    hatchLight: PALETTE.paper,
    hatchDark: PALETTE.duskBlue,
    outline: PALETTE.rose,
    outlineAlpha: 0.45,
    outlineWidth: 1.6,
    hatchDensity: 8,
    boilSeed: 134,
    boilT: t,
  });
  ctx.font = "600 17px 'IBM Plex Mono', monospace";
  ctx.fillStyle = PALETTE.linen;
  ctx.fillText("Bad: −75k", 258, horizonY + 294);

  // Right: Cozy Cutaway Living Room brushed from dull taupe into bright Nordic linen white!
  const rx = 445;
  const ry = horizonY - 210;
  const rw = 520;
  const rh = 420;
  // Frame of cutaway room
  drawPastelRect(ctx, rx, ry, rw, rh, {
    fill: "#595062",
    hatchLight: PALETTE.ochreMuted,
    hatchDark: PALETTE.duskBlue,
    outline: PALETTE.duskBlue,
    outlineAlpha: 0.8,
    outlineWidth: 2.8,
    hatchDensity: 15,
    boilSeed: 136,
    boilT: t,
  });

  // Wet-pastel warm linen paint wash sweeping left -> right
  if (washP > 0.01) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(rx + 6, ry + 6, (rw - 12) * washP, rh - 12);
    ctx.clip();
    drawPastelRect(ctx, rx + 6, ry + 6, rw - 12, rh - 12, {
      fill: PALETTE.linen,
      hatchLight: PALETTE.cream,
      hatchDark: PALETTE.ochreWarm,
      outline: PALETTE.gold,
      outlineAlpha: 0.45,
      hatchDensity: 18,
      hatchAlpha: 0.16,
      boilSeed: 137,
      boilT: t,
    });
    // Architectural molding strip & warm Nordic oak floorboards
    drawPastelRect(ctx, rx + 6, ry + 6, rw - 12, 24, {
      fill: "#e7decf",
      hatchLight: PALETTE.cream,
      hatchDark: PALETTE.ochreWarm,
      outline: PALETTE.duskBlue,
      outlineAlpha: 0.35,
      boilSeed: 142,
      boilT: t,
    });
    drawPastelRect(ctx, rx + 6, ry + rh - 54, rw - 12, 48, {
      fill: mixColor(PALETTE.ochreWarm, PALETTE.ochreMuted, 0.35),
      hatchLight: PALETTE.gold,
      hatchDark: PALETTE.duskBlue,
      outline: PALETTE.duskBlue,
      outlineAlpha: 0.45,
      hatchDensity: 12,
      boilSeed: 143,
      boilT: t,
    });
    // Dusk-facing window pane + soft amber sky glow
    drawPastelRect(ctx, rx + 235, ry + 68, 128, 138, {
      fill: mixColor(PALETTE.gold, PALETTE.rose, 0.38),
      hatchLight: PALETTE.cream,
      hatchDark: PALETTE.violet,
      outline: PALETTE.duskBlue,
      outlineAlpha: 0.65,
      boilSeed: 144,
      boilT: t,
    });
    drawChalkLine(ctx, rx + 299, ry + 68, rx + 299, ry + 206, PALETTE.duskBlue, 2.2, 0.55, 146, t);
    // Minimal framed picture + warm evening reading lamp inside newly painted room
    drawPastelRect(ctx, rx + 54, ry + 84, 136, 98, {
      fill: PALETTE.sageLight,
      hatchLight: PALETTE.cream,
      hatchDark: PALETTE.sageDeep,
      outline: PALETTE.duskBlue,
      outlineAlpha: 0.55,
      boilSeed: 138,
      boilT: t,
    });
    drawPastelRect(ctx, rx + 48, ry + 258, 290, 96, {
      fill: mixColor(PALETTE.ochreWarm, PALETTE.cream, 0.35),
      hatchLight: PALETTE.cream,
      hatchDark: PALETTE.paper,
      outline: PALETTE.duskBlue,
      outlineAlpha: 0.65,
      boilSeed: 139,
      boilT: t,
    });
    // Lamp shade + glow
    drawPastelPolygon(
      ctx,
      [
        [rx + 382, ry + 204],
        [rx + 470, ry + 204],
        [rx + 450, ry + 150],
        [rx + 402, ry + 150],
      ],
      {
        fill: PALETTE.gold,
        hatchLight: PALETTE.cream,
        hatchDark: PALETTE.ochreWarm,
        outline: PALETTE.duskBlue,
        boilSeed: 140,
        boilT: t,
      }
    );
    drawChalkLine(ctx, rx + 426, ry + 204, rx + 426, ry + 362, PALETTE.duskBlue, 4, 0.7, 141, t);
    drawWarmLampHalo(ctx, rx + 426, ry + 180, 220, 0.78 * washP, PALETTE.gold);
    ctx.restore();
  }

  // Paint roller/brush sweep edge highlight
  if (washP > 0.03 && washP < 0.98) {
    const brushX = rx + 6 + (rw - 12) * washP;
    drawChalkLine(ctx, brushX, ry + 12, brushX, ry + rh - 12, PALETTE.cream, 8, 0.85, 145, t);
    drawWarmLampHalo(ctx, brushX, ry + rh * 0.5, 95, 0.55, PALETTE.gold);
  }

  drawForegroundReeds(ctx, assets, W, H, duskT, panX, t);
  ctx.restore();

  applyAnchoredTooth(ctx, assets, W, H, panX, 0, 0.72);

  const titleA = ss(seg(lt, 0.06, 0.22)) * (1 - ss(seg(lt, 0.90, 1.0)));
  const tBoxes = drawSkyTitleLockup(ctx, W, 200, {
    eyebrow: sc.eyebrow,
    title: sc.title,
    subline: "Rydding, nedvask & lys maling",
    alpha: titleA,
    t,
  });
  labels.push(...tBoxes);
}

/** Draw Scene 4: Porch Rail Macro & NS 3600 Tilstandsrapport Dossier (Avhendingslova) */
function renderScene4(ctx, assets, W, H, t, sc, labels) {
  const lt = clamp((t - sc.t0) / sc.dur);
  const horizonY = H * 0.36;
  const duskT = lerp(0.54, 0.70, lt);
  const driftX = lerp(-16, 16, ss(lt));
  const zoom = lerp(1.0, 1.05, ss(lt));

  fillTonedPaper(ctx, assets, W, H, driftX, 0);

  ctx.save();
  ctx.translate(W * 0.5, horizonY + 340);
  ctx.scale(zoom, zoom);
  ctx.translate(-W * 0.5, -(horizonY + 340));

  drawMagicSky(ctx, assets, W, H, horizonY, duskT, driftX, t);
  drawMeadow(ctx, assets, W, H, horizonY, duskT, driftX, t);

  // Timber porch rail & warm glowing porch lantern left of folio
  drawPastelRect(ctx, -40, H * 0.42, W + 80, H * 0.60, {
    fill: mixColor("#5b4958", PALETTE.duskBlue, 0.45),
    hatchLight: PALETTE.ochreMuted,
    hatchDark: PALETTE.duskBlue,
    outline: PALETTE.duskBlue,
    outlineAlpha: 0.72,
    hatchDensity: 20,
    boilSeed: 160,
    boilT: t,
  });
  // Soft warm dusk lantern cleanly unobstructed above upper-left of folio
  drawPastelRect(ctx, 74, 435, 86, 122, {
    fill: PALETTE.duskBlue,
    hatchLight: PALETTE.gold,
    hatchDark: PALETTE.duskBlue,
    outline: PALETTE.gold,
    outlineWidth: 2.2,
    boilSeed: 161,
    boilT: t,
  });
  drawPastelRect(ctx, 89, 451, 56, 90, {
    fill: PALETTE.cream,
    hatchLight: PALETTE.gold,
    hatchDark: PALETTE.rose,
    outline: PALETTE.duskBlue,
    boilSeed: 162,
    boilT: t,
  });
  drawWarmLampHalo(ctx, 117, 496, 380, 0.88, PALETTE.gold);

  // Open archival NS 3600 Tilstandsrapport Binder centered cleanly below lantern
  const fx = 115 + driftX * 0.3;
  const fy = 660;
  const fw = 850;
  const fh = 735;

  drawSoftChalkCloud(ctx, fx + fw * 0.5, fy + fh * 0.5 + 18, fw * 1.06, fh * 1.05, PALETTE.duskBlue, 0.55);

  // Outer sage-indigo folder cover
  drawPastelRect(ctx, fx - 18, fy - 18, fw + 36, fh + 36, {
    fill: mixColor(PALETTE.sageDeep, PALETTE.duskBlue, 0.45),
    hatchLight: PALETTE.sageMuted,
    hatchDark: PALETTE.duskBlue,
    outline: PALETTE.gold,
    outlineAlpha: 0.55,
    boilSeed: 163,
    boilT: t,
  });

  // Left cream parchment page
  drawPastelRect(ctx, fx, fy, fw * 0.49, fh, {
    fill: PALETTE.linen,
    hatchLight: PALETTE.cream,
    hatchDark: PALETTE.paper,
    outline: PALETTE.duskBlue,
    outlineAlpha: 0.72,
    hatchDensity: 12,
    hatchAlpha: 0.14,
    boilSeed: 164,
    boilT: t,
  });
  // Right cream parchment page
  drawPastelRect(ctx, fx + fw * 0.51, fy, fw * 0.49, fh, {
    fill: PALETTE.cream,
    hatchLight: PALETTE.linen,
    hatchDark: PALETTE.paper,
    outline: PALETTE.duskBlue,
    outlineAlpha: 0.72,
    hatchDensity: 12,
    hatchAlpha: 0.14,
    boilSeed: 165,
    boilT: t,
  });
  // Center spine crease
  drawChalkLine(ctx, fx + fw * 0.5, fy + 10, fx + fw * 0.5, fy + fh - 10, PALETTE.duskBlue, 3.5, 0.65, 166, t);

  // Left page text: Old "Generelt forbehold" crossed out cleanly with dusty rose chalk
  const lx = fx + fw * 0.245;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "700 18px 'IBM Plex Mono', monospace";
  ctx.fillStyle = PALETTE.sageDeep;
  ctx.fillText("AVHENDINGSLOVA · 2022", lx, fy + 75);

  ctx.font = "700 32px 'Source Serif 4', Georgia, serif";
  ctx.fillStyle = PALETTE.duskBlue;
  ctx.fillText("«Generelt", lx, fy + 185);
  ctx.fillText("forbehold»", lx, fy + 228);

  const strikeP = ss(seg(lt, 0.16, 0.34));
  if (strikeP > 0.02) {
    drawChalkLine(ctx, lx - 125, fy + 206, lx - 125 + 250 * strikeP, fy + 206, PALETTE.rose, 6, 0.92, 167, t);
    drawChalkLine(ctx, lx - 115, fy + 172, lx - 115 + 230 * strikeP, fy + 240, PALETTE.rose, 5, 0.85, 168, t);
  }
  ctx.font = "700 22px 'Albert Sans', sans-serif";
  ctx.fillStyle = PALETTE.rose;
  ctx.fillText("Ikke oppussingskrav", lx, fy + 335);

  // Checklist bullets on left page
  ctx.textAlign = "left";
  ctx.font = "600 21px 'Albert Sans', sans-serif";
  ctx.fillStyle = PALETTE.duskBlue;
  ["• Tilstandsgrad TG1–TG3", "• Dokumenter synlige avvik", "• Ingen krav om nytt bad", "• Kjøper tar bevisst valg"].forEach((line, idx) => {
    ctx.fillText(line, fx + 44, fy + 445 + idx * 54);
  });

  // Right page: NS 3600 Tilstandsrapport + Legal Stamp landing gently
  const rx = fx + fw * 0.755;
  ctx.textAlign = "center";
  ctx.font = "700 18px 'IBM Plex Mono', monospace";
  ctx.fillStyle = PALETTE.sageDeep;
  ctx.fillText("TILSTANDSRAPPORT", rx, fy + 75);
  ctx.font = "700 34px 'Source Serif 4', Georgia, serif";
  ctx.fillStyle = PALETTE.duskBlue;
  ctx.fillText("NS 3600", rx, fy + 125);

  const stampP = spring(Math.max(0, (lt - 0.34) * 3.5), 7, 0.65);
  if (stampP > 0.02) {
    const sScale = lerp(1.38, 1.0, clamp(stampP, 0, 1.08));
    ctx.save();
    ctx.translate(rx, fy + 380);
    ctx.rotate(-0.06);
    ctx.scale(sScale, sScale);
    ctx.globalAlpha = clamp(stampP * 1.4);

    drawPastelRect(ctx, -165, -96, 330, 192, {
      fill: PALETTE.sageDeep,
      hatchLight: PALETTE.sageLight,
      hatchDark: PALETTE.duskBlue,
      outline: PALETTE.gold,
      outlineAlpha: 0.92,
      outlineWidth: 3.4,
      hatchDensity: 10,
      boilSeed: 170,
      boilT: t,
    });
    ctx.font = "800 26px 'Albert Sans', sans-serif";
    ctx.fillStyle = PALETTE.cream;
    ctx.fillText("LOVLIG Å SELGE", 0, -34);
    ctx.fillText("URENOVERT", 0, 4);
    ctx.font = "700 21px 'IBM Plex Mono', monospace";
    ctx.fillStyle = PALETTE.gold;
    ctx.fillText("0 UKER HÅNDVERKERE", 0, 52);
    ctx.restore();
  }

  ctx.textAlign = "center";
  ctx.font = "600 20px 'Albert Sans', sans-serif";
  ctx.fillStyle = PALETTE.sageDeep;
  ctx.fillText("Godkjent etter ny lov", rx, fy + 640);

  ctx.restore();
  applyAnchoredTooth(ctx, assets, W, H, driftX, 0, 0.74);

  const titleA = ss(seg(lt, 0.04, 0.16)) * (1 - ss(seg(lt, 0.90, 1.0)));
  const tBoxes = drawSkyTitleLockup(ctx, W, 195, {
    eyebrow: sc.eyebrow,
    title: sc.title,
    subline: "Dokumenter i tilstandsrapporten — slipp oppussing",
    alpha: titleA,
    t,
  });
  labels.push(...tBoxes);
}

/** Draw Scene 5: Glowing Dusk Smartphone showing vurderboligen.no/verktoy/selge-som-den-er -> Step 5 */
function renderScene5(ctx, assets, W, H, t, sc, labels) {
  const lt = clamp((t - sc.t0) / sc.dur);
  const horizonY = H * 0.50;
  const duskT = lerp(0.72, 0.88, lt);
  const zoom = lerp(1.0, 1.07, ss(lt));
  const phoneRise = spring(Math.max(0, lt * 3.8), 6.2, 0.78);
  const uiStep5 = ss(seg(lt, 0.58, 0.70));
  const tapFlash = Math.sin(seg(lt, 0.50, 0.60) * Math.PI);

  fillTonedPaper(ctx, assets, W, H, 0, 0);

  ctx.save();
  ctx.translate(W * 0.5, horizonY);
  ctx.scale(zoom, zoom);
  ctx.translate(-W * 0.5, -horizonY);

  drawMagicSky(ctx, assets, W, H, horizonY, duskT, 20, t);
  drawMeadow(ctx, assets, W, H, horizonY, duskT, 20, t);

  // Far quiet twilight silhouette of the house glowing softly in deep dusk
  ctx.save();
  ctx.globalAlpha = 0.62;
  drawNorwegianEnebolig(ctx, W * 0.22, horizonY + 75, 0.42, { duskT, lanternPulse: 1.25, t });
  ctx.restore();

  // Warm ambient aura radiated by the phone screen onto the evening meadow!
  const px = W * 0.5;
  const py = lerp(H + 340, 965, clamp(phoneRise, 0, 1.03));
  const pw = 510;
  const ph = 1040;
  drawWarmLampHalo(ctx, px, py + 40, 620, 0.72 * clamp(phoneRise), PALETTE.gold);

  // Soft-pastel sculpted dusk-slate phone chassis (broken chalk highlight, zero sharp pure black!)
  drawSoftChalkCloud(ctx, px, py + 24, pw * 1.12, ph * 1.03, PALETTE.duskBlue, 0.65);

  ctx.save();
  ctx.translate(px, py);

  // Chassis outer frame
  ctx.fillStyle = mixColor("#3b3b54", PALETTE.duskBlue, 0.5);
  ctx.beginPath();
  ctx.roundRect(-pw * 0.5, -ph * 0.5, pw, ph, 62);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.globalAlpha = 0.38;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Inner warm cream glass screen (`#fcf2dc` — blends with Magic-Hour pastel!)
  const sw = pw - 36;
  const sh = ph - 38;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(-sw * 0.5, -sh * 0.5, sw, sh, 46);
  ctx.clip();

  // Warm cream paper-screen base
  ctx.fillStyle = PALETTE.cream;
  ctx.fillRect(-sw * 0.5, -sh * 0.5, sw, sh);

  // iOS status pill
  ctx.fillStyle = PALETTE.duskBlue;
  ctx.beginPath();
  ctx.roundRect(-64, -sh * 0.5 + 18, 128, 30, 15);
  ctx.fill();
  ctx.font = "700 18px 'Albert Sans', sans-serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText("09:41", -sw * 0.5 + 34, -sh * 0.5 + 33);
  ctx.textAlign = "right";
  ctx.fillText("5G · 100%", sw * 0.5 - 34, -sh * 0.5 + 33);

  // VurderBoligen soft sage-cream header strip
  ctx.fillStyle = "#e8ece1";
  ctx.fillRect(-sw * 0.5, -sh * 0.5 + 62, sw, 78);
  ctx.textAlign = "left";
  ctx.font = "800 26px 'Albert Sans', sans-serif";
  ctx.fillStyle = "#147A53";
  ctx.fillText("VurderBoligen.no", -sw * 0.5 + 28, -sh * 0.5 + 102);
  ctx.textAlign = "right";
  ctx.font = "600 17px 'IBM Plex Mono', monospace";
  ctx.fillStyle = PALETTE.duskBlue;
  ctx.fillText("GRATIS", sw * 0.5 - 28, -sh * 0.5 + 102);

  if (uiStep5 < 0.5) {
    // Calculator screen: Alt A vs Alt B
    ctx.globalAlpha = 1 - uiStep5 * 2;
    const topY = -sh * 0.5 + 178;
    ctx.textAlign = "left";
    ctx.font = "700 16px 'IBM Plex Mono', monospace";
    ctx.fillStyle = PALETTE.sageDeep;
    ctx.fillText("/VERKTOY/SELGE-SOM-DEN-ER", -sw * 0.5 + 28, topY);

    ctx.font = "700 24px 'Source Serif 4', Georgia, serif";
    ctx.fillStyle = PALETTE.duskBlue;
    ctx.fillText("Pusse opp vs. nåværende stand", -sw * 0.5 + 28, topY + 40);

    // Alt A card (Renovate)
    drawPastelRect(ctx, -sw * 0.5 + 26, topY + 95, sw - 52, 165, {
      fill: "#f1e3e6",
      hatchLight: PALETTE.linen,
      hatchDark: PALETTE.rose,
      outline: PALETTE.rose,
      outlineAlpha: 0.7,
      hatchDensity: 8,
      boilSeed: 191,
      boilT: t,
    });
    ctx.fillStyle = PALETTE.rose;
    ctx.font = "700 18px 'IBM Plex Mono', monospace";
    ctx.fillText("ALT A · KJØKKEN + MALING", -sw * 0.5 + 48, topY + 128);
    ctx.fillStyle = PALETTE.duskBlue;
    ctx.font = "800 38px 'Albert Sans', sans-serif";
    ctx.fillText("5 775 000 kr netto", -sw * 0.5 + 48, topY + 178);
    ctx.font = "600 20px 'Albert Sans', sans-serif";
    ctx.fillStyle = PALETTE.duskBlue;
    ctx.fillText("6 uker arbeid · −260 000 kr utlegg", -sw * 0.5 + 48, topY + 222);

    // Alt B card (Highlighted As-Is Winner!)
    drawPastelRect(ctx, -sw * 0.5 + 26, topY + 288, sw - 52, 200, {
      fill: "#e5eee6",
      hatchLight: PALETTE.cream,
      hatchDark: PALETTE.sageLight,
      outline: "#147A53",
      outlineAlpha: 0.9,
      outlineWidth: 3,
      hatchDensity: 8,
      boilSeed: 192,
      boilT: t,
    });
    ctx.fillStyle = "#147A53";
    ctx.font = "700 18px 'IBM Plex Mono', monospace";
    ctx.fillText("ALT B · NÅVÆRENDE STAND (BEST)", -sw * 0.5 + 48, topY + 324);
    ctx.fillStyle = PALETTE.duskBlue;
    ctx.font = "800 42px 'Albert Sans', sans-serif";
    ctx.fillText("5 800 000 kr netto", -sw * 0.5 + 48, topY + 382);
    ctx.font = "700 21px 'Albert Sans', sans-serif";
    ctx.fillStyle = "#147A53";
    ctx.fillText("+25 000 kr mer · 0 uker håndverkere", -sw * 0.5 + 48, topY + 438);

    // Sage CTA button
    const btnScale = 1 - tapFlash * 0.04;
    ctx.save();
    ctx.translate(0, topY + 580);
    ctx.scale(btnScale, btnScale);
    drawPastelRect(ctx, -sw * 0.5 + 26, -42, sw - 52, 84, {
      fill: tapFlash > 0.1 ? PALETTE.gold : "#B8C49E",
      hatchLight: PALETTE.cream,
      hatchDark: PALETTE.sageDeep,
      outline: PALETTE.duskBlue,
      outlineWidth: 2.6,
      boilSeed: 193,
      boilT: t,
    });
    ctx.textAlign = "center";
    ctx.font = "800 24px 'Albert Sans', sans-serif";
    ctx.fillStyle = PALETTE.duskBlue;
    ctx.fillText("Vurdering i nåværende stand →", 0, 2);
    ctx.restore();
  } else {
    // Lead Step 5: Phone-only, zero email
    ctx.globalAlpha = (uiStep5 - 0.5) * 2;
    const topY = -sh * 0.5 + 185;
    ctx.textAlign = "left";
    ctx.font = "700 16px 'IBM Plex Mono', monospace";
    ctx.fillStyle = "#147A53";
    ctx.fillText("STEG 5 AV 5 · KOBLE TIL LOKAL MEGLER", -sw * 0.5 + 28, topY);

    ctx.font = "700 23px 'Source Serif 4', Georgia, serif";
    ctx.fillStyle = PALETTE.duskBlue;
    ctx.fillText("Gratis vurdering i nåværende stand", -sw * 0.5 + 28, topY + 42);

    // Privacy banner
    drawPastelRect(ctx, -sw * 0.5 + 26, topY + 95, sw - 52, 92, {
      fill: "#e5eee6",
      hatchLight: PALETTE.cream,
      hatchDark: PALETTE.sageLight,
      outline: "#147A53",
      outlineWidth: 2,
      boilSeed: 195,
      boilT: t,
    });
    ctx.font = "700 22px 'Albert Sans', sans-serif";
    ctx.fillStyle = "#147A53";
    ctx.fillText("✓ Helt gratis og uten forpliktelser", -sw * 0.5 + 48, topY + 128);
    ctx.font = "600 19px 'Albert Sans', sans-serif";
    ctx.fillStyle = PALETTE.duskBlue;
    ctx.fillText("Hva bør gjøres — og droppes — i din bolig.", -sw * 0.5 + 48, topY + 162);

    // Form fields
    [
      ["Ditt navn *", "Ola Nordmann", 230],
      ["Mobilnummer *", "900 00 000", 350],
    ].forEach(([lbl, val, dy], i) => {
      ctx.font = "700 19px 'Albert Sans', sans-serif";
      ctx.fillStyle = PALETTE.duskBlue;
      ctx.fillText(lbl, -sw * 0.5 + 28, topY + dy);
      drawPastelRect(ctx, -sw * 0.5 + 28, topY + dy + 22, sw - 56, 62, {
        fill: "#ffffff",
        hatchLight: PALETTE.cream,
        hatchDark: PALETTE.paper,
        outline: PALETTE.sageMuted,
        boilSeed: 200 + i,
        boilT: t,
      });
      ctx.font = "600 24px 'Albert Sans', sans-serif";
      ctx.fillText(val, -sw * 0.5 + 48, topY + dy + 54);
    });

    // Final submit CTA
    drawPastelRect(ctx, -sw * 0.5 + 28, topY + 510, sw - 56, 86, {
      fill: "#B8C49E",
      hatchLight: PALETTE.gold,
      hatchDark: PALETTE.sageDeep,
      outline: PALETTE.duskBlue,
      outlineWidth: 2.8,
      boilSeed: 204,
      boilT: t,
    });
    ctx.textAlign = "center";
    ctx.font = "800 26px 'Albert Sans', sans-serif";
    ctx.fillStyle = PALETTE.duskBlue;
    ctx.fillText("Få gratis verdivurdering →", 0, topY + 554);
  }

  ctx.restore();
  ctx.restore();

  drawForegroundReeds(ctx, assets, W, H, duskT, 20, t);
  ctx.restore();

  applyAnchoredTooth(ctx, assets, W, H, 0, 0, 0.72);

  const titleA = ss(seg(lt, 0.05, 0.20)) * (1 - ss(seg(lt, 0.90, 1.0)));
  const tBoxes = drawSkyTitleLockup(ctx, W, 178, {
    eyebrow: sc.eyebrow,
    title: sc.title,
    subline: "Se hva du bør pusse opp — og droppe",
    alpha: titleA,
    t,
  });
  labels.push(...tBoxes);
}

/** Draw Scene 6: Wide Twilight Bookend Enebolig & Held Closing Card (>= 4.8s hold) */
function renderScene6(ctx, assets, W, H, t, sc, labels) {
  const lt = clamp((t - sc.t0) / sc.dur);
  const horizonY = H * 0.56;
  const duskT = lerp(0.88, 1.0, lt);
  const zoom = lerp(1.09, 1.0, eio(lt)); // Slow bookend pull-back!
  const panX = lerp(24, 0, eio(lt));

  fillTonedPaper(ctx, assets, W, H, panX, 0);

  ctx.save();
  ctx.translate(W * 0.5, horizonY);
  ctx.scale(zoom, zoom);
  ctx.translate(-W * 0.5, -horizonY);

  drawMagicSky(ctx, assets, W, H, horizonY, duskT, panX, t);
  drawMeadow(ctx, assets, W, H, horizonY, duskT, panX, t);

  ctx.save();
  ctx.translate(-panX * 0.5, 0);
  drawNorwegianBirch(ctx, W * 0.14, horizonY + 125, 0.9, duskT, t, 41);
  drawNorwegianBirch(ctx, W * 0.87, horizonY + 118, 0.84, duskT, t, 42);
  drawNorwegianEnebolig(ctx, W * 0.50, horizonY + 235, 1.02, {
    duskT,
    cutaway: 0,
    lanternPulse: 1.32,
    t,
  });
  ctx.restore();

  drawForegroundReeds(ctx, assets, W, H, duskT, panX, t);
  ctx.restore();

  applyAnchoredTooth(ctx, assets, W, H, panX, 0, 0.76);

  // Clean atmospheric closing card in upper twilight sky (held continuously >= 4.8s)
  const cardA = ss(seg(lt, 0.04, 0.16));
  const titleBoxes = drawSkyTitleLockup(ctx, W, 240, {
    eyebrow: "VURDERBOLIGEN.NO/VERKTOY/SELGE-SOM-DEN-ER",
    title: "Ikke puss opp før du selger",
    subline: "Slipp håndverkere · Få gratis verdivurdering først",
    alpha: cardA,
    t,
  });
  labels.push(...titleBoxes);

  if (cardA > 0.05) {
    ctx.save();
    ctx.globalAlpha = cardA;
    const btnX = W * 0.5;
    const btnY = 470;
    drawPastelRect(ctx, btnX - 280, btnY - 46, 560, 92, {
      fill: PALETTE.gold,
      hatchLight: PALETTE.cream,
      hatchDark: PALETTE.ochreWarm,
      outline: PALETTE.cream,
      outlineAlpha: 0.9,
      outlineWidth: 2.8,
      hatchDensity: 12,
      boilSeed: 221,
      boilT: t,
    });
    ctx.font = "800 32px 'Albert Sans', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = PALETTE.duskBlue;
    const ctaText = "vurderboligen.no  ·  0 kr →";
    ctx.fillText(ctaText, btnX, btnY);
    const ctaW = ctx.measureText(ctaText).width;
    labels.push({
      id: "endcard-cta",
      text: ctaText,
      x0: btnX - ctaW * 0.5,
      y0: btnY - 22,
      x1: btnX + ctaW * 0.5,
      y1: btnY + 22,
    });

    ctx.font = "700 21px 'IBM Plex Mono', monospace";
    ctx.fillStyle = PALETTE.linen;
    const footText = "HELT GRATIS · UTEN FORPLIKTELSER · UNDER 60 SEK";
    ctx.fillText(footText, btnX, btnY + 76);
    const fw = ctx.measureText(footText).width;
    labels.push({
      id: "endcard-foot",
      text: footText,
      x0: btnX - fw * 0.5,
      y0: btnY + 58,
      x1: btnX + fw * 0.5,
      y1: btnY + 94,
    });
    ctx.restore();
  }
}

export function renderFrame(ctx, assets, timeline, W, H, t) {
  const labels = [];
  const scenes = timeline.scenes;

  let active = scenes[scenes.length - 1];
  for (const s of scenes) {
    if (t >= s.t0 && t < s.t1) {
      active = s;
      break;
    }
  }

  switch (active.id) {
    case "s1-hook":
      renderScene1(ctx, assets, W, H, t, active, labels);
      break;
    case "s2-losses":
      renderScene2(ctx, assets, W, H, t, active, labels);
      break;
    case "s3-paint":
      renderScene3(ctx, assets, W, H, t, active, labels);
      break;
    case "s4-law":
      renderScene4(ctx, assets, W, H, t, active, labels);
      break;
    case "s5-phone":
      renderScene5(ctx, assets, W, H, t, active, labels);
      break;
    case "s6-endcard":
    default:
      renderScene6(ctx, assets, W, H, t, active, labels);
      break;
  }

  // Gentle soft pastel chalk-cloud transition veil across scene cuts (0 blank frames!)
  for (let i = 1; i < scenes.length; i++) {
    const cutT = scenes[i].t0;
    const dist = Math.abs(t - cutT);
    if (dist < 0.24) {
      drawPastelSmudgeVeil(ctx, W, H, (t - (cutT - 0.24)) / 0.48, i * 17);
    }
  }

  return labels;
}
