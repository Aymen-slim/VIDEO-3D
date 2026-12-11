import { clamp, lerp, mulberry, seg, ss } from "/core/lib.js";

/**
 * OPUSCAR 98 No. 93 — Nomadland: Magic-Hour Soft Pastel Palette & Procedural Material Engine
 */
export const PALETTE = {
  paper: "#7d7079",
  gold: "#f6cf7a",
  rose: "#c9738a",
  violet: "#4b3f78",
  duskBlue: "#2b2d5c",
  cream: "#fcf2dc",
  linen: "#f2e9dc",
  ochreWarm: "#b89c78",
  ochreMuted: "#927f75",
  ochreShadow: "#5b4f5c",
  sageLight: "#9ab39f",
  sageMuted: "#5e7f6d",
  sageDeep: "#365747",
};

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function mixColor(hexA, hexB, t, alpha = 1) {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  const u = clamp(t);
  const r = Math.round(lerp(a[0], b[0], u));
  const g = Math.round(lerp(a[1], b[1], u));
  const bl = Math.round(lerp(a[2], b[2], u));
  return alpha >= 0.999 ? `rgb(${r},${g},${bl})` : `rgba(${r},${g},${bl},${alpha.toFixed(3)})`;
}

/**
 * Pre-baked deterministic pastel tooth textures & meadow/cloud geometry.
 * Tooth is anchored to camera space during render so it never looks "through glass".
 */
