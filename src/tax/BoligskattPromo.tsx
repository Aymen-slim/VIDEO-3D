import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import rawTaxTimeline from "../tax-timeline.json";
import { TimelineData } from "../theme";
import { SITE_PALETTE } from "./taxTheme";
import { TaxWorldStage } from "./TaxWorldStage";
import { TaxCaptions } from "./TaxCaptions";
import { TaxHUD } from "./TaxHUD";
import { AudioTrack } from "../AudioTrack";
import "./taxFonts";

export const TAX_TIMELINE = rawTaxTimeline as TimelineData;

/**
 * Crisp editorial whip-cut flash pulse across scene boundaries (bright sage-white flash
 * synced to whoosh-fast SFX for punchy 40s Reels pacing).
 */
const EditorialCutPulse: React.FC<{ frame: number; timeline: TimelineData }> = ({
  frame,
  timeline,
}) => {
  let pulse = 0;
  for (let i = 1; i < timeline.scenes.length; i++) {
    const cut = timeline.scenes[i].startFrame;
    const dist = Math.abs(frame - cut);
    if (dist < 7) {
      pulse = Math.max(
        pulse,
        interpolate(dist, [0, 7], [0.36, 0], {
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
        backgroundColor: `rgba(237, 240, 231, ${pulse})`,
        pointerEvents: "none",
        zIndex: 50,
      }}
    />
  );
};

/**
 * 40-Second Single-Topic 9:16 60fps Promo:
 * "22 %-fellen: Budaksept-datoen som kan koste deg 440 000 kr i boligskatt"
 * Styled 100% in https://vurderboligen.no/'s Scandinavian daylight editorial palette.
 */
export const BoligskattPromo: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();

  const masterFade =
    interpolate(frame, [0, 8], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }) *
    interpolate(frame, [TAX_TIMELINE.totalFrames - 16, TAX_TIMELINE.totalFrames], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

  return (
    <AbsoluteFill style={{ backgroundColor: SITE_PALETTE.sageLight }}>
      {/* 1. DAYLIGHT SCANDINAVIAN EDITORIAL 3D STAGE */}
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
        camera={{ fov: 45, near: 0.2, far: 260, position: [4, 8, 22] }}
      >
        <TaxWorldStage frame={frame} fps={fps} timeline={TAX_TIMELINE} />
      </ThreeCanvas>

      {/* 2. VURDERBOLIGEN.NO EDITORIAL HUDs (SCENES 1–6) & END CARD (SCENE 7) */}
      <TaxHUD frame={frame} fps={fps} timeline={TAX_TIMELINE} />

      {/* 3. UPPER-THIRD SITE-PALETTE KINETIC CAPTIONS */}
      <TaxCaptions frame={frame} fps={fps} timeline={TAX_TIMELINE} />

      {/* 4. EDITORIAL WHIP-CUT PULSE */}
      <EditorialCutPulse frame={frame} timeline={TAX_TIMELINE} />

      {/* 5. MASTER OPENING/CLOSING FADE */}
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

      {/* 6. LAYERED AUDIO MIX (NORWEGIAN VO + 104 BPM EDITORIAL BED + FRAME-SYNCED SFX) */}
      <AudioTrack timeline={TAX_TIMELINE} />
    </AbsoluteFill>
  );
};
