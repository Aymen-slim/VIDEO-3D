import * as THREE from "three";
import {
  EMERALD_DEEP,
  INK_DEEP,
  MONO_FONT,
  SANS_FONT,
  SERIF_FONT,
  SITE_PALETTE,
} from "./tokens";

export { getTaxEditorialTextures } from "../tax/taxTextures";
export type { PbrMapSet, TaxEditorialTextures } from "../tax/taxTextures";
export { getStudioTextures } from "../three/textures";
export type { PbrTextureSet, StudioTextures } from "../three/textures";

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function makeCanvas(
  w: number,
  h: number
): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")!];
}

export function toCanvasTexture(
  canvas: HTMLCanvasElement,
  isColor = true,
  anisotropy = 8
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = anisotropy;
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function drawSharpRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  stroke?: string,
  lineWidth = 2
): void {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.strokeRect(x, y, w, h);
  }
}

/**
 * Cotton-rag museum paper tooth + subtle warm archival tint.
 */
export function drawArchivalPaper(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  seed: number,
  baseColor = "#FCFDFB"
): void {
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, w, h);

  const rng = mulberry32(seed);
  ctx.fillStyle = "rgba(93, 114, 106, 0.032)";
  const flecks = Math.min(2400, Math.round((w * h) / 600));
  for (let i = 0; i < flecks; i++) {
    ctx.fillRect(rng() * w, rng() * h, 1.5, 1.5);
  }
  ctx.fillStyle = "rgba(255, 255, 255, 0.25)";
  for (let i = 0; i < Math.round(flecks * 0.45); i++) {
    ctx.fillRect(rng() * w, rng() * h, 2, 1);
  }
}

/**
 * Swiss architectural print registration crosshairs at the four margins.
 */
export function drawRegistrationMarks(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  inset = 24
): void {
  ctx.save();
  ctx.strokeStyle = "rgba(67, 84, 78, 0.35)";
  ctx.lineWidth = 1.5;
  const pts: [number, number][] = [
    [inset, inset],
    [w - inset, inset],
    [inset, h - inset],
    [w - inset, h - inset],
  ];
  for (const [cx, cy] of pts) {
    ctx.beginPath();
    ctx.moveTo(cx - 10, cy);
    ctx.lineTo(cx + 10, cy);
    ctx.moveTo(cx, cy - 10);
    ctx.lineTo(cx, cy + 10);
    ctx.stroke();
  }
  ctx.restore();
}

let cachedContactShadowMap: THREE.CanvasTexture | null = null;

/**
 * Cached soft radial ambient occlusion contact shadow map for diorama grounding.
 */
