import * as THREE from "three";
import { SITE_PALETTE } from "../tax/taxTheme";
import { MONO_FONT, SANS_FONT, SERIF_FONT } from "./arvetFonts";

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

/**
 * Cotton-rag museum paper tooth + subtle warm tint (canvas-design editorial depth).
 */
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
    const x = rng() * w;
    const y = rng() * h;
    ctx.fillRect(x, y, 1.5, 1.5);
  }
  ctx.fillStyle = "rgba(255, 255, 255, 0.25)";
  for (let i = 0; i < Math.round(flecks * 0.45); i++) {
    ctx.fillRect(rng() * w, rng() * h, 2, 1);
  }
}

/**
 * Swiss architectural print registration crosshairs at the four margins.
 */
function drawRegistrationMarks(ctx: CanvasRenderingContext2D, w: number, h: number, inset = 42) {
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

export interface ArvetEditorialTextures {
  estateLedgerFace: THREE.CanvasTexture;
  docFeeBackplane: THREE.CanvasTexture;
  plaqueDirectSale: THREE.CanvasTexture;
  plaqueBuyout: THREE.CanvasTexture;
  etakstDossierFace: THREE.CanvasTexture;
  brassSealFace: THREE.CanvasTexture;
  splitBackplane: THREE.CanvasTexture;
  heirPlaques: THREE.CanvasTexture[]; // 0..2 -> ARVING 1..3
  costSlicePlaque: THREE.CanvasTexture;
  ruleTablets: THREE.CanvasTexture[]; // 0..2 -> 0 KR / 0 KR / 545 KR
  keyTagFace: THREE.CanvasTexture;
  contactShadowMap: THREE.CanvasTexture;
}

/**
 * Scene 1: Engraved Foreldrehjem Brass-Bordered Key Tag
 */
function createKeyTagFace(): THREE.CanvasTexture {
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
  ctx.fillText("FORELDREHJEM · NO", w / 2, 63);

  ctx.fillStyle = INK_DEEP;
  ctx.font = `800 58px ${SANS_FONT}, Arial, sans-serif`;
  ctx.fillText("7 500 000", w / 2, 162);

  ctx.fillStyle = EMERALD_DEEP;
  ctx.font = `700 24px ${MONO_FONT}, monospace`;
  ctx.fillText("PRIVAT SKIFTE · 2026", w / 2, 214);

  return toTex(c, true);
}

/**
 * Soft radial ground contact shadow quad (threejs-lighting § Contact Shadows)
 */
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

/**
 * Scene 2: Crisp Archival Scandinavian Legal Ledger (Tingretten · Privat skifte · 2026)
 */
function createEstateLedgerFace(): THREE.CanvasTexture {
  const w = 1024;
  const h = 1280;
  const [c, ctx] = makeCanvas(w, h);

  // Cotton-rag archival linen paper base + Swiss registration marks
  drawArchivalPaper(ctx, w, h, 202, "#FCFDFB");
  drawRegistrationMarks(ctx, w, h, 18);

  // Outer sage border frame
  ctx.strokeStyle = SITE_PALETTE.sageMid;
  ctx.lineWidth = 8;
  ctx.strokeRect(28, 28, w - 56, h - 56);

  // Top deep-pine editorial band
  ctx.fillStyle = SITE_PALETTE.sageLight;
  ctx.fillRect(36, 36, w - 72, 210);
  ctx.strokeStyle = SITE_PALETTE.pineDeep;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(36, 246);
  ctx.lineTo(w - 36, 246);
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = SITE_PALETTE.pineDeep;
  ctx.font = `700 25px ${MONO_FONT}, monospace`;
  ctx.fillText("TINGRETTEN · PRIVAT SKIFTE · KARTVERKET 2026", 74, 102);

  ctx.fillStyle = INK_DEEP;
  ctx.font = `700 54px ${SERIF_FONT}, Georgia, serif`;
  ctx.fillText("Offentlige gebyrer ved arv", 74, 178);

  const rows: Array<{ label: string; sub: string; val: string; highlight: string }> = [
    {
      label: "1. Arveavgift i Norge",
      sub: "Avviklet i 2014 — 0 % på bolig og hytte",
      val: "0 kr",
      highlight: SITE_PALETTE.logoEmerald,
    },
    {
      label: "2. Privat skifteattest",
      sub: "Utstedes av tingretten uten rettsgebyr",
      val: "0 kr",
      highlight: SITE_PALETTE.logoEmerald,
    },
    {
      label: "3. Tinglysing (Kartverket)",
      sub: "Fast tinglysingsgebyr for hjemmelserklæring",
      val: "545 kr",
      highlight: SITE_PALETTE.pineDeep,
    },
  ];

  let curY = 310;
  for (const r of rows) {
    ctx.fillStyle = SITE_PALETTE.neutralLight;
    ctx.fillRect(68, curY, w - 136, 224);
    ctx.strokeStyle = SITE_PALETTE.sageMid;
    ctx.lineWidth = 3;
    ctx.strokeRect(68, curY, w - 136, 224);

    // Emerald/pine left bar
    ctx.fillStyle = r.highlight;
    ctx.fillRect(68, curY, 14, 224);

    ctx.textAlign = "left";
    ctx.fillStyle = SITE_PALETTE.inkCharcoal;
    ctx.font = "700 36px 'Albert Sans', Arial, sans-serif";
    ctx.fillText(r.label, 114, curY + 72);

    ctx.fillStyle = SITE_PALETTE.inkMuted;
    ctx.font = "500 26px 'Albert Sans', Arial, sans-serif";
    ctx.fillText(r.sub, 114, curY + 122);

    ctx.fillStyle = r.highlight;
    ctx.font = "800 52px 'Albert Sans', Arial, sans-serif";
    ctx.fillText(r.val, 114, curY + 190);

    curY += 264;
  }

  // Footer note
  ctx.fillStyle = SITE_PALETTE.sageLight;
  ctx.fillRect(68, 1110, w - 136, 100);
  ctx.fillStyle = SITE_PALETTE.pineDark;
  ctx.font = "700 27px 'Albert Sans', Arial, sans-serif";
  ctx.fillText("TIPS: Selg direkte fra dødsboet for å unngå 2,5 % dokumentavgift", 98, 1170);

  return toTex(c, true);
}

/**
 * Scene 2: Brushed Brass & Pine Check-Monolith Front Tablets
 */
function createRuleTablet(eyebrow: string, value: string, accent: string): THREE.CanvasTexture {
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
  ctx.font = "800 28px 'Albert Sans', Arial, sans-serif";
  ctx.fillText(eyebrow, w / 2, 62);

  ctx.fillStyle = accent;
  ctx.font = "800 108px 'Albert Sans', Arial, sans-serif";
  ctx.fillText(value, w / 2, 232);

  ctx.fillStyle = SITE_PALETTE.inkMuted;
  ctx.font = "700 24px 'Albert Sans', Arial, sans-serif";
  ctx.fillText("GODKJENT · 2026", w / 2, 310);

  return toTex(c, true);
}

/**
 * Scene 3: Architectural NOK Scale Backplane for 545 kr vs. 125 000 kr Dokumentavgift
 */
function createDocFeeBackplane(): THREE.CanvasTexture {
  const w = 1400;
  const h = 900;
  const [c, ctx] = makeCanvas(w, h);

  drawArchivalPaper(ctx, w, h, 303, "#FCFDFB");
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
  ctx.fillText("DOKUMENTAVGIFT · BOLIGVERDI 7 500 000 KR · (§ 9-7)", 60, 56);

  ctx.fillStyle = INK_DEEP;
  ctx.font = `700 44px ${SERIF_FONT}, Georgia, serif`;
  ctx.fillText("Direkte dødsbosalg vs. utkjøp av søsken", 60, 108);

  // Horizontal graduated NOK rules matching exact 3D bar scale (base y = 840 -> top 125k at y = 270)
  const ticks: Array<{ label: string; y: number; emphasize?: boolean }> = [
    { label: "150 000 kr", y: 170 },
    { label: "125 000 kr (2,5 %)", y: 270, emphasize: true },
    { label: "100 000 kr", y: 390 },
    { label: "50 000 kr", y: 615 },
    { label: "0 kr", y: 840 },
  ];

  for (const tk of ticks) {
    ctx.strokeStyle = tk.emphasize ? TERRACOTTA_DEEP : SITE_PALETTE.sageMid;
    ctx.lineWidth = tk.emphasize ? 3.5 : 2;
    ctx.beginPath();
    ctx.moveTo(310, tk.y);
    ctx.lineTo(w - 60, tk.y);
    ctx.stroke();

    ctx.textAlign = "right";
    ctx.fillStyle = tk.emphasize ? TERRACOTTA_DEEP : SITE_PALETTE.inkCharcoal;
    ctx.font = tk.emphasize
      ? `700 22px ${MONO_FONT}, monospace`
      : `600 21px ${MONO_FONT}, monospace`;
    ctx.fillText(tk.label, 292, tk.y + 8);
  }

  ctx.textAlign = "right";
  ctx.fillStyle = SITE_PALETTE.pineDeep;
  ctx.font = `700 20px ${MONO_FONT}, monospace`;
  ctx.fillText("KARTVERKET 2026 · 2,5 % AVGIFT KUN PÅ UTKJØPT MEDARVING-ANDEL", w - 60, 882);

  return toTex(c, true);
}

/**
 * Engraved Front Lectern Plaque
 */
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
  ctx.font = "800 26px 'Albert Sans', Arial, sans-serif";
  ctx.fillText(eyebrow, w / 2, 74);

  ctx.fillStyle = accent;
  ctx.font = "800 76px 'Albert Sans', Arial, sans-serif";
  ctx.fillText(headline, w / 2, 162);

  ctx.fillStyle = SITE_PALETTE.inkCharcoal;
  ctx.font = "700 24px 'Albert Sans', Arial, sans-serif";
  ctx.fillText(sub, w / 2, 214);

  return toTex(c, true);
}

