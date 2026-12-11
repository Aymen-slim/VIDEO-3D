import { loadFont as loadSourceSerif } from "@remotion/google-fonts/SourceSerif4";
import { loadFont as loadAlbertSans } from "@remotion/google-fonts/AlbertSans";

const serif = loadSourceSerif("normal", {
  weights: ["500", "600", "700"],
  subsets: ["latin", "latin-ext"],
});

const sans = loadAlbertSans("normal", {
  weights: ["500", "600", "700", "800"],
  subsets: ["latin", "latin-ext"],
});

export const SERIF_FONT = serif.fontFamily;
export const SANS_FONT = sans.fontFamily;
