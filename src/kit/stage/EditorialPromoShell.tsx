import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import type { TimelineData } from "../../theme";
import { AudioTrack } from "../../AudioTrack";
import { getSeamTransform, type SeamSpec } from "../motion";
import { SITE_PALETTE } from "../tokens";

export interface EditorialPromoShellProps {
  timeline: TimelineData;
  seams: SeamSpec[];
  initialCameraPos?: [number, number, number];
  initialFov?: number;
  renderWorld: (ctx: { frame: number; fps: number; timeline: TimelineData }) => React.ReactNode;
  renderHUD: (ctx: { frame: number; fps: number; timeline: TimelineData }) => React.ReactNode;
  renderNavbar?: (ctx: { frame: number; timeline: TimelineData }) => React.ReactNode;
  renderCaptions?: (ctx: { frame: number; fps: number; timeline: TimelineData }) => React.ReactNode;
}

/**
 * Full-composition wrapper enforcing VurderBoligen 3D Editorial invariants:
 * - Opaque #EDF0E7 background guard (seams never flash black/white)
 * - Velocity-matched seam transform + optical motion blur wrapper
 * - WebGL ThreeCanvas (shadows="percentage", dpr=[1,1], preserveDrawingBuffer)
 * - Persistent rock-steady top navbar & upper-mid captions outside seam transforms
 * - Master 8f fade-in / 16f fade-out + AudioTrack
 */
export const EditorialPromoShell: React.FC<EditorialPromoShellProps> = ({
  timeline,
  seams,
  initialCameraPos = [3.0, 10.4, 30.2],
  initialFov = 38,
  renderWorld,
  renderHUD,
  renderNavbar,
  renderCaptions,
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();

  const seam = getSeamTransform(frame, timeline, seams);

  const masterFade =
    interpolate(frame, [0, 8], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }) *
    interpolate(frame, [timeline.totalFrames - 16, timeline.totalFrames], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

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
            camera={{ fov: initialFov, near: 0.2, far: 260, position: initialCameraPos }}
          >
            {renderWorld({ frame, fps, timeline })}
          </ThreeCanvas>
        </AbsoluteFill>

        {renderHUD({ frame, fps, timeline })}
      </AbsoluteFill>

      {renderNavbar?.({ frame, timeline })}
      {renderCaptions?.({ frame, fps, timeline })}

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

      <AudioTrack timeline={timeline} />
    </AbsoluteFill>
  );
};
