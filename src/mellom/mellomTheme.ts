import React, { createContext, useContext } from "react";
import type { TimelineData, TimelineScene, TimelineWord } from "../theme";

export interface MellomThemePalette {
  readonly id: "dark-neon" | "vurderboligen-site";

  // Obsidian / Pine stage & surface ladder
  readonly void: string;
  readonly voidSoft: string;
  readonly surface1: string;
  readonly surface2: string;
  readonly surface3: string;
  readonly borderLight: string;
  readonly borderHairline: string;

  // Sky, horizon & foliage depth ladder
  readonly skyTop: string;
  readonly skyMid: string;
  readonly skyHorizon: string;
  readonly skyGlow: string;
  readonly ridgeFar: string;
  readonly ridgeNear: string;
  readonly tree1: string;
  readonly tree2: string;
  readonly tree3: string;

  // Architectural building & street ladder
  readonly archDark: string;
  readonly archMid: string;
  readonly archLight: string;
  readonly archBright: string;
  readonly roofTop: string;
  readonly roofBot: string;
  readonly sidingTop: string;
  readonly sidingMid: string;
  readonly sidingBot: string;
  readonly sidingLine: string;
  readonly garageTop: string;
  readonly garageMid: string;
  readonly garageBot: string;
  readonly fascia: string;
  readonly asphalt: string;
  readonly asphaltTop: string;
  readonly asphaltMid: string;
  readonly sidewalk: string;
  readonly sidewalkTop: string;
  readonly sidewalkBot: string;

  // Brand energy accent (#1FD18B for dark-neon, vurderboligen.no #147A53 / #43B581 / #C3DEC9 for site)
  readonly accent: string;
  readonly accentCore: string;
  readonly accentDim: string;
  readonly accentBorder: string;
  readonly accentGlow: string;
  readonly accentBeamCore: string;

  // Problem / stresstest warning accent
  readonly warn: string;
  readonly warnInk: string;
  readonly warnBg: string;
  readonly warnBorder: string;

  // Warm tungsten / Nordic brass practical accents & wood desk
  readonly tungsten: string;
  readonly tungstenWarm: string;
  readonly woodDark: string;
  readonly woodMid: string;
  readonly woodLight: string;

  // Device, office wall, badge & button surfaces
  readonly stageRadialBg: string;
  readonly hqRadialBg: string;
  readonly ipadBg: string;
  readonly ipadBezel: string;
  readonly cardActiveBg: string;
  readonly cardNeutralBg: string;
  readonly wallBg: string;
  readonly paperBg: string;
  readonly paperInk: string;
  readonly paperHeaderBg: string;
  readonly paperNoteBg: string;
  readonly vBadgeBg: string;
  readonly vBadgeBorder: string;
  readonly vBadgeText: string;
  readonly ctaButtonBg: string;
  readonly ctaButtonText: string;
  readonly vanBody: string;
  readonly vanStripe: string;
  readonly vanText: string;
  readonly slicerRightRoof: string;
  readonly slicerRightWall: string;
  readonly slicerFloorTop: string;
  readonly slicerFloorMid: string;

  // Typography & caption selection box
  readonly textPrimary: string;
  readonly textSecondary: string;
  readonly textMuted: string;
  readonly captionBoxBlue: string;
  readonly captionBoxRgb: string;
  readonly captionHandleFill: string;
  readonly scrimRgb: string;
}

/**
 * Palette 1 — Monochrome Dark-Mode Architectural Systems (@HYPERSKALERS DNA)
 * with #1FD18B as the single high-energy brand accent.
 */
