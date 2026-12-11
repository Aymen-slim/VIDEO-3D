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

export interface Arvet15Textures {
  keyTag: THREE.CanvasTexture;
  plaqueHook: THREE.CanvasTexture;
  checklistBackplane: THREE.CanvasTexture;
  plaqueChecklist: THREE.CanvasTexture;
  ruleTablets: THREE.CanvasTexture[];
  dossierFace: THREE.CanvasTexture;
  brassSeal: THREE.CanvasTexture;
  taxFreeBackplane: THREE.CanvasTexture;
  plaqueMarkedsverdi: THREE.CanvasTexture;
  plaqueGevinstskatt0: THREE.CanvasTexture;
  deductionsBackplane: THREE.CanvasTexture;
  plaqueFradrag: THREE.CanvasTexture;
  plaqueArvinger: THREE.CanvasTexture[];
}

let cached: Arvet15Textures | null = null;

export function getArvet15Textures(): Arvet15Textures {
  if (cached) return cached;

  cached = {
    keyTag: createKeyTagTexture({
      topText: "ARVET BOLIG · NO",
      headline: "3 SØSKEN",
      bottomText: "FELLES OPPGJØR",
    }),
    plaqueHook: createEngravedPlaqueTexture({
      eyebrow: "ARVET BOLIG · SØSKEN",
      headline: "FELLES SALG",
      sub: "SJEKK DETTE FØRST",
      accent: EMERALD_DEEP,
    }),
    checklistBackplane: createBackplaneTexture({
      eyebrow: "ARVET BOLIG · FØR SALG",
      title: "3 ting søsken må sjekke før boligen legges ut",
      seed: 152,
      drawBody: (ctx, w) => {
        const cols = [
          { x: 140, title: "1. INNGANGSVERDI", sub: "Markedsverdi ved dødsfall", accent: EMERALD_DEEP },
          { x: 520, title: "2. FRADRAG", sub: "Takst, rydding, styling, megler", accent: TERRACOTTA_DEEP },
          { x: 900, title: "3. NETTO DELING", sub: "Lik utbetaling per arving", accent: SITE_PALETTE.pineDeep },
        ];
        for (const col of cols) {
          ctx.fillStyle = SITE_PALETTE.sageLight;
          ctx.fillRect(col.x, 190, 360, 128);
          ctx.strokeStyle = col.accent;
          ctx.lineWidth = 3;
          ctx.strokeRect(col.x, 190, 360, 128);
          ctx.textAlign = "left";
          ctx.fillStyle = col.accent;
          ctx.font = `800 24px ${MONO_FONT}, monospace`;
          ctx.fillText(col.title, col.x + 20, 240);
          ctx.fillStyle = INK_DEEP;
          ctx.font = `600 22px ${SANS_FONT}, Arial, sans-serif`;
          ctx.fillText(col.sub, col.x + 20, 286);
        }
        ctx.strokeStyle = SITE_PALETTE.gridline;
        ctx.lineWidth = 2;
        for (const y of [420, 560, 700]) {
          ctx.beginPath();
          ctx.moveTo(60, y);
          ctx.lineTo(w - 60, y);
          ctx.stroke();
        }
      },
    }),
    plaqueChecklist: createEngravedPlaqueTexture({
      eyebrow: "SJEKKLISTE FØR SALG",
      headline: "3 PUNKTER",
      sub: "UNNGÅ SKATTEFELLEN",
      accent: EMERALD_DEEP,
    }),
    ruleTablets: [
      createRuleTabletTexture({
        eyebrow: "STEG 1 · VERDI",
        value: "§ 9-7",
        footer: "INNGANGSVERDI",
        accent: SITE_PALETTE.logoEmerald,
      }),
      createRuleTabletTexture({
        eyebrow: "STEG 2 · UTGIFTER",
        value: "− FRADRAG",
        footer: "FØR FORDELING",
        accent: SITE_PALETTE.terracotta,
      }),
      createRuleTabletTexture({
        eyebrow: "STEG 3 · OPPGJØR",
        value: "NETTO",
        footer: "PER ARVING",
        accent: SITE_PALETTE.pineDeep,
      }),
    ],
    dossierFace: createDossierTexture({
      eyebrow: "SKATTELOVEN § 9-7 · DØDSBO",
      title: "Inngangsverdi ved arv",
      subtitle: "Avgjørende for om salget blir skattefritt for søsken",
      stampTop: "VERDI FASTSATT",
      stampBottom: "MARKEDSVERDI",
      accent: EMERALD_DEEP,
      seed: 153,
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
        ctx.fillText("SKRIFTLIG VERDIVURDERING", x + 260, y + 84);
        ctx.fillStyle = INK_DEEP;
        ctx.font = `800 40px ${SANS_FONT}, Arial, sans-serif`;
        ctx.fillText("Markedsverdi ved dødsfall", x + 260, y + 148);
        ctx.fillStyle = SITE_PALETTE.inkMuted;
        ctx.font = `600 24px ${SANS_FONT}, Arial, sans-serif`;
        ctx.fillText("Dokumenterer inngangsverdi overfor Skatteetaten.", x + 260, y + 200);
        void h;
      },
      rows: [
        { label: "Vilkår", value: "Avdøde kunne solgt boligen skattefritt" },
        { label: "Inngangsverdi", value: "Settes til markedsverdien ved dødsfallet", highlight: false },
        { label: "Gevinstskatt", value: "0 kr hvis dere selger raskt", highlight: false },
        { label: "Fordeling mellom søsken", value: "Etter fradrag for takst, rydding, styling & megler", highlight: true },
      ],
    }),
    brassSeal: createBrassSealTexture({
      topText: "INNGANGSVERDI",
      centerText: "0 % SKATT",
      bottomText: "VED DØDSFALL",
      centerColor: EMERALD_DEEP,
    }),
    taxFreeBackplane: createBackplaneTexture({
      eyebrow: "SKATTELOVEN § 9-7 · RASKT SALG",
      title: "Inngangsverdi = markedsverdi ved dødsfallet",
      footer: "SLIPPER NORMALT GEVINSTSKATT NÅR AVDØDE KUNNE SOLGT SKATTEFRITT",
      footerColor: EMERALD_DEEP,
      seed: 154,
      drawBody: (ctx, w) => {
        const ticks = [
          { label: "Markedsverdi (100 %)", y: 245, em: true },
          { label: "50 %", y: 470 },
          { label: "0 kr gevinstskatt", y: 695, em: true },
        ];
        for (const tk of ticks) {
          ctx.strokeStyle = tk.em ? EMERALD_DEEP : SITE_PALETTE.sageMid;
          ctx.lineWidth = tk.em ? 3.5 : 2;
          ctx.beginPath();
          ctx.moveTo(300, tk.y);
          ctx.lineTo(w - 60, tk.y);
          ctx.stroke();

          ctx.textAlign = "right";
          ctx.fillStyle = tk.em ? EMERALD_DEEP : SITE_PALETTE.inkCharcoal;
          ctx.font = tk.em
            ? `700 22px ${MONO_FONT}, monospace`
            : `600 21px ${MONO_FONT}, monospace`;
          ctx.fillText(tk.label, 282, tk.y + 8);
        }
      },
    }),
    plaqueMarkedsverdi: createEngravedPlaqueTexture({
      eyebrow: "INNGANGSVERDI",
      headline: "MARKEDSVERDI",
      sub: "VED DØDSFALLET",
      accent: EMERALD_DEEP,
      headlineSize: 54,
    }),
    plaqueGevinstskatt0: createEngravedPlaqueTexture({
      eyebrow: "VED RASKT SALG",
      headline: "0 KR SKATT",
      sub: "INGEN GEVINSTSKATT",
      accent: EMERALD_DEEP,
      headlineSize: 64,
    }),
    deductionsBackplane: createBackplaneTexture({
      eyebrow: "OPPGJØR FØR FORDELING",
      title: "Trekk fra utgifter før overskuddet deles",
      seed: 155,
      drawBody: (ctx, w) => {
        ctx.fillStyle = SITE_PALETTE.terracottaBg;
        ctx.fillRect(60, 184, w - 120, 92);
        ctx.strokeStyle = TERRACOTTA_DEEP;
        ctx.lineWidth = 3;
        ctx.strokeRect(60, 184, w - 120, 92);
        ctx.textAlign = "center";
        ctx.fillStyle = TERRACOTTA_DEEP;
        ctx.font = `800 28px ${MONO_FONT}, monospace`;
        ctx.fillText("− TAKST  ·  − RYDDING  ·  − STYLING  ·  − MEGLER  =  NETTO TIL ARVINGENE", w / 2, 240);
      },
    }),
    plaqueFradrag: createEngravedPlaqueTexture({
      eyebrow: "TREKKES FRA FØRST",
      headline: "4 UTGIFTER",
      sub: "TAKST · RYDDING · STYLING · MEGLER",
      accent: TERRACOTTA_DEEP,
      bgTint: SITE_PALETTE.terracottaBg,
      headlineSize: 62,
    }),
    plaqueArvinger: [1, 2, 3].map((n) =>
      createEngravedPlaqueTexture({
        eyebrow: `ARVING ${n} AV 3`,
        headline: "1/3 NETTO",
        sub: "ETTER ALLE FRADRAG",
        accent: EMERALD_DEEP,
        headlineSize: 60,
      })
    ),
  };

  return cached;
}
