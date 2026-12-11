import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadJetBrainsMono } from "@remotion/google-fonts/JetBrainsMono";

const inter = loadInter("normal", {
  weights: ["400", "500", "600", "700", "800"],
  subsets: ["latin", "latin-ext"],
});

const jbMono = loadJetBrainsMono("normal", {
  weights: ["500", "600", "700"],
  subsets: ["latin", "latin-ext"],
});

export const MELLOM_SANS = inter.fontFamily;
export const MELLOM_MONO = jbMono.fontFamily;