export const MELLOM_PALETTE: MellomThemePalette = {
  id: "dark-neon",

  void: "#08090B",
  voidSoft: "#0F1115",
  surface1: "#16181D",
  surface2: "#20232B",
  surface3: "#2E323C",
  borderLight: "rgba(255, 255, 255, 0.09)",
  borderHairline: "rgba(255, 255, 255, 0.045)",

  skyTop: "#07080A",
  skyMid: "#0E1015",
  skyHorizon: "#191C23",
  skyGlow: "#262A33",
  ridgeFar: "#14161C",
  ridgeNear: "#1A1D24",
  tree1: "#1B1E25",
  tree2: "#21252D",
  tree3: "#252932",

  archDark: "#1B1D22",
  archMid: "#474B55",
  archLight: "#8E94A0",
  archBright: "#D6DAE0",
  roofTop: "#3C404B",
  roofBot: "#20232B",
  sidingTop: "#353942",
  sidingMid: "#525763",
  sidingBot: "#434752",
  sidingLine: "#2E323C",
  garageTop: "#D3D7DF",
  garageMid: "#B8BDC7",
  garageBot: "#9DA3AF",
  fascia: "#9DA3AF",
  asphalt: "#131519",
  asphaltTop: "#1B1E25",
  asphaltMid: "#0F1116",
  sidewalk: "#282B33",
  sidewalkTop: "#636873",
  sidewalkBot: "#4C505B",

  accent: "#1FD18B",
  accentCore: "#8BF5C9",
  accentDim: "rgba(31, 209, 139, 0.16)",
  accentBorder: "rgba(31, 209, 139, 0.58)",
  accentGlow: "rgba(31, 209, 139, 0.35)",
  accentBeamCore: "#E6FFF4",

  warn: "#E06C56",
  warnInk: "#E06C56",
  warnBg: "rgba(224, 108, 86, 0.16)",
  warnBorder: "rgba(224, 108, 86, 0.55)",

  tungsten: "#E8DAB2",
  tungstenWarm: "#F4DFB0",
  woodDark: "#1E1611",
  woodMid: "#36271D",
  woodLight: "#5B4230",

  stageRadialBg: "radial-gradient(ellipse 85% 60% at 50% 42%, #232732 0%, #101218 58%, #07080B 100%)",
  hqRadialBg: "radial-gradient(ellipse 90% 65% at 50% 48%, #1E222B 0%, #0D0F14 66%, #07080A 100%)",
  ipadBg: "linear-gradient(155deg, #13151B 0%, #0B0C10 60%, #0E1015 100%)",
  ipadBezel: "#2E323D",
  cardActiveBg: "linear-gradient(160deg, #162B22 0%, #0F1C17 100%)",
  cardNeutralBg: "linear-gradient(160deg, #1B1E26 0%, #14161C 100%)",
  wallBg: "linear-gradient(180deg, #16181E 0%, #2B2F38 35%, #23262E 68%, #15171C 100%)",
  paperBg: "linear-gradient(180deg, #F4F5F7 0%, #E7E9ED 100%)",
  paperInk: "#15171A",
  paperHeaderBg: "#D8DCE2",
  paperNoteBg: "#E2E5EB",
  vBadgeBg: "linear-gradient(150deg, #12171A 0%, #07090B 100%)",
  vBadgeBorder: "#1FD18B",
  vBadgeText: "#1FD18B",
  ctaButtonBg: "linear-gradient(90deg, #1FD18B 0%, #3BE29F 100%)",
  ctaButtonText: "#05140D",
  vanBody: "#E8ECF2",
  vanStripe: "#1FD18B",
  vanText: "#15171D",
  slicerRightRoof: "#1A2C25",
  slicerRightWall: "rgba(31, 209, 139, 0.24)",
  slicerFloorTop: "#262A34",
  slicerFloorMid: "#15181F",

  textPrimary: "#FFFFFF",
  textSecondary: "#B4BBC4",
  textMuted: "#6E7279",
  captionBoxBlue: "#4C82F7",
  captionBoxRgb: "76, 130, 247",
  captionHandleFill: "#FFFFFF",
  scrimRgb: "7,8,10",
};

/**
 * Palette 2 — Official VurderBoligen.no Site Brand Palette
 * Extracted live from https://vurderboligen.no/verktoy/mellomfinansiering & SITE_PALETTE:
 * Deep Forest Pine (#0F3D2E / #0F291E), Brand Logo Emerald (#147A53),
 * Olive-Sage CTA (#B8C49E), Soft Mint-Sage (#C3DEC9 / #DCE2D4 / #EDF0E7),
 * Nordic Brass (#E5C169 / #FEF6E2), and Terracotta Alert (#B85A3F / #D97559).
 */
