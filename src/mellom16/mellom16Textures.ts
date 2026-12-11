import * as THREE from "three";
import { SITE_PALETTE } from "../tax/taxTheme";
import { MONO_FONT, SANS_FONT, SERIF_FONT } from "../arvet/arvetFonts";

const INK_DEEP = "#111714";
const EMERALD_DEEP = "#0B3A26";
const TERRACOTTA_DEEP = "#9D361C";

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function drawArchivalPaper(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  seed: number,
  baseColor = "#FCFDFB"
) {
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

function drawRegistrationMarks(ctx: CanvasRenderingContext2D, w: number, h: number, inset = 24) {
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

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")!];
}

function toTex(canvas: HTMLCanvasElement, isColor = true): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = 8;
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export interface Mellom16EditorialTextures {
  plaqueGammelBolig: THREE.CanvasTexture;
  plaqueNyBolig: THREE.CanvasTexture;
  bridgeDossierFace: THREE.CanvasTexture;
  brassSealFace: THREE.CanvasTexture;
  salgstidBackplane: THREE.CanvasTexture;
  plaque55Dager: THREE.CanvasTexture;
  renteBackplane: THREE.CanvasTexture;
  plaqueLoan1: THREE.CanvasTexture;
  plaqueLoan2: THREE.CanvasTexture;
  stressBackplane: THREE.CanvasTexture;
  plaqueNormalCost: THREE.CanvasTexture;
  plaqueDoubleCost: THREE.CanvasTexture;
  planBackplane: THREE.CanvasTexture;
  plaqueOvertakelse: THREE.CanvasTexture;
  plaqueVerdi: THREE.CanvasTexture;
  contactShadowMap: THREE.CanvasTexture;
}

function createContactShadowMap(): THREE.CanvasTexture {
  const size = 256;
  const [c, ctx] = makeCanvas(size, size);
  const g = ctx.createRadialGradient(size / 2, size / 2, size * 0.08, size / 2, size / 2, size / 2);
  g.addColorStop(0, "rgba(17, 23, 20, 0.44)");
  g.addColorStop(0.55, "rgba(17, 23, 20, 0.18)");
  g.addColorStop(1, "rgba(17, 23, 20, 0.0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return toTex(c, true);
}

function createEngravedPlaque(
  eyebrow: string,
  headline: string,
  sub: string,
  accent: string,
  bgTint: string
): THREE.CanvasTexture {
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
  ctx.font = `800 68px ${SANS_FONT}, Arial, sans-serif`;
  ctx.fillText(headline, w / 2, 158);

  ctx.fillStyle = SITE_PALETTE.inkCharcoal;
  ctx.font = `700 23px ${SANS_FONT}, Arial, sans-serif`;
  ctx.fillText(sub, w / 2, 214);

  return toTex(c, true);
}

/**
 * Scene 2: Official Norwegian Mellomfinansiering Calculation Dossier
 * High-contrast #111714 ink so text stays razor sharp on matte roughness 0.96.
 */
function createBridgeDossierFace(): THREE.CanvasTexture {
  const w = 1024;
  const h = 1280;
  const [c, ctx] = makeCanvas(w, h);

  drawArchivalPaper(ctx, w, h, 702, "#FCFDFB");
  drawRegistrationMarks(ctx, w, h, 16);

  ctx.strokeStyle = SITE_PALETTE.pineDeep;
  ctx.lineWidth = 10;
  ctx.strokeRect(24, 24, w - 48, h - 48);

  ctx.fillStyle = SITE_PALETTE.sageLight;
  ctx.fillRect(36, 36, w - 72, 224);

  ctx.textAlign = "left";
  ctx.fillStyle = SITE_PALETTE.pineDark;
  ctx.font = `700 25px ${MONO_FONT}, monospace`;
  ctx.fillText("MELLOMFINANSIERING · KREDITTKALKYLE", 76, 98);

  ctx.fillStyle = INK_DEEP;
  ctx.font = `700 58px ${SERIF_FONT}, Georgia, serif`;
  ctx.fillText("Regn nøye før du byr", 76, 174);

  ctx.fillStyle = SITE_PALETTE.inkCharcoal;
  ctx.font = `600 26px ${SANS_FONT}, Arial, sans-serif`;
  ctx.fillText("Midlertidig lån når ny bolig kjøpes før gammel er solgt", 76, 224);

  // Schematic GAMMEL -> NY diagram box
  ctx.fillStyle = SITE_PALETTE.neutralLight;
  ctx.fillRect(76, 296, w - 152, 290);
  ctx.strokeStyle = SITE_PALETTE.sageMid;
  ctx.lineWidth = 3;
  ctx.strokeRect(76, 296, w - 152, 290);

  // Left house box (GAMMEL)
  ctx.strokeStyle = SITE_PALETTE.pineDark;
  ctx.lineWidth = 5;
  ctx.strokeRect(120, 392, 160, 124);
  ctx.beginPath();
  ctx.moveTo(106, 392);
  ctx.lineTo(200, 334);
  ctx.lineTo(294, 392);
  ctx.stroke();

  // Arrow GAMMEL -> NY
  ctx.strokeStyle = TERRACOTTA_DEEP;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(316, 444);
  ctx.lineTo(436, 444);
  ctx.moveTo(412, 422);
  ctx.lineTo(438, 444);
  ctx.lineTo(412, 466);
  ctx.stroke();

  // Right house box (NY)
  ctx.strokeStyle = EMERALD_DEEP;
  ctx.lineWidth = 5;
  ctx.strokeRect(472, 376, 160, 140);
  ctx.strokeRect(496, 404, 42, 42);
  ctx.strokeRect(564, 404, 42, 42);

  ctx.fillStyle = TERRACOTTA_DEEP;
  ctx.font = `700 25px ${MONO_FONT}, monospace`;
  ctx.fillText("GAMMEL  →  NY", 678, 362);
  ctx.fillStyle = INK_DEEP;
  ctx.font = `800 42px ${SANS_FONT}, Arial, sans-serif`;
  ctx.fillText("2 lån samtidig", 678, 426);
  ctx.fillStyle = SITE_PALETTE.inkCharcoal;
  ctx.font = `600 25px ${SANS_FONT}, Arial, sans-serif`;
  ctx.fillText("Full rente + doble", 678, 476);
  ctx.fillText("faste boligkostnader", 678, 514);

  const lines: Array<[string, string, boolean]> = [
    ["Omsetningstid i Norge", "55 dager i snitt", false],
    ["Styringsrente (Norges Bank)", "4,5 % (dyrt å sitte på to lån)", true],
    ["Dobbel belastning", "2 boliglån + strøm + felleskostnad", false],
    ["Bufferanbefaling", "Minst 3–6 måneder likviditet", true],
  ];
  let ly = 648;
  for (const [k, v, warn] of lines) {
    ctx.fillStyle = SITE_PALETTE.inkCharcoal;
    ctx.font = `700 24px ${MONO_FONT}, monospace`;
    ctx.fillText(k.toUpperCase(), 80, ly);

    ctx.fillStyle = warn ? TERRACOTTA_DEEP : INK_DEEP;
    ctx.font = `800 31px ${SANS_FONT}, Arial, sans-serif`;
    ctx.fillText(v, 80, ly + 42);

    ctx.strokeStyle = SITE_PALETTE.sageMid;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(80, ly + 62);
    ctx.lineTo(w - 80, ly + 62);
    ctx.stroke();
    ly += 94;
  }

  // Stamp target box
  ctx.fillStyle = SITE_PALETTE.terracottaBg;
  ctx.fillRect(610, 1020, 320, 190);
  ctx.strokeStyle = TERRACOTTA_DEEP;
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 8]);
  ctx.strokeRect(610, 1020, 320, 190);
  ctx.setLineDash([]);

  ctx.textAlign = "center";
  ctx.fillStyle = TERRACOTTA_DEEP;
  ctx.font = `700 22px ${MONO_FONT}, monospace`;
  ctx.fillText("KONTROLL · MELLOMLÅN", 770, 1104);
  ctx.font = `800 30px ${SANS_FONT}, Arial, sans-serif`;
  ctx.fillText("REGN NØYE FØRST", 770, 1148);

  return toTex(c, true);
}

