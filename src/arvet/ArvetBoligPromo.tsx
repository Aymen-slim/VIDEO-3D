import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import rawArvetTimeline from "./arvet-timeline.json";
import { TimelineData } from "../theme";
import { SITE_PALETTE } from "../tax/taxTheme";
import { ArvetWorldStage } from "./ArvetWorldStage";
import { ArvetCaptions } from "./ArvetCaptions";
import { ArvetHUD, ArvetNavbar } from "./ArvetHUD";
import { getSeamTransform } from "./arvetMotion";
import { AudioTrack } from "../AudioTrack";
import "./arvetFonts";

export const ARVET_TIMELINE = rawArvetTimeline as TimelineData;

/**
 * Video 1 (~73s) Single-Topic 9:16 60fps Promo:
 * "Arvet foreldrehjem & familieoppgjør (ArvetBolig58s)"
 * Styled 100% in https://vurderboligen.no/'s Scandinavian daylight editorial palette,
 * featuring Vector-Law seam transitions (motion-doctrine / cut-the-curve / seam-craft),
 * physical RectAreaLight softboxes + candela rim lighting, and Source Serif 4 / Albert Sans / IBM Plex Mono triad.
 */
export const ArvetBoligPromo: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();

  const seam = getSeamTransform(frame, ARVET_TIMELINE);

  const masterFade =
    interpolate(frame, [0, 8], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }) *
    interpolate(frame, [ARVET_TIMELINE.totalFrames - 16, ARVET_TIMELINE.totalFrames], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

  return (
    /* Opaque #EDF0E7 stage ground prevents any white flash during velocity-matched cuts (seam-craft) */
    <AbsoluteFill style={{ backgroundColor: SITE_PALETTE.sageLight, overflow: "hidden" }}>
      {/* Velocity-Matched Seam Wrapper: Optical blur on 3D optics, crisp scale/slide motion across full stage */}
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
            <ArvetWorldStage frame={frame} fps={fps} timeline={ARVET_TIMELINE} />
          </ThreeCanvas>
        </AbsoluteFill>

        <ArvetHUD frame={frame} fps={fps} timeline={ARVET_TIMELINE} />
      </AbsoluteFill>

      {/* Rock-Steady Persistent Top Editorial Navbar & Waterfall-Cut Captions */}
      <ArvetNavbar frame={frame} timeline={ARVET_TIMELINE} />
      <ArvetCaptions frame={frame} fps={fps} timeline={ARVET_TIMELINE} />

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

      <AudioTrack timeline={ARVET_TIMELINE} />
    </AbsoluteFill>
  );
};
