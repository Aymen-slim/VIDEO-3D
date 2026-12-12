import * as THREE from "three";
import { mulberry32 } from "./textures";

/**
 * Coupled causal PBR surface map bundles for the VurderBoligen 3D Editorial Kit.
 *
 * Every repeating material derives albedo (`map`), tangent-space micro-normals (`normalMap`),
 * and physically calibrated roughness (`roughnessMap`) from a SINGLE deterministic scalar
 * height/structure field with toroidal wraparound — zero channel mismatch and zero tile seams.
 */

export interface KitPbrMaps {
  map: THREE.DataTexture;
  normalMap: THREE.DataTexture;
  roughnessMap: THREE.DataTexture;
}

export interface KitPbrLibrary {
  /** Seamless fine museum-scale Scandinavian terrazzo (aggregate chips synced across all channels). */
  terrazzo: KitPbrMaps;
  /** Seamless pale quartersawn Nordic white oak planks for plinth skirt & gallery tabletops. */
  nordicOak: KitPbrMaps;
  /** Continuous vertical-grain turned white oak (no plank seams, for LatheGeometry handles). */
  turnedOak: KitPbrMaps;
  /** Anisotropic directional hairline brushed architectural brass. */
  brushedBrass: KitPbrMaps;
  /** Satin oil-rubbed architectural dark bronze with subtle longitudinal brushing. */
  darkBronze: KitPbrMaps;
  /** Fine micro-brushed Grade-5 natural titanium for smartphone rails. */
  brushedTitanium: KitPbrMaps;
  /** Subtle troweled Nordic lime mineral stucco for Borettslag facades. */
  mineralStucco: KitPbrMaps;
  /** Tactile finely textured matte architectural paint/lacquer for fluted columns. */
  matteLacquer: KitPbrMaps;
  /** Cross-woven linen bookcloth for archival portfolio covers. */
  bookcloth: KitPbrMaps;
  /** Soft fine-nap presentation velvet for BrassKeyOnTray cavities. */
  velvet: KitPbrMaps;
  /** Satin painted Nordic joinery timber for picket fences & trims. */
  paintedTimber: KitPbrMaps;
  /** Chalky paper-white Scandinavian silver birch bark with horizontal peeling lenticels. */
  birchBark: KitPbrMaps;
  /** Subtle cotton-rag archival paper micro-tooth normal map. */
  paperNormal: THREE.DataTexture;
  /** Crisp alpha-masked botanical birch leaf-sprig cluster texture. */
  birchLeafMap: THREE.CanvasTexture;
  /** Engraved architect triangular scale ruler graduation strip. */
  scaleRulerMap: THREE.CanvasTexture;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(t: number): number {
  return t * t * (3 - 2 * t);
}

/**
 * Generates a tileable 2D value-noise grid sampled seamlessly across `[0, 1)`.
 */
function makeTileNoise(grid: number, seed: number): (u: number, v: number) => number {
  const rng = mulberry32(seed);
  const data = new Float32Array(grid * grid);
  for (let i = 0; i < data.length; i++) data[i] = rng();

  return (u: number, v: number) => {
    const x = (((u % 1) + 1) % 1) * grid;
    const y = (((v % 1) + 1) % 1) * grid;
    const x0 = Math.floor(x) % grid;
    const y0 = Math.floor(y) % grid;
    const x1 = (x0 + 1) % grid;
    const y1 = (y0 + 1) % grid;
    const fx = smoothstep(x - Math.floor(x));
    const fy = smoothstep(y - Math.floor(y));
    const a = data[y0 * grid + x0];
    const b = data[y0 * grid + x1];
    const c = data[y1 * grid + x0];
    const d = data[y1 * grid + x1];
    return lerp(lerp(a, b, fx), lerp(c, d, fx), fy);
  };
}

function makeTileFbm(
  baseGrid: number,
  octaves: number,
  seed: number
): (u: number, v: number) => number {
  const layers = Array.from({ length: octaves }, (_, i) =>
    makeTileNoise(baseGrid << i, seed + i * 7919)
  );
  return (u: number, v: number) => {
    let sum = 0;
    let amp = 0.5;
    let norm = 0;
    for (let i = 0; i < layers.length; i++) {
      sum += layers[i](u, v) * amp;
      norm += amp;
      amp *= 0.5;
    }
    return sum / norm;
  };
}

function makeDataTexture(
  data: Uint8Array,
  size: number,
  isColor: boolean,
  repeatX = 1,
  repeatY = 1,
  anisotropy = 8
): THREE.DataTexture {
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = anisotropy;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Derives a seamless toroidal Sobel tangent-space normal map directly from a normalized heightfield.
 */
function heightToNormalData(
  height: Float32Array,
  size: number,
  strength: number
): Uint8Array {
  const out = new Uint8Array(size * size * 4);
  const mask = size - 1;
  const sample = (x: number, y: number) => height[(y & mask) * size + (x & mask)];

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const tl = sample(x - 1, y - 1);
      const t = sample(x, y - 1);
      const tr = sample(x + 1, y - 1);
      const l = sample(x - 1, y);
      const r = sample(x + 1, y);
      const bl = sample(x - 1, y + 1);
      const b = sample(x, y + 1);
      const br = sample(x + 1, y + 1);

      const dx = (tr + 2 * r + br - (tl + 2 * l + bl)) * strength;
      const dy = (bl + 2 * b + br - (tl + 2 * t + tr)) * strength;
      const invLen = 1 / Math.hypot(dx, dy, 1);

      const idx = (y * size + x) * 4;
      out[idx] = Math.round((-dx * invLen * 0.5 + 0.5) * 255);
      out[idx + 1] = Math.round((-dy * invLen * 0.5 + 0.5) * 255);
      out[idx + 2] = Math.round((invLen * 0.5 + 0.5) * 255);
      out[idx + 3] = 255;
    }
  }
  return out;
}

