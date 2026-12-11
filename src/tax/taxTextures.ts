import * as THREE from "three";
import { SITE_PALETTE } from "./taxTheme";

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")!];
}

function toTex(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = repeatX > 1 || repeatY > 1 ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  tex.wrapT = repeatX > 1 || repeatY > 1 ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export interface PbrMapSet {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

export interface TaxEditorialTextures {
  terrazzo: PbrMapSet;
  nordicOak: PbrMapSet;
  cabinTimber: PbrMapSet;
  cabinRoof: PbrMapSet;
  graniteRock: PbrMapSet;
  daylightLawn: PbrMapSet;
  calendarFace: THREE.CanvasTexture;
  budakseptSign: THREE.CanvasTexture;
  overtakelseSign: THREE.CanvasTexture;
  graphBackplane: THREE.CanvasTexture;
  plaqueTaxed: THREE.CanvasTexture;
  plaqueFree: THREE.CanvasTexture;
  monthCaps: THREE.CanvasTexture[]; // 0..23 -> "MND 1".."MND 24"
  yearCaps: THREE.CanvasTexture[]; // 0..7 -> "ÅR 1".."ÅR 8"
}

/**
 * Museum-grade Scandinavian Terrazzo Stone PBR (#EDF0E7 base with sage, pine, granite & terracotta marble chips)
 */
function createTerrazzoSet(): PbrMapSet {
  const size = 512;
  const rng = mulberry32(4401);
  const [cCol, ctxCol] = makeCanvas(size, size);
  const [cBump, ctxBump] = makeCanvas(size, size);
  const [cRough, ctxRough] = makeCanvas(size, size);

  ctxCol.fillStyle = "#ECEFE6";
  ctxCol.fillRect(0, 0, size, size);
  ctxBump.fillStyle = "#A0A0A0";
  ctxBump.fillRect(0, 0, size, size);
  ctxRough.fillStyle = "#C6C6C6";
  ctxRough.fillRect(0, 0, size, size);

  // Subtle natural lime-plaster mottling
  for (let i = 0; i < 45; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const r = 24 + rng() * 68;
    const g = ctxCol.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, rng() > 0.5 ? "rgba(255,255,255,0.22)" : "rgba(195,204,185,0.18)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctxCol.fillStyle = g;
    ctxCol.beginPath();
    ctxCol.arc(x, y, r, 0, Math.PI * 2);
    ctxCol.fill();
  }

  // Embedded Nordic terrazzo mineral aggregate chips
  const chipPalette = [
    "#DCE2CF",
    "#B8C49E",
    "#8E9E8D",
    "#5D726A",
    "#D2CDC2",
    "#B85A3F",
    "#969B94",
    "#FFFFFF",
  ];
  for (let i = 0; i < 720; i++) {
    const cx = rng() * size;
    const cy = rng() * size;
    const rad = 2.2 + rng() * 7.5;
    const sides = 4 + Math.floor(rng() * 4);
    const col = chipPalette[Math.floor(rng() * chipPalette.length)];
    const rot = rng() * Math.PI * 2;

    const drawChip = (ctx: CanvasRenderingContext2D, fill: string) => {
      ctx.fillStyle = fill;
      ctx.beginPath();
      for (let s = 0; s < sides; s++) {
        const ang = rot + (s / sides) * Math.PI * 2 + (rng() - 0.5) * 0.3;
        const rr = rad * (0.7 + rng() * 0.45);
        const px = cx + Math.cos(ang) * rr;
        const py = cy + Math.sin(ang) * rr;
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
    };

    drawChip(ctxCol, col);
    drawChip(ctxBump, "#DCDCDC");
    // Polished marble aggregate chips have lower roughness (catch soft Studio IBL reflections!)
    drawChip(ctxRough, "#686868");
  }

  return {
    map: toTex(cCol, true, 3, 3),
    bumpMap: toTex(cBump, false, 3, 3),
    roughnessMap: toTex(cRough, false, 3, 3),
  };
}

/**
 * Brushed Pale Scandinavian White Oak PBR (gallery plinth fascia, terrace decking, furniture)
 */
function createWoodSet(
  baseRgb: [number, number, number],
  seed: number,
  planks: number,
  rx: number,
  ry: number
): PbrMapSet {
  const size = 512;
  const rng = mulberry32(seed);
  const [cCol, ctxCol] = makeCanvas(size, size);
  const [cBump, ctxBump] = makeCanvas(size, size);
  const [cRough, ctxRough] = makeCanvas(size, size);

  const ph = size / planks;
  for (let p = 0; p < planks; p++) {
    const y = p * ph;
    const shift = (rng() - 0.5) * 16;
    const r = Math.min(255, Math.max(0, baseRgb[0] + shift));
    const g = Math.min(255, Math.max(0, baseRgb[1] + shift * 0.9));
    const b = Math.min(255, Math.max(0, baseRgb[2] + shift * 0.8));

    const grad = ctxCol.createLinearGradient(0, y, 0, y + ph);
    grad.addColorStop(0, `rgb(${r * 0.84}, ${g * 0.84}, ${b * 0.84})`);
    grad.addColorStop(0.12, `rgb(${r * 1.04}, ${g * 1.03}, ${b * 1.02})`);
    grad.addColorStop(0.88, `rgb(${r * 0.96}, ${g * 0.96}, ${b * 0.96})`);
    grad.addColorStop(1, `rgb(${r * 0.62}, ${g * 0.62}, ${b * 0.62})`);
    ctxCol.fillStyle = grad;
    ctxCol.fillRect(0, y, size, ph + 1);

    // Organic fine wood grain fibers
    for (let s = 0; s < 38; s++) {
      const sy = y + 3 + rng() * (ph - 6);
      const a = 0.04 + rng() * 0.08;
      ctxCol.strokeStyle = rng() > 0.45 ? `rgba(45,30,15,${a})` : `rgba(255,248,235,${a * 0.8})`;
      ctxCol.lineWidth = 1 + rng() * 1.4;
      ctxCol.beginPath();
      ctxCol.moveTo(0, sy);
      ctxCol.bezierCurveTo(
        size * 0.33,
        sy + (rng() - 0.5) * 6,
        size * 0.66,
        sy + (rng() - 0.5) * 6,
        size,
        sy
      );
      ctxCol.stroke();
    }

    const bGrad = ctxBump.createLinearGradient(0, y, 0, y + ph);
    bGrad.addColorStop(0, "#242424");
    bGrad.addColorStop(0.12, "#B8B8B8");
    bGrad.addColorStop(0.9, "#ECECEC");
    bGrad.addColorStop(1, "#181818");
    ctxBump.fillStyle = bGrad;
    ctxBump.fillRect(0, y, size, ph + 1);

    const rv = Math.floor(155 + rng() * 35);
    ctxRough.fillStyle = `rgb(${rv},${rv},${rv})`;
    ctxRough.fillRect(0, y, size, ph + 1);
  }

  return {
    map: toTex(cCol, true, rx, ry),
    bumpMap: toTex(cBump, false, rx, ry),
    roughnessMap: toTex(cRough, false, rx, ry),
  };
}

/**
 * Sunlit Scandinavian Slate-Sage Roof Shingles (never crushes to solid black!)
 */
function createDaylightRoofSet(): PbrMapSet {
  const size = 512;
  const rng = mulberry32(5521);
  const [cCol, ctxCol] = makeCanvas(size, size);
  const [cBump, ctxBump] = makeCanvas(size, size);
  const [cRough, ctxRough] = makeCanvas(size, size);

  const rows = 10;
  const cols = 10;
  const rh = size / rows;
  const cw = size / cols;

  ctxCol.fillStyle = "#3E4B46";
  ctxCol.fillRect(0, 0, size, size);
  ctxBump.fillStyle = "#2A2A2A";
  ctxBump.fillRect(0, 0, size, size);
  ctxRough.fillStyle = "#A4A4A4";
  ctxRough.fillRect(0, 0, size, size);

  for (let row = 0; row < rows; row++) {
    const y = row * rh;
    const xOff = (row % 2) * (cw * 0.5);
    for (let col = -1; col <= cols; col++) {
      const x = col * cw + xOff;
      const v = (rng() - 0.5) * 18;
      const r = 68 + v;
      const g = 82 + v;
      const b = 77 + v;
      const gTile = ctxCol.createLinearGradient(x, y, x, y + rh);
      gTile.addColorStop(0, `rgb(${r * 1.14}, ${g * 1.14}, ${b * 1.14})`);
      gTile.addColorStop(0.82, `rgb(${r * 0.92}, ${g * 0.92}, ${b * 0.92})`);
      gTile.addColorStop(1, `rgb(${r * 0.58}, ${g * 0.58}, ${b * 0.58})`);
      ctxCol.fillStyle = gTile;
      ctxCol.fillRect(x + 2, y + 2, cw - 4, rh - 3);

      const bTile = ctxBump.createLinearGradient(x, y, x, y + rh);
      bTile.addColorStop(0, "#E0E0E0");
      bTile.addColorStop(0.88, "#909090");
      bTile.addColorStop(1, "#1C1C1C");
      ctxBump.fillStyle = bTile;
      ctxBump.fillRect(x + 2, y + 2, cw - 4, rh - 3);

      const rv = Math.floor(135 + rng() * 45);
      ctxRough.fillStyle = `rgb(${rv},${rv},${rv})`;
      ctxRough.fillRect(x + 2, y + 2, cw - 4, rh - 3);
    }
  }

  return {
    map: toTex(cCol, true, 3, 3),
    bumpMap: toTex(cBump, false, 3, 3),
    roughnessMap: toTex(cRough, false, 3, 3),
  };
}

/**
 * Natural Norwegian Mountain Granite Bedrock (Svaberg) with subtle alpine moss
 */
function createGraniteSet(): PbrMapSet {
  const size = 512;
  const rng = mulberry32(6619);
  const [cCol, ctxCol] = makeCanvas(size, size);
  const [cBump, ctxBump] = makeCanvas(size, size);
  const [cRough, ctxRough] = makeCanvas(size, size);

  ctxCol.fillStyle = "#8C918D";
  ctxCol.fillRect(0, 0, size, size);
  ctxBump.fillStyle = "#808080";
  ctxBump.fillRect(0, 0, size, size);
  ctxRough.fillStyle = "#D4D4D4";
  ctxRough.fillRect(0, 0, size, size);

  for (let i = 0; i < 120; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const rad = 18 + rng() * 58;
    const g = ctxCol.createRadialGradient(x, y, 0, x, y, rad);
    const pick = rng();
    if (pick < 0.32) g.addColorStop(0, "rgba(93, 114, 106, 0.34)"); // alpine moss lichen
    else if (pick < 0.68) g.addColorStop(0, "rgba(110, 116, 112, 0.42)");
    else g.addColorStop(0, "rgba(182, 188, 178, 0.35)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctxCol.fillStyle = g;
    ctxCol.beginPath();
    ctxCol.arc(x, y, rad, 0, Math.PI * 2);
    ctxCol.fill();
  }

  for (let i = 0; i < 4000; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const v = 90 + Math.floor(rng() * 90);
    ctxCol.fillStyle = `rgba(${v},${v + 2},${v},0.45)`;
    ctxCol.fillRect(x, y, 2 + rng() * 3, 2 + rng() * 3);
    const bv = Math.floor(65 + rng() * 165);
    ctxBump.fillStyle = `rgb(${bv},${bv},${bv})`;
    ctxBump.fillRect(x, y, 3, 3);
  }

  return {
    map: toTex(cCol, true, 2, 2),
    bumpMap: toTex(cBump, false, 2, 2),
    roughnessMap: toTex(cRough, false, 2, 2),
  };
}

/**
 * Sunlit Architectural Scale-Model Sage Lawn (#7B947E with manicured Nordic stripes)
 */
function createDaylightLawnSet(): PbrMapSet {
  const size = 512;
  const rng = mulberry32(7733);
  const [cCol, ctxCol] = makeCanvas(size, size);
  const [cBump, ctxBump] = makeCanvas(size, size);
  const [cRough, ctxRough] = makeCanvas(size, size);

  ctxCol.fillStyle = "#7D947E";
  ctxCol.fillRect(0, 0, size, size);
  ctxBump.fillStyle = "#888888";
  ctxBump.fillRect(0, 0, size, size);
  ctxRough.fillStyle = "#DEDEDE";
  ctxRough.fillRect(0, 0, size, size);

  const stripes = 8;
  const sw = size / stripes;
  for (let i = 0; i < stripes; i++) {
    ctxCol.fillStyle = i % 2 === 0 ? "rgba(184, 196, 158, 0.35)" : "rgba(93, 114, 106, 0.22)";
    ctxCol.fillRect(i * sw, 0, sw, size);
  }

  for (let i = 0; i < 5500; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const g = 110 + Math.floor(rng() * 52);
    ctxCol.fillStyle = `rgba(${g - 18}, ${g + 12}, ${g - 14}, 0.55)`;
    ctxCol.fillRect(x, y, 1.5, 4);
    const bv = Math.floor(110 + rng() * 110);
    ctxBump.fillStyle = `rgb(${bv},${bv},${bv})`;
    ctxBump.fillRect(x, y, 2, 2);
  }

  return {
    map: toTex(cCol, true, 3, 3),
    bumpMap: toTex(cBump, false, 3, 3),
    roughnessMap: toTex(cRough, false, 3, 3),
  };
}

/**
 * Crisp Printed 1024x1024 Editorial Calendar Face ("MAI 2026" + circled terracotta "14" + "BUDAKSEPT")
 */
function createCalendarFaceTex(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(1024, 1024);

  // Clean alabaster paper face
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, 1024, 1024);

  // Terracotta top banner (#B85A3F)
  ctx.fillStyle = SITE_PALETTE.terracotta;
  ctx.fillRect(0, 0, 1024, 240);

  ctx.fillStyle = "#FFF1F0";
  ctx.font = "700 42px 'Albert Sans', Arial, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("SKATTELOVEN § 9-3", 68, 104);

  ctx.fillStyle = "#FFFFFF";
  ctx.font = "700 84px 'Source Serif 4', Georgia, serif";
  ctx.fillText("Mai 2026", 68, 198);

  // Weekday headers
  const days = ["M", "T", "O", "T", "F", "L", "S"];
  ctx.fillStyle = SITE_PALETTE.pineDeep;
  ctx.font = "800 38px 'Albert Sans', Arial, sans-serif";
  ctx.textAlign = "center";
  const padX = 88;
  const colW = (1024 - padX * 2) / 7;
  days.forEach((d, i) => {
    ctx.fillText(d, padX + colW * (i + 0.5), 312);
  });

  // Subtle horizontal divider
  ctx.strokeStyle = SITE_PALETTE.sageMid;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(68, 338);
  ctx.lineTo(956, 338);
  ctx.stroke();

  // Crisp printed dates 1..31 with "14" boldly highlighted in terracotta!
  for (let d = 1; d <= 31; d++) {
    const idx = d + 3; // Mai 2026 starts Friday
    const col = idx % 7;
    const row = Math.floor(idx / 7);
    const cx = padX + colW * (col + 0.5);
    const cy = 415 + row * 104;

    if (d === 14) {
      // Bold terracotta trap box + border around May 14
      ctx.fillStyle = SITE_PALETTE.terracotta;
      ctx.fillRect(cx - 56, cy - 58, 112, 92);
      ctx.strokeStyle = SITE_PALETTE.inkBlack;
      ctx.lineWidth = 5;
      ctx.strokeRect(cx - 56, cy - 58, 112, 92);
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "900 54px 'Albert Sans', Arial, sans-serif";
      ctx.fillText("14", cx, cy + 8);
    } else if (d >= 29) {
      // Safe dates after 12-month mark highlighted in soft sage
      ctx.fillStyle = SITE_PALETTE.sageLight;
      ctx.fillRect(cx - 50, cy - 52, 100, 82);
      ctx.fillStyle = SITE_PALETTE.logoEmerald;
      ctx.font = "800 44px 'Albert Sans', Arial, sans-serif";
      ctx.fillText(String(d), cx, cy + 6);
    } else {
      ctx.fillStyle = SITE_PALETTE.inkCharcoal;
      ctx.font = "600 44px 'Albert Sans', Arial, sans-serif";
      ctx.fillText(String(d), cx, cy + 6);
    }
  }

  // Bottom warning footer strip
  ctx.fillStyle = SITE_PALETTE.terracottaBg;
  ctx.fillRect(0, 916, 1024, 108);
  ctx.strokeStyle = SITE_PALETTE.terracotta;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 916);
  ctx.lineTo(1024, 916);
  ctx.stroke();

  ctx.fillStyle = SITE_PALETTE.terracotta;
  ctx.font = "800 40px 'Albert Sans', Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("▲ BUDAKSEPT: −440 000 KR", 512, 984);

  return toTex(c, true);
}

/**
 * Engraved Vertical Monolith Signage Texture (BUDAKSEPT / OVERTAKELSE)
 */
function createMonolithSignTex(
  label: string,
  sub: string,
  bg: string,
  fg: string,
  accent: string
): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 1024);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 1024);

  // Subtle architectural framing inset border
  ctx.strokeStyle = accent;
  ctx.lineWidth = 10;
  ctx.strokeRect(24, 24, 464, 976);

  // Rotated bold architectural label reading bottom-to-top cleanly
  ctx.save();
  ctx.translate(256, 512);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = fg;
  ctx.font = "900 108px 'Albert Sans', Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(label, 0, 12);
  ctx.fillStyle = accent;
  ctx.font = "700 44px 'Albert Sans', Arial, sans-serif";
  ctx.fillText(sub, 0, 82);
  ctx.restore();

  return toTex(c, true);
}

