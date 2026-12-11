import * as THREE from "three";

/**
 * Deterministic PRNG (Mulberry32) so every procedural canvas texture
 * renders 100% identically across threads and frames.
 */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface PbrTextureSet {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

export interface StudioTextures {
  clapboard: PbrTextureSet;
  clapboardRed: PbrTextureSet;
  clapboardSlateBlue: PbrTextureSet;
  clapboardPine: PbrTextureSet;
  slateRoof: PbrTextureSet;
  stoneFoundation: PbrTextureSet;
  lawn: PbrTextureSet;
  gravel: PbrTextureSet;
  asphalt: PbrTextureSet;
  woodDeck: PbrTextureSet;
  fenceWood: PbrTextureSet;
  windowWarmMap: THREE.CanvasTexture;
  windowCoolMap: THREE.CanvasTexture;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  return [canvas, ctx];
}

function toTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Horizontal Norwegian clapboard timber siding (liggende kledning)
 * with bevel overlap shadows, subtle wood grain, and nail-line realism.
 */
function createClapboardSet(
  baseRgb: [number, number, number],
  seed: number,
  repeatX = 3,
  repeatY = 2
): PbrTextureSet {
  const size = 512;
  const rng = mulberry32(seed);
  const [cCol, ctxCol] = makeCanvas(size, size);
  const [cBump, ctxBump] = makeCanvas(size, size);
  const [cRough, ctxRough] = makeCanvas(size, size);

  const plankCount = 12;
  const plankH = size / plankCount;

  for (let p = 0; p < plankCount; p++) {
    const y = p * plankH;
    const toneShift = (rng() - 0.5) * 14;
    const r = Math.min(255, Math.max(0, baseRgb[0] + toneShift));
    const g = Math.min(255, Math.max(0, baseRgb[1] + toneShift));
    const b = Math.min(255, Math.max(0, baseRgb[2] + toneShift));

    // Vertical bevel gradient across each overlapping clapboard plank
    const grad = ctxCol.createLinearGradient(0, y, 0, y + plankH);
    grad.addColorStop(0, `rgb(${r * 0.72}, ${g * 0.72}, ${b * 0.73})`);
    grad.addColorStop(0.11, `rgb(${r * 1.03}, ${g * 1.03}, ${b * 1.02})`);
    grad.addColorStop(0.84, `rgb(${r * 0.96}, ${g * 0.96}, ${b * 0.95})`);
    grad.addColorStop(1, `rgb(${r * 0.58}, ${g * 0.58}, ${b * 0.6})`);
    ctxCol.fillStyle = grad;
    ctxCol.fillRect(0, y, size, plankH + 1);

    // Subtle horizontal wood grain streaks
    for (let s = 0; s < 26; s++) {
      const sy = y + 3 + rng() * (plankH - 6);
      const alpha = 0.03 + rng() * 0.055;
      ctxCol.fillStyle = rng() > 0.5 ? `rgba(255,255,255,${alpha})` : `rgba(25,20,15,${alpha})`;
      ctxCol.fillRect(0, sy, size, 1 + rng() * 1.5);
    }

    // Bump map: crisp bevel ramp + groove shadow at bottom edge
    const bGrad = ctxBump.createLinearGradient(0, y, 0, y + plankH);
    bGrad.addColorStop(0, "#1c1c1c");
    bGrad.addColorStop(0.1, "#9a9a9a");
    bGrad.addColorStop(0.92, "#e8e8e8");
    bGrad.addColorStop(1, "#141414");
    ctxBump.fillStyle = bGrad;
    ctxBump.fillRect(0, y, size, plankH + 1);

    // Roughness map: matte painted timber (~0.72-0.88), darker grooves rougher
    const roughVal = Math.floor(188 + rng() * 24);
    ctxRough.fillStyle = `rgb(${roughVal},${roughVal},${roughVal})`;
    ctxRough.fillRect(0, y, size, plankH + 1);
    ctxRough.fillStyle = "rgb(238,238,238)";
    ctxRough.fillRect(0, y, size, 3);
  }

  return {
    map: toTexture(cCol, true, repeatX, repeatY),
    bumpMap: toTexture(cBump, false, repeatX, repeatY),
    roughnessMap: toTexture(cRough, false, repeatX, repeatY),
  };
}

/**
 * Scandinavian slate / charcoal concrete roof tiles (takstein)
 * with interlocking wave profiles and subtle twilight weathering.
 */
function createSlateRoofSet(): PbrTextureSet {
  const size = 512;
  const rng = mulberry32(2041);
  const [cCol, ctxCol] = makeCanvas(size, size);
  const [cBump, ctxBump] = makeCanvas(size, size);
  const [cRough, ctxRough] = makeCanvas(size, size);

  const rows = 10;
  const cols = 12;
  const rh = size / rows;
  const cw = size / cols;

  ctxCol.fillStyle = "#181e25";
  ctxCol.fillRect(0, 0, size, size);
  ctxBump.fillStyle = "#222222";
  ctxBump.fillRect(0, 0, size, size);
  ctxRough.fillStyle = "#b5b5b5";
  ctxRough.fillRect(0, 0, size, size);

  for (let row = 0; row < rows; row++) {
    const y = row * rh;
    for (let col = 0; col < cols; col++) {
      const x = col * cw;
      const v = (rng() - 0.5) * 14;
      const r = Math.max(16, Math.min(70, 31 + v));
      const g = Math.max(20, Math.min(80, 39 + v));
      const b = Math.max(26, Math.min(92, 48 + v));

      // Horizontal curved wave shading per tile
      const tileGrad = ctxCol.createLinearGradient(x, y, x + cw, y);
      tileGrad.addColorStop(0, `rgb(${r * 0.7}, ${g * 0.72}, ${b * 0.75})`);
      tileGrad.addColorStop(0.35, `rgb(${r * 1.18}, ${g * 1.18}, ${b * 1.2})`);
      tileGrad.addColorStop(0.7, `rgb(${r * 0.9}, ${g * 0.92}, ${b * 0.95})`);
      tileGrad.addColorStop(1, `rgb(${r * 0.62}, ${g * 0.64}, ${b * 0.68})`);
      ctxCol.fillStyle = tileGrad;
      ctxCol.fillRect(x, y + 2, cw - 1, rh - 3);

      // Course shadow line
      ctxCol.fillStyle = "rgba(6, 9, 12, 0.72)";
      ctxCol.fillRect(x, y, cw, 3);

      // Bump: arched tile ridge
      const bGrad = ctxBump.createLinearGradient(x, y, x + cw, y);
      bGrad.addColorStop(0, "#343434");
      bGrad.addColorStop(0.38, "#ececec");
      bGrad.addColorStop(0.75, "#9c9c9c");
      bGrad.addColorStop(1, "#262626");
      ctxBump.fillStyle = bGrad;
      ctxBump.fillRect(x, y + 3, cw - 1, rh - 4);

      const rough = Math.floor(148 + rng() * 44);
      ctxRough.fillStyle = `rgb(${rough},${rough},${rough})`;
      ctxRough.fillRect(x, y + 2, cw - 1, rh - 3);
    }
  }

  return {
    map: toTexture(cCol, true, 4, 3),
    bumpMap: toTexture(cBump, false, 4, 3),
    roughnessMap: toTexture(cRough, false, 4, 3),
  };
}

/**
 * Cut Nordic granite/slate foundation stone plinth (grunnmur).
 */
function createStoneFoundationSet(): PbrTextureSet {
  const size = 512;
  const rng = mulberry32(3089);
  const [cCol, ctxCol] = makeCanvas(size, size);
  const [cBump, ctxBump] = makeCanvas(size, size);
  const [cRough, ctxRough] = makeCanvas(size, size);

  ctxCol.fillStyle = "#2d3238";
  ctxCol.fillRect(0, 0, size, size);
  ctxBump.fillStyle = "#181818";
  ctxBump.fillRect(0, 0, size, size);
  ctxRough.fillStyle = "#e6e6e6";
  ctxRough.fillRect(0, 0, size, size);

  const rows = 6;
  const rh = size / rows;
  for (let row = 0; row < rows; row++) {
    let x = -(row % 2) * 44;
    const y = row * rh;
    while (x < size) {
      const bw = 72 + rng() * 68;
      const shade = 68 + rng() * 34;
      const warm = (rng() - 0.5) * 10;
      ctxCol.fillStyle = `rgb(${shade + warm}, ${shade + 4}, ${shade + 9})`;
      ctxCol.fillRect(x + 3, y + 3, bw - 6, rh - 6);

      // Granite mineral speckle
      for (let d = 0; d < 28; d++) {
        const dx = x + 4 + rng() * (bw - 8);
        const dy = y + 4 + rng() * (rh - 8);
        const sp = rng() > 0.5 ? 255 : 15;
        ctxCol.fillStyle = `rgba(${sp},${sp},${sp},0.09)`;
        ctxCol.fillRect(dx, dy, 2 + rng() * 3, 2 + rng() * 3);
      }

      const bVal = Math.floor(155 + rng() * 75);
      ctxBump.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
      ctxBump.fillRect(x + 3, y + 3, bw - 6, rh - 6);

      const rVal = Math.floor(195 + rng() * 45);
      ctxRough.fillStyle = `rgb(${rVal},${rVal},${rVal})`;
      ctxRough.fillRect(x + 3, y + 3, bw - 6, rh - 6);

      x += bw;
    }
  }

  return {
    map: toTexture(cCol, true, 4, 1),
    bumpMap: toTexture(cBump, false, 4, 1),
    roughnessMap: toTexture(cRough, false, 4, 1),
  };
}

/**
 * Muted Nordic olive-pine lawn (#233329) with subtle mowed striping and grass blades.
 */
function createLawnSet(): PbrTextureSet {
  const size = 512;
  const rng = mulberry32(4117);
  const [cCol, ctxCol] = makeCanvas(size, size);
  const [cBump, ctxBump] = makeCanvas(size, size);
  const [cRough, ctxRough] = makeCanvas(size, size);

  ctxCol.fillStyle = "#293d31";
  ctxCol.fillRect(0, 0, size, size);
  ctxBump.fillStyle = "#707070";
  ctxBump.fillRect(0, 0, size, size);
  ctxRough.fillStyle = "#dcdddd";
  ctxRough.fillRect(0, 0, size, size);

  // Soft mowed lawn stripes
  const stripes = 8;
  const sw = size / stripes;
  for (let i = 0; i < stripes; i++) {
    ctxCol.fillStyle = i % 2 === 0 ? "rgba(62, 92, 72, 0.28)" : "rgba(26, 40, 32, 0.22)";
    ctxCol.fillRect(i * sw, 0, sw, size);
  }

  // Soft mossy soil patches
  for (let i = 0; i < 65; i++) {
    const px = rng() * size;
    const py = rng() * size;
    const rad = 16 + rng() * 44;
    const g = ctxCol.createRadialGradient(px, py, 0, px, py, rad);
    if (rng() > 0.45) {
      g.addColorStop(0, "rgba(44, 66, 51, 0.28)");
    } else {
      g.addColorStop(0, "rgba(21, 31, 24, 0.34)");
    }
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctxCol.fillStyle = g;
    ctxCol.beginPath();
    ctxCol.arc(px, py, rad, 0, Math.PI * 2);
    ctxCol.fill();
  }

  // Dense fine grass blades
  for (let i = 0; i < 6800; i++) {
    const bx = rng() * size;
    const by = rng() * size;
    const len = 3 + rng() * 7;
    const ang = (rng() - 0.5) * 0.9;
    const r = 28 + Math.floor(rng() * 24);
    const g = 46 + Math.floor(rng() * 32);
    const b = 34 + Math.floor(rng() * 20);
    ctxCol.strokeStyle = `rgba(${r},${g},${b},0.65)`;
    ctxCol.lineWidth = 1.1;
    ctxCol.beginPath();
    ctxCol.moveTo(bx, by);
    ctxCol.lineTo(bx + Math.sin(ang) * len, by - Math.cos(ang) * len);
    ctxCol.stroke();

    const bv = Math.floor(95 + rng() * 145);
    ctxBump.fillStyle = `rgb(${bv},${bv},${bv})`;
    ctxBump.fillRect(bx, by, 2, 2);
  }

  return {
    map: toTexture(cCol, true, 12, 12),
    bumpMap: toTexture(cBump, false, 12, 12),
    roughnessMap: toTexture(cRough, false, 12, 12),
  };
}

/**
 * Crushed Norwegian granite gravel driveway (singel).
 */
function createGravelSet(): PbrTextureSet {
  const size = 512;
  const rng = mulberry32(5223);
  const [cCol, ctxCol] = makeCanvas(size, size);
  const [cBump, ctxBump] = makeCanvas(size, size);
  const [cRough, ctxRough] = makeCanvas(size, size);

  ctxCol.fillStyle = "#343a41";
  ctxCol.fillRect(0, 0, size, size);
  ctxBump.fillStyle = "#484848";
  ctxBump.fillRect(0, 0, size, size);
  ctxRough.fillStyle = "#e0e0e0";
  ctxRough.fillRect(0, 0, size, size);

  for (let i = 0; i < 4200; i++) {
    const px = rng() * size;
    const py = rng() * size;
    const rx = 2 + rng() * 4.5;
    const ry = 1.8 + rng() * 3.8;
    const v = 42 + Math.floor(rng() * 58);
    const tint = Math.floor((rng() - 0.5) * 12);
    ctxCol.fillStyle = `rgb(${v + tint}, ${v + 2}, ${v + 6})`;
    ctxCol.beginPath();
    ctxCol.ellipse(px, py, rx, ry, rng() * Math.PI, 0, Math.PI * 2);
    ctxCol.fill();

    const bv = Math.floor(90 + rng() * 155);
    ctxBump.fillStyle = `rgb(${bv},${bv},${bv})`;
    ctxBump.beginPath();
    ctxBump.ellipse(px, py, rx, ry, rng() * Math.PI, 0, Math.PI * 2);
    ctxBump.fill();
  }

  return {
    map: toTexture(cCol, true, 5, 8),
    bumpMap: toTexture(cBump, false, 5, 8),
    roughnessMap: toTexture(cRough, false, 5, 8),
  };
}

/**
 * Twilight damp Nordic asphalt street texture.
 */
function createAsphaltSet(): PbrTextureSet {
  const size = 512;
  const rng = mulberry32(6337);
  const [cCol, ctxCol] = makeCanvas(size, size);
  const [cBump, ctxBump] = makeCanvas(size, size);
  const [cRough, ctxRough] = makeCanvas(size, size);

  ctxCol.fillStyle = "#191e24";
  ctxCol.fillRect(0, 0, size, size);
  ctxBump.fillStyle = "#7c7c7c";
  ctxBump.fillRect(0, 0, size, size);
  ctxRough.fillStyle = "#a8a8a8";
  ctxRough.fillRect(0, 0, size, size);

  // Subtle damp twilight sheen patches
  for (let i = 0; i < 36; i++) {
    const px = rng() * size;
    const py = rng() * size;
    const r = 35 + rng() * 75;
    const g = ctxRough.createRadialGradient(px, py, 0, px, py, r);
    g.addColorStop(0, "rgba(75, 75, 75, 0.55)");
    g.addColorStop(1, "rgba(180, 180, 180, 0)");
    ctxRough.fillStyle = g;
    ctxRough.beginPath();
    ctxRough.arc(px, py, r, 0, Math.PI * 2);
    ctxRough.fill();
  }

  // Fine mineral aggregate
  for (let i = 0; i < 6500; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const v = 18 + Math.floor(rng() * 34);
    ctxCol.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
    ctxCol.fillRect(x, y, 2, 2);

    const bv = Math.floor(90 + rng() * 120);
    ctxBump.fillStyle = `rgb(${bv},${bv},${bv})`;
    ctxBump.fillRect(x, y, 2, 2);
  }

  return {
    map: toTexture(cCol, true, 16, 2),
    bumpMap: toTexture(cBump, false, 16, 2),
    roughnessMap: toTexture(cRough, false, 16, 2),
  };
}

/**
 * Warm pressure-treated pine porch decking (terrassebord).
 */
function createWoodDeckSet(): PbrTextureSet {
  const size = 512;
  const rng = mulberry32(7411);
  const [cCol, ctxCol] = makeCanvas(size, size);
  const [cBump, ctxBump] = makeCanvas(size, size);
  const [cRough, ctxRough] = makeCanvas(size, size);

  const boards = 10;
  const bh = size / boards;
  for (let i = 0; i < boards; i++) {
    const y = i * bh;
    const shift = (rng() - 0.5) * 18;
    const r = 132 + shift;
    const g = 102 + shift * 0.85;
    const b = 74 + shift * 0.7;
    ctxCol.fillStyle = `rgb(${r},${g},${b})`;
    ctxCol.fillRect(0, y + 2, size, bh - 4);
    ctxCol.fillStyle = "#1d1712";
    ctxCol.fillRect(0, y, size, 3);

    for (let s = 0; s < 16; s++) {
      ctxCol.fillStyle = rng() > 0.5 ? "rgba(255,235,205,0.06)" : "rgba(35,20,10,0.08)";
      ctxCol.fillRect(0, y + 3 + rng() * (bh - 6), size, 1.5);
    }

    ctxBump.fillStyle = "#d0d0d0";
    ctxBump.fillRect(0, y + 2, size, bh - 4);
    ctxBump.fillStyle = "#101010";
    ctxBump.fillRect(0, y, size, 3);

    const rv = Math.floor(175 + rng() * 35);
    ctxRough.fillStyle = `rgb(${rv},${rv},${rv})`;
    ctxRough.fillRect(0, y, size, bh);
  }

  return {
    map: toTexture(cCol, true, 2, 2),
    bumpMap: toTexture(cBump, false, 2, 2),
    roughnessMap: toTexture(cRough, false, 2, 2),
  };
}

/**
 * Warm inhabited Nordic interior window glow texture (soft curtains + ceiling pendant ambiance).
 */
function createWindowGlowMap(warm: boolean): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);

  // Soft interior lighting gradient
  const grad = ctx.createRadialGradient(128, 92, 14, 128, 128, 175);
  if (warm) {
    grad.addColorStop(0, "#fff4d2");
    grad.addColorStop(0.42, "#ffd28a");
    grad.addColorStop(0.78, "#d48d44");
    grad.addColorStop(1, "#6c4524");
  } else {
    grad.addColorStop(0, "#ffe4b5");
    grad.addColorStop(0.45, "#c99457");
    grad.addColorStop(0.85, "#464d56");
    grad.addColorStop(1, "#222b35");
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle translucent Nordic side drapes silhouette
  const leftCurtain = ctx.createLinearGradient(0, 0, 62, 0);
  leftCurtain.addColorStop(0, "rgba(32, 24, 18, 0.58)");
  leftCurtain.addColorStop(0.7, "rgba(48, 36, 24, 0.25)");
  leftCurtain.addColorStop(1, "rgba(48, 36, 24, 0)");
  ctx.fillStyle = leftCurtain;
  ctx.fillRect(0, 0, 66, 256);

  const rightCurtain = ctx.createLinearGradient(256, 0, 194, 0);
  rightCurtain.addColorStop(0, "rgba(32, 24, 18, 0.58)");
  rightCurtain.addColorStop(0.7, "rgba(48, 36, 24, 0.25)");
  rightCurtain.addColorStop(1, "rgba(48, 36, 24, 0)");
  ctx.fillStyle = rightCurtain;
  ctx.fillRect(190, 0, 66, 256);

  // Subtle silhouette of a pendant lamp near top center
  ctx.fillStyle = "rgba(45, 32, 22, 0.45)";
  ctx.fillRect(126, 0, 4, 48);
  ctx.beginPath();
  ctx.arc(128, 56, 18, Math.PI, 0);
  ctx.fill();

  return toTexture(canvas, true, 1, 1);
}

let cachedTextures: StudioTextures | null = null;

export function getStudioTextures(): StudioTextures {
  if (cachedTextures) return cachedTextures;

  cachedTextures = {
    // Classic warm Norwegian off-white timber (#dfd8cb)
    clapboard: createClapboardSet([223, 216, 203], 101, 3, 2),
    // Neighbor variants (muted Nordic heritage palette)
    clapboardRed: createClapboardSet([128, 58, 52], 102, 3, 2),
    clapboardSlateBlue: createClapboardSet([94, 112, 126], 103, 3, 2),
    clapboardPine: createClapboardSet([78, 96, 86], 104, 3, 2),
    slateRoof: createSlateRoofSet(),
    stoneFoundation: createStoneFoundationSet(),
    lawn: createLawnSet(),
    gravel: createGravelSet(),
    asphalt: createAsphaltSet(),
    woodDeck: createWoodDeckSet(),
    fenceWood: createClapboardSet([234, 230, 223], 808, 1, 1),
    windowWarmMap: createWindowGlowMap(true),
    windowCoolMap: createWindowGlowMap(false),
  };

  return cachedTextures;
}