function buildPbrFromBuffers(
  size: number,
  albedo: Uint8Array,
  height: Float32Array,
  rough: Float32Array,
  normalStrength: number,
  repeatX = 1,
  repeatY = 1
): KitPbrMaps {
  const roughData = new Uint8Array(size * size * 4);
  for (let i = 0; i < size * size; i++) {
    const rv = Math.round(clamp01(rough[i]) * 255);
    roughData[i * 4] = rv;
    roughData[i * 4 + 1] = rv;
    roughData[i * 4 + 2] = rv;
    roughData[i * 4 + 3] = 255;
  }
  const normalData = heightToNormalData(height, size, normalStrength);
  return {
    map: makeDataTexture(albedo, size, true, repeatX, repeatY, 12),
    normalMap: makeDataTexture(normalData, size, false, repeatX, repeatY, 8),
    roughnessMap: makeDataTexture(roughData, size, false, repeatX, repeatY, 8),
  };
}

function createBrushedMetalMaps(
  size: number,
  seed: number,
  baseRgb: [number, number, number],
  streakContrast: number,
  roughMin: number,
  roughMax: number,
  normalStrength: number,
  repeatX = 1,
  repeatY = 1
): KitPbrMaps {
  const streakFine = makeTileNoise(128, seed);
  const streakMed = makeTileNoise(32, seed + 101);
  const macro = makeTileFbm(4, 3, seed + 307);
  const rng = mulberry32(seed + 919);

  // Anisotropic row scratch harmonics wrapped seamlessly around X
  const rowBias = new Float32Array(size);
  for (let y = 0; y < size; y++) {
    rowBias[y] = (rng() - 0.5) * 0.65;
  }

  const albedo = new Uint8Array(size * size * 4);
  const height = new Float32Array(size * size);
  const rough = new Float32Array(size * size);

  for (let y = 0; y < size; y++) {
    const v = y / size;
    const rb =
      rowBias[y] * 0.5 +
      rowBias[(y + 1) % size] * 0.25 +
      rowBias[(y + size - 1) % size] * 0.25;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      // Highly elongated frequency along U for directional machine brushing
      const fine = streakFine(u * 0.0625, v * 2.0) - 0.5;
      const med = streakMed(u * 0.125, v * 1.5) - 0.5;
      const patina = macro(u, v) - 0.5;
      const h = clamp01(0.5 + fine * 0.34 + med * 0.22 + rb * 0.28 + patina * 0.14);

      const i = y * size + x;
      height[i] = h;
      // Micro-grooves sit slightly darker and slightly rougher than polished crests
      const shade = 1 + (h - 0.5) * streakContrast + patina * streakContrast * 0.45;
      albedo[i * 4] = Math.round(clamp01((baseRgb[0] / 255) * shade) * 255);
      albedo[i * 4 + 1] = Math.round(clamp01((baseRgb[1] / 255) * shade * 0.995) * 255);
      albedo[i * 4 + 2] = Math.round(clamp01((baseRgb[2] / 255) * shade * 0.985) * 255);
      albedo[i * 4 + 3] = 255;

      rough[i] = lerp(roughMax, roughMin, clamp01(h * 0.9 + 0.05 - patina * 0.18));
    }
  }

  return buildPbrFromBuffers(size, albedo, height, rough, normalStrength, repeatX, repeatY);
}