/**
 * Museum-Grade 1024x1024 Engraved Architectural Financial Chart Backplane (Scene 4)
 */
function createGraphBackplaneTex(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(1024, 1024);
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, 1024, 1024);

  // Outer pine architectural frame border
  ctx.strokeStyle = SITE_PALETTE.pineDeep;
  ctx.lineWidth = 10;
  ctx.strokeRect(18, 18, 988, 988);

  // Top sage header strip
  ctx.fillStyle = SITE_PALETTE.sageLight;
  ctx.fillRect(23, 23, 978, 118);
  ctx.strokeStyle = SITE_PALETTE.sageMid;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(23, 141);
  ctx.lineTo(1001, 141);
  ctx.stroke();

  ctx.fillStyle = SITE_PALETTE.pineDeep;
  ctx.font = "800 30px 'Albert Sans', Arial, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("GEVINSTBEREGNING · SKATTELOVEN § 9-3", 58, 72);
  ctx.fillStyle = SITE_PALETTE.inkBlack;
  ctx.font = "700 44px 'Source Serif 4', Georgia, serif";
  ctx.fillText("2 000 000 kr gevinst — 2 uker forskjell", 58, 124);

  // Graduated horizontal NOK benchmark gridlines (0 kr .. 2 000 000 kr)
  const ticks = [
    { label: "2 000 000 kr", y: 225, bold: true },
    { label: "1 560 000 kr (78 %)", y: 392, warn: true },
    { label: "1 000 000 kr", y: 585, bold: false },
    { label: "500 000 kr", y: 765, bold: false },
    { label: "0 kr", y: 945, bold: true },
  ];

  ticks.forEach((tk) => {
    ctx.strokeStyle = tk.warn
      ? SITE_PALETTE.terracotta
      : tk.bold
      ? SITE_PALETTE.pineDeep
      : SITE_PALETTE.sageMid;
    ctx.lineWidth = tk.warn ? 4 : tk.bold ? 3 : 2;
    ctx.setLineDash(tk.warn ? [16, 10] : []);
    ctx.beginPath();
    ctx.moveTo(56, tk.y);
    ctx.lineTo(968, tk.y);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = tk.warn ? SITE_PALETTE.terracotta : SITE_PALETTE.inkMuted;
    ctx.font = tk.warn || tk.bold ? "800 28px 'Albert Sans', Arial, sans-serif" : "600 26px 'Albert Sans', Arial, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(tk.label, 62, tk.y - 12);
  });

  // Subtle vertical drafting column dividers
  ctx.strokeStyle = "rgba(220, 226, 207, 0.7)";
  ctx.lineWidth = 2;
  [280, 512, 744].forEach((vx) => {
    ctx.beginPath();
    ctx.moveTo(vx, 165);
    ctx.lineTo(vx, 965);
    ctx.stroke();
  });

  // Top-left terracotta 22% callout zone tint
  ctx.fillStyle = "rgba(184, 90, 63, 0.08)";
  ctx.fillRect(56, 225, 456, 167);
  ctx.fillStyle = SITE_PALETTE.terracotta;
  ctx.font = "800 32px 'Albert Sans', Arial, sans-serif";
  ctx.textAlign = "right";
  ctx.fillText("−22 % SKATT", 490, 275);

  return toTex(c, true);
}