function createBrassSealFace(): THREE.CanvasTexture {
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
  ctx.fillText("REGN NØYE", cx, 174);

  ctx.fillStyle = TERRACOTTA_DEEP;
  ctx.font = `800 76px ${SANS_FONT}, Arial, sans-serif`;
  ctx.fillText("2 LÅN", cx, 276);

  ctx.fillStyle = "#3E2D10";
  ctx.font = `800 28px ${MONO_FONT}, monospace`;
  ctx.fillText("FØR DU BYR", cx, 344);

  return toTex(c, true);
}

/**
 * Scene 3: 55-Day Turnover Backplane (upper 62% clear above week columns)
 */
function createSalgstidBackplane(): THREE.CanvasTexture {
  const w = 1400;
  const h = 900;
  const [c, ctx] = makeCanvas(w, h);

  drawArchivalPaper(ctx, w, h, 303, "#FCFDFB");
  drawRegistrationMarks(ctx, w, h, 24);

  ctx.fillStyle = SITE_PALETTE.sageLight;
  ctx.fillRect(0, 0, w, 146);
  ctx.strokeStyle = SITE_PALETTE.sageMid;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 146);
  ctx.lineTo(w, 146);
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = SITE_PALETTE.pineDeep;
  ctx.font = `700 22px ${MONO_FONT}, monospace`;
  ctx.fillText("OMSETNINGSTID · BOLIG I NORGE", 60, 56);

  ctx.fillStyle = INK_DEEP;
  ctx.font = `700 46px ${SERIF_FONT}, Georgia, serif`;
  ctx.fillText("55 dager i snitt å selge bolig", 60, 114);

  // Upper right callout badge
  ctx.fillStyle = SITE_PALETTE.terracottaBg;
  ctx.fillRect(1020, 32, 320, 84);
  ctx.strokeStyle = TERRACOTTA_DEEP;
  ctx.lineWidth = 3;
  ctx.strokeRect(1020, 32, 320, 84);
  ctx.textAlign = "center";
  ctx.fillStyle = TERRACOTTA_DEEP;
  ctx.font = `800 34px ${MONO_FONT}, monospace`;
  ctx.fillText("≈ 8 UKER", 1180, 86);

  const ticks: Array<{ label: string; y: number; em?: boolean }> = [
    { label: "55 dager", y: 245, em: true },
    { label: "30 dager", y: 420 },
    { label: "14 dager", y: 580 },
    { label: "Dag 1", y: 740 },
  ];
  for (const tk of ticks) {
    ctx.strokeStyle = tk.em ? TERRACOTTA_DEEP : SITE_PALETTE.sageMid;
    ctx.lineWidth = tk.em ? 3.5 : 2;
    ctx.beginPath();
    ctx.moveTo(220, tk.y);
    ctx.lineTo(w - 60, tk.y);
    ctx.stroke();

    ctx.textAlign = "right";
    ctx.fillStyle = tk.em ? TERRACOTTA_DEEP : SITE_PALETTE.inkCharcoal;
    ctx.font = tk.em
      ? `700 22px ${MONO_FONT}, monospace`
      : `600 21px ${MONO_FONT}, monospace`;
    ctx.fillText(tk.label, 200, tk.y + 8);
  }

  return toTex(c, true);
}

