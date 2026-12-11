import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import rawTimeline from "./timeline.json";
import { TimelineData } from "./theme";
import { WorldStage } from "./three/WorldStage";
import { KineticCaptions } from "./ui/KineticCaptions";
import { SceneHUD } from "./ui/SceneHUD";
import { AudioTrack } from "./AudioTrack";
import "./fonts";

export const TIMELINE = rawTimeline as TimelineData;

/**
 * Subtle speed-ramp shutter vignette pulse right across scene cuts (6 frames)
 * synced to the transition whooshes for punchy agency-reel pacing.
 */
const CutShutterFlash: React.FC<{ frame: number; timeline: TimelineData }> = ({
  frame,
  timeline,
}) => {
  let pulse = 0;
  for (let i = 1; i < timeline.scenes.length; i++) {
    const cut = timeline.scenes[i].startFrame;
    const dist = Math.abs(frame - cut);
    if (dist < 10) {
      pulse = Math.max(
        pulse,
        interpolate(dist, [0, 10], [0.42, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      );
    }
  }
  if (pulse <= 0.01) return null;

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 50%, rgba(52, 211, 153, ${pulse * 0.14}) 0%, rgba(6, 10, 14, ${pulse}) 100%)`,
        pointerEvents: "none",
        zIndex: 50,
      }}
    />
  );
};

/**
 * Main 1080x1920 @ 60fps 3D Motion-Design Promo Composition for VurderBoligen.no
 */
export const VurderBoligenPromo: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();

  // Gentle cinematic opening fade-in (first 12 frames) & closing fade-out (last 18 frames)
  const masterFade =
    interpolate(frame, [0, 12], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }) *
    interpolate(frame, [TIMELINE.totalFrames - 18, TIMELINE.totalFrames], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

  return (
    <AbsoluteFill style={{ backgroundColor: "#0c1116" }}>
      {/* 1. UNIFIED 3D THREE.JS + POST-PROCESSING CANVAS */}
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
        camera={{ fov: 46, near: 0.2, far: 300, position: [12, 5, 26] }}
      >
        <WorldStage frame={frame} fps={fps} timeline={TIMELINE} />
      </ThreeCanvas>

      {/* 2. SUBTLE TOP/BOTTOM READABILITY GRADIENT SCRIM FOR CAPTIONS & HUD */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(to bottom, rgba(8,12,17,0.68) 0%, rgba(8,12,17,0.22) 22%, rgba(8,12,17,0) 40%, rgba(8,12,17,0) 64%, rgba(8,12,17,0.72) 100%)",
          pointerEvents: "none",
          zIndex: 20,
        }}
      />

      {/* 3. ARCHITECTURAL GLASS HUDs (SCENES 1-5) & END CARD (SCENE 6) */}
      <SceneHUD frame={frame} fps={fps} timeline={TIMELINE} />

      {/* 4. UPPER-THIRD KINETIC CAPTIONS WITH BLUE BOUNDING-BOX ACTIVE WORD */}
      <KineticCaptions frame={frame} fps={fps} timeline={TIMELINE} />

      {/* 5. SNAPPY SCENE-CUT SHUTTER PULSE */}
      <CutShutterFlash frame={frame} timeline={TIMELINE} />

      {/* 6. MASTER FADE VEIL */}
      {masterFade < 0.999 && (
        <AbsoluteFill
          style={{
            backgroundColor: "#06090d",
            opacity: 1 - masterFade,
            pointerEvents: "none",
            zIndex: 60,
          }}
        />
      )}

      {/* 7. LAYERED AUDIO MIX (VO + DUCKED 96 BPM BED + FRAME-SYNCED SFX) */}
      <AudioTrack timeline={TIMELINE} />
    </AbsoluteFill>
  );
};