/**
 * Engraved 3D Pedestal Label Plaque Texture
 */
function createPlaqueTex(
  topText: string,
  bigText: string,
  bg: string,
  fg: string,
  border: string
): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 256);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 256);
  ctx.strokeStyle = border;
  ctx.lineWidth = 12;
  ctx.strokeRect(8, 8, 496, 240);

  ctx.textAlign = "center";
  ctx.fillStyle = border;
  ctx.font = "800 34px 'Albert Sans', Arial, sans-serif";
  ctx.fillText(topText, 256, 86);

  ctx.fillStyle = fg;
  ctx.font = "900 72px 'Albert Sans', Arial, sans-serif";
  ctx.fillText(bigText, 256, 182);
  return toTex(c, true);
}

/**
 * Crisp Printed Cap Tile for 3D Calendar Month & Cabin Year Plinths
 */
function createTileCapTex(
  eyebrow: string,
  num: string,
  bg: string,
  fg: string
): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = "rgba(0,0,0,0.12)";
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 240, 240);

  ctx.textAlign = "center";
  ctx.fillStyle = fg;
  ctx.globalAlpha = 0.72;
  ctx.font = "800 34px 'Albert Sans', Arial, sans-serif";
  ctx.fillText(eyebrow, 128, 76);

  ctx.globalAlpha = 1;
  ctx.font = "900 106px 'Albert Sans', Arial, sans-serif";
  ctx.fillText(num, 128, 194);
  return toTex(c, true);
}

