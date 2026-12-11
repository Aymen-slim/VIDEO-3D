import { Easing, interpolate } from "remotion";
import { TimelineData } from "../theme";

/**
 * Vector Ledger for Oppussing35s (9 screens, 3.9 s each, 35.1 s total):
 *   Only complete 3D clip changes run a seam slide/blur:
 *     0->1 (House -> Stack), 3->4 (Stack -> Value), 5->6 (Value -> Ceiling) : cut-left
 *     7->8 (Ceiling/Monolith -> End Card Phone) : inverse-zoom-pull
 *   Within-clip beat additions (1->2, 2->3, 4->5, 6->7) use "none" so props
 *   and bars build continuously without sliding or blurring the frame.
 */

export type SeamType = "none" | "cut-left" | "inverse-zoom-pull";

export interface SeamSpec {
  between: [number, number];
  type: SeamType;
  exitFrames: number;
  entryFrames: number;
}

export const OPPUSSING_SEAMS: SeamSpec[] = [
  { between: [0, 1], type: "cut-left", exitFrames: 10, entryFrames: 15 },
  { between: [1, 2], type: "none", exitFrames: 0, entryFrames: 0 },
  { between: [2, 3], type: "none", exitFrames: 0, entryFrames: 0 },
  { between: [3, 4], type: "cut-left", exitFrames: 10, entryFrames: 15 },
  { between: [4, 5], type: "none", exitFrames: 0, entryFrames: 0 },
  { between: [5, 6], type: "cut-left", exitFrames: 10, entryFrames: 15 },
  { between: [6, 7], type: "none", exitFrames: 0, entryFrames: 0 },
  { between: [7, 8], type: "inverse-zoom-pull", exitFrames: 12, entryFrames: 26 },
];

export const POWER3_IN = Easing.bezier(0.55, 0.055, 0.675, 0.19);
export const POWER4_IN = Easing.bezier(0.7, 0, 0.84, 0);
export const POWER4_OUT = Easing.bezier(0.16, 1, 0.3, 1);

export interface SeamStyle {
  transform: string;
  filter: string;
  opacity: number;
}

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

  // 1. Entry seam (only on complete clip changes)
  if (sceneIdx > 0) {
    const seam = OPPUSSING_SEAMS[sceneIdx - 1];
    if (seam.type !== "none" && seam.entryFrames > 0 && localFrame < seam.entryFrames) {
      const t = Math.max(0, Math.min(1, localFrame / seam.entryFrames));
      if (seam.type === "cut-left") {
        const eased = POWER4_OUT(t);
        tx = (1 - eased) * 115;
        blurPx = (1 - eased) * 4.5;
        opacity = 0.42 + 0.58 * eased;
      } else {
        // Inverse Zoom-Through PULL arrival: oversized 1.22 -> 1.0
        const eased = POWER4_OUT(t);
        scale = 1.22 - 0.22 * eased;
        blurPx = (1 - eased) * 11;
        opacity = 0.22 + 0.78 * eased;
      }
    }
  }

  // 2. Exit seam (only on complete clip changes)
  if (sceneIdx < OPPUSSING_SEAMS.length) {
    const seam = OPPUSSING_SEAMS[sceneIdx];
    if (seam.type !== "none" && seam.exitFrames > 0 && remFrames <= seam.exitFrames) {
      const t = Math.max(0, Math.min(1, 1 - remFrames / seam.exitFrames));
      if (seam.type === "cut-left") {
        const eased = POWER4_IN(t);
        tx = -115 * eased;
        blurPx = Math.max(blurPx, 4.5 * eased);
        opacity = Math.min(opacity, Math.max(0.28, 1 - 0.72 * eased));
      } else {
        // Inverse Zoom-Through pull exit: 1.0 -> 0.82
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

/** cut-the-curve §6 Waterfall Entry: binary snap + power4.out vertical settle. */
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

export function snappyProgress(frame: number, startF: number, endF: number): number {
  return interpolate(frame, [startF, endF], [0, 1], {
    easing: POWER4_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
}
