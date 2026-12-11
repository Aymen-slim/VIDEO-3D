/**
 * Studio Visual Direction & Nordic Twilight Color Palette
 * VurderBoligen.no 3D Motion-Design Promo (1080x1920, 60fps)
 */
export const PALETTE = {
  // Nordic twilight atmosphere
  bgVoid: "#0c1116",
  bgHorizon: "#16212b",
  bgSlate: "#141c24",
  fogColor: "#0e151c",

  // Natural & architectural materials
  lawnBase: "#233329",
  lawnDeep: "#18241d",
  timberClapboard: "#dfd8cb",
  timberShadow: "#c4bca9",
  timberTrim: "#f1ede4",
  slateRoof: "#1f262e",
  slateRoofHighlight: "#2c3642",
  stoneFoundation: "#4a5159",
  gravelDriveway: "#3c434a",
  asphaltRoad: "#1b2026",
  fenceWhite: "#e6e3dc",
  pineDark: "#1a2d23",
  pineMid: "#233b2e",
  pineTip: "#2c4939",

  // Emissive HDR accents (used with toneMapped={false} + emissiveIntensity > 1)
  windowWarm: "#ffd28a",
  windowGlow: "#ffbe63",
  emeraldLaser: "#34d399",
  emeraldBright: "#6ee7b7",
  emeraldDeep: "#059669",
  amberWarn: "#fbbf24",
  amberHot: "#f59e0b",
  redAlert: "#f87171",

  // UI & kinetic typography
  textPrimary: "#f8fafc",
  textSecondary: "#cbd5e1",
  textMuted: "#94a3b8",
  glassBg: "rgba(12, 17, 22, 0.78)",
  glassBorder: "rgba(148, 163, 184, 0.22)",
  captionBoxFill: "rgba(37, 99, 235, 0.38)",
  captionBoxBorder: "#60a5fa",
} as const;

export const SAFE_AREA = {
  width: 1080,
  height: 1920,
  marginX: 80,
  captionTopPercent: 11,
  bottomSafePx: 140,
} as const;

export interface TimelineWord {
  word: string;
  spoken: string;
  startMs: number;
  endMs: number;
  localStartFrame: number;
  localEndFrame: number;
  startFrame: number;
  endFrame: number;
}

export interface TimelineScene {
  id: string;
  index: number;
  sceneNumber: number;
  title: string;
  startFrame: number;
  durationFrames: number;
  endFrame: number;
  voFile: string;
  voLeadInFrames: number;
  voStartFrame: number;
  voDurationSec: number;
  voDurationFrames: number;
  text: string;
  words: TimelineWord[];
}

export interface SfxCue {
  file: string;
  frame: number;
  volume: number;
  label: string;
}

export interface TimelineData {
  fps: number;
  width: number;
  height: number;
  totalFrames: number;
  totalDurationSec: number;
  voice: string;
  bgmFile: string;
  scenes: TimelineScene[];
  sfxCues: SfxCue[];
}
