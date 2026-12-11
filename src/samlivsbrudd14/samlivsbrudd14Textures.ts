import * as THREE from "three";
import {
  createBackplaneTexture,
  createBrassSealTexture,
  createDossierTexture,
  createEngravedPlaqueTexture,
  createKeyTagTexture,
  createRuleTabletTexture,
  EMERALD_DEEP,
  INK_DEEP,
  MONO_FONT,
  SANS_FONT,
  SITE_PALETTE,
  TERRACOTTA_DEEP,
} from "../kit";

export interface Samlivsbrudd14Textures {
  keyTag: THREE.CanvasTexture;
  plaqueHook: THREE.CanvasTexture;
  formulaBackplane: THREE.CanvasTexture;
  plaqueFormula: THREE.CanvasTexture;
  ruleTablets: THREE.CanvasTexture[];
  valuationsBackplane: THREE.CanvasTexture;
  plaqueTakst1: THREE.CanvasTexture;
  plaqueTakst2: THREE.CanvasTexture;
  plaqueTakst3: THREE.CanvasTexture;
  plaqueSnitt: THREE.CanvasTexture;
  snittBeamBadge: THREE.CanvasTexture;
  costSlabLabels: THREE.CanvasTexture[];
  debtBackplane: THREE.CanvasTexture;
  plaqueDebt: THREE.CanvasTexture;
  plaqueBruttoEk: THREE.CanvasTexture;
  salgskostBackplane: THREE.CanvasTexture;
  plaqueSalgskost: THREE.CanvasTexture;
  plaqueShareUtkjop: THREE.CanvasTexture;
  plaqueShareBeholder: THREE.CanvasTexture;
  dossierFace: THREE.CanvasTexture;
  brassSeal: THREE.CanvasTexture;
}

let cached: Samlivsbrudd14Textures | null = null;

