import { Easing, interpolate } from "remotion";
import { TimelineData } from "../theme";

/**
 * Deterministic Kinetic Grammar from motion-doctrine + cut-the-curve + seam-craft:
 *
 * Vector Ledger for Mellomfinansiering66s (11 screens, <=4 s each, ~43 s total):
 *   Screens 1-9   : cut-the-curve LEFT   (default film current across the 7 split beats)
 *   Screen 9->10  : zoom-through PUSH    (Z d(scale)/dt > 0 -> dive into live calculator phone)
 *   Screen 10->11 : inverse-zoom PULL    (Z d(scale)/dt < 0 -> payoff End Card arrival)
 */

export type SeamType = "cut-left" | "zoom-push" | "inverse-zoom-pull";

export interface SeamSpec {
  between: [number, number];
  type: SeamType;
  exitFrames: number;
  entryFrames: number;
}

export const MELLOM_SEAMS: SeamSpec[] = [
  { between: [0, 1], type: "cut-left", exitFrames: 10, entryFrames: 15 },
  { between: [1, 2], type: "cut-left", exitFrames: 10, entryFrames: 15 },
  { between: [2, 3], type: "cut-left", exitFrames: 10, entryFrames: 15 },
  { between: [3, 4], type: "cut-left", exitFrames: 10, entryFrames: 15 },
  { between: [4, 5], type: "cut-left", exitFrames: 10, entryFrames: 15 },
  { between: [5, 6], type: "cut-left", exitFrames: 10, entryFrames: 15 },
  { between: [6, 7], type: "cut-left", exitFrames: 10, entryFrames: 15 },
  { between: [7, 8], type: "cut-left", exitFrames: 10, entryFrames: 15 },
  { between: [8, 9], type: "zoom-push", exitFrames: 12, entryFrames: 24 },
  { between: [9, 10], type: "inverse-zoom-pull", exitFrames: 12, entryFrames: 26 },
];

export const POWER3_IN = Easing.bezier(0.55, 0.055, 0.675, 0.19);
export const POWER4_IN = Easing.bezier(0.7, 0, 0.84, 0);
export const POWER4_OUT = Easing.bezier(0.16, 1, 0.3, 1);
export const EXPO_OUT = Easing.bezier(0.16, 1, 0.3, 1);

export interface SeamStyle {
  transform: string;
  filter: string;
  opacity: number;
}

/**
 * Computes continuous velocity-matched CSS transform + optical blur on the stage wrapper
 * across every scene boundary without ever touching an unpainted background (opaque #EDF0E7 guard).
 */
