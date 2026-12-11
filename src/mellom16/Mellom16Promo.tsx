import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import rawM16Timeline from "./mellom16-timeline.json";
import { TimelineData } from "../theme";
import { SITE_PALETTE } from "../tax/taxTheme";
import { Mellom16WorldStage } from "./Mellom16WorldStage";
import { Mellom16Captions } from "./Mellom16Captions";
import { Mellom16HUD, Mellom16Navbar } from "./Mellom16HUD";
import { getSeamTransform } from "./mellom16Motion";
import { AudioTrack } from "../AudioTrack";
import "../arvet/arvetFonts";

export const M16_TIMELINE = rawM16Timeline as TimelineData;

/**
 * Mellomfinansiering36s (VID-16) — 9:16 60fps Daylight Architectural Editorial Promo:
 * "Mellomfinansiering forklart: 55 dager & 4,5 % rente"
 * Styled in VurderBoligen.no's daylight Scandinavian architectural-editorial system.
 */
export const Mellom16Promo: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();

  const seam = getSeamTransform(frame, M16_TIMELINE);

  const masterFade =
    interpolate(frame, [0, 8], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }) *
    interpolate(frame, [M16_TIMELINE.totalFrames - 16, M16_TIMELINE.totalFrames], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

  return (
    /* Opaque #EDF0E7 stage ground prevents any flash during velocity-matched cuts */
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
            camera={{ fov: 38, near: 0.2, far: 260, position: [2.8, 10.2, 31.2] }}
          >
            <Mellom16WorldStage frame={frame} fps={fps} timeline={M16_TIMELINE} />
          </ThreeCanvas>
        </AbsoluteFill>

        <Mellom16HUD frame={frame} fps={fps} timeline={M16_TIMELINE} />
      </AbsoluteFill>

      <Mellom16Navbar frame={frame} timeline={M16_TIMELINE} />
      <Mellom16Captions frame={frame} fps={fps} timeline={M16_TIMELINE} />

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

      <AudioTrack timeline={M16_TIMELINE} />
    </AbsoluteFill>
  );
};
