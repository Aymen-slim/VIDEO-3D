import { loadFont as loadJost } from "@remotion/google-fonts/Jost";

const jost = loadJost("normal", {
  weights: ["400", "500", "600", "700"],
  subsets: ["latin", "latin-ext"],
});

export const ISO_FONT = jost.fontFamily;

/**
 * Isometric Infographic Color Legend (styles/iso-infographic/STYLE.md §3)
 * Strict 1-hue-per-meaning rule — never reused for another concept.
 */
export const ISO_COLORS = {
  // Paper & Ink
  bgPaper: "#F4EFE6",
  cardPaper: "#FBF6EC",
  ink: "#1C232B",
  inkSoft: "#4B525A",
  gridDot: "rgba(28, 35, 43, 0.13)",
  shadow: "rgba(28, 35, 43, 0.14)",

  // Reserved Subject Hue (never reused)
  coral: "#D96543", // Tracked Client Lead ("1 CLIENT")

  // Architectural & System Meanings
  teal: "#1F6E7A", // Custom Engineering & Speed (< 1.2s)
  tealBright: "#2D8E9D", // Speed bar / active node
  olive: "#4A8B64", // Google SEO, Meta Pixel & WhatsApp Growth
  ochre: "#D49B35", // Investment & Revenue (DT)
  clay: "#A95A52", // Cheap 500 DT friction / bottleneck
  sand: "#E6DAC5", // Floating diorama board / plinth
  sandWarm: "#EFE6D5", // Neutral plate
  strataBase: "#6B5D4D", // Plinth base depth
  mutedGrey: "#B8B2A6", // Neutral hardware / greyed props
} as const;

export const ISO_VIDEO = {
  width: 1080,
  height: 1920,
  fps: 60,
  safeX: 72,
  bottomSubtitleClearPx: 265,
} as const;

export interface TunisiaWebProps {
  brandName: string;
  startingPrice: string;
  ctaText: string;
  ctaSubtext: string;
  showSubtitles: boolean;
}

export const DEFAULT_TUNISIA_WEB_PROPS: TunisiaWebProps = {
  brandName: "STUDIO WEB TN",
  startingPrice: "2 000 DT",
  ctaText: "DEMANDER UN DEVIS GRATUIT",
  ctaSubtext: "Réponse sous 24h · WhatsApp & Appel",
  showSubtitles: true,
};