export function createPastelAssets(seedBase = 1993) {
  const rand = mulberry(seedBase);

  // 1. Base grey-violet toned paper tile (512x512, ±8% speckle + laid paper fibre)
  const paperCanvas = document.createElement("canvas");
  paperCanvas.width = 512;
  paperCanvas.height = 512;
  const pCtx = paperCanvas.getContext("2d");
  const pImg = pCtx.createImageData(512, 512);
  const d = pImg.data;
  const baseR = 125;
  const baseG = 112;
  const baseB = 121;
  const rowBias = new Float32Array(512);
  for (let y = 0; y < 512; y++) {
    rowBias[y] = (rand() - 0.5) * 8 + Math.sin(y * 0.42) * 2.5;
  }
  for (let y = 0; y < 512; y++) {
    for (let x = 0; x < 512; x++) {
      const idx = (y * 512 + x) * 4;
      const grain = (rand() - 0.5) * 20; // ±8% brightness around ~120
      const coarse = Math.sin(x * 0.14 + y * 0.05) * 4.2 + rowBias[y];
      const delta = grain + coarse;
      d[idx] = clamp(baseR + delta, 0, 255);
      d[idx + 1] = clamp(baseG + delta * 0.95, 0, 255);
      d[idx + 2] = clamp(baseB + delta * 1.03, 0, 255);
      d[idx + 3] = 255;
    }
  }
  pCtx.putImageData(pImg, 0, 0);

  // 2. Tooth overlay texture (512x512 alpha speckle + subtle diagonal chalk tooth)
  const toothCanvas = document.createElement("canvas");
  toothCanvas.width = 512;
  toothCanvas.height = 512;
  const tCtx = toothCanvas.getContext("2d");
  const tImg = tCtx.createImageData(512, 512);
  const td = tImg.data;
  for (let i = 0; i < 512 * 512; i++) {
    const idx = i * 4;
    const v = rand();
    const x = i % 512;
    const y = (i / 512) | 0;
    const rib = Math.sin((x + y * 0.65) * 0.38) * 14;
    if (v > 0.58) {
      td[idx] = 248;
      td[idx + 1] = 236;
      td[idx + 2] = 224;
      td[idx + 3] = clamp(Math.round((v - 0.58) * 76 + Math.max(0, rib)), 0, 46);
    } else if (v < 0.34) {
      td[idx] = 43;
      td[idx + 1] = 45;
      td[idx + 2] = 92;
      td[idx + 3] = clamp(Math.round((0.34 - v) * 86), 0, 44);
    }
  }
  tCtx.putImageData(tImg, 0, 0);

  // Add subtle broken diagonal chalk wisps into the tooth tile
  tCtx.strokeStyle = "rgba(252, 242, 220, 0.055)";
  tCtx.lineWidth = 1.6;
  for (let i = 0; i < 190; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const len = 14 + rand() * 34;
    tCtx.beginPath();
    tCtx.moveTo(x, y);
    tCtx.lineTo(x + len * 0.82, y - len * 0.57);
    tCtx.stroke();
  }

  // 3. Pre-bake 3 wide parallax grass layers (far, mid, near ~ 3,800 strokes total)
  //    Drawn once onto offscreen 2160x1050 canvases for ~10x faster 24fps compositing!
  const LAYER_W = 2160;
  const LAYER_H = 1050;
  const layerConfigs = [
    { name: "far", count: 1400, zMin: 0.0, zMax: 0.34, lenMin: 12, lenMax: 28, lw: 1.6, alphaMul: 0.52 },
    { name: "mid", count: 1350, zMin: 0.32, zMax: 0.68, lenMin: 26, lenMax: 48, lw: 2.3, alphaMul: 0.72 },
    { name: "near", count: 1100, zMin: 0.64, zMax: 1.0, lenMin: 44, lenMax: 74, lw: 3.1, alphaMul: 0.88 },
  ];
  const grassLayers = layerConfigs.map((cfg) => {
    const gc = document.createElement("canvas");
    gc.width = LAYER_W;
    gc.height = LAYER_H;
    const gctx = gc.getContext("2d");
    gctx.lineCap = "round";
    gctx.lineWidth = cfg.lw;
    const strokes = [];
    for (let i = 0; i < cfg.count; i++) {
      const z = lerp(cfg.zMin, cfg.zMax, rand());
      const gx = rand() * LAYER_W;
      const gy = 14 + Math.pow(z, 1.55) * (LAYER_H - 22);
      const len = lerp(cfg.lenMin, cfg.lenMax, (z - cfg.zMin) / Math.max(0.01, cfg.zMax - cfg.zMin)) * (0.72 + rand() * 0.58);
      const lean = (rand() - 0.5) * 0.24 * len;
      const tone = rand();
      strokes.push({ gx, gy, len, lean, tone });
    }
    // Batch into 3 colour passes for ultra-clean crisp pastel strokes
    const buckets = [
      { col: mixColor(PALETTE.duskBlue, "#49415e", 0.35, 0.56 * cfg.alphaMul), pred: (s) => s.tone < 0.46 },
      { col: mixColor(PALETTE.ochreWarm, PALETTE.paper, 0.28, 0.58 * cfg.alphaMul), pred: (s) => s.tone >= 0.46 && s.tone < 0.84 },
      { col: mixColor(PALETTE.gold, PALETTE.ochreWarm, 0.35, 0.50 * cfg.alphaMul), pred: (s) => s.tone >= 0.84 },
    ];
    for (const b of buckets) {
      gctx.strokeStyle = b.col;
      gctx.beginPath();
      for (const s of strokes) {
        if (!b.pred(s)) continue;
        gctx.moveTo(s.gx, s.gy);
        gctx.quadraticCurveTo(s.gx + s.lean * 0.45, s.gy - s.len * 0.55, s.gx + s.lean, s.gy - s.len);
      }
      gctx.stroke();
    }
    return gc;
  });

  // Foreground reed tufts (bottom corners outside center caption pill)
  const reeds = [];
  for (let i = 0; i < 56; i++) {
    const side = i < 28 ? 0 : 1;
    const rx = side === 0 ? 0.02 + rand() * 0.16 : 0.82 + rand() * 0.16;
    reeds.push({
      xNorm: rx,
      h: 72 + rand() * 98,
      lean: (rand() - 0.5) * 0.45,
      w: 2.6 + rand() * 2.1,
      bright: rand() > 0.45,
      phase: rand() * 6.28,
    });
  }

  // 4. Long thin horizontal feathered dusk cloud wisps (no round ovals)
  const clouds = [];
  for (let i = 0; i < 12; i++) {
    clouds.push({
      xNorm: -0.15 + rand() * 1.3,
      yNorm: 0.14 + rand() * 0.62,
      w: 0.45 + rand() * 0.40,
      h: 0.007 + rand() * 0.009,
      warm: rand() > 0.42,
      alpha: 0.22 + rand() * 0.28,
    });
  }

  // 5. Faint dusk stars in upper twilight zenith
  const stars = [];
  for (let i = 0; i < 22; i++) {
    stars.push({
      xNorm: 0.05 + rand() * 0.9,
      yNorm: 0.03 + rand() * 0.24,
      r: 1.2 + rand() * 1.8,
      phase: rand() * 6.28,
    });
  }

  return {
    paperCanvas,
    toothCanvas,
    grassLayers,
    reeds,
    clouds,
    stars,
    patternCache: new WeakMap(),
  };
}

