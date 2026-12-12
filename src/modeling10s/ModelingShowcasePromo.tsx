import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { ThreeCanvas } from "@remotion/three";
import { SITE_PALETTE } from "../tax/taxTheme";
import "../arvet/arvetFonts";
import {
  MODELING_TIMELINE,
  getModelingSeamTransform,
} from "./modelingTimeline";
import { ModelingWorldStage } from "./ModelingWorldStage";
import {
  ModelingCaptionOverlay,
  ModelingHUD,
  ModelingNavbar,
} from "./ModelingHUD";

const ModelingAudioBed: React.FC = () => {
  const frame = useCurrentFrame();
  const fadeIn = interpolate(frame, [0, 20], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fadeOut = interpolate(
    frame,
    [MODELING_TIMELINE.totalFrames - 36, MODELING_TIMELINE.totalFrames],
    [1, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );

  return (
    <>
      <Audio
        src={staticFile(MODELING_TIMELINE.bgmFile)}
        volume={0.28 * fadeIn * fadeOut}
        loop
      />
      {MODELING_TIMELINE.sfxCues.map((cue, idx) => (
        <Audio
          key={`sfx-${idx}-${cue.frame}`}
          name={cue.label}
          src={staticFile(cue.file)}
          from={cue.frame}
          volume={cue.volume}
        />
      ))}
    </>
  );
};

/**
 * 10-Second (600 frames @ 60fps) 9:16 3D Modeling Showcase:
 * Loads all 3 GLB models from `3d model/` (copied into `public/models/`),
 * applies handcrafted multi-zone Scandinavian PBR procedural colors,
 * animates Clay -> Wireframe -> Laser Scan -> Painted 3D transitions,
 * turntable choreography, and live GLSL vertex-shader birch wind motion.
 */
export const ModelingShowcasePromo: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();

  const seam = getModelingSeamTransform(frame, MODELING_TIMELINE);

  const masterFade =
    interpolate(frame, [0, 10], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }) *
    interpolate(
      frame,
      [MODELING_TIMELINE.totalFrames - 18, MODELING_TIMELINE.totalFrames],
      [1, 0],
      {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      }
    );

  return (
    <AbsoluteFill style={{ backgroundColor: SITE_PALETTE.sageLight, overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          transform: seam.transform,
          opacity: seam.opacity,
          transformOrigin: "50% 50%",
          willChange: "transform, opacity",
        }}
      >
        <AbsoluteFill style={{ filter: seam.filter }}>
          <ThreeCanvas
            width={width}
            height={height}
            shadows="percentage"
            dpr={[1, 1]}
            gl={{
              antialias: true,
              powerPreference: "high-performance",
              preserveDrawingBuffer: true,
            }}
            camera={{ fov: 40, near: 0.2, far: 260, position: [4.6, 8.8, 22.6] }}
          >
            <ModelingWorldStage
              frame={frame}
              fps={fps}
              timeline={MODELING_TIMELINE}
            />
          </ThreeCanvas>
        </AbsoluteFill>

        <ModelingHUD frame={frame} timeline={MODELING_TIMELINE} />
      </AbsoluteFill>

      <ModelingNavbar frame={frame} timeline={MODELING_TIMELINE} />
      <ModelingCaptionOverlay frame={frame} timeline={MODELING_TIMELINE} />

      {masterFade < 0.999 && (
        <AbsoluteFill
          style={{
            backgroundColor: SITE_PALETTE.sageLight,
            opacity: 1 - masterFade,
            pointerEvents: "none",
            zIndex: 60,
          }}
        />
      )}

      <ModelingAudioBed />
    </AbsoluteFill>
  );
};