/**
 * Scene 4: 4,5 % Styringsrente & Two Loans Simultaneously Backplane
 */
function createRenteBackplane(): THREE.CanvasTexture {
  const w = 1400;
  const h = 900;
  const [c, ctx] = makeCanvas(w, h);

  drawArchivalPaper(ctx, w, h, 404, "#FCFDFB");
  drawRegistrationMarks(ctx, w, h, 24);

  ctx.fillStyle = SITE_PALETTE.sageLight;
  ctx.fillRect(0, 0, w, 146);
  ctx.strokeStyle = SITE_PALETTE.sageMid;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 146);
  ctx.lineTo(w, 146);
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = SITE_PALETTE.pineDeep;
  ctx.font = `700 22px ${MONO_FONT}, monospace`;
  ctx.fillText("NORGES BANK · STYRINGSRENTE", 60, 56);

  ctx.fillStyle = INK_DEEP;
  ctx.font = `700 44px ${SERIF_FONT}, Georgia, serif`;
  ctx.fillText("4,5 % — dyrt å sitte på to lån samtidig", 60, 114);

  // Upper callout banner (stays clear above columns & yoke)
  ctx.fillStyle = SITE_PALETTE.terracottaBg;
  ctx.fillRect(280, 184, 840, 96);
  ctx.strokeStyle = TERRACOTTA_DEEP;
  ctx.lineWidth = 3;
  ctx.strokeRect(280, 184, 840, 96);

  ctx.textAlign = "center";
  ctx.fillStyle = TERRACOTTA_DEEP;
  ctx.font = `800 34px ${MONO_FONT}, monospace`;
  ctx.fillText("LÅN #1 + LÅN #2 = DOBBEL RENTEKOSTNAD", 700, 244);

  for (const y of [360, 520, 680]) {
    ctx.strokeStyle = SITE_PALETTE.gridline;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(60, y);
    ctx.lineTo(w - 60, y);
    ctx.stroke();
  }

  return toTex(c, true);
}

