import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import rawTimeline from "./oppussing35-timeline.json";
import { TimelineData } from "../theme";
import { SITE_PALETTE } from "../tax/taxTheme";
import { OppussingWorldStage } from "./OppussingWorldStage";
import { OppussingCaptions } from "./OppussingCaptions";
import { OppussingHUD, OppussingNavbar } from "./OppussingHUD";
import { getSeamTransform } from "./oppussingMotion";
import { AudioTrack } from "../AudioTrack";
import "../arvet/arvetFonts";

export const OPPUSSING35_TIMELINE = rawTimeline as TimelineData;

/**
 * Oppussing35s — 9 screens × 3.9 s = 35.1 s, 1080×1920 @ 60 fps.
 * "Oppussing før salg": what a 630 000 kr renovation really returns,
 * the 230 000 kr gap, the neighbourhood price ceiling, and the
 * vurderboligen.no call to action.
 */
export const Oppussing35Promo: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();

  const seam = getSeamTransform(frame, OPPUSSING35_TIMELINE);

  const masterFade =
    interpolate(frame, [0, 8], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }) *
    interpolate(
      frame,
      [OPPUSSING35_TIMELINE.totalFrames - 16, OPPUSSING35_TIMELINE.totalFrames],
      [1, 0],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
    );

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
            <OppussingWorldStage frame={frame} fps={fps} timeline={OPPUSSING35_TIMELINE} />
          </ThreeCanvas>
        </AbsoluteFill>

        <OppussingHUD frame={frame} fps={fps} timeline={OPPUSSING35_TIMELINE} />
      </AbsoluteFill>

      <OppussingNavbar frame={frame} timeline={OPPUSSING35_TIMELINE} />
      <OppussingCaptions frame={frame} fps={fps} timeline={OPPUSSING35_TIMELINE} />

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

      <AudioTrack timeline={OPPUSSING35_TIMELINE} />
    </AbsoluteFill>
  );
};
