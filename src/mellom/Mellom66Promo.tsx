import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import rawMellom66Timeline from "./mellom66-timeline.json";
import { TimelineData } from "../theme";
import { SITE_PALETTE } from "../tax/taxTheme";
import { MellomWorldStage } from "./MellomWorldStage";
import { Mellom66Captions } from "./Mellom66Captions";
import { MellomHUD, MellomNavbar } from "./MellomHUD";
import { getSeamTransform } from "./mellomMotion";
import { AudioTrack } from "../AudioTrack";
import "../arvet/arvetFonts";

export const MELLOM66_TIMELINE = rawMellom66Timeline as TimelineData;

/**
 * Mellomfinansiering66s — 1080×1920 @ 60fps Norwegian Reel in the
 * VurderBoligen 3D Daylight Architectural Editorial system
 * (STYLE_ARVET_EDITORIAL_3D.md / AGENTS.md):
 * twin homes + brass bridge hook, loan-structure slice, stacked monthly-cost
 * column, 3-vs-6-month monoliths, bank stresstest caliper, 3D phone
 * walkthrough (/verktoy/mellomfinansiering -> /koble-til-megler), end card.
 */
export const Mellom66Promo: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();

  const seam = getSeamTransform(frame, MELLOM66_TIMELINE);

  const masterFade =
    interpolate(frame, [0, 8], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }) *
    interpolate(frame, [MELLOM66_TIMELINE.totalFrames - 16, MELLOM66_TIMELINE.totalFrames], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

  return (
    /* Opaque #EDF0E7 stage ground prevents any white flash during velocity-matched cuts */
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
            camera={{ fov: 38, near: 0.2, far: 260, position: [3.4, 10.6, 29.8] }}
          >
            <MellomWorldStage frame={frame} fps={fps} timeline={MELLOM66_TIMELINE} />
          </ThreeCanvas>
        </AbsoluteFill>

        <MellomHUD frame={frame} fps={fps} timeline={MELLOM66_TIMELINE} />
      </AbsoluteFill>

      <MellomNavbar frame={frame} timeline={MELLOM66_TIMELINE} />
      <Mellom66Captions frame={frame} fps={fps} timeline={MELLOM66_TIMELINE} />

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

      <AudioTrack timeline={MELLOM66_TIMELINE} />
    </AbsoluteFill>
  );
};