export const MELLOM_SITE_PALETTE: MellomThemePalette = {
  id: "vurderboligen-site",

  void: "#08140F",
  voidSoft: "#0F241B",
  surface1: "#112920",
  surface2: "#18372B",
  surface3: "#284B3D",
  borderLight: "rgba(220, 226, 212, 0.14)",
  borderHairline: "rgba(220, 226, 212, 0.065)",

  skyTop: "#08140F",
  skyMid: "#0E221A",
  skyHorizon: "#163327",
  skyGlow: "#23493A",
  ridgeFar: "#0D1E17",
  ridgeNear: "#132A20",
  tree1: "#122B21",
  tree2: "#19392C",
  tree3: "#214637",

  archDark: "#13241D",
  archMid: "#43544E",
  archLight: "#9EB6AA",
  archBright: "#DCE2D4",
  roofTop: "#2B3F36",
  roofBot: "#15241E",
  sidingTop: "#3B4F46",
  sidingMid: "#5D726A",
  sidingBot: "#4B5F57",
  sidingLine: "#31423B",
  garageTop: "#EDF0E7",
  garageMid: "#DCE2D4",
  garageBot: "#C4CEBA",
  fascia: "#DCE2D4",
  asphalt: "#0E1A15",
  asphaltTop: "#14241E",
  asphaltMid: "#0B1611",
  sidewalk: "#2A3B33",
  sidewalkTop: "#6D8076",
  sidewalkBot: "#4E6057",

  accent: "#3AA67A",
  accentCore: "#C3DEC9",
  accentDim: "rgba(20, 122, 83, 0.28)",
  accentBorder: "rgba(184, 196, 158, 0.65)",
  accentGlow: "rgba(20, 122, 83, 0.45)",
  accentBeamCore: "#EDF0E7",

  warn: "#D97559",
  warnInk: "#B85A3F",
  warnBg: "rgba(184, 90, 63, 0.22)",
  warnBorder: "rgba(217, 117, 89, 0.62)",

  tungsten: "#E5C169",
  tungstenWarm: "#FEF6E2",
  woodDark: "#211912",
  woodMid: "#3E2F21",
  woodLight: "#6B5239",

  stageRadialBg: "radial-gradient(ellipse 85% 60% at 50% 42%, #1C3D2F 0%, #0F261D 58%, #08140F 100%)",
  hqRadialBg: "radial-gradient(ellipse 90% 65% at 50% 48%, #1A3A2D 0%, #0E231B 66%, #08140F 100%)",
  ipadBg: "linear-gradient(155deg, #112B20 0%, #0A1B14 60%, #0F291E 100%)",
  ipadBezel: "#3B5247",
  cardActiveBg: "linear-gradient(160deg, #144A34 0%, #0F3526 100%)",
  cardNeutralBg: "linear-gradient(160deg, #153126 0%, #0F241C 100%)",
  wallBg: "linear-gradient(180deg, #0E211A 0%, #1E382D 35%, #172E24 68%, #0E1E17 100%)",
  paperBg: "linear-gradient(180deg, #F8FAF9 0%, #EDF0E7 100%)",
  paperInk: "#0F291E",
  paperHeaderBg: "#DCE2D4",
  paperNoteBg: "#E6F2EC",
  vBadgeBg: "linear-gradient(150deg, #147A53 0%, #0F3D2E 100%)",
  vBadgeBorder: "#B8C49E",
  vBadgeText: "#F4F5F0",
  ctaButtonBg: "linear-gradient(90deg, #B8C49E 0%, #C5D0AF 100%)",
  ctaButtonText: "#0F291E",
  vanBody: "#F4F5F0",
  vanStripe: "#147A53",
  vanText: "#0F3D2E",
  slicerRightRoof: "#144A34",
  slicerRightWall: "rgba(20, 122, 83, 0.34)",
  slicerFloorTop: "#1E3B2F",
  slicerFloorMid: "#11241C",

  textPrimary: "#F8FAF9",
  textSecondary: "#C3DEC9",
  textMuted: "#7E9489",
  captionBoxBlue: "#B8C49E",
  captionBoxRgb: "184, 196, 158",
  captionHandleFill: "#EDF0E7",
  scrimRgb: "8,20,15",
};

const MellomThemeContext = createContext<MellomThemePalette>(MELLOM_PALETTE);

export const MellomThemeProvider: React.FC<{
  theme: MellomThemePalette;
  children: React.ReactNode;
}> = ({ theme, children }) =>
  React.createElement(MellomThemeContext.Provider, { value: theme }, children);

export const useMellomTheme = (): MellomThemePalette => useContext(MellomThemeContext);

export interface MellomWord extends TimelineWord {
  highlightBox?: boolean;
}

export interface MellomScene extends Omit<TimelineScene, "words"> {
  words: MellomWord[];
}

export interface MellomTimeline extends Omit<TimelineData, "scenes"> {
  scenes: MellomScene[];
}

export const easeOutExpo = (t: number): number => {
  const u = Math.max(0, Math.min(1, t));
  return u >= 1 ? 1 : 1 - Math.pow(2, -10 * u);
};

export const easeInOutQuart = (t: number): number => {
  const u = Math.max(0, Math.min(1, t));
  return u < 0.5 ? 8 * u * u * u * u : 1 - Math.pow(-2 * u + 2, 4) / 2;
};

export const easeOutBack = (t: number, s = 1.3): number => {
  const u = Math.max(0, Math.min(1, t)) - 1;
  return 1 + u * u * ((s + 1) * u + s);
};