function getCachedPatterns(ctx, assets) {
  let cached = assets.patternCache.get(ctx);
  if (!cached) {
    cached = {
      paper: ctx.createPattern(assets.paperCanvas, "repeat"),
      tooth: ctx.createPattern(assets.toothCanvas, "repeat"),
    };
    assets.patternCache.set(ctx, cached);
  }
  return cached;
}

/** Draw world-anchored toned paper base (#7d7079 + tooth). */
export function fillTonedPaper(ctx, assets, W, H, camX = 0, camY = 0) {
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(0, 0, W, H);
  const pat = getCachedPatterns(ctx, assets).paper;
  if (!pat) return;
  ctx.save();
  const ox = ((-camX * 0.7) % 512 + 512) % 512;
  const oy = ((-camY * 0.7) % 512 + 512) % 512;
  ctx.translate(ox - 512, oy - 512);
  ctx.fillStyle = pat;
  ctx.fillRect(0, 0, W + 1024, H + 1024);
  ctx.restore();
}

/** Apply soft paper tooth texture over already-painted layers, locked to camera coordinates. */
export function applyAnchoredTooth(ctx, assets, W, H, camX = 0, camY = 0, alpha = 0.78) {
  const pat = getCachedPatterns(ctx, assets).tooth;
  if (!pat) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  const ox = ((-camX * 0.7) % 512 + 512) % 512;
  const oy = ((-camY * 0.7) % 512 + 512) % 512;
  ctx.translate(ox - 512, oy - 512);
  ctx.fillStyle = pat;
  ctx.fillRect(0, 0, W + 1024, H + 1024);
  ctx.restore();
}

/**
 * Draw smoothly blended Magic-Hour Sky drifting across duskT (0 = golden hour, 1 = deep twilight)
 * plus distant Norwegian mountain ridges and thin feathered cloud ribbons.
 */