/**
 * Refined fine-aggregate seamless Scandinavian terrazzo stone.
 * Each polygon mineral chip is rasterized identically into albedo, height, and roughness
 * buffers using toroidal wrapping (3×3 ghost offsets) so aggregate boundaries reflect cleanly.
 */
function createTerrazzoMaps(size = 512, seed = 4409): KitPbrMaps {
  const rng = mulberry32(seed);
  const mottle = makeTileFbm(6, 4, seed + 53);
  const pore = makeTileNoise(128, seed + 149);

  const albedo = new Uint8Array(size * size * 4);
  const height = new Float32Array(size * size);
  const rough = new Float32Array(size * size);

  // Calibrated honed lime-cement matrix (#E2E6DC — stays rich sage-ivory under ACES daylight)
  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const m = mottle(u, v) - 0.5;
      const p = pore(u, v) - 0.5;
      const i = y * size + x;
      height[i] = clamp01(0.46 + m * 0.12 + p * 0.14);
      rough[i] = clamp01(0.76 - m * 0.08 + p * 0.08);
      albedo[i * 4] = Math.round(clamp01((217 + m * 18 + p * 8) / 255) * 255);
      albedo[i * 4 + 1] = Math.round(clamp01((222 + m * 17 + p * 8) / 255) * 255);
      albedo[i * 4 + 2] = Math.round(clamp01((210 + m * 16 + p * 7) / 255) * 255);
      albedo[i * 4 + 3] = 255;
    }
  }

  const palette: { rgb: [number, number, number]; rough: number; weight: number }[] = [
    { rgb: [204, 212, 193], rough: 0.36, weight: 0.24 }, // sage-mid marble
    { rgb: [244, 245, 240], rough: 0.30, weight: 0.20 }, // Carrara chalk chip
    { rgb: [168, 179, 152], rough: 0.34, weight: 0.16 }, // soft sage-olive
    { rgb: [192, 189, 179], rough: 0.42, weight: 0.14 }, // pale warm granite
    { rgb: [130, 145, 134], rough: 0.35, weight: 0.11 }, // muted Nordic pine quartz
    { rgb: [93, 114, 106], rough: 0.32, weight: 0.07 }, // deep pine fleck
    { rgb: [179, 102, 78], rough: 0.36, weight: 0.05 }, // restrained terracotta accent
    { rgb: [148, 151, 146], rough: 0.40, weight: 0.03 }, // cool basalt speck
  ];

  const pickChip = () => {
    let r = rng();
    for (const entry of palette) {
      r -= entry.weight;
      if (r <= 0) return entry;
    }
    return palette[0];
  };

  // Multi-scale realistic honed mineral chips (fine specks + medium architectural aggregate)
  const chipCount = 920;
  for (let c = 0; c < chipCount; c++) {
    const cx = rng() * size;
    const cy = rng() * size;
    const isMedium = c < 260;
    const baseRad = isMedium ? 3.5 + rng() * 6.8 : 1.2 + rng() * 2.7;
    const sides = 4 + Math.floor(rng() * 4);
    const rot = rng() * Math.PI * 2;
    const spec = pickChip();
    const toneJitter = 0.94 + rng() * 0.12;
    const cr = Math.min(255, spec.rgb[0] * toneJitter);
    const cg = Math.min(255, spec.rgb[1] * toneJitter);
    const cb = Math.min(255, spec.rgb[2] * toneJitter);
    const chipH = 0.62 + rng() * 0.2;
    const chipR = spec.rough + (rng() - 0.5) * 0.08;

    const vx: number[] = [];
    const vy: number[] = [];
    let maxR = 0;
    for (let s = 0; s < sides; s++) {
      const ang = rot + (s / sides) * Math.PI * 2 + (rng() - 0.5) * 0.36;
      const rr = baseRad * (0.64 + rng() * 0.48);
      if (rr > maxR) maxR = rr;
      vx.push(Math.cos(ang) * rr);
      vy.push(Math.sin(ang) * rr);
    }

    const rBound = Math.ceil(maxR) + 1;
    const minY = Math.floor(cy) - rBound;
    const maxY = Math.ceil(cy) + rBound;
    const minX = Math.floor(cx) - rBound;
    const maxX = Math.ceil(cx) + rBound;

    for (let py = minY; py <= maxY; py++) {
      const ly = py - cy;
      const wy = ((py % size) + size) % size;
      for (let px = minX; px <= maxX; px++) {
        const lx = px - cx;
        if (lx * lx + ly * ly > (maxR + 1) * (maxR + 1)) continue;

        // Signed point-in-polygon + narrow anti-aliased mineral rim bevel
        let inside = false;
        let minEdgeDistSq = Infinity;
        for (let s = 0, p = sides - 1; s < sides; p = s++) {
          const x1 = vx[p];
          const y1 = vy[p];
          const x2 = vx[s];
          const y2 = vy[s];
          if (y1 > ly !== y2 > ly && lx < ((x2 - x1) * (ly - y1)) / (y2 - y1) + x1) {
            inside = !inside;
          }
          const ex = x2 - x1;
          const ey = y2 - y1;
          const t = clamp01(((lx - x1) * ex + (ly - y1) * ey) / Math.max(1e-6, ex * ex + ey * ey));
          const ddx = lx - (x1 + ex * t);
          const ddy = ly - (y1 + ey * t);
          const d2 = ddx * ddx + ddy * ddy;
          if (d2 < minEdgeDistSq) minEdgeDistSq = d2;
        }
        if (!inside) continue;

        const edgeDist = Math.sqrt(minEdgeDistSq);
        const alpha = clamp01(edgeDist * 1.15);
        const wx = ((px % size) + size) % size;
        const idx = wy * size + wx;
        const microVein = (lx * 0.08 - ly * 0.06) * 0.04;

        albedo[idx * 4] = Math.max(0, Math.min(255, Math.round(lerp(albedo[idx * 4], cr * (1 + microVein), alpha))));
        albedo[idx * 4 + 1] = Math.max(0, Math.min(255, Math.round(lerp(albedo[idx * 4 + 1], cg * (1 + microVein), alpha))));
        albedo[idx * 4 + 2] = Math.max(0, Math.min(255, Math.round(lerp(albedo[idx * 4 + 2], cb * (1 + microVein), alpha))));
        height[idx] = lerp(height[idx], chipH, alpha);
        rough[idx] = lerp(rough[idx], chipR, alpha);
      }
    }
  }

  return buildPbrFromBuffers(size, albedo, height, rough, 0.85, 1, 1);
}

