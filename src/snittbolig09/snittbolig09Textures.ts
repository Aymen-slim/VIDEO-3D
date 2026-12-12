import * as THREE from "three";
import {
  createBackplaneTexture,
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

export interface Snittbolig09Textures {
  keyTag: THREE.CanvasTexture;
  plaqueHook: THREE.CanvasTexture;
  spreadBackplane: THREE.CanvasTexture;
  plaqueDistrikt: THREE.CanvasTexture;
  plaqueStorby: THREE.CanvasTexture;
  plaqueSnitt: THREE.CanvasTexture;
  plaqueOslo: THREE.CanvasTexture;
  ytdBackplane: THREE.CanvasTexture;
  ytdBadge: THREE.CanvasTexture;
  plaqueYtd: THREE.CanvasTexture;
  ssbBackplane: THREE.CanvasTexture;
  ssbCrestBadge: THREE.CanvasTexture;
  plaque10YrStart: THREE.CanvasTexture;
  plaque10YrNow: THREE.CanvasTexture;
  vsBackplane: THREE.CanvasTexture;
  plaqueGenericAvg: THREE.CanvasTexture;
  plaqueYourHome: THREE.CanvasTexture;
  factorsBackplane: THREE.CanvasTexture;
  factorTablets: THREE.CanvasTexture[];
  factorsCrestBadge: THREE.CanvasTexture;
  plaqueFactors: THREE.CanvasTexture;
}

let cached: Snittbolig09Textures | null = null;

export function getSnittbolig09Textures(): Snittbolig09Textures {
  if (cached) return cached;

  cached = {
    keyTag: createKeyTagTexture({
      topText: "SNITTBOLIGEN · NORGE",
      headline: "4,86 MILL.",
      bottomText: "LANDSSNIT",
    }),
    plaqueHook: createEngravedPlaqueTexture({
      eyebrow: "BOLIGPRISER · NORGE",
      headline: "4,86 MILL. KR",
      sub: "GJENNOMSNITTSBOLIG",
      accent: EMERALD_DEEP,
      headlineSize: 56,
    }),
    spreadBackplane: createBackplaneTexture({
      eyebrow: "REGIONAL FORSKJELL · NORGE",
      title: "Enormt sprik fra sted til sted",
      footer: "DISTRIKT ~2,6M  ·  SNITT 4,86M  ·  OSLO ~6,8M+",
      footerColor: EMERALD_DEEP,
      seed: 902,
      drawBody: (ctx, w) => {
        const lines = [
          { label: "7,0 mill. kr", y: 218, highlight: false },
          { label: "4,86 mill. snitt", y: 375, highlight: true },
          { label: "2,6 mill. kr", y: 565, highlight: false },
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
            ? `800 23px ${MONO_FONT}, monospace`
            : `600 20px ${MONO_FONT}, monospace`;
          ctx.fillText(ln.label, 275, ln.y + 8);
        }
      },
    }),
    plaqueDistrikt: createEngravedPlaqueTexture({
      eyebrow: "DISTRIKT",
      headline: "~2,6 MILL.",
      sub: "LAVERE NIVÅ",
      accent: SITE_PALETTE.pineDark,
      headlineSize: 54,
    }),
    plaqueStorby: createEngravedPlaqueTexture({
      eyebrow: "BERGEN / TR.HEIM",
      headline: "~4,4 MILL.",
      sub: "STORBYNIVÅ",
      accent: SITE_PALETTE.pineDeep,
      headlineSize: 54,
    }),
    plaqueSnitt: createEngravedPlaqueTexture({
      eyebrow: "LANDSSNIT",
      headline: "4,86 MILL.",
      sub: "NORGE TOTALT",
      accent: EMERALD_DEEP,
      headlineSize: 54,
    }),
    plaqueOslo: createEngravedPlaqueTexture({
      eyebrow: "HOVEDSTAD",
      headline: "~6,8 MILL.+",
      sub: "OSLO-TOPPEN",
      accent: TERRACOTTA_DEEP,
      bgTint: SITE_PALETTE.terracottaBg,
      headlineSize: 52,
    }),
    ytdBackplane: createBackplaneTexture({
      eyebrow: "EIENDOM NORGE · FERSKE TALL",
      title: "Boligprisene har steget +2,4 % hittil i år",
      footer: "KILDE: EIENDOM NORGE · PRISUTVIKLING HITTIL I ÅR",
      footerColor: EMERALD_DEEP,
      seed: 903,
      drawBody: (ctx, w) => {
        const lines = [
          { label: "+3,0 %", y: 220, highlight: false },
          { label: "+2,4 % i år", y: 318, highlight: true },
          { label: "+1,2 %", y: 500, highlight: false },
          { label: "0,0 % basis", y: 700, highlight: false },
        ];
        for (const ln of lines) {
          ctx.strokeStyle = ln.highlight ? EMERALD_DEEP : SITE_PALETTE.sageMid;
          ctx.lineWidth = ln.highlight ? 4 : 2;
          if (ln.highlight) ctx.setLineDash([14, 8]);
          ctx.beginPath();
          ctx.moveTo(260, ln.y);
          ctx.lineTo(w - 64, ln.y);
          ctx.stroke();
          ctx.setLineDash([]);

          ctx.textAlign = "right";
          ctx.fillStyle = ln.highlight ? EMERALD_DEEP : SITE_PALETTE.inkCharcoal;
          ctx.font = ln.highlight
            ? `800 24px ${MONO_FONT}, monospace`
            : `600 21px ${MONO_FONT}, monospace`;
          ctx.fillText(ln.label, 240, ln.y + 8);
        }
      },
    }),
    ytdBadge: createEngravedPlaqueTexture({
      eyebrow: "EIENDOM NORGE",
      headline: "+2,4 %",
      sub: "HITTIL I ÅR",
      accent: EMERALD_DEEP,
      headlineSize: 64,
    }),
    plaqueYtd: createEngravedPlaqueTexture({
      eyebrow: "BOLIGPRISER I ÅR",
      headline: "+2,4 %",
      sub: "FERSKE TALL · EIENDOM NORGE",
      accent: EMERALD_DEEP,
      headlineSize: 62,
    }),
    ssbBackplane: createBackplaneTexture({
      eyebrow: "SSB · 10-ÅRS BOLIGPRISINDEKS",
      title: "Prisvekst på hele +45,1 % siste 10 år",
      footer: "KILDE: STATISTISK SENTRALBYRÅ (SSB) · 10 ÅR TILBAKE",
      footerColor: EMERALD_DEEP,
      seed: 904,
      drawBody: (ctx, w) => {
        const lines = [
          { label: "+45,1 %", y: 225, highlight: true },
          { label: "+30,0 %", y: 380, highlight: false },
          { label: "+15,0 %", y: 540, highlight: false },
          { label: "BASIS 0 %", y: 700, highlight: false },
        ];
        for (const ln of lines) {
          ctx.strokeStyle = ln.highlight ? EMERALD_DEEP : SITE_PALETTE.sageMid;
          ctx.lineWidth = ln.highlight ? 4 : 2;
          if (ln.highlight) ctx.setLineDash([14, 8]);
          ctx.beginPath();
          ctx.moveTo(255, ln.y);
          ctx.lineTo(w - 64, ln.y);
          ctx.stroke();
          ctx.setLineDash([]);

          ctx.textAlign = "right";
          ctx.fillStyle = ln.highlight ? EMERALD_DEEP : SITE_PALETTE.inkCharcoal;
          ctx.font = ln.highlight
            ? `800 24px ${MONO_FONT}, monospace`
            : `600 21px ${MONO_FONT}, monospace`;
          ctx.fillText(ln.label, 235, ln.y + 8);
        }
      },
    }),
    ssbCrestBadge: createEngravedPlaqueTexture({
      eyebrow: "SSB · 10 ÅR",
      headline: "+45,1 %",
      sub: "SAMLET PRISVEKST",
      accent: EMERALD_DEEP,
      headlineSize: 62,
    }),
    plaque10YrStart: createEngravedPlaqueTexture({
      eyebrow: "10 ÅR TILBAKE",
      headline: "BASIS 100",
      sub: "SSB PRISINDEKS",
      accent: SITE_PALETTE.pineDeep,
      headlineSize: 54,
    }),
    plaque10YrNow: createEngravedPlaqueTexture({
      eyebrow: "I DAG · SSB",
      headline: "+45,1 %",
      sub: "10-ÅRS PRISVEKST",
      accent: EMERALD_DEEP,
      headlineSize: 58,
    }),
    vsBackplane: createBackplaneTexture({
      eyebrow: "LANDSSNIT VS. DIN BOLIG",
      title: "Gjennomsnittet sier lite om din boligs verdi",
      footer: "LANDSSNIT 4,86 MILL. KR  ≠  REELL LOKAL MARKEDSVERDI",
      footerColor: EMERALD_DEEP,
      seed: 905,
      drawBody: (ctx, w) => {
        ctx.fillStyle = SITE_PALETTE.terracottaBg;
        ctx.fillRect(64, 190, 580, 96);
        ctx.strokeStyle = TERRACOTTA_DEEP;
        ctx.lineWidth = 3;
        ctx.strokeRect(64, 190, 580, 96);
        ctx.textAlign = "center";
        ctx.fillStyle = TERRACOTTA_DEEP;
        ctx.font = `800 26px ${MONO_FONT}, monospace`;
        ctx.fillText("SNITT NORGE: 4,86 MILL. KR", 354, 247);

        ctx.fillStyle = INK_DEEP;
        ctx.font = `800 44px ${MONO_FONT}, monospace`;
        ctx.fillText("≠", w / 2, 254);

        ctx.fillStyle = SITE_PALETTE.sageLight;
        ctx.fillRect(w - 644, 190, 580, 96);
        ctx.strokeStyle = EMERALD_DEEP;
        ctx.lineWidth = 3;
        ctx.strokeRect(w - 644, 190, 580, 96);
        ctx.fillStyle = EMERALD_DEEP;
        ctx.font = `800 26px ${MONO_FONT}, monospace`;
        ctx.fillText("DIN BOLIG: LOKALT MARKED", w - 354, 247);

        ctx.strokeStyle = SITE_PALETTE.gridline;
        ctx.lineWidth = 2;
        for (const y of [420, 560, 700]) {
          ctx.beginPath();
          ctx.moveTo(64, y);
          ctx.lineTo(w - 64, y);
          ctx.stroke();
        }
      },
    }),
    plaqueGenericAvg: createEngravedPlaqueTexture({
      eyebrow: "LANDSGJENNOMSNITT",
      headline: "4,86 MILL.",
      sub: "SIER LITE OM DIN BOLIG",
      accent: TERRACOTTA_DEEP,
      bgTint: SITE_PALETTE.terracottaBg,
      headlineSize: 54,
    }),
    plaqueYourHome: createEngravedPlaqueTexture({
      eyebrow: "AKKURAT DIN BOLIG",
      headline: "? KR",
      sub: "VERDI I DAGENS MARKED",
      accent: EMERALD_DEEP,
      headlineSize: 64,
    }),
    factorsBackplane: createBackplaneTexture({
      eyebrow: "VERDIFAKTORER · LOKALT MARKED",
      title: "Tre faktorer som kan utgjøre hundretusener",
      footer: "BELIGGENHET  ·  STANDARD  ·  LOKAL ETTERSPØRSEL",
      footerColor: EMERALD_DEEP,
      seed: 906,
      drawBody: (ctx, w) => {
        const cols = [
          { x: 64, title: "01 · BELIGGENHET", sub: "Sol, utsikt & nabolag", accent: SITE_PALETTE.pineDark },
          { x: 498, title: "02 · STANDARD", sub: "Bad, kjøkken & energi", accent: SITE_PALETTE.pineDeep },
          { x: 932, title: "03 · ETTERSPØRSEL", sub: "Lokal budrunde", accent: EMERALD_DEEP },
        ];
        for (const c of cols) {
          ctx.fillStyle = SITE_PALETTE.sageLight;
          ctx.fillRect(c.x, 190, 404, 120);
          ctx.strokeStyle = c.accent;
          ctx.lineWidth = 3;
          ctx.strokeRect(c.x, 190, 404, 120);
          ctx.textAlign = "left";
          ctx.fillStyle = c.accent;
          ctx.font = `800 22px ${MONO_FONT}, monospace`;
          ctx.fillText(c.title, c.x + 20, 240);
          ctx.fillStyle = INK_DEEP;
          ctx.font = `600 22px ${SANS_FONT}, Arial, sans-serif`;
          ctx.fillText(c.sub, c.x + 20, 284);
        }
        ctx.strokeStyle = SITE_PALETTE.gridline;
        ctx.lineWidth = 2;
        for (const y of [440, 580, 710]) {
          ctx.beginPath();
          ctx.moveTo(64, y);
          ctx.lineTo(w - 64, y);
          ctx.stroke();
        }
      },
    }),
    factorTablets: [
      createRuleTabletTexture({
        eyebrow: "1 · STED",
        value: "01",
        footer: "BELIGGENHET",
        accent: SITE_PALETTE.pineDark,
      }),
      createRuleTabletTexture({
        eyebrow: "2 · TILSTAND",
        value: "02",
        footer: "STANDARD",
        accent: SITE_PALETTE.pineDeep,
      }),
      createRuleTabletTexture({
        eyebrow: "3 · MARKED",
        value: "03",
        footer: "ETTERSPØRSEL",
        accent: SITE_PALETTE.logoEmerald,
      }),
    ],
    factorsCrestBadge: createEngravedPlaqueTexture({
      eyebrow: "PRISFORSKJELL",
      headline: "± HUNDRETUSENER",
      sub: "I SAMME OMRÅDE",
      accent: EMERALD_DEEP,
      headlineSize: 44,
    }),
    plaqueFactors: createEngravedPlaqueTexture({
      eyebrow: "LOKAL VERDIVURDERING",
      headline: "± HUNDRETUSENER",
      sub: "STYRER REELL SALGSPRIS",
      accent: EMERALD_DEEP,
      headlineSize: 44,
    }),
  };

  return cached;
}