export function getContactShadowMap(): THREE.CanvasTexture {
  if (cachedContactShadowMap) return cachedContactShadowMap;
  const size = 256;
  const [c, ctx] = makeCanvas(size, size);
  const g = ctx.createRadialGradient(
    size / 2,
    size / 2,
    size * 0.08,
    size / 2,
    size / 2,
    size / 2
  );
  g.addColorStop(0, "rgba(17, 23, 20, 0.44)");
  g.addColorStop(0.55, "rgba(17, 23, 20, 0.18)");
  g.addColorStop(1, "rgba(17, 23, 20, 0.0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  cachedContactShadowMap = toCanvasTexture(c, true);
  return cachedContactShadowMap;
}

export interface EngravedPlaqueOptions {
  eyebrow: string;
  headline: string;
  sub: string;
  accent: string;
  bgTint?: string;
  headlineSize?: number;
}

/**
 * Crisp 640×250 engraved lectern plaque CanvasTexture for front diorama labels.
 */
export function createEngravedPlaqueTexture(
  opts: EngravedPlaqueOptions
): THREE.CanvasTexture {
  const {
    eyebrow,
    headline,
    sub,
    accent,
    bgTint = SITE_PALETTE.bgWhite,
    headlineSize = 72,
  } = opts;
  const w = 640;
  const h = 250;
  const [c, ctx] = makeCanvas(w, h);

  ctx.fillStyle = bgTint;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = accent;
  ctx.lineWidth = 12;
  ctx.strokeRect(8, 8, w - 16, h - 16);

  ctx.fillStyle = accent;
  ctx.fillRect(14, 14, w - 28, 14);

  ctx.textAlign = "center";
  ctx.fillStyle = SITE_PALETTE.inkBlack;
  ctx.font = `800 25px ${SANS_FONT}, Arial, sans-serif`;
  ctx.fillText(eyebrow, w / 2, 74);

  ctx.fillStyle = accent;
  ctx.font = `800 ${headlineSize}px ${SANS_FONT}, Arial, sans-serif`;
  ctx.fillText(headline, w / 2, 160);

  ctx.fillStyle = SITE_PALETTE.inkCharcoal;
  ctx.font = `700 23px ${SANS_FONT}, Arial, sans-serif`;
  ctx.fillText(sub, w / 2, 214);

  return toCanvasTexture(c, true);
}

export interface BrassSealOptions {
  topText: string;
  centerText: string;
  bottomText: string;
  centerColor?: string;
}

/**
 * Circular 512×512 embossed brushed-brass notary seal face texture.
 */
export function createBrassSealTexture(opts: BrassSealOptions): THREE.CanvasTexture {
  const {
    topText,
    centerText,
    bottomText,
    centerColor = EMERALD_DEEP,
  } = opts;
  const size = 512;
  const [c, ctx] = makeCanvas(size, size);
  const cx = size / 2;
  const cy = size / 2;

  ctx.fillStyle = "#D4B67B";
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = "#5B441C";
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(cx, cy, 224, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(cx, cy, 196, 0, Math.PI * 2);
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.fillStyle = "#3E2D10";
  ctx.font = `800 32px ${MONO_FONT}, monospace`;
  ctx.fillText(topText, cx, 174);

  ctx.fillStyle = centerColor;
  ctx.font = `800 76px ${SANS_FONT}, Arial, sans-serif`;
  ctx.fillText(centerText, cx, 276);

  ctx.fillStyle = "#3E2D10";
  ctx.font = `800 28px ${MONO_FONT}, monospace`;
  ctx.fillText(bottomText, cx, 344);

  return toCanvasTexture(c, true);
}

export interface KeyTagOptions {
  topText: string;
  headline: string;
  bottomText: string;
}

/**
 * 512×256 brass-bordered architectural key fob tag texture.
 */
export function createKeyTagTexture(opts: KeyTagOptions): THREE.CanvasTexture {
  const w = 512;
  const h = 256;
  const [c, ctx] = makeCanvas(w, h);
  drawArchivalPaper(ctx, w, h, 901, "#FAFAF5");

  ctx.strokeStyle = "#C8A96E";
  ctx.lineWidth = 14;
  ctx.strokeRect(10, 10, w - 20, h - 20);

  ctx.fillStyle = SITE_PALETTE.pineDark;
  ctx.fillRect(22, 22, w - 44, 64);

  ctx.textAlign = "center";
  ctx.fillStyle = "#FFF7D4";
  ctx.font = `700 26px ${MONO_FONT}, monospace`;
  ctx.fillText(opts.topText, w / 2, 63);

  ctx.fillStyle = INK_DEEP;
  ctx.font = `800 56px ${SANS_FONT}, Arial, sans-serif`;
  ctx.fillText(opts.headline, w / 2, 162);

  ctx.fillStyle = EMERALD_DEEP;
  ctx.font = `700 24px ${MONO_FONT}, monospace`;
  ctx.fillText(opts.bottomText, w / 2, 214);

  return toCanvasTexture(c, true);
}

export interface RuleTabletOptions {
  eyebrow: string;
  value: string;
  footer?: string;
  accent: string;
}

/**
 * 512×360 crisp rule-monolith front tablet texture.
 */
export function createRuleTabletTexture(opts: RuleTabletOptions): THREE.CanvasTexture {
  const { eyebrow, value, footer = "GODKJENT · 2026", accent } = opts;
  const w = 512;
  const h = 360;
  const [c, ctx] = makeCanvas(w, h);

  ctx.fillStyle = SITE_PALETTE.bgWhite;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, w - 16, h - 16);

  ctx.fillStyle = accent;
  ctx.fillRect(14, 14, w - 28, 74);

  ctx.textAlign = "center";
  ctx.fillStyle = SITE_PALETTE.bgWhite;
  ctx.font = `800 28px ${SANS_FONT}, Arial, sans-serif`;
  ctx.fillText(eyebrow, w / 2, 62);

  ctx.fillStyle = accent;
  ctx.font = `800 104px ${SANS_FONT}, Arial, sans-serif`;
  ctx.fillText(value, w / 2, 232);

  ctx.fillStyle = SITE_PALETTE.inkMuted;
  ctx.font = `700 24px ${SANS_FONT}, Arial, sans-serif`;
  ctx.fillText(footer, w / 2, 310);

  return toCanvasTexture(c, true);
}

export interface BackplaneTextureOptions {
  eyebrow: string;
  title: string;
  footer?: string;
  footerColor?: string;
  width?: number;
  height?: number;
  seed?: number;
  drawBody?: (ctx: CanvasRenderingContext2D, w: number, h: number) => void;
}

/**
 * Graduated archival studio presentation board (default 1400×900) for BrassBackplane.
 */
export function createBackplaneTexture(
  opts: BackplaneTextureOptions
): THREE.CanvasTexture {
  const {
    eyebrow,
    title,
    footer,
    footerColor = SITE_PALETTE.pineDeep,
    width = 1400,
    height = 900,
    seed = 303,
    drawBody,
  } = opts;
  const [c, ctx] = makeCanvas(width, height);

  drawArchivalPaper(ctx, width, height, seed, "#FCFDFB");
  drawRegistrationMarks(ctx, width, height, 24);

  ctx.fillStyle = SITE_PALETTE.sageLight;
  ctx.fillRect(0, 0, width, 144);
  ctx.strokeStyle = SITE_PALETTE.sageMid;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 144);
  ctx.lineTo(width, 144);
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = SITE_PALETTE.pineDeep;
  ctx.font = `700 22px ${MONO_FONT}, monospace`;
  ctx.fillText(eyebrow, 60, 56);

  ctx.fillStyle = INK_DEEP;
  ctx.font = `700 44px ${SERIF_FONT}, Georgia, serif`;
  ctx.fillText(title, 60, 114);

  if (drawBody) {
    drawBody(ctx, width, height);
  }

  if (footer) {
    ctx.textAlign = "right";
    ctx.fillStyle = footerColor;
    ctx.font = `700 20px ${MONO_FONT}, monospace`;
    ctx.fillText(footer, width - 60, height - 34);
  }

  return toCanvasTexture(c, true);
}