/**
 * Seamless quartersawn pale Scandinavian white oak PBR.
 * When `planks === 0`, produces continuous turned hardwood grain with zero seams.
 */
function createNordicOakMaps(
  size = 512,
  seed = 8819,
  planks = 6
): KitPbrMaps {
  const warp = makeTileFbm(4, 3, seed + 17);
  const fiber = makeTileNoise(128, seed + 67);
  const pore = makeTileNoise(256, seed + 211);
  const rng = mulberry32(seed + 409);

  const plankTone = Array.from({ length: Math.max(1, planks) }, () => (rng() - 0.5) * 14);
  const plankOffset = Array.from({ length: Math.max(1, planks) }, () => rng() * 10);

  const albedo = new Uint8Array(size * size * 4);
  const height = new Float32Array(size * size);
  const rough = new Float32Array(size * size);

  for (let y = 0; y < size; y++) {
    const v = y / size;
    const pIdx = planks > 0 ? Math.min(planks - 1, Math.floor(v * planks)) : 0;
    const pLocal = planks > 0 ? (v * planks) - pIdx : v;
    const edgeDist = planks > 0 ? Math.min(pLocal, 1 - pLocal) : 1;
    // Ultra-refined cabinetmaker hairline seam (no thick dark cartoon bands!)
    const seamMask = planks > 0 ? smoothstep(clamp01(edgeDist / 0.028)) : 1;
    const pShift = plankTone[pIdx];
    const pOff = plankOffset[pIdx];

    for (let x = 0; x < size; x++) {
      const u = x / size;
      const w = (warp(u + pOff * 0.13, v * 0.5 + pOff * 0.29) - 0.5) * 2.1;
      const ringPhase = (v * (planks > 0 ? 11 : 9) + w) * Math.PI * 2;
      const ring = Math.pow(0.5 + 0.5 * Math.sin(ringPhase), 1.6);
      const fineFiber = fiber(u * 0.08 + pOff * 0.07, v * 2.4) - 0.5;
      const vessel = pore(u * 0.18, v * 3.5);
      const openPore = vessel < 0.08 ? (0.08 - vessel) * 5.0 : 0;

      // Pale soap-washed Scandinavian oak tone
      const baseR = 204 + pShift - ring * 18 + fineFiber * 10 - openPore * 20;
      const baseG = 183 + pShift * 0.9 - ring * 17 + fineFiber * 9 - openPore * 19;
      const baseB = 149 + pShift * 0.78 - ring * 16 + fineFiber * 7 - openPore * 17;

      const seamShade = lerp(0.76, 1.0, seamMask);
      const i = y * size + x;
      albedo[i * 4] = Math.round(clamp01((baseR * seamShade) / 255) * 255);
      albedo[i * 4 + 1] = Math.round(clamp01((baseG * seamShade) / 255) * 255);
      albedo[i * 4 + 2] = Math.round(clamp01((baseB * seamShade) / 255) * 255);
      albedo[i * 4 + 3] = 255;

      height[i] = clamp01(
        (0.62 - ring * 0.14 + fineFiber * 0.12 - openPore * 0.34) * lerp(0.25, 1, seamMask)
      );
      // Open wood vessels & hairline seams sit matte; satin-oiled earlywood has gentle sheen
      rough[i] = clamp01(
        lerp(0.84, 0.56 + ring * 0.11 - fineFiber * 0.05 + openPore * 0.18, seamMask)
      );
    }
  }

  return buildPbrFromBuffers(size, albedo, height, rough, 0.95, 1, 1);
}