/**
 * Scene 4: Tactile Archival E-takst Dossier Face (Skatteloven § 9-7)
 */
function createEtakstDossierFace(): THREE.CanvasTexture {
  const w = 1024;
  const h = 1280;
  const [c, ctx] = makeCanvas(w, h);

  drawArchivalPaper(ctx, w, h, 404, "#FCFDFB");
  drawRegistrationMarks(ctx, w, h, 14);

  ctx.strokeStyle = SITE_PALETTE.pineDeep;
  ctx.lineWidth = 10;
  ctx.strokeRect(24, 24, w - 48, h - 48);

  // Header band
  ctx.fillStyle = SITE_PALETTE.sageLight;
  ctx.fillRect(36, 36, w - 72, 224);

  ctx.textAlign = "left";
  ctx.fillStyle = SITE_PALETTE.pineDeep;
  ctx.font = `700 25px ${MONO_FONT}, monospace`;
  ctx.fillText("SKRIFTLIG VERDIVURDERING · SKATTELOVEN § 9-7", 76, 98);

  ctx.fillStyle = INK_DEEP;
  ctx.font = `700 58px ${SERIF_FONT}, Georgia, serif`;
  ctx.fillText("E-takst ved dødsbo", 76, 174);

  ctx.fillStyle = SITE_PALETTE.inkCharcoal;
  ctx.font = `600 26px ${SANS_FONT}, Arial, sans-serif`;
  ctx.fillText("Dokumenterer arvingenes skattemessige inngangsverdi", 76, 224);

  // Crisp Architectural Floorplan Schematic Box
  ctx.fillStyle = SITE_PALETTE.neutralLight;
  ctx.fillRect(76, 296, w - 152, 340);
  ctx.strokeStyle = SITE_PALETTE.sageMid;
  ctx.lineWidth = 3;
  ctx.strokeRect(76, 296, w - 152, 340);

  // Blueprint house schematic lines
  ctx.strokeStyle = SITE_PALETTE.pineDeep;
  ctx.lineWidth = 4;
  ctx.strokeRect(140, 344, 420, 240);
  ctx.beginPath();
  ctx.moveTo(350, 344);
  ctx.lineTo(350, 584);
  ctx.moveTo(140, 464);
  ctx.lineTo(350, 464);
  ctx.stroke();

  ctx.fillStyle = SITE_PALETTE.pineDark;
  ctx.font = "700 22px 'Albert Sans', Arial, sans-serif";
  ctx.fillText("STUE · 44 m²", 175, 415);
  ctx.fillText("KJØKKEN · 22 m²", 175, 535);
  ctx.fillText("BRA-i: 168 m²", 390, 468);

  ctx.textAlign = "left";
  ctx.fillStyle = SITE_PALETTE.pineDeep;
  ctx.font = "700 24px 'Albert Sans', Arial, sans-serif";
  ctx.fillText("OBJEKTDATA · 2026", 615, 368);
  ctx.fillStyle = SITE_PALETTE.inkCharcoal;
  ctx.font = "600 25px 'Albert Sans', Arial, sans-serif";
  ctx.fillText("Type: Enebolig", 615, 420);
  ctx.fillText("Tomt: 780 m² eiet", 615, 466);
  ctx.fillText("Standard: Normal", 615, 512);
  ctx.fillText("Botid oppfylt: Ja", 615, 558);

  // Valuation Summary Strip
  ctx.fillStyle = SITE_PALETTE.sageLight;
  ctx.fillRect(76, 680, w - 152, 230);
  ctx.strokeStyle = SITE_PALETTE.pineDeep;
  ctx.lineWidth = 4;
  ctx.strokeRect(76, 680, w - 152, 230);

  ctx.fillStyle = SITE_PALETTE.inkMuted;
  ctx.font = "700 26px 'Albert Sans', Arial, sans-serif";
  ctx.fillText("FASTSATT INNGANGSVERDI VED DØDSFALLSDATO", 112, 742);

  ctx.fillStyle = SITE_PALETTE.inkBlack;
  ctx.font = "800 76px 'Albert Sans', Arial, sans-serif";
  ctx.fillText("7 500 000 kr", 112, 838);

  ctx.fillStyle = SITE_PALETTE.logoEmerald;
  ctx.font = "700 26px 'Albert Sans', Arial, sans-serif";
  ctx.fillText("Skatt på gevinst ved salg på samme verdi: 0 kr", 112, 886);

  // Reserved Bottom-Right Stamp Seal Target Box
  ctx.strokeStyle = SITE_PALETTE.sageMid;
  ctx.setLineDash([12, 8]);
  ctx.lineWidth = 4;
  ctx.strokeRect(540, 956, 408, 240);
  ctx.setLineDash([]);
  ctx.fillStyle = SITE_PALETTE.inkMuted;
  ctx.font = "700 22px 'Albert Sans', Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("STED FOR NØYTRALT STEMPEL", 744, 1084);

  // Bottom Left Signatures
  ctx.textAlign = "left";
  ctx.fillStyle = SITE_PALETTE.inkCharcoal;
  ctx.font = "700 26px 'Albert Sans', Arial, sans-serif";
  ctx.fillText("Full åpenhet mellom søsken", 76, 1020);
  ctx.fillStyle = SITE_PALETTE.inkMuted;
  ctx.font = "500 24px 'Albert Sans', Arial, sans-serif";
  ctx.fillText("Godkjent grunnlag både for salg", 76, 1068);
  ctx.fillText("og rettferdig søsken-utkjøp.", 76, 1106);

  return toTex(c, true);
}