export interface DossierRow {
  label: string;
  value: string;
  highlight?: boolean;
}

export interface DossierTextureOptions {
  eyebrow: string;
  title: string;
  subtitle: string;
  rows: DossierRow[];
  stampTop?: string;
  stampBottom?: string;
  seed?: number;
  accent?: string;
  drawTopBox?: (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number
  ) => void;
}

/**
 * Official 1024×1280 archival legal/financial dossier sheet with bottom-right seal target.
 */
export function createDossierTexture(
  opts: DossierTextureOptions
): THREE.CanvasTexture {
  const {
    eyebrow,
    title,
    subtitle,
    rows,
    stampTop = "VERIFISERT · 2026",
    stampBottom = "GODKJENT",
    seed = 404,
    accent = SITE_PALETTE.pineDeep,
    drawTopBox,
  } = opts;
  const w = 1024;
  const h = 1280;
  const [c, ctx] = makeCanvas(w, h);

  drawArchivalPaper(ctx, w, h, seed, "#FCFDFB");
  drawRegistrationMarks(ctx, w, h, 16);

  ctx.strokeStyle = accent;
  ctx.lineWidth = 10;
  ctx.strokeRect(24, 24, w - 48, h - 48);

  ctx.fillStyle = SITE_PALETTE.sageLight;
  ctx.fillRect(36, 36, w - 72, 224);

  ctx.textAlign = "left";
  ctx.fillStyle = accent;
  ctx.font = `700 25px ${MONO_FONT}, monospace`;
  ctx.fillText(eyebrow, 76, 98);

  ctx.fillStyle = INK_DEEP;
  ctx.font = `700 56px ${SERIF_FONT}, Georgia, serif`;
  ctx.fillText(title, 76, 174);

  ctx.fillStyle = SITE_PALETTE.inkCharcoal;
  ctx.font = `600 26px ${SANS_FONT}, Arial, sans-serif`;
  ctx.fillText(subtitle, 76, 224);

  ctx.fillStyle = SITE_PALETTE.neutralLight;
  ctx.fillRect(76, 296, w - 152, 310);
  ctx.strokeStyle = SITE_PALETTE.sageMid;
  ctx.lineWidth = 3;
  ctx.strokeRect(76, 296, w - 152, 310);

  if (drawTopBox) {
    drawTopBox(ctx, 76, 296, w - 152, 310);
  }

  let ly = 668;
  for (const r of rows.slice(0, 4)) {
    ctx.fillStyle = SITE_PALETTE.inkMuted;
    ctx.font = `600 24px ${MONO_FONT}, monospace`;
    ctx.fillText(r.label.toUpperCase(), 80, ly);

    ctx.fillStyle = r.highlight ? "#9D361C" : INK_DEEP;
    ctx.font = `700 31px ${SANS_FONT}, Arial, sans-serif`;
    ctx.fillText(r.value, 80, ly + 42);

    ctx.strokeStyle = SITE_PALETTE.sageMid;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(80, ly + 62);
    ctx.lineTo(w - 80, ly + 62);
    ctx.stroke();
    ly += 96;
  }

  // Bottom-right seal target box
  ctx.fillStyle = SITE_PALETTE.sageLight;
  ctx.fillRect(610, 1020, 320, 190);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 8]);
  ctx.strokeRect(610, 1020, 320, 190);
  ctx.setLineDash([]);

  ctx.textAlign = "center";
  ctx.fillStyle = accent;
  ctx.font = `700 22px ${MONO_FONT}, monospace`;
  ctx.fillText(stampTop, 770, 1104);
  ctx.font = `800 30px ${SANS_FONT}, Arial, sans-serif`;
  ctx.fillText(stampBottom, 770, 1148);

  return toCanvasTexture(c, true);
}