let cachedTaxTex: TaxEditorialTextures | null = null;

export function getTaxEditorialTextures(): TaxEditorialTextures {
  if (cachedTaxTex) return cachedTaxTex;

  const monthCaps = Array.from({ length: 24 }).map((_, i) =>
    createTileCapTex(
      "MND",
      String(i + 1),
      i >= 12 ? SITE_PALETTE.sageAction : "#F5F7F2",
      SITE_PALETTE.inkBlack
    )
  );
  const yearCaps = Array.from({ length: 8 }).map((_, i) =>
    createTileCapTex(
      "ÅR",
      String(i + 1),
      i < 5 ? SITE_PALETTE.sageAction : "#F5F7F2",
      SITE_PALETTE.inkBlack
    )
  );

  cachedTaxTex = {
    terrazzo: createTerrazzoSet(),
    nordicOak: createWoodSet([208, 186, 152], 8811, 8, 3, 2),
    cabinTimber: createWoodSet([124, 94, 68], 8822, 10, 3, 2),
    cabinRoof: createDaylightRoofSet(),
    graniteRock: createGraniteSet(),
    daylightLawn: createDaylightLawnSet(),
    calendarFace: createCalendarFaceTex(),
    budakseptSign: createMonolithSignTex(
      "BUDAKSEPT",
      "SKATTEETATENS DATO",
      SITE_PALETTE.terracotta,
      "#FFFFFF",
      "#FFF1F0"
    ),
    overtakelseSign: createMonolithSignTex(
      "OVERTAKELSE",
      "TELLER IKKE",
      "#EDF0E7",
      SITE_PALETTE.pineDark,
      SITE_PALETTE.pineDeep
    ),
    graphBackplane: createGraphBackplaneTex(),
    plaqueTaxed: createPlaqueTex(
      "2 UKER FOR TIDLIG",
      "−440 000 kr",
      SITE_PALETTE.terracottaBg,
      SITE_PALETTE.terracotta,
      SITE_PALETTE.terracotta
    ),
    plaqueFree: createPlaqueTex(
      "RIKTIG BUDAKSEPT",
      "0 kr SKATT",
      SITE_PALETTE.sageLight,
      SITE_PALETTE.logoForest,
      SITE_PALETTE.logoEmerald
    ),
    monthCaps,
    yearCaps,
  };

  return cachedTaxTex;
}