/**
 * Fine tactile surface map factory (mineral stucco, matte architectural lacquer, painted timber).
 */
function createMicroMineralMaps(
  size: number,
  seed: number,
  baseRgb: [number, number, number],
  broadAmp: number,
  fineAmp: number,
  roughBase: number,
  roughSpan: number,
  normalStrength: number,
  stretchX = 1
): KitPbrMaps {
  const broad = makeTileFbm(6, 4, seed);
  const fine = makeTileNoise(128, seed + 173);
  const albedo = new Uint8Array(size * size * 4);
  const height = new Float32Array(size * size);
  const rough = new Float32Array(size * size);

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const b = broad(u / stretchX, v) - 0.5;
      const f = fine(u / stretchX, v) - 0.5;
      const h = clamp01(0.5 + b * broadAmp + f * fineAmp);
      const shade = 1 + (h - 0.5) * 0.11;
      const i = y * size + x;
      albedo[i * 4] = Math.round(clamp01((baseRgb[0] / 255) * shade) * 255);
      albedo[i * 4 + 1] = Math.round(clamp01((baseRgb[1] / 255) * shade) * 255);
      albedo[i * 4 + 2] = Math.round(clamp01((baseRgb[2] / 255) * shade) * 255);
      albedo[i * 4 + 3] = 255;
      height[i] = h;
      rough[i] = clamp01(roughBase - (h - 0.5) * roughSpan);
    }
  }
  return buildPbrFromBuffers(size, albedo, height, rough, normalStrength, 1, 1);
}