/**
 * Scene 2 & 4: Circular Engraved Brushed-Brass Seal Medallion
 */
function createBrassSealFace(): THREE.CanvasTexture {
  const size = 512;
  const [c, ctx] = makeCanvas(size, size);

  const grad = ctx.createRadialGradient(200, 180, 20, 256, 256, 256);
  grad.addColorStop(0, "#E7D19B");
  grad.addColorStop(0.55, "#C8A96E");
  grad.addColorStop(1, "#9B7C43");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = "#5A441E";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(256, 256, 224, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(256, 256, 198, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = "#2E2514";
  ctx.textAlign = "center";
  ctx.font = "800 34px 'Albert Sans', Arial, sans-serif";
  ctx.fillText("VERIFISERT", 256, 182);

  ctx.fillStyle = SITE_PALETTE.logoEmerald;
  ctx.font = "800 72px 'Source Serif 4', Georgia, serif";
  ctx.fillText("§ 9-7", 256, 274);

  ctx.fillStyle = "#2E2514";
  ctx.font = "800 32px 'Albert Sans', Arial, sans-serif";
  ctx.fillText("E-TAKST · 2026", 256, 344);

  return toTex(c, true);
}

/**
 * Scene 5: Architectural Split Chart Backplane (7 500 000 kr -> 3 x 2 452 317 kr)
 */
function createSplitBackplane(): THREE.CanvasTexture {
  const w = 1400;
  const h = 900;
  const [c, ctx] = makeCanvas(w, h);

  drawArchivalPaper(ctx, w, h, 505, "#FCFDFB");
  drawRegistrationMarks(ctx, w, h, 24);

  ctx.fillStyle = SITE_PALETTE.sageLight;
  ctx.fillRect(0, 0, w, 134);
  ctx.strokeStyle = SITE_PALETTE.sageMid;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 134);
  ctx.lineTo(w, 134);
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = SITE_PALETTE.pineDeep;
  ctx.font = `700 22px ${MONO_FONT}, monospace`;
  ctx.fillText("NETTO FORDELING I FAMILIEN · 3 ARVINGER · 7 356 950 KR", 60, 56);

  ctx.fillStyle = INK_DEEP;
  ctx.font = `700 44px ${SERIF_FONT}, Georgia, serif`;
  ctx.fillText("Utbetaling etter megler (1,25 %) & oppgjør", 60, 110);

  const ticks = [
    { label: "7,5 mill.", y: 205 },
    { label: "5,0 mill.", y: 380 },
    { label: "2,45 mill. / arving", y: 558, em: true },
    { label: "0 kr", y: 840 },
  ];
  for (const tk of ticks) {
    ctx.strokeStyle = tk.em ? EMERALD_DEEP : SITE_PALETTE.sageMid;
    ctx.lineWidth = tk.em ? 3.5 : 2;
    ctx.beginPath();
    ctx.moveTo(328, tk.y);
    ctx.lineTo(w - 60, tk.y);
    ctx.stroke();

    ctx.textAlign = "right";
    ctx.fillStyle = tk.em ? EMERALD_DEEP : SITE_PALETTE.inkCharcoal;
    ctx.font = tk.em
      ? `700 22px ${MONO_FONT}, monospace`
      : `600 21px ${MONO_FONT}, monospace`;
    ctx.fillText(tk.label, 308, tk.y + 8);
  }

  ctx.textAlign = "right";
  ctx.fillStyle = TERRACOTTA_DEEP;
  ctx.font = `700 20px ${MONO_FONT}, monospace`;
  ctx.fillText("FRADRAG: −93 750 KR PROVISJON · −49 300 KR OPPGJØR & FOTO", w - 60, 250);

  return toTex(c, true);
}

let cachedTextures: ArvetEditorialTextures | null = null;

export function getArvetTextures(): ArvetEditorialTextures {
  if (cachedTextures) return cachedTextures;

  cachedTextures = {
    estateLedgerFace: createEstateLedgerFace(),
    docFeeBackplane: createDocFeeBackplane(),
    plaqueDirectSale: createEngravedPlaque(
      "DIREKTE DØDSBOSALG",
      "545 KR",
      "0 % DOKUMENTAVGIFT",
      EMERALD_DEEP,
      SITE_PALETTE.bgWhite
    ),
    plaqueBuyout: createEngravedPlaque(
      "UTKJØP 2/3 ANDEL (2,5 %)",
      "125 000 KR",
      "PÅ UTKJØPT SØSKEN-ANDEL",
      TERRACOTTA_DEEP,
      SITE_PALETTE.terracottaBg
    ),
    etakstDossierFace: createEtakstDossierFace(),
    brassSealFace: createBrassSealFace(),
    splitBackplane: createSplitBackplane(),
    heirPlaques: [1, 2, 3].map((num) =>
      createEngravedPlaque(
        `ARVING ${num} AV 3`,
        "2 452 317 KR",
        "NETTO UTBETALT",
        SITE_PALETTE.logoForest,
        SITE_PALETTE.bgWhite
      )
    ),
    costSlicePlaque: createEngravedPlaque(
      "MEGLER & OPPGJØR",
      "−143 050 KR",
      "93 750 + 49 300 KR",
      SITE_PALETTE.terracotta,
      SITE_PALETTE.terracottaBg
    ),
    ruleTablets: [
      createRuleTablet("ARVEAVGIFT", "0 KR", SITE_PALETTE.logoEmerald),
      createRuleTablet("SKIFTEATTEST", "0 KR", SITE_PALETTE.logoEmerald),
      createRuleTablet("TINGLYSING", "545 KR", SITE_PALETTE.pineDeep),
    ],
    keyTagFace: createKeyTagFace(),
    contactShadowMap: createContactShadowMap(),
  };

  return cachedTextures;
}