export function getSamlivsbrudd14Textures(): Samlivsbrudd14Textures {
  if (cached) return cached;

  cached = {
    keyTag: createKeyTagTexture({
      topText: "SAMLIVSBRUDD · BOLIG",
      headline: "50 → 100 %",
      bottomText: "UTKJØPSSUM",
    }),
    plaqueHook: createEngravedPlaqueTexture({
      eyebrow: "SAMLIVSBRUDD · FELLES BOLIG",
      headline: "KJØPE UT?",
      sub: "SLIK REGNER DU RETT SUM",
      accent: EMERALD_DEEP,
      headlineSize: 64,
    }),
    formulaBackplane: createBackplaneTexture({
      eyebrow: "SAMLIVSBRUDD · UTKJØPSFORMELEN",
      title: "Formelen som hindrer dyre feil ved utkjøp",
      footer: "RETTFERDIG DELING AV NETTO EGENKAPITAL (50 / 50)",
      footerColor: EMERALD_DEEP,
      seed: 142,
      drawBody: (ctx, w) => {
        const boxes = [
          { x: 64, label: "1. MARKEDSVERDI", sub: "Snitt av 2–3 takster", accent: EMERALD_DEEP, op: "" },
          { x: 386, label: "2. FELLES GJELD", sub: "Trekk fra boliglån", accent: SITE_PALETTE.pineDeep, op: "−" },
          { x: 708, label: "3. SALGSKOST", sub: "Megler, foto, oppgjør", accent: TERRACOTTA_DEEP, op: "−" },
          { x: 1030, label: "4. DOK.AVGIFT", sub: "Normalt 0 kr fritak", accent: EMERALD_DEEP, op: "=" },
        ];
        for (const b of boxes) {
          if (b.op) {
            ctx.textAlign = "center";
            ctx.fillStyle = INK_DEEP;
            ctx.font = `800 38px ${MONO_FONT}, monospace`;
            ctx.fillText(b.op, b.x - 19, 278);
          }
          ctx.fillStyle = SITE_PALETTE.sageLight;
          ctx.fillRect(b.x, 200, 284, 134);
          ctx.strokeStyle = b.accent;
          ctx.lineWidth = 3;
          ctx.strokeRect(b.x, 200, 284, 134);
          ctx.textAlign = "left";
          ctx.fillStyle = b.accent;
          ctx.font = `800 22px ${MONO_FONT}, monospace`;
          ctx.fillText(b.label, b.x + 18, 250);
          ctx.fillStyle = INK_DEEP;
          ctx.font = `600 21px ${SANS_FONT}, Arial, sans-serif`;
          ctx.fillText(b.sub, b.x + 18, 298);
        }
        ctx.strokeStyle = SITE_PALETTE.gridline;
        ctx.lineWidth = 2;
        for (const y of [440, 580, 720]) {
          ctx.beginPath();
          ctx.moveTo(64, y);
          ctx.lineTo(w - 64, y);
          ctx.stroke();
        }
      },
    }),
    plaqueFormula: createEngravedPlaqueTexture({
      eyebrow: "UTKJØPSFORMELEN",
      headline: "4 STEG",
      sub: "HINDRER DYRE FEIL",
      accent: SITE_PALETTE.pineDeep,
      headlineSize: 70,
    }),
    ruleTablets: [
      createRuleTabletTexture({
        eyebrow: "1 · VERDI",
        value: "2–3",
        footer: "VERDIVURDERINGER",
        accent: SITE_PALETTE.logoEmerald,
      }),
      createRuleTabletTexture({
        eyebrow: "2 · GJELD",
        value: "− LÅN",
        footer: "FELLES BOLIGLÅN",
        accent: SITE_PALETTE.pineDeep,
      }),
      createRuleTabletTexture({
        eyebrow: "3 · KOSTNAD",
        value: "− SALG",
        footer: "FIKTIVE KOSTNADER",
        accent: SITE_PALETTE.terracotta,
      }),
      createRuleTabletTexture({
        eyebrow: "4 · AVGIFT",
        value: "0 KR",
        footer: "DOKUMENTAVGIFT",
        accent: SITE_PALETTE.logoEmerald,
      }),
    ],
    valuationsBackplane: createBackplaneTexture({
      eyebrow: "STEG 1 · UAVHENGIGE VERDIVURDERINGER",
      title: "Bruk gjennomsnittet av 2–3 takster som markedsverdi",
      footer: "(5,85 + 6,00 + 6,15) ÷ 3 = 6,00 MILL. KR MARKEDSVERDI",
      footerColor: EMERALD_DEEP,
      seed: 143,
      drawBody: (ctx, w) => {
        const lines = [
          { label: "6,15 mill. kr", y: 245, highlight: false },
          { label: "6,00 mill. snitt", y: 390, highlight: true },
          { label: "5,85 mill. kr", y: 535, highlight: false },
          { label: "0 kr basis", y: 710, highlight: false },
        ];
        for (const ln of lines) {
          ctx.strokeStyle = ln.highlight ? EMERALD_DEEP : SITE_PALETTE.sageMid;
          ctx.lineWidth = ln.highlight ? 4 : 2;
          if (ln.highlight) ctx.setLineDash([14, 8]);
          ctx.beginPath();
          ctx.moveTo(295, ln.y);
          ctx.lineTo(w - 64, ln.y);
          ctx.stroke();
          ctx.setLineDash([]);

          ctx.textAlign = "right";
          ctx.fillStyle = ln.highlight ? EMERALD_DEEP : SITE_PALETTE.inkCharcoal;
          ctx.font = ln.highlight
            ? `800 24px ${MONO_FONT}, monospace`
            : `600 21px ${MONO_FONT}, monospace`;
          ctx.fillText(ln.label, 275, ln.y + 8);
        }
      },
    }),
    plaqueTakst1: createEngravedPlaqueTexture({
      eyebrow: "MEGLER 1 · TAKST",
      headline: "5,85 MILL.",
      sub: "UAVHENGIG VERDI",
      accent: SITE_PALETTE.pineDark,
      headlineSize: 56,
    }),
    plaqueTakst2: createEngravedPlaqueTexture({
      eyebrow: "MEGLER 2 · TAKST",
      headline: "6,00 MILL.",
      sub: "UAVHENGIG VERDI",
      accent: SITE_PALETTE.pineDeep,
      headlineSize: 56,
    }),
    plaqueTakst3: createEngravedPlaqueTexture({
      eyebrow: "MEGLER 3 · TAKST",
      headline: "6,15 MILL.",
      sub: "UAVHENGIG VERDI",
      accent: SITE_PALETTE.pineDark,
      headlineSize: 56,
    }),
    plaqueSnitt: createEngravedPlaqueTexture({
      eyebrow: "GJENNOMSNITT (÷ 3)",
      headline: "6,00 MILL.",
      sub: "MARKEDSVERDI",
      accent: EMERALD_DEEP,
      headlineSize: 60,
    }),
    snittBeamBadge: createEngravedPlaqueTexture({
      eyebrow: "SNITT AV 3 TAKSTER",
      headline: "6 000 000 KR",
      sub: "FASTSATT MARKEDSVERDI",
      accent: EMERALD_DEEP,
      headlineSize: 54,
    }),
    costSlabLabels: [
      createEngravedPlaqueTexture({
        eyebrow: "POST 1 · SALG",
        headline: "MEGLER",
        sub: "PROVISJON & TILRETTELEGGING",
        accent: TERRACOTTA_DEEP,
        bgTint: SITE_PALETTE.terracottaBg,
        headlineSize: 66,
      }),
      createEngravedPlaqueTexture({
        eyebrow: "POST 2 · SALG",
        headline: "FOTO & ANNONSE",
        sub: "MARKEDSPAKKE & VISNING",
        accent: TERRACOTTA_DEEP,
        bgTint: SITE_PALETTE.terracottaBg,
        headlineSize: 52,
      }),
      createEngravedPlaqueTexture({
        eyebrow: "POST 3 · SALG",
        headline: "TAKST & OPPGJØR",
        sub: "TILSTANDSRAPPORT & TINGLYSING",
        accent: TERRACOTTA_DEEP,
        bgTint: SITE_PALETTE.terracottaBg,
        headlineSize: 50,
      }),
    ],
    debtBackplane: createBackplaneTexture({
      eyebrow: "STEG 2 · FELLES GJELD & BOLIGLÅN",
      title: "Trekk fra hele restlånet før deling",
      footer: "6,00 MILL. − 3,40 MILL. BOLIGLÅN = 2,60 MILL. BRUTTO EGENKAPITAL",
      footerColor: EMERALD_DEEP,
      seed: 144,
      drawBody: (ctx, w) => {
        ctx.fillStyle = SITE_PALETTE.terracottaBg;
        ctx.fillRect(64, 184, w - 128, 92);
        ctx.strokeStyle = TERRACOTTA_DEEP;
        ctx.lineWidth = 3;
        ctx.strokeRect(64, 184, w - 128, 92);
        ctx.textAlign = "center";
        ctx.fillStyle = TERRACOTTA_DEEP;
        ctx.font = `800 30px ${MONO_FONT}, monospace`;
        ctx.fillText("MARKEDSVERDI 6,00M  −  FELLES GJELD 3,40M  =  2,60M", w / 2, 240);

        const ticks = [
          { label: "6,00 mill.", y: 340 },
          { label: "2,60 mill.", y: 560 },
        ];
        for (const tk of ticks) {
          ctx.strokeStyle = SITE_PALETTE.sageMid;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(260, tk.y);
          ctx.lineTo(w - 64, tk.y);
          ctx.stroke();
          ctx.textAlign = "right";
          ctx.fillStyle = SITE_PALETTE.inkCharcoal;
          ctx.font = `600 22px ${MONO_FONT}, monospace`;
          ctx.fillText(tk.label, 242, tk.y + 8);
        }
      },
    }),
    plaqueDebt: createEngravedPlaqueTexture({
      eyebrow: "TREKKES FRA",
      headline: "− 3,40 MILL.",
      sub: "FELLES GJELD & BOLIGLÅN",
      accent: TERRACOTTA_DEEP,
      bgTint: SITE_PALETTE.terracottaBg,
      headlineSize: 56,
    }),
    plaqueBruttoEk: createEngravedPlaqueTexture({
      eyebrow: "ETTER BOLIGLÅN",
      headline: "2,60 MILL.",
      sub: "BRUTTO EGENKAPITAL",
      accent: EMERALD_DEEP,
      headlineSize: 58,
    }),
    salgskostBackplane: createBackplaneTexture({
      eyebrow: "STEG 3 · FIKTIVE SALGSKOSTNADER",
      title: "Kostnadene som uansett kommer ved fremtidig salg",
      footer: "2 600 000 KR − 140 000 KR = 2 460 000 KR NETTO  →  ÷ 2 = 1 230 000 KR",
      footerColor: EMERALD_DEEP,
      seed: 145,
      drawBody: (ctx, w) => {
        ctx.fillStyle = SITE_PALETTE.terracottaBg;
        ctx.fillRect(64, 184, w - 128, 92);
        ctx.strokeStyle = TERRACOTTA_DEEP;
        ctx.lineWidth = 3;
        ctx.strokeRect(64, 184, w - 128, 92);
        ctx.textAlign = "center";
        ctx.fillStyle = TERRACOTTA_DEEP;
        ctx.font = `800 27px ${MONO_FONT}, monospace`;
        ctx.fillText("− MEGLER  ·  − FOTO & MARKED  ·  − TAKST & OPPGJØR  (−140 000 KR)", w / 2, 240);
      },
    }),
    plaqueSalgskost: createEngravedPlaqueTexture({
      eyebrow: "FIKTIVE SALGSKOSTNADER",
      headline: "− 140 000 KR",
      sub: "UNNGÅ 70 000 KR SKJEVDELING",
      accent: TERRACOTTA_DEEP,
      bgTint: SITE_PALETTE.terracottaBg,
      headlineSize: 52,
    }),
    plaqueShareUtkjop: createEngravedPlaqueTexture({
      eyebrow: "UTKJØPSSUM (50 %)",
      headline: "1 230 000",
      sub: "KR TIL PARTNER",
      accent: EMERALD_DEEP,
      headlineSize: 58,
    }),
    plaqueShareBeholder: createEngravedPlaqueTexture({
      eyebrow: "DIN EIERANDEL (50 %)",
      headline: "1 230 000",
      sub: "KR NETTO I BOLIGEN",
      accent: SITE_PALETTE.pineDeep,
      headlineSize: 58,
    }),
    dossierFace: createDossierTexture({
      eyebrow: "STEG 4 · DOKUMENTAVGIFT VED BRUDD",
      title: "0 kr dokumentavgift",
      subtitle: "Fritak ved overtakelse mellom ektefeller og samboere",
      stampTop: "DOKUMENTAVGIFT",
      stampBottom: "0 KR FRITAK",
      accent: EMERALD_DEEP,
      seed: 146,
      drawTopBox: (ctx, x, y, w, h) => {
        ctx.strokeStyle = EMERALD_DEEP;
        ctx.lineWidth = 4;
        ctx.strokeRect(x + 42, y + 88, 170, 140);
        ctx.beginPath();
        ctx.moveTo(x + 26, y + 88);
        ctx.lineTo(x + 127, y + 32);
        ctx.lineTo(x + 228, y + 88);
        ctx.stroke();

        ctx.textAlign = "left";
        ctx.fillStyle = EMERALD_DEEP;
        ctx.font = `700 24px ${MONO_FONT}, monospace`;
        ctx.fillText("TINGLYSING AV NY EIERANDEL", x + 260, y + 84);
        ctx.fillStyle = INK_DEEP;
        ctx.font = `800 34px ${SANS_FONT}, Arial, sans-serif`;
        ctx.fillText("Normalt 0 kr ved samlivsbrudd", x + 260, y + 148);
        ctx.fillStyle = SITE_PALETTE.inkMuted;
        ctx.font = `600 24px ${SANS_FONT}, Arial, sans-serif`;
        ctx.fillText("Du slipper normalt 2,5 % avgift på halvparten.", x + 260, y + 200);
        void h;
        void w;
      },
      rows: [
        { label: "Ektefeller", value: "Normalt fullt fritak ved skilsmisse / skifte" },
        { label: "Samboere (botid)", value: "Fritak ved over 2 års felles folkeregistrert botid" },
        { label: "Samboere (barn)", value: "Fritak når dere har felles barn" },
        { label: "Besparelse (50 % av 6 mill.)", value: "0 kr avgift — spar 75 000 kr", highlight: true },
      ],
    }),
    brassSeal: createBrassSealTexture({
      topText: "SAMBOER · EKTEFELLE",
      centerText: "0 KR",
      bottomText: "DOKUMENTAVGIFT",
      centerColor: EMERALD_DEEP,
    }),
  };

  return cached;
}