export function drawMagicSky(ctx, assets, W, H, horizonY, duskT, panX = 0, t = 0) {
  const dt = clamp(duskT);
  const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY + 12);

  const zenith = mixColor(PALETTE.violet, PALETTE.duskBlue, clamp(dt * 1.15), 0.96);
  const midSky = mixColor("#684d7b", PALETTE.violet, dt, 0.90);
  const lowerRose = mixColor(PALETTE.rose, "#77476d", clamp(dt * 0.85), 0.88);
  const horGold = mixColor(PALETTE.gold, PALETTE.rose, clamp(dt * 0.72), 0.90);

  skyGrad.addColorStop(0.0, zenith);
  skyGrad.addColorStop(0.42, midSky);
  skyGrad.addColorStop(0.79, lowerRose);
  skyGrad.addColorStop(1.0, horGold);

  ctx.save();
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, W, horizonY + 8);

  // Subtle early twilight stars in top sky
  const starVis = seg(dt, 0.12, 0.75);
  if (starVis > 0.01) {
    for (const s of assets.stars) {
      const tw = 0.55 + 0.45 * Math.sin(t * 1.7 + s.phase);
      ctx.fillStyle = `rgba(252, 242, 220, ${(starVis * tw * 0.58).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(((s.xNorm * W - panX * 0.06) % W + W) % W, s.yNorm * horizonY, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Long thin feathered horizontal cloud wisps with smooth 4-stop fade
  for (const c of assets.clouds) {
    const cx = c.xNorm * W - panX * 0.18;
    const cy = c.yNorm * horizonY;
    const rw = c.w * W * 0.55;
    const rh = c.h * H;
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rw);
    const col0 = c.warm
      ? mixColor(PALETTE.gold, PALETTE.rose, clamp(0.28 + dt * 0.65), c.alpha * 0.65)
      : mixColor(PALETTE.violet, PALETTE.duskBlue, dt, c.alpha * 0.68);
    const col1 = c.warm
      ? mixColor(PALETTE.gold, PALETTE.rose, clamp(0.28 + dt * 0.65), c.alpha * 0.42)
      : mixColor(PALETTE.violet, PALETTE.duskBlue, dt, c.alpha * 0.44);
    const col2 = c.warm
      ? mixColor(PALETTE.rose, PALETTE.violet, 0.5, c.alpha * 0.12)
      : mixColor(PALETTE.duskBlue, PALETTE.violet, 0.5, c.alpha * 0.12);
    const edge = c.warm ? "rgba(201,115,138,0)" : "rgba(75,63,120,0)";
    g.addColorStop(0.0, col0);
    g.addColorStop(0.38, col1);
    g.addColorStop(0.76, col2);
    g.addColorStop(1.0, edge);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, Math.max(0.035, rh / rw));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, rw, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Layered distant Norwegian fjord/pine hills resting along the horizon
  const drawRidge = (pts, fillHex, hazeAlpha, pScale) => {
    ctx.save();
    ctx.translate(-panX * pScale, 0);
    ctx.beginPath();
    ctx.moveTo(-240, horizonY + 8);
    for (const [px, py] of pts) {
      ctx.lineTo(px, horizonY - py);
    }
    ctx.lineTo(W + 360, horizonY + 8);
    ctx.closePath();
    ctx.fillStyle = fillHex;
    ctx.globalAlpha = hazeAlpha;
    ctx.fill();
    ctx.restore();
  };

  drawRidge(
    [
      [-180, 26], [80, 74], [320, 48], [580, 88], [860, 42], [1120, 72], [1340, 30],
    ],
    mixColor(PALETTE.violet, PALETTE.duskBlue, dt * 0.6),
    0.52,
    0.22
  );
  drawRidge(
    [
      [-120, 14], [140, 38], [390, 24], [640, 44], [910, 22], [1220, 36],
    ],
    mixColor("#59496e", PALETTE.duskBlue, dt * 0.75),
    0.66,
    0.35
  );

  // Delicate weathered wooden fence silhouette on far right horizon (echoing Nordic pasture)
  ctx.save();
  ctx.strokeStyle = mixColor(PALETTE.duskBlue, PALETTE.violet, 0.35, 0.42);
  ctx.lineWidth = 2;
  const fx0 = W * 0.68 - panX * 0.42;
  const fx1 = fx0 + 380;
  ctx.beginPath();
  ctx.moveTo(fx0, horizonY - 12);
  ctx.lineTo(fx1, horizonY - 11);
  ctx.moveTo(fx0, horizonY - 6);
  ctx.lineTo(fx1, horizonY - 5);
  for (let px = fx0; px <= fx1; px += 38) {
    ctx.moveTo(px, horizonY);
    ctx.lineTo(px + 0.5, horizonY - 17);
  }
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

/**
 * Dry-grass ochre pastel meadow covered in hundreds of fine upright grass strokes
 * matching W/400 thickness and H/45..H/30 foreground stroke height.
 */
export function drawMeadow(ctx, assets, W, H, horizonY, duskT, panX = 0, t = 0) {
  const dt = clamp(duskT);
  const mGrad = ctx.createLinearGradient(0, horizonY, 0, H);
  mGrad.addColorStop(0.0, mixColor(PALETTE.ochreWarm, "#7c7079", clamp(dt * 0.65), 0.92));
  mGrad.addColorStop(0.32, mixColor(PALETTE.ochreMuted, "#5e5364", clamp(dt * 0.75), 0.95));
  mGrad.addColorStop(1.0, mixColor("#584c5b", PALETTE.duskBlue, clamp(dt * 0.62), 0.98));

  ctx.fillStyle = mGrad;
  ctx.fillRect(0, horizonY - 2, W, H - horizonY + 4);

  // Warm soft horizon haze seam (chalk blended)
  const haze = ctx.createLinearGradient(0, horizonY - 12, 0, horizonY + 46);
  haze.addColorStop(0, mixColor(PALETTE.gold, PALETTE.rose, dt * 0.7, 0.36));
  haze.addColorStop(0.4, mixColor(PALETTE.ochreWarm, PALETTE.paper, 0.5, 0.24));
  haze.addColorStop(1, "rgba(125,112,121,0)");
  ctx.fillStyle = haze;
  ctx.fillRect(0, horizonY - 12, W, 58);

  // Composite the 3 pre-baked parallax grass layers with soft twilight dimming & gentle wind sway
  const layerScaleY = Math.max(0.5, (H - horizonY) / 1050);
  const speeds = [0.48, 0.72, 0.96];
  assets.grassLayers.forEach((layerCanvas, idx) => {
    const swayX = Math.sin(t * 1.15 + idx * 1.9) * (2.2 + idx * 2.1);
    const drawX = -540 - panX * speeds[idx] + swayX;
    ctx.save();
    ctx.globalAlpha = clamp(1.0 - dt * (0.28 - idx * 0.04));
    ctx.drawImage(layerCanvas, drawX, horizonY, 2160, 1050 * layerScaleY);
    ctx.restore();
  });
}

/** Draw tall corner foreground reeds on bottom edges (anchored outside subtitle zone). */
export function drawForegroundReeds(ctx, assets, W, H, duskT, panX = 0, t = 0) {
  ctx.save();
  ctx.lineCap = "round";
  for (const r of assets.reeds) {
    const rx = r.xNorm * W - panX * 1.1;
    const ry = H + 8;
    const sway = Math.sin(t * 1.5 + r.phase) * 9;
    ctx.lineWidth = r.w;
    ctx.strokeStyle = r.bright
      ? mixColor(PALETTE.ochreWarm, PALETTE.gold, 0.25 * (1 - duskT), 0.72)
      : mixColor(PALETTE.duskBlue, "#383459", 0.3, 0.82);
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.quadraticCurveTo(rx + r.lean * r.h * 0.4 + sway * 0.5, ry - r.h * 0.55, rx + r.lean * r.h + sway, ry - r.h);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Draw a soft-pastel filled polygon with -35° diagonal hatching, tooth gaps, and broken chalk edge.
 * Strictly avoids flat sharp vector boxes or pure black outlines.
 */
export function drawPastelPolygon(
  ctx,
  pts,
  {
    fill = PALETTE.cream,
    hatchLight = PALETTE.gold,
    hatchDark = PALETTE.duskBlue,
    outline = PALETTE.duskBlue,
    outlineAlpha = 0.65,
    outlineWidth = 2.4,
    hatchDensity = 12,
    hatchAlpha = 0.24,
    boilSeed = 1,
    boilT = 0,
    rough = 1.6,
    hatchAngle = -0.61,
  } = {}
) {
  if (!pts || pts.length < 3) return;
  const frame12 = Math.floor(boilT * 12);
  const rand = mulberry((boilSeed * 7919 + frame12 * 131) | 0);

  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const [x, y] of pts) {
    if (x < minX) minX = x;
    if (y < minY) minY = y;
    if (x > maxX) maxX = x;
    if (y > maxY) maxY = y;
  }

  ctx.save();
  // Soft powdery base fill (clipped)
  ctx.beginPath();
  pts.forEach(([x, y], i) => {
    const jx = (rand() - 0.5) * rough;
    const jy = (rand() - 0.5) * rough;
    if (i === 0) ctx.moveTo(x + jx, y + jy);
    else ctx.lineTo(x + jx, y + jy);
  });
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.clip();

  // Batched diagonal pastel hatching (-35° by default): 2 crisp strokes total
  const cx = (minX + maxX) * 0.5;
  const cy = (minY + maxY) * 0.5;
  const diag = Math.hypot(maxX - minX, maxY - minY) + 32;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(hatchAngle);
  ctx.lineCap = "round";
  ctx.lineWidth = 2.6;
  const step = Math.max(5, diag / Math.max(4, hatchDensity));
  const lightSegs = [];
  const darkSegs = [];
  for (let y = -diag * 0.55; y <= diag * 0.55; y += step) {
    const xStart = -diag * 0.55 + (rand() - 0.5) * 18;
    const xEnd = diag * 0.55 - (rand() - 0.5) * 18;
    const midBreak = xStart + (xEnd - xStart) * (0.35 + rand() * 0.35);
    const jy = (rand() - 0.5) * 2.2;
    (rand() > 0.45 ? lightSegs : darkSegs).push([xStart, midBreak - 4, midBreak + 5, xEnd, y + jy]);
  }
  for (const [col, list] of [
    [hatchLight, lightSegs],
    [hatchDark, darkSegs],
  ]) {
    if (!list.length) continue;
    ctx.strokeStyle = col;
    ctx.globalAlpha = hatchAlpha * 0.85;
    ctx.beginPath();
    for (const [a, b, c, d, y] of list) {
      ctx.moveTo(a, y);
      ctx.lineTo(b, y);
      ctx.moveTo(c, y);
      ctx.lineTo(d, y);
    }
    ctx.stroke();
  }
  ctx.restore();
  ctx.restore();

  // Broken chalk contour stroke
  if (outlineAlpha > 0.01 && outlineWidth > 0.1) {
    ctx.save();
    ctx.strokeStyle = outline;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (let i = 0; i < pts.length; i++) {
      const [ax, ay] = pts[i];
      const [bx, by] = pts[(i + 1) % pts.length];
      const segs = 3;
      for (let k = 0; k < segs; k++) {
        const t0 = k / segs;
        const t1 = (k + 0.92) / segs;
        const p0x = lerp(ax, bx, t0) + (rand() - 0.5) * rough * 1.1;
        const p0y = lerp(ay, by, t0) + (rand() - 0.5) * rough * 1.1;
        const p1x = lerp(ax, bx, t1) + (rand() - 0.5) * rough * 1.1;
        const p1y = lerp(ay, by, t1) + (rand() - 0.5) * rough * 1.1;
        ctx.globalAlpha = outlineAlpha * (0.55 + rand() * 0.45);
        ctx.lineWidth = outlineWidth * (0.72 + rand() * 0.48);
        ctx.beginPath();
        ctx.moveTo(p0x, p0y);
        ctx.lineTo(p1x, p1y);
        ctx.stroke();
      }
    }
    ctx.restore();
  }
}

export function drawPastelRect(ctx, x, y, w, h, opts = {}) {
  drawPastelPolygon(
    ctx,
    [
      [x, y],
      [x + w, y],
      [x + w, y + h],
      [x, y + h],
    ],
    opts
  );
}

/** Broken chalk line between two points (with gentle 12fps boil if enabled). */
export function drawChalkLine(ctx, x0, y0, x1, y1, color, width = 3, alpha = 0.85, seed = 1, boilT = 0) {
  const rand = mulberry((seed * 4999 + Math.floor(boilT * 12) * 97) | 0);
  const segs = 6;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineCap = "round";
  for (let i = 0; i < segs; i++) {
    const a = i / segs;
    const b = (i + 0.92) / segs;
    ctx.globalAlpha = alpha * (0.62 + rand() * 0.38);
    ctx.lineWidth = width * (0.75 + rand() * 0.45);
    ctx.beginPath();
    ctx.moveTo(lerp(x0, x1, a) + (rand() - 0.5) * 1.8, lerp(y0, y1, a) + (rand() - 0.5) * 1.8);
    ctx.lineTo(lerp(x0, x1, b) + (rand() - 0.5) * 1.8, lerp(y0, y1, b) + (rand() - 0.5) * 1.8);
    ctx.stroke();
  }
  ctx.restore();
}

/** Warm lamp / window radial pastel halo that intensifies as dusk falls. */
export function drawWarmLampHalo(ctx, x, y, radius, intensity = 0.8, warmHex = PALETTE.gold) {
  if (intensity <= 0.01) return;
  ctx.save();
  const g = ctx.createRadialGradient(x, y, radius * 0.05, x, y, radius);
  g.addColorStop(0.0, mixColor(PALETTE.cream, warmHex, 0.25, clamp(intensity * 0.72)));
  g.addColorStop(0.32, mixColor(warmHex, PALETTE.rose, 0.15, clamp(intensity * 0.36)));
  g.addColorStop(0.7, mixColor(warmHex, PALETTE.violet, 0.4, clamp(intensity * 0.12)));
  g.addColorStop(1.0, "rgba(246, 207, 122, 0)");
  ctx.globalCompositeOperation = "lighter";
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Single smooth elliptical pastel cloud wash (zero concentric scalloped rings). */
export function drawSoftChalkCloud(ctx, cx, cy, w, h, color = PALETTE.duskBlue, alpha = 0.74) {
  ctx.save();
  const rw = Math.max(12, w * 0.58);
  const rh = Math.max(10, h * 0.62);
  ctx.translate(cx, cy);
  ctx.scale(1, rh / rw);
  const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, rw);
  grad.addColorStop(0.0, mixColor(color, PALETTE.violet, 0.14, alpha));
  grad.addColorStop(0.42, mixColor(color, PALETTE.violet, 0.20, alpha * 0.65));
  grad.addColorStop(0.76, mixColor(color, PALETTE.violet, 0.28, alpha * 0.18));
  grad.addColorStop(1.0, "rgba(43, 45, 92, 0)");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, rw, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Soft chalk-dust cloud transition helper between scenes. */
export function drawPastelSmudgeVeil(ctx, W, H, progress, seed = 42) {
  const p = ss(progress);
  if (p <= 0.005 || p >= 0.995) return;
  const veilAlpha = Math.sin(p * Math.PI) * 0.34;
  if (veilAlpha <= 0.01) return;
  ctx.save();
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, mixColor(PALETTE.paper, PALETTE.violet, 0.35, veilAlpha));
  g.addColorStop(0.5, mixColor(PALETTE.rose, PALETTE.gold, 0.3, veilAlpha * 0.85));
  g.addColorStop(1, mixColor(PALETTE.duskBlue, PALETTE.paper, 0.4, veilAlpha));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}