export function getSeamTransform(frame: number, timeline: TimelineData): SeamStyle {
  let sceneIdx = 0;
  for (let i = 0; i < timeline.scenes.length; i++) {
    if (frame >= timeline.scenes[i].startFrame) {
      sceneIdx = i;
    }
  }
  const sc = timeline.scenes[sceneIdx];
  const localFrame = frame - sc.startFrame;
  const remFrames = sc.endFrame - frame;

  let tx = 0;
  let scale = 1;
  let blurPx = 0;
  let opacity = 1;

  // 1. Entry seam (first N frames of scenes 1..6)
  if (sceneIdx > 0) {
    const seam = MELLOM_SEAMS[sceneIdx - 1];
    if (localFrame < seam.entryFrames) {
      const t = Math.max(0, Math.min(1, localFrame / seam.entryFrames));
      if (seam.type === "cut-left") {
        // Mirrored back half of power4 curve: picks up at +115px mid-flight -> 0
        const eased = POWER4_OUT(t);
        tx = (1 - eased) * 115;
        blurPx = (1 - eased) * 4.5;
        opacity = 0.42 + 0.58 * eased;
      } else if (seam.type === "zoom-push") {
        // Forward Z push entry: 0.78 -> 1.0 (d(scale)/dt > 0 matches exit!)
        const eased = EXPO_OUT(t);
        scale = 0.78 + 0.22 * eased;
        blurPx = (1 - eased) * 10;
        opacity = 0.22 + 0.78 * eased;
      } else {
        // Inverse Zoom-Through PULL arrival: arrives oversized 1.22 -> 1.0 (d(scale)/dt < 0!)
        const eased = EXPO_OUT(t);
        scale = 1.22 - 0.22 * eased;
        blurPx = (1 - eased) * 11;
        opacity = 0.22 + 0.78 * eased;
      }
    }
  }

  // 2. Exit seam (last N frames of scenes 0..5)
  if (sceneIdx < MELLOM_SEAMS.length) {
    const seam = MELLOM_SEAMS[sceneIdx];
    if (remFrames <= seam.exitFrames) {
      const t = Math.max(0, Math.min(1, 1 - remFrames / seam.exitFrames));
      if (seam.type === "cut-left") {
        // Exit accelerates LEFTWARD (0 -> -115px) on power4.in, fading cleanly right at cut
        const eased = POWER4_IN(t);
        tx = -115 * eased;
        blurPx = Math.max(blurPx, 4.5 * eased);
        opacity = Math.min(opacity, Math.max(0.28, 1 - 0.72 * eased));
      } else if (seam.type === "zoom-push") {
        // Forward Z push exit: 1.0 -> 1.18 (d(scale)/dt > 0), linear opacity to 0.20 per cut-the-curve!
        const eased = POWER3_IN(t);
        scale = 1 + 0.18 * eased;
        blurPx = Math.max(blurPx, 10 * eased);
        opacity = Math.min(opacity, 1 - 0.8 * t);
      } else {
        // Inverse Zoom-Through pull exit: 1.0 -> 0.82 (d(scale)/dt < 0)
        const eased = POWER3_IN(t);
        scale = 1 - 0.18 * eased;
        blurPx = Math.max(blurPx, 11 * eased);
        opacity = Math.min(opacity, 1 - 0.8 * t);
      }
    }
  }

  return {
    transform: `translate3d(${tx.toFixed(2)}px, 0, 0) scale(${scale.toFixed(4)})`,
    filter: blurPx > 0.15 ? `blur(${blurPx.toFixed(2)}px)` : "none",
    opacity,
  };
}

/**
 * cut-the-curve §6 Waterfall Entry (in-scene arrival cascade):
 * Binary 0 -> 1 snap at trigger frame + crisp power4.out vertical settle (zero fade fighting the snap!).
 */
export function waterfallEntry(
  localFrame: number,
  delayFrames: number,
  offsetY = 46,
  durFrames = 11
): { opacity: number; translateY: number } {
  if (localFrame < delayFrames) {
    return { opacity: 0, translateY: offsetY };
  }
  const t = Math.max(0, Math.min(1, (localFrame - delayFrames) / Math.max(1, durFrames)));
  const eased = POWER4_OUT(t);
  return {
    opacity: 1,
    translateY: (1 - eased) * offsetY,
  };
}

/**
 * cut-the-curve §7 Nudge Curve (three-phase 20% ramp-in / 18% linear burst / 62% decaying tail):
 * Produces organic slow-fast-slow spatial transitions without smacking to a stop.
 */
export function nudgeCurve(tRaw: number): number {
  const t = Math.max(0, Math.min(1, tRaw));
  if (t <= 0.2) {
    const u = t / 0.2;
    return 0.1 * (u * u * u);
  }
  if (t <= 0.38) {
    const u = (t - 0.2) / 0.18;
    return 0.1 + 0.65 * u;
  }
  const u = (t - 0.38) / 0.62;
  const tailEased = 1 - Math.pow(1 - u, 4);
  return 0.75 + 0.25 * tailEased;
}

/**
 * Utility interpolation using cut-the-curve power4.out without re-importing Remotion boilerplate.
 */
export function snappyProgress(frame: number, startF: number, endF: number): number {
  return interpolate(frame, [startF, endF], [0, 1], {
    easing: POWER4_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
}
