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

export interface DokEditorialTextures {
  plaqueSelveier125k: THREE.CanvasTexture;
  plaqueBorettslag0k: THREE.CanvasTexture;
  skjoteDossierFace: THREE.CanvasTexture;
  brassSealFace: THREE.CanvasTexture;
  formulaBackplane: THREE.CanvasTexture;
  plaqueKjopesum5M: THREE.CanvasTexture;
  plaqueAvgiftTop: THREE.CanvasTexture;
  comparisonBackplane: THREE.CanvasTexture;
  budgetBackplane: THREE.CanvasTexture;
  plaqueSelgerNet: THREE.CanvasTexture;
  plaqueStatenCut: THREE.CanvasTexture;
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
  ctx.font = `800 72px ${SANS_FONT}, Arial, sans-serif`;
  ctx.fillText(headline, w / 2, 160);

  ctx.fillStyle = SITE_PALETTE.inkCharcoal;
  ctx.font = `700 23px ${SANS_FONT}, Arial, sans-serif`;
  ctx.fillText(sub, w / 2, 214);

  return toTex(c, true);
}

/**
 * Scene 2: Official Norwegian Skjøte & Dokumentavgift Dossier Certificate
 */
function createSkjoteDossierFace(): THREE.CanvasTexture {
  const w = 1024;
  const h = 1280;
  const [c, ctx] = makeCanvas(w, h);

  drawArchivalPaper(ctx, w, h, 404, "#FCFDFB");
  drawRegistrationMarks(ctx, w, h, 16);

  ctx.strokeStyle = SITE_PALETTE.pineDeep;
  ctx.lineWidth = 10;
  ctx.strokeRect(24, 24, w - 48, h - 48);

  // Header band
  ctx.fillStyle = SITE_PALETTE.sageLight;
  ctx.fillRect(36, 36, w - 72, 224);

  ctx.textAlign = "left";
  ctx.fillStyle = SITE_PALETTE.pineDeep;
  ctx.font = `700 25px ${MONO_FONT}, monospace`;
  ctx.fillText("SKJØTE · KARTVERKET · STATENS AVGIFT", 76, 98);

  ctx.fillStyle = INK_DEEP;
  ctx.font = `700 58px ${SERIF_FONT}, Georgia, serif`;
  ctx.fillText("Dokumentavgiften", 76, 174);

  ctx.fillStyle = SITE_PALETTE.inkCharcoal;
  ctx.font = `600 26px ${SANS_FONT}, Arial, sans-serif`;
  ctx.fillText("Lov om dokumentavgift § 7 · 2,5 % ved tinglysing av skjøte", 76, 224);

  // Architectural Deed Schematic Box
  ctx.fillStyle = SITE_PALETTE.neutralLight;
  ctx.fillRect(76, 296, w - 152, 310);
  ctx.strokeStyle = SITE_PALETTE.sageMid;
  ctx.lineWidth = 3;
  ctx.strokeRect(76, 296, w - 152, 310);

  // Selveier house blueprint icon
  ctx.strokeStyle = SITE_PALETTE.pineDeep;
  ctx.lineWidth = 4;
  ctx.strokeRect(128, 396, 220, 152);
  ctx.beginPath();
  ctx.moveTo(110, 396);
  ctx.lineTo(238, 326);
  ctx.lineTo(366, 396);
  ctx.stroke();

  ctx.fillStyle = TERRACOTTA_DEEP;
  ctx.font = `700 26px ${MONO_FONT}, monospace`;
  ctx.fillText("GNR. 42 · BNR. 18 · SELVEIER", 412, 362);
  ctx.fillStyle = INK_DEEP;
  ctx.font = `700 44px ${SANS_FONT}, Arial, sans-serif`;
  ctx.fillText("Sats: 2,5 % til staten", 412, 434);
  ctx.fillStyle = SITE_PALETTE.inkMuted;
  ctx.font = `500 27px ${SANS_FONT}, Arial, sans-serif`;
  ctx.fillText("Beregnes av salgsverdi ved kjøp av", 412, 492);
  ctx.fillText("enebolig, rekkehus eller selveierleilighet.", 412, 532);

  // Cost breakdown rows
  const lines = [
    ["Eierform", "Selveier (skjøte tinglyses)"],
    ["Avgiftsgrunnlag", "Boligens markedsverdi (5 000 000 kr)"],
    ["Statlig sats", "2,5 % = 125 000 kr"],
    ["Borettslag (unntak)", "0 kr (ingen tinglysing av skjøte)"],
  ];
  let ly = 668;
  for (const [k, v] of lines) {
    ctx.fillStyle = SITE_PALETTE.inkMuted;
    ctx.font = `600 25px ${MONO_FONT}, monospace`;
    ctx.fillText(k.toUpperCase(), 80, ly);

    ctx.fillStyle = k === "Statlig sats" ? TERRACOTTA_DEEP : INK_DEEP;
    ctx.font = `700 31px ${SANS_FONT}, Arial, sans-serif`;
    ctx.fillText(v, 80, ly + 42);

    ctx.strokeStyle = SITE_PALETTE.sageMid;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(80, ly + 62);
    ctx.lineTo(w - 80, ly + 62);
    ctx.stroke();
    ly += 96;
  }

  // Brass Seal target box at bottom-right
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
  ctx.fillText("TINGLYSING · STATEN", 770, 1104);
  ctx.font = `800 30px ${SANS_FONT}, Arial, sans-serif`;
  ctx.fillText("2,5 % AVGIFT", 770, 1148);

  return toTex(c, true);
}