/**
 * Cross-woven archival linen bookcloth / presentation fabric PBR.
 */
function createWovenFabricMaps(
  size: number,
  seed: number,
  threadFreq: number,
  roughBase: number,
  normalStrength: number,
  contrast = 0.1
): KitPbrMaps {
  const macro = makeTileFbm(4, 3, seed);
  const micro = makeTileNoise(128, seed + 89);
  const albedo = new Uint8Array(size * size * 4);
  const height = new Float32Array(size * size);
  const rough = new Float32Array(size * size);

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const warp = 0.5 + 0.5 * Math.sin(u * Math.PI * 2 * threadFreq);
      const weft = 0.5 + 0.5 * Math.sin(v * Math.PI * 2 * threadFreq);
      const parity = (Math.floor(u * threadFreq) + Math.floor(v * threadFreq)) & 1;
      const weave = parity === 0 ? warp * 0.72 + weft * 0.28 : weft * 0.72 + warp * 0.28;
      const m = macro(u, v) - 0.5;
      const f = micro(u, v) - 0.5;
      const h = clamp01(weave * 0.62 + 0.2 + m * 0.14 + f * 0.14);
      const shade = 1 + (h - 0.5) * contrast;
      const i = y * size + x;
      const c = Math.round(clamp01(0.92 * shade) * 255);
      albedo[i * 4] = c;
      albedo[i * 4 + 1] = c;
      albedo[i * 4 + 2] = Math.round(clamp01(0.9 * shade) * 255);
      albedo[i * 4 + 3] = 255;
      height[i] = h;
      rough[i] = clamp01(roughBase - (weave - 0.5) * 0.1 + m * 0.06);
    }
  }
  return buildPbrFromBuffers(size, albedo, height, rough, normalStrength, 1, 1);
}

/**
 * Scandinavian silver birch bark (`Betula pendula`) with pale chalky paper grain
 * and dark charcoal-umber horizontal lenticels + peeling striation ridges.
 */
function createBirchBarkMaps(size = 256, seed = 3107): KitPbrMaps {
  const broad = makeTileFbm(4, 3, seed);
  const lenticel = makeTileNoise(64, seed + 131);
  const rng = mulberry32(seed + 503);

  const albedo = new Uint8Array(size * size * 4);
  const height = new Float32Array(size * size);
  const rough = new Float32Array(size * size);

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const m = broad(u, v) - 0.5;
      const l = lenticel(u * 0.16, v * 1.9);
      const i = y * size + x;
      height[i] = clamp01(0.66 + m * 0.12 + (l - 0.5) * 0.12);
      rough[i] = clamp01(0.8 + m * 0.08);
      albedo[i * 4] = Math.round(clamp01((232 + m * 18) / 255) * 255);
      albedo[i * 4 + 1] = Math.round(clamp01((228 + m * 17) / 255) * 255);
      albedo[i * 4 + 2] = Math.round(clamp01((219 + m * 16) / 255) * 255);
      albedo[i * 4 + 3] = 255;
    }
  }

  // Stamp deterministic horizontal lenticel marks & subtle dark diamond knots
  for (let k = 0; k < 145; k++) {
    const cx = rng() * size;
    const cy = rng() * size;
    const isPatch = k < 14;
    const rx = isPatch ? 14 + rng() * 24 : 5 + rng() * 19;
    const ry = isPatch ? 3.5 + rng() * 6.5 : 0.9 + rng() * 1.9;
    const dark = isPatch ? 0.88 : 0.55 + rng() * 0.35;

    for (let dy = -Math.ceil(ry) - 1; dy <= Math.ceil(ry) + 1; dy++) {
      const wy = ((Math.floor(cy) + dy) % size + size) % size;
      const ny = dy / ry;
      for (let dx = -Math.ceil(rx) - 1; dx <= Math.ceil(rx) + 1; dx++) {
        const nx = dx / rx;
        const d = nx * nx + ny * ny;
        if (d >= 1) continue;
        const a = smoothstep(1 - d) * dark;
        const wx = ((Math.floor(cx) + dx) % size + size) % size;
        const idx = wy * size + wx;
        albedo[idx * 4] = Math.round(lerp(albedo[idx * 4], 54, a));
        albedo[idx * 4 + 1] = Math.round(lerp(albedo[idx * 4 + 1], 50, a));
        albedo[idx * 4 + 2] = Math.round(lerp(albedo[idx * 4 + 2], 44, a));
        height[idx] = lerp(height[idx], 0.24, a);
        rough[idx] = lerp(rough[idx], 0.95, a);
      }
    }
  }

  return buildPbrFromBuffers(size, albedo, height, rough, 1.35, 1, 1);
}

