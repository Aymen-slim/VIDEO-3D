import { TIMELINE } from "./timeline.js";
import { createPastelAssets } from "./engine/pastel.js";
import { renderFrame } from "./engine/scenes.js";
import { drawPastelCaptions } from "./engine/captions.js";

const canvas = document.getElementById("stage");
const ctx = canvas.getContext("2d");

let cachedAssets = null;
let lastLabels = [];

function ensureSize() {
  const W = window.innerWidth || TIMELINE.width;
  const H = window.innerHeight || TIMELINE.height;
  if (canvas.width !== W || canvas.height !== H) {
    canvas.width = W;
    canvas.height = H;
  }
  return [W, H];
}

function buildCueEvents() {
  const s1 = TIMELINE.scenes[0];
  const s2 = TIMELINE.scenes[1];
  const s3 = TIMELINE.scenes[2];
  const s4 = TIMELINE.scenes[3];
  const s5 = TIMELINE.scenes[4];
  const s6 = TIMELINE.scenes[5];

  return [
    { t: s1.t0 + 0.15, type: "chalk", gain: 0.35, pan: -0.2 },
    { t: s1.t0 + s1.dur * 0.42, type: "smudge", gain: 0.72, pan: 0.15 },
    { t: s2.t0 + 0.08, type: "chalk", gain: 0.45, pan: 0.0 },
    { t: 13.85, type: "thump", gain: 0.78, pan: -0.35, pitch: 82 },
    { t: 24.55, type: "thump", gain: 0.78, pan: 0.0, pitch: 76 },
    { t: 25.85, type: "thump", gain: 0.68, pan: 0.35, pitch: 90 },
    // J-cut wet pastel linen wash starts 0.40s before Scene 3 VO
    { t: Math.max(0, s3.voStart - 0.40), type: "brush", gain: 0.68, pan: 0.1 },
    { t: s3.voStart + 1.25, type: "ding", gain: 0.50, pan: -0.25 },
    { t: s4.t0 + 0.10, type: "paper", gain: 0.65, pan: -0.15 },
    { t: s4.t0 + s4.dur * 0.18, type: "chalk", gain: 0.52, pan: -0.2 },
    // Brass/wood folio seal stamp + L-cut tail carrying warmth into Scene 5
    { t: s4.t0 + s4.dur * 0.36, type: "stamp", gain: 0.75, pan: 0.25 },
    { t: s5.voStart + s5.dur * 0.44, type: "tap", gain: 0.78, pan: 0.0 },
    { t: s6.t0 + 0.22, type: "bell", gain: 0.65, pan: 0.0 },
  ];
}

window.DUR = TIMELINE.totalSec;
window.EV = buildCueEvents();

window.render = (t) => {
  if (!cachedAssets) {
    cachedAssets = createPastelAssets(1993);
  }
  const [W, H] = ensureSize();
  const labels = renderFrame(ctx, cachedAssets, TIMELINE, W, H, t);
  drawPastelCaptions(ctx, W, H, t, TIMELINE.cues);
  lastLabels = labels;
};

window.TEXTS = (t) => {
  // Always ensure labels reflect current t when readcheck queries right after render(t)
  return lastLabels;
};

async function init() {
  ensureSize();
  cachedAssets = createPastelAssets(1993);
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }
  window.render(0);
  window.READY = true;
}

init();
