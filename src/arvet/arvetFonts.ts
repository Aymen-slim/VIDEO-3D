import { loadFont as loadIbmPlexMono } from "@remotion/google-fonts/IBMPlexMono";
import { SANS_FONT, SERIF_FONT } from "../tax/taxFonts";

const mono = loadIbmPlexMono("normal", {
  weights: ["500", "600", "700"],
  subsets: ["latin", "latin-ext"],
});

/**
 * Architectural Editorial Type Triad for ArvetBolig58s:
 *  - Display Serif: Source Serif 4 (Norwegian headlines & legal titles)
 *  - UI / Body:     Albert Sans (high-legibility tabular numbers & captions)
 *  - Archival Mono: IBM Plex Mono (timestamps, NOK axis ticks, § citations, telemetry codes)
 */
export const MONO_FONT = mono.fontFamily;
export { SANS_FONT, SERIF_FONT };