/**
 * Alpha-tested botanical birch twig-and-leaf spray card texture (grayscale-tinted pale white-sage
 * so vertex colors control crown ambient occlusion and sunlit Scandinavian sage-olive hue cleanly).
 */
function createBirchLeafSprayTexture(): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d")!;
  ctx.clearRect(0, 0, size, size);

  // Delicate central petiole stem
  ctx.strokeStyle = "#7D7A6E";
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(128, 246);
  ctx.quadraticCurveTo(122, 138, 128, 26);
  ctx.stroke();

  const drawBirchLeaf = (
    bx: number,
    by: number,
    angle: number,
    len: number,
    wid: number,
    tone: number
  ) => {
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(angle);
    // Fine twiglet
    ctx.strokeStyle = "#8C897C";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(0, 8);
    ctx.lineTo(0, -len * 0.72);
    ctx.stroke();

    // Deltoid-ovate silver birch leaf blade
    const g = ctx.createLinearGradient(0, 0, 0, -len);
    const l0 = Math.round(196 * tone);
    const l1 = Math.round(238 * tone);
    g.addColorStop(0, `rgb(${l0 - 8},${l0 + 4},${l0 - 8})`);
    g.addColorStop(1, `rgb(${Math.min(255, l1 - 4)},${Math.min(255, l1 + 6)},${Math.min(255, l1 - 10)})`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-wid, -len * 0.16, -wid * 0.92, -len * 0.62, 0, -len);
    ctx.bezierCurveTo(wid * 0.92, -len * 0.62, wid, -len * 0.16, 0, 0);
    ctx.closePath();
    ctx.fill();

    // Subtle midrib & lateral veins
    ctx.strokeStyle = "rgba(255, 255, 245, 0.32)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, -2);
    ctx.lineTo(0, -len * 0.84);
    for (let v = 1; v <= 3; v++) {
      const vy = -len * (v * 0.22);
      const vw = wid * (0.58 - v * 0.12);
      ctx.moveTo(0, vy);
      ctx.lineTo(-vw, vy - len * 0.12);
      ctx.moveTo(0, vy);
      ctx.lineTo(vw, vy - len * 0.12);
    }
    ctx.stroke();
    ctx.restore();
  };

  // Airy balanced architectural birch sprig (9 overlapping deltoid leaves)
  const leaves: [number, number, number, number, number, number][] = [
    [126, 212, -0.95, 76, 36, 0.88],
    [130, 206, 0.92, 74, 35, 0.92],
    [122, 166, -1.12, 82, 39, 0.94],
    [132, 160, 1.08, 80, 38, 0.98],
    [122, 120, -0.78, 78, 37, 1.0],
    [132, 114, 0.76, 76, 36, 1.04],
    [124, 78, -0.52, 66, 32, 1.05],
    [132, 74, 0.54, 64, 31, 1.08],
    [128, 56, 0.02, 54, 28, 1.1],
  ];
  for (const [x, y, ang, len, wid, tone] of leaves) {
    drawBirchLeaf(x, y, ang, len, wid, tone);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Engraved brushed-brass millimeter graduation texture for the triangular architect's scale ruler.
 */
function createScaleRulerTexture(): THREE.CanvasTexture {
  const w = 1024;
  const h = 128;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#CFAF73";
  ctx.fillRect(0, 0, w, h);

  // Subtle horizontal brushing highlights
  const rng = mulberry32(7211);
  for (let i = 0; i < 180; i++) {
    ctx.fillStyle = rng() > 0.5 ? "rgba(255,246,220,0.08)" : "rgba(75,55,20,0.07)";
    ctx.fillRect(0, rng() * h, w, 1 + rng() * 1.5);
  }

  ctx.strokeStyle = "#3A2A10";
  ctx.fillStyle = "#3A2A10";
  ctx.font = "700 18px monospace";
  ctx.textAlign = "center";

  const pad = 48;
  const span = w - pad * 2;
  const totalTicks = 100;
  for (let i = 0; i <= totalTicks; i++) {
    const x = pad + (i / totalTicks) * span;
    const isMajor = i % 10 === 0;
    const isMid = i % 5 === 0;
    const tickH = isMajor ? 34 : isMid ? 22 : 13;
    ctx.lineWidth = isMajor ? 3 : isMid ? 2 : 1.3;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, tickH);
    ctx.moveTo(x, h);
    ctx.lineTo(x, h - tickH * 0.72);
    ctx.stroke();

    if (isMajor) {
      ctx.fillText(String(i / 10), x, 56);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

let cachedLibrary: KitPbrLibrary | null = null;

/**
 * Returns the lazily built, deterministic PBR surface bundle library shared across `src/kit`.
 */
export function getKitPbrLibrary(): KitPbrLibrary {
  if (cachedLibrary) return cachedLibrary;

  const paperNoise = makeTileNoise(128, 6113);
  const paperBroad = makeTileFbm(8, 3, 6199);
  const pSize = 256;
  const pHeight = new Float32Array(pSize * pSize);
  for (let y = 0; y < pSize; y++) {
    for (let x = 0; x < pSize; x++) {
      const u = x / pSize;
      const v = y / pSize;
      pHeight[y * pSize + x] = clamp01(0.5 + (paperBroad(u, v) - 0.5) * 0.35 + (paperNoise(u, v) - 0.5) * 0.45);
    }
  }
  const paperNormal = makeDataTexture(heightToNormalData(pHeight, pSize, 0.55), pSize, false, 2, 2, 4);

  cachedLibrary = {
    terrazzo: createTerrazzoMaps(512, 4409),
    nordicOak: createNordicOakMaps(512, 8819, 6),
    turnedOak: createNordicOakMaps(256, 8863, 0),
    brushedBrass: createBrushedMetalMaps(256, 2011, [206, 174, 114], 0.16, 0.18, 0.34, 0.85),
    darkBronze: createBrushedMetalMaps(256, 2053, [82, 76, 68], 0.18, 0.28, 0.46, 0.9),
    brushedTitanium: createBrushedMetalMaps(256, 2111, [126, 134, 129], 0.14, 0.22, 0.37, 0.72),
    mineralStucco: createMicroMineralMaps(256, 3301, [238, 234, 226], 0.42, 0.36, 0.88, 0.14, 0.95),
    matteLacquer: createMicroMineralMaps(256, 3347, [242, 243, 240], 0.28, 0.22, 0.42, 0.12, 0.42),
    bookcloth: createWovenFabricMaps(256, 3407, 42, 0.86, 1.05, 0.14),
    velvet: createWovenFabricMaps(256, 3457, 64, 0.94, 0.72, 0.09),
    paintedTimber: createMicroMineralMaps(256, 3511, [246, 244, 239], 0.22, 0.24, 0.64, 0.12, 0.55, 6),
    birchBark: createBirchBarkMaps(256, 3107),
    paperNormal,
    birchLeafMap: createBirchLeafSprayTexture(),
    scaleRulerMap: createScaleRulerTexture(),
  };

  return cachedLibrary;
}