/**
 * Scene 2: Engraved Circular Brushed-Brass Stamp Seal
 */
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
  ctx.fillText("DOKUMENTAVGIFT", cx, 174);

  ctx.fillStyle = TERRACOTTA_DEEP;
  ctx.font = `800 78px ${SANS_FONT}, Arial, sans-serif`;
  ctx.fillText("2,5 %", cx, 276);

  ctx.fillStyle = "#3E2D10";
  ctx.font = `800 28px ${MONO_FONT}, monospace`;
  ctx.fillText("TIL STATEN · § 7", cx, 344);

  return toTex(c, true);
}

/**
 * Scene 3: Architectural Formula Backplane (5 000 000 kr × 2,5 % = 125 000 kr)
 */
function createFormulaBackplane(): THREE.CanvasTexture {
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
  ctx.font = `700 23px ${MONO_FONT}, monospace`;
  ctx.fillText("SELVEIERBOLIG · BEREGNING AV DOKUMENTAVGIFT", 60, 58);

  ctx.fillStyle = INK_DEEP;
  ctx.font = `700 46px ${SERIF_FONT}, Georgia, serif`;
  ctx.fillText("5 000 000 kr × 2,5 % = 125 000 kr", 60, 116);

  // Subtle architectural gridlines
  const yRows = [260, 400, 540, 680, 820];
  for (const y of yRows) {
    ctx.strokeStyle = SITE_PALETTE.gridline;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(60, y);
    ctx.lineTo(w - 60, y);
    ctx.stroke();
  }

  // Right-side formula ledger box (positioned upper-right so foreground column never hides "= 125 000 kr")
  ctx.fillStyle = SITE_PALETTE.neutralLight;
  ctx.fillRect(780, 184, 560, 464);
  ctx.strokeStyle = SITE_PALETTE.pineDeep;
  ctx.lineWidth = 3;
  ctx.strokeRect(780, 184, 560, 464);

  ctx.fillStyle = SITE_PALETTE.pineDeep;
  ctx.font = `700 22px ${MONO_FONT}, monospace`;
  ctx.fillText("UTREGNING · STATEN", 824, 236);

  ctx.fillStyle = INK_DEEP;
  ctx.font = `700 42px ${SANS_FONT}, Arial, sans-serif`;
  ctx.fillText("5 000 000 kr", 824, 306);
  ctx.fillStyle = SITE_PALETTE.inkMuted;
  ctx.font = `600 24px ${SANS_FONT}, Arial, sans-serif`;
  ctx.fillText("Kjøpesum selveierbolig", 824, 344);

  ctx.fillStyle = TERRACOTTA_DEEP;
  ctx.font = `800 44px ${SANS_FONT}, Arial, sans-serif`;
  ctx.fillText("× 2,5 % avgift", 824, 424);
  ctx.fillStyle = SITE_PALETTE.inkMuted;
  ctx.font = `600 24px ${SANS_FONT}, Arial, sans-serif`;
  ctx.fillText("Lovpålagt sats ved skjøte", 824, 462);

  ctx.fillStyle = SITE_PALETTE.terracottaBg;
  ctx.fillRect(816, 496, 488, 114);
  ctx.strokeStyle = TERRACOTTA_DEEP;
  ctx.lineWidth = 3;
  ctx.strokeRect(816, 496, 488, 114);

  ctx.fillStyle = TERRACOTTA_DEEP;
  ctx.font = `800 54px ${SANS_FONT}, Arial, sans-serif`;
  ctx.fillText("= 125 000 kr", 844, 572);

  return toTex(c, true);
}

