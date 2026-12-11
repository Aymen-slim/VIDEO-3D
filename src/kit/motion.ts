import { Easing, interpolate } from "remotion";
import type { TimelineData, TimelineScene } from "../theme";

export type SeamType = "cut-left" | "zoom-push" | "inverse-zoom-pull";

export interface SeamSpec {
  between: [number, number];
  type: SeamType;
  exitFrames: number;
  entryFrames: number;
}

export interface SeamStyle {
  transform: string;
  filter: string;
  opacity: number;
}

export interface ActiveSceneState {
  sceneIdx: number;
  scene: TimelineScene;
  localFrame: number;
  durationFrames: number;
  remainingFrames: number;
}

export const EASE_OUT = Easing.bezier(0.16, 1, 0.3, 1);
export const EASE_IN_OUT = Easing.bezier(0.65, 0, 0.35, 1);
export const POWER3_IN = Easing.bezier(0.55, 0.055, 0.675, 0.19);
export const POWER4_IN = Easing.bezier(0.7, 0, 0.84, 0);
export const POWER4_OUT = Easing.bezier(0.16, 1, 0.3, 1);
export const EXPO_OUT = Easing.bezier(0.16, 1, 0.3, 1);

/**
 * Resolves the active scene, local frame, duration, and remaining frames from a TimelineData object.
 */
export function getActiveScene(frame: number, timeline: TimelineData): ActiveSceneState {
  let sceneIdx = 0;
  for (let i = 0; i < timeline.scenes.length; i++) {
    if (frame >= timeline.scenes[i].startFrame) {
      sceneIdx = i;
    }
  }
  const scene = timeline.scenes[sceneIdx];
  return {
    sceneIdx,
    scene,
    localFrame: frame - scene.startFrame,
    durationFrames: scene.durationFrames,
    remainingFrames: scene.endFrame - frame,
  };
}

/**
 * Builds a deterministic seam ledger for any N-scene editorial Reel:
 * - Default transition: `cut-left` (exit 10f, entry 15f)
 * - Deep-dive transitions in `zoomPushIndices`: `zoom-push` (exit 12f, entry 24f)
 * - Final transition to End Card (when `inversePullLast` is true): `inverse-zoom-pull` (exit 12f, entry 26f)
 */
export function buildDefaultSeams(
  sceneCount: number,
  zoomPushIndices: number[] = [],
  inversePullLast = true
): SeamSpec[] {
  const pushSet = new Set(zoomPushIndices);
  const seams: SeamSpec[] = [];
  for (let i = 0; i < sceneCount - 1; i++) {
    const isLast = i === sceneCount - 2;
    if (isLast && inversePullLast) {
      seams.push({ between: [i, i + 1], type: "inverse-zoom-pull", exitFrames: 12, entryFrames: 26 });
    } else if (pushSet.has(i)) {
      seams.push({ between: [i, i + 1], type: "zoom-push", exitFrames: 12, entryFrames: 24 });
    } else {
      seams.push({ between: [i, i + 1], type: "cut-left", exitFrames: 10, entryFrames: 15 });
    }
  }
  return seams;
}

/**
 * Computes continuous velocity-matched CSS transform + optical blur across scene boundaries.
 * Pair with an opaque `#EDF0E7` outer ground so seams never flash black or white.
 */
export function getSeamTransform(
  frame: number,
  timeline: TimelineData,
  seams: SeamSpec[]
): SeamStyle {
  const { sceneIdx, localFrame, remainingFrames } = getActiveScene(frame, timeline);

  let tx = 0;
  let scale = 1;
  let blurPx = 0;
  let opacity = 1;

  if (sceneIdx > 0 && sceneIdx - 1 < seams.length) {
    const seam = seams[sceneIdx - 1];
    if (localFrame < seam.entryFrames) {
      const t = Math.max(0, Math.min(1, localFrame / seam.entryFrames));
      if (seam.type === "cut-left") {
        const eased = POWER4_OUT(t);
        tx = (1 - eased) * 115;
        blurPx = (1 - eased) * 4.5;
        opacity = 0.42 + 0.58 * eased;
      } else if (seam.type === "zoom-push") {
        const eased = EXPO_OUT(t);
        scale = 0.78 + 0.22 * eased;
        blurPx = (1 - eased) * 10;
        opacity = 0.22 + 0.78 * eased;
      } else {
        const eased = EXPO_OUT(t);
        scale = 1.22 - 0.22 * eased;
        blurPx = (1 - eased) * 11;
        opacity = 0.22 + 0.78 * eased;
      }
    }
  }

  if (sceneIdx < seams.length) {
    const seam = seams[sceneIdx];
    if (remainingFrames <= seam.exitFrames) {
      const t = Math.max(0, Math.min(1, 1 - remainingFrames / seam.exitFrames));
      if (seam.type === "cut-left") {
        const eased = POWER4_IN(t);
        tx = -115 * eased;
        blurPx = Math.max(blurPx, 4.5 * eased);
        opacity = Math.min(opacity, Math.max(0.28, 1 - 0.72 * eased));
      } else if (seam.type === "zoom-push") {
        const eased = POWER3_IN(t);
        scale = 1 + 0.18 * eased;
        blurPx = Math.max(blurPx, 10 * eased);
        opacity = Math.min(opacity, 1 - 0.8 * t);
      } else {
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
 * cut-the-curve Waterfall Entry: binary 0 -> 1 snap at delayFrames + power4.out vertical settle.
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
 * cut-the-curve Nudge Curve (20% ramp-in / 18% linear burst / 62% decaying tail).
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

export function snappyProgress(frame: number, startF: number, endF: number): number {
  return interpolate(frame, [startF, endF], [0, 1], {
    easing: POWER4_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
}

/**
 * Deterministic vertical camera recoil for stamp slams and heavy block impacts.
 */
export function dampedImpactRecoil(
  localFrame: number,
  hitFrame: number,
  amplitude = 0.24,
  durationFrames = 14
): number {
  if (localFrame < hitFrame || localFrame > hitFrame + durationFrames) return 0;
  const dt = localFrame - hitFrame;
  return Math.sin(dt * 2.1) * Math.exp(-dt * 0.26) * amplitude;
}

export function lerp3(
  a: [number, number, number],
  b: [number, number, number],
  t: number
): [number, number, number] {
  const u = Math.max(0, Math.min(1, t));
  return [
    a[0] + (b[0] - a[0]) * u,
    a[1] + (b[1] - a[1]) * u,
    a[2] + (b[2] - a[2]) * u,
  ];
}
