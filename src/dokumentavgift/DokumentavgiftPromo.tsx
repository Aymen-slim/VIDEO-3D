import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import rawDokTimeline from "./dokumentavgift-timeline.json";
import { TimelineData } from "../theme";
import { SITE_PALETTE } from "../tax/taxTheme";
import { DokWorldStage } from "./DokWorldStage";
import { DokCaptions } from "./DokCaptions";
import { DokHUD, DokNavbar } from "./DokHUD";
import { getSeamTransform } from "./dokMotion";
import { AudioTrack } from "../AudioTrack";
import "../arvet/arvetFonts";

export const DOK_TIMELINE = rawDokTimeline as TimelineData;

/**
 * Dokumentavgift38s — 9:16 60fps Daylight Architectural Editorial Promo:
 * "Dokumentavgift forklart: 125 000 kr vs. 0 kr"
 * Styled in VurderBoligen.no's daylight Scandinavian architectural-editorial system.
 */
export const DokumentavgiftPromo: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();

  const seam = getSeamTransform(frame, DOK_TIMELINE);

  const masterFade =
    interpolate(frame, [0, 8], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }) *
    interpolate(frame, [DOK_TIMELINE.totalFrames - 16, DOK_TIMELINE.totalFrames], [1, 0], {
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
            camera={{ fov: 38, near: 0.2, far: 260, position: [3.0, 10.4, 30.2] }}
          >
            <DokWorldStage frame={frame} fps={fps} timeline={DOK_TIMELINE} />
          </ThreeCanvas>
        </AbsoluteFill>

        <DokHUD frame={frame} fps={fps} timeline={DOK_TIMELINE} />
      </AbsoluteFill>

      <DokNavbar frame={frame} timeline={DOK_TIMELINE} />
      <DokCaptions frame={frame} fps={fps} timeline={DOK_TIMELINE} />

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

      <AudioTrack timeline={DOK_TIMELINE} />
    </AbsoluteFill>
  );
};