/**
 * Scene 5: 3–6 Month Double Housing Cost Stress Test Backplane
 */
function createStressBackplane(): THREE.CanvasTexture {
  const w = 1400;
  const h = 900;
  const [c, ctx] = makeCanvas(w, h);

  drawArchivalPaper(ctx, w, h, 505, "#FCFDFB");
  drawRegistrationMarks(ctx, w, h, 24);

  ctx.fillStyle = SITE_PALETTE.sageLight;
  ctx.fillRect(0, 0, w, 146);
  ctx.strokeStyle = SITE_PALETTE.sageMid;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 146);
  ctx.lineTo(w, 146);
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = SITE_PALETTE.pineDeep;
  ctx.font = `700 22px ${MONO_FONT}, monospace`;
  ctx.fillText("STRESSTEST · HVIS SALGET DRAR UT", 60, 56);

  ctx.fillStyle = INK_DEEP;
  ctx.font = `700 44px ${SERIF_FONT}, Georgia, serif`;
  ctx.fillText("Doble boligkostnader i 3–6 måneder", 60, 114);

  const ticks: Array<{ label: string; y: number; em?: boolean }> = [
    { label: "2× DOBBEL", y: 285, em: true },
    { label: "1× VANLIG", y: 510 },
    { label: "0 kr", y: 740 },
  ];
  for (const tk of ticks) {
    ctx.strokeStyle = tk.em ? TERRACOTTA_DEEP : SITE_PALETTE.sageMid;
    ctx.lineWidth = tk.em ? 3.5 : 2;
    ctx.beginPath();
    ctx.moveTo(240, tk.y);
    ctx.lineTo(w - 60, tk.y);
    ctx.stroke();

    ctx.textAlign = "right";
    ctx.fillStyle = tk.em ? TERRACOTTA_DEEP : SITE_PALETTE.inkCharcoal;
    ctx.font = tk.em
      ? `700 22px ${MONO_FONT}, monospace`
      : `600 21px ${MONO_FONT}, monospace`;
    ctx.fillText(tk.label, 222, tk.y + 8);
  }

  return toTex(c, true);
}

/**
 * Scene 6: Smart Takeover Date & Property Valuation First Backplane
 */