/**
 * Scene 5: Graduated NOK Backplane comparing Selveier (125 000 kr) vs Borettslag (0 kr)
 */
function createComparisonBackplane(): THREE.CanvasTexture {
  const w = 1400;
  const h = 900;
  const [c, ctx] = makeCanvas(w, h);

  drawArchivalPaper(ctx, w, h, 505, "#FCFDFB");
  drawRegistrationMarks(ctx, w, h, 24);

  ctx.fillStyle = SITE_PALETTE.sageLight;
  ctx.fillRect(0, 0, w, 132);
  ctx.strokeStyle = SITE_PALETTE.sageMid;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 132);
  ctx.lineTo(w, 132);
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = SITE_PALETTE.pineDeep;
  ctx.font = `700 22px ${MONO_FONT}, monospace`;
  ctx.fillText("DOKUMENTAVGIFT VED KJØP TIL 5 000 000 KR", 60, 56);

  ctx.fillStyle = INK_DEEP;
  ctx.font = `700 44px ${SERIF_FONT}, Georgia, serif`;
  ctx.fillText("Selveier (125 000 kr) vs. Borettslag (0 kr)", 60, 108);

  const ticks: Array<{ label: string; y: number; emphasize?: boolean }> = [
    { label: "150 000 kr", y: 170 },
    { label: "125 000 kr (2,5 %)", y: 268, emphasize: true },
    { label: "100 000 kr", y: 376 },
    { label: "50 000 kr", y: 560 },
    { label: "0 kr (Borettslag)", y: 744 },
  ];

  for (const tk of ticks) {
    ctx.strokeStyle = tk.emphasize ? TERRACOTTA_DEEP : SITE_PALETTE.sageMid;
    ctx.lineWidth = tk.emphasize ? 3.5 : 2;
    ctx.beginPath();
    ctx.moveTo(320, tk.y);
    ctx.lineTo(w - 60, tk.y);
    ctx.stroke();

    ctx.textAlign = "right";
    ctx.fillStyle = tk.emphasize ? TERRACOTTA_DEEP : SITE_PALETTE.inkCharcoal;
    ctx.font = tk.emphasize
      ? `700 22px ${MONO_FONT}, monospace`
      : `600 21px ${MONO_FONT}, monospace`;
    ctx.fillText(tk.label, 302, tk.y + 8);
  }

  ctx.textAlign = "right";
  ctx.fillStyle = EMERALD_DEEP;
  ctx.font = `700 20px ${MONO_FONT}, monospace`;
  ctx.fillText("ANDELSLEILIGHET I BORETTSLAG ER UNNTATT DOKUMENTAVGIFT", w - 60, 818);

  return toTex(c, true);
}

/**
 * Scene 6: Buyer Max-Budget Impact Board (Selgerperspektiv)
 */
