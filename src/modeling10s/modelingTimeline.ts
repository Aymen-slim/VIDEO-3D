import { Easing } from "remotion";
import { SfxCue } from "../theme";
import { SeamSpec } from "../arvet/arvetMotion";

export interface ModelingSceneSpec {
  id: string;
  index: number;
  chapterCode: string;
  title: string;
  subtitle: string;
  headlineLines: [string, string];
  startFrame: number;
  durationFrames: number;
  endFrame: number;
}

export interface ModelingTimeline {
  fps: number;
  width: number;
  height: number;
  totalFrames: number;
  totalDurationSec: number;
  bgmFile: string;
  scenes: ModelingSceneSpec[];
  seams: SeamSpec[];
  sfxCues: SfxCue[];
}

/**
 * 10-Second (600 frames @ 60 fps) 9:16 3D Modeling Showcase Timeline
 * Uses all 3 user GLB models (01-norwegian-house, 02-borettslag-building, 08-nordic-birch-tree)
 * in the active VurderBoligen Daylight Architectural Editorial studio style.
 */
export const MODELING_TIMELINE: ModelingTimeline = {
  fps: 60,
  width: 1080,
  height: 1920,
  totalFrames: 600,
  totalDurationSec: 10,
  bgmFile: "audio/arvet/bgm-editorial.wav",
  scenes: [
    {
      id: "scene-1-mesh-to-color",
      index: 0,
      chapterCode: "01/03 · MESH TO COLOR",
      title: "01-norwegian-house.glb",
      subtitle: "40K raw polygon mesh → procedural PBR color & turntable",
      headlineLines: ["From raw 40K polygon mesh", "to painted 3D architecture."],
      startFrame: 0,
      durationFrames: 195,
      endFrame: 195,
    },
    {
      id: "scene-2-color-and-motion",
      index: 1,
      chapterCode: "02/03 · SHADERS & MOTION",
      title: "02-borettslag + 08-birch.glb",
      subtitle: "Multi-zone material sweep & vertex-shader birch wind",
      headlineLines: ["Procedural architectural shaders", "with live 3D wind motion."],
      startFrame: 195,
      durationFrames: 195,
      endFrame: 390,
    },
    {
      id: "scene-3-living-diorama",
      index: 2,
      chapterCode: "03/03 · LIVING 3D SCENE",
      title: "Full 3D Architectural Diorama",
      subtitle: "All 3 models colored, rigged & moving together at 60 fps",
      headlineLines: ["Three custom 3D models.", "One living Nordic scene."],
      startFrame: 390,
      durationFrames: 210,
      endFrame: 600,
    },
  ],
  seams: [
    { between: [0, 1], type: "cut-left", exitFrames: 10, entryFrames: 15 },
    { between: [1, 2], type: "zoom-push", exitFrames: 12, entryFrames: 20 },
  ],
  sfxCues: [
    { file: "audio/sfx/radar-ping.wav", frame: 10, volume: 0.42, label: "Act 1 Wireframe Ping" },
    { file: "audio/sfx/laser-hum.wav", frame: 38, volume: 0.34, label: "Act 1 Color Scan Sweep" },
    { file: "audio/sfx/stamp.wav", frame: 118, volume: 0.45, label: "Act 1 Material Lock" },
    { file: "audio/sfx/whoosh.wav", frame: 186, volume: 0.55, label: "Seam 0->1 Cut Left" },
    { file: "audio/sfx/laser-hum.wav", frame: 224, volume: 0.34, label: "Act 2 Borettslag Sweep" },
    { file: "audio/sfx/ui-tap.wav", frame: 278, volume: 0.5, label: "Act 2 Birch Pop-in" },
    { file: "audio/sfx/riser.wav", frame: 356, volume: 0.42, label: "Seam 1->2 Zoom Push Riser" },
    { file: "audio/sfx/whoosh.wav", frame: 380, volume: 0.58, label: "Seam 1->2 Zoom Push" },
    { file: "audio/sfx/stamp.wav", frame: 422, volume: 0.46, label: "Act 3 Diorama Assemble" },
  ],
};

export const POWER3_IN = Easing.bezier(0.55, 0.055, 0.675, 0.19);
export const POWER4_IN = Easing.bezier(0.7, 0, 0.84, 0);
export const POWER4_OUT = Easing.bezier(0.16, 1, 0.3, 1);
export const EXPO_OUT = Easing.bezier(0.16, 1, 0.3, 1);

export interface ModelingSeamStyle {
  transform: string;
  filter: string;
  opacity: number;
}

export function getModelingSeamTransform(
  frame: number,
  timeline: ModelingTimeline
): ModelingSeamStyle {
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

  if (sceneIdx > 0) {
    const seam = timeline.seams[sceneIdx - 1];
    if (localFrame < seam.entryFrames) {
      const t = Math.max(0, Math.min(1, localFrame / seam.entryFrames));
      if (seam.type === "cut-left") {
        const eased = POWER4_OUT(t);
        tx = (1 - eased) * 115;
        blurPx = (1 - eased) * 4.5;
        opacity = 0.45 + 0.55 * eased;
      } else {
        const eased = EXPO_OUT(t);
        scale = 0.8 + 0.2 * eased;
        blurPx = (1 - eased) * 9;
        opacity = 0.25 + 0.75 * eased;
      }
    }
  }

  if (sceneIdx < timeline.seams.length) {
    const seam = timeline.seams[sceneIdx];
    if (remFrames <= seam.exitFrames) {
      const t = Math.max(0, Math.min(1, 1 - remFrames / seam.exitFrames));
      if (seam.type === "cut-left") {
        const eased = POWER4_IN(t);
        tx = -115 * eased;
        blurPx = Math.max(blurPx, 4.5 * eased);
        opacity = Math.min(opacity, Math.max(0.3, 1 - 0.7 * eased));
      } else {
        const eased = POWER3_IN(t);
        scale = 1 + 0.16 * eased;
        blurPx = Math.max(blurPx, 9 * eased);
        opacity = Math.min(opacity, 1 - 0.78 * t);
      }
    }
  }

  return {
    transform: `translate3d(${tx.toFixed(2)}px, 0, 0) scale(${scale.toFixed(4)})`,
    filter: blurPx > 0.15 ? `blur(${blurPx.toFixed(2)}px)` : "none",
    opacity,
  };
}