function createPlanBackplane(): THREE.CanvasTexture {
  const w = 1400;
  const h = 900;
  const [c, ctx] = makeCanvas(w, h);

  drawArchivalPaper(ctx, w, h, 606, "#FCFDFB");
  drawRegistrationMarks(ctx, w, h, 24);

  ctx.fillStyle = SITE_PALETTE.sageLight;
  ctx.fillRect(0, 0, w, 146);
  ctx.strokeStyle = SITE_PALETTE.sageMid;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 146);
  ctx.lineTo(w, 146);
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = SITE_PALETTE.pineDeep;
  ctx.font = `700 22px ${MONO_FONT}, monospace`;
  ctx.fillText("SLIK UNNGÅR DU KOSTNADSFELLE", 60, 56);

  ctx.fillStyle = INK_DEEP;
  ctx.font = `700 44px ${SERIF_FONT}, Georgia, serif`;
  ctx.fillText("1. Overtakelsesdato · 2. Boligens verdi først", 60, 114);

  // Two subtle upper column headers
  ctx.fillStyle = SITE_PALETTE.sageLight;
  ctx.fillRect(90, 190, 560, 84);
  ctx.strokeStyle = EMERALD_DEEP;
  ctx.lineWidth = 3;
  ctx.strokeRect(90, 190, 560, 84);
  ctx.textAlign = "center";
  ctx.fillStyle = EMERALD_DEEP;
  ctx.font = `800 28px ${MONO_FONT}, monospace`;
  ctx.fillText("STEG 1 · TIMING AV SALG & KJØP", 370, 242);

  ctx.fillStyle = SITE_PALETTE.sageLight;
  ctx.fillRect(750, 190, 560, 84);
  ctx.strokeRect(750, 190, 560, 84);
  ctx.fillText("STEG 2 · VERDI OVERSIKT FØRST", 1030, 242);

  return toTex(c, true);
}

let cachedTextures: Mellom16EditorialTextures | null = null;

export function getMellom16Textures(): Mellom16EditorialTextures {
  if (cachedTextures) return cachedTextures;

  cachedTextures = {
    plaqueGammelBolig: createEngravedPlaque(
      "GAMMEL BOLIG",
      "IKKE SOLGT",
      "EKSISTERENDE LÅN",
      SITE_PALETTE.pineDark,
      SITE_PALETTE.bgWhite
    ),
    plaqueNyBolig: createEngravedPlaque(
      "NY BOLIG",
      "KJØPT FØRST",
      "NYTT BOLIGLÅN",
      EMERALD_DEEP,
      SITE_PALETTE.bgWhite
    ),
    bridgeDossierFace: createBridgeDossierFace(),
    brassSealFace: createBrassSealFace(),
    salgstidBackplane: createSalgstidBackplane(),
    plaque55Dager: createEngravedPlaque(
      "NORGESSNITT",
      "55 DAGER",
      "Å SELGE BOLIG",
      TERRACOTTA_DEEP,
      SITE_PALETTE.terracottaBg
    ),
    renteBackplane: createRenteBackplane(),
    plaqueLoan1: createEngravedPlaque(
      "LÅN #1 · GAMMEL",
      "LØPENDE",
      "BOLIGLÅN",
      SITE_PALETTE.logoForest,
      SITE_PALETTE.bgWhite
    ),
    plaqueLoan2: createEngravedPlaque(
      "LÅN #2 · NY BOLIG",
      "MELLOMLÅN",
      "+ RENTEKOSTNAD",
      TERRACOTTA_DEEP,
      SITE_PALETTE.terracottaBg
    ),
    stressBackplane: createStressBackplane(),
    plaqueNormalCost: createEngravedPlaque(
      "VANLIG NIVÅ",
      "1× KOSTNAD",
      "ÉN BOLIG",
      SITE_PALETTE.logoForest,
      SITE_PALETTE.bgWhite
    ),
    plaqueDoubleCost: createEngravedPlaque(
      "3–6 MÅNEDER",
      "2× DOBBEL",
      "TO BOLIGER SAMTIDIG",
      TERRACOTTA_DEEP,
      SITE_PALETTE.terracottaBg
    ),
    planBackplane: createPlanBackplane(),
    plaqueOvertakelse: createEngravedPlaque(
      "STEG 1 · TIMING",
      "OVERTAKELSE",
      "PLANLEGG SMART",
      EMERALD_DEEP,
      SITE_PALETTE.bgWhite
    ),
    plaqueVerdi: createEngravedPlaque(
      "STEG 2 · VERDI",
      "BOLIGVERDI",
      "SJEKK FØRST",
      EMERALD_DEEP,
      SITE_PALETTE.bgWhite
    ),
    contactShadowMap: createContactShadowMap(),
  };

  return cachedTextures;
}