function createBudgetBackplane(): THREE.CanvasTexture {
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
  ctx.fillText("SELGERINNSIKT · KJØPERENS TOTALRAMME", 60, 56);

  ctx.fillStyle = INK_DEEP;
  ctx.font = `700 44px ${SERIF_FONT}, Georgia, serif`;
  ctx.fillText("Dokumentavgiften spiser av kjøperens maksbud", 60, 114);

  // Horizontal gauge scale across top of beam area
  ctx.strokeStyle = SITE_PALETTE.pineDeep;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(80, 260);
  ctx.lineTo(1320, 260);
  ctx.stroke();

  const marks = [
    { x: 80, label: "0 kr" },
    { x: 560, label: "2,5 mill." },
    { x: 1090, label: "Til selger (redusert maksbud)" },
    { x: 1320, label: "−125 000 kr staten" },
  ];
  for (const m of marks) {
    ctx.beginPath();
    ctx.moveTo(m.x, 244);
    ctx.lineTo(m.x, 276);
    ctx.stroke();
  }

  ctx.fillStyle = SITE_PALETTE.pineDark;
  ctx.font = `700 22px ${MONO_FONT}, monospace`;
  ctx.fillText("KJØPERENS MAKSBUDSJETT (INKL. OMKOSTNINGER)", 80, 228);

  ctx.textAlign = "right";
  ctx.fillStyle = TERRACOTTA_DEEP;
  ctx.font = `700 22px ${MONO_FONT}, monospace`;
  ctx.fillText("STATEN TAR 2,5 % FØRST (−125 000 KR)", 1320, 228);

  ctx.textAlign = "left";
  ctx.fillStyle = SITE_PALETTE.inkMuted;
  ctx.font = `600 24px ${SANS_FONT}, Arial, sans-serif`;
  ctx.fillText("Jo høyere dokumentavgift på boligen, desto mindre kan kjøper by til deg som selger.", 80, 845);

  return toTex(c, true);
}

let cachedTextures: DokEditorialTextures | null = null;

export function getDokTextures(): DokEditorialTextures {
  if (cachedTextures) return cachedTextures;

  cachedTextures = {
    plaqueSelveier125k: createEngravedPlaque(
      "SELVEIER · 2,5 % AVGIFT",
      "125 000 KR",
      "RETT TIL STATEN",
      TERRACOTTA_DEEP,
      SITE_PALETTE.terracottaBg
    ),
    plaqueBorettslag0k: createEngravedPlaque(
      "BORETTSLAG · ANDEL",
      "0 KR",
      "INGEN DOKUMENTAVGIFT",
      EMERALD_DEEP,
      SITE_PALETTE.bgWhite
    ),
    skjoteDossierFace: createSkjoteDossierFace(),
    brassSealFace: createBrassSealFace(),
    formulaBackplane: createFormulaBackplane(),
    plaqueKjopesum5M: createEngravedPlaque(
      "KJØPESUM SELVEIER",
      "5 000 000 KR",
      "GRUNNLAG FOR 2,5 %",
      SITE_PALETTE.logoForest,
      SITE_PALETTE.bgWhite
    ),
    plaqueAvgiftTop: createEngravedPlaque(
      "+ DOKUMENTAVGIFT",
      "+ 125 000 KR",
      "RETT OPPÅ KJØPESUMMEN",
      TERRACOTTA_DEEP,
      SITE_PALETTE.terracottaBg
    ),
    comparisonBackplane: createComparisonBackplane(),
    budgetBackplane: createBudgetBackplane(),
    plaqueSelgerNet: createEngravedPlaque(
      "KJØPERENS MAKSBUD",
      "TIL SELGER",
      "REDUSERT MED AVGIFTEN",
      SITE_PALETTE.logoForest,
      SITE_PALETTE.bgWhite
    ),
    plaqueStatenCut: createEngravedPlaque(
      "DOKUMENTAVGIFT (2,5 %)",
      "−125 000 KR",
      "SPISER AV MAKSBUDET",
      TERRACOTTA_DEEP,
      SITE_PALETTE.terracottaBg
    ),
    contactShadowMap: createContactShadowMap(),
  };

  return cachedTextures;
}
