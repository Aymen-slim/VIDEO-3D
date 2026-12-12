import React from "react";
import { interpolate } from "remotion";
import { RollingOdometer } from "../ui/RollingOdometer";
import { MONO_FONT, SANS_FONT, SERIF_FONT } from "../arvet/arvetFonts";
import { POWER4_OUT, waterfallEntry } from "../arvet/arvetMotion";
import { SITE_PALETTE, TAX_SAFE } from "../tax/taxTheme";
import { ModelingTimeline } from "./modelingTimeline";

const ModelingCubeMark: React.FC<{ size?: number }> = ({ size = 30 }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
    <path
      d="M32 6L56 20V44L32 58L8 44V20L32 6Z"
      stroke={SITE_PALETTE.logoForest}
      strokeWidth="4.6"
      strokeLinejoin="miter"
    />
    <path
      d="M8 20L32 34L56 20M32 34V58"
      stroke={SITE_PALETTE.logoEmerald}
      strokeWidth="4.4"
      strokeLinejoin="miter"
    />
  </svg>
);

export const ModelingNavbar: React.FC<{
  frame: number;
  timeline: ModelingTimeline;
}> = ({ frame, timeline }) => {
  let sceneIdx = 0;
  for (let i = 0; i < timeline.scenes.length; i++) {
    if (frame >= timeline.scenes[i].startFrame) {
      sceneIdx = i;
    }
  }
  const activeScene = timeline.scenes[sceneIdx];
  const totalProgress = Math.min(1, frame / Math.max(1, timeline.totalFrames));

  return (
    <div
      style={{
        position: "absolute",
        top: 52,
        left: TAX_SAFE.marginX,
        right: TAX_SAFE.marginX,
        display: "flex",
        flexDirection: "column",
        gap: 10,
        pointerEvents: "none",
        zIndex: 45,
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          backgroundColor: SITE_PALETTE.sageLight,
          border: `1.5px solid ${SITE_PALETTE.sageMid}`,
          padding: "12px 20px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <ModelingCubeMark size={30} />
          <span
            style={{
              fontFamily: SANS_FONT,
              fontSize: 24,
              fontWeight: 800,
              letterSpacing: "-0.02em",
              color: SITE_PALETTE.logoForest,
            }}
          >
            3D Studio<span style={{ color: SITE_PALETTE.logoEmerald }}> · GLB</span>
          </span>
        </div>

        <div
          style={{
            fontFamily: MONO_FONT,
            fontSize: 17,
            fontWeight: 600,
            letterSpacing: "0.05em",
            textTransform: "uppercase",
            color: SITE_PALETTE.pineDark,
            backgroundColor: SITE_PALETTE.bgWhite,
            border: `1.5px solid ${SITE_PALETTE.pineDeep}`,
            padding: "5px 14px",
          }}
        >
          {activeScene.chapterCode}
        </div>
      </div>

      <div style={{ height: 4, width: "100%", backgroundColor: SITE_PALETTE.sageMid }}>
        <div
          style={{
            height: "100%",
            width: `${totalProgress * 100}%`,
            backgroundColor: SITE_PALETTE.pineDeep,
          }}
        />
      </div>
    </div>
  );
};

/**
 * Upper-mid safe zone masked kinetic editorial caption (top: 10.5% per TAX_SAFE).
 */
export const ModelingCaptionOverlay: React.FC<{
  frame: number;
  timeline: ModelingTimeline;
}> = ({ frame, timeline }) => {
  let sceneIdx = 0;
  for (let i = 0; i < timeline.scenes.length; i++) {
    if (frame >= timeline.scenes[i].startFrame) {
      sceneIdx = i;
    }
  }
  const sc = timeline.scenes[sceneIdx];
  const localFrame = frame - sc.startFrame;

  const line1 = waterfallEntry(localFrame, 6, 42, 12);
  const line2 = waterfallEntry(localFrame, 16, 42, 12);

  return (
    <div
      style={{
        position: "absolute",
        top: `${TAX_SAFE.captionTopPercent}%`,
        left: TAX_SAFE.marginX,
        right: TAX_SAFE.marginX,
        pointerEvents: "none",
        zIndex: 42,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        textAlign: "center",
        gap: 6,
      }}
    >
      <div style={{ overflow: "hidden", padding: "2px 6px" }}>
        <div
          style={{
            fontFamily: SERIF_FONT,
            fontSize: 54,
            fontWeight: 700,
            lineHeight: 1.1,
            letterSpacing: "-0.02em",
            color: SITE_PALETTE.inkBlack,
            opacity: line1.opacity,
            transform: `translate3d(0, ${line1.translateY}px, 0)`,
          }}
        >
          {sc.headlineLines[0]}
        </div>
      </div>
      <div style={{ overflow: "hidden", padding: "2px 6px" }}>
        <div
          style={{
            fontFamily: SERIF_FONT,
            fontSize: 54,
            fontWeight: 700,
            lineHeight: 1.1,
            letterSpacing: "-0.02em",
            color: sceneIdx === 1 ? SITE_PALETTE.terracotta : SITE_PALETTE.logoEmerald,
            opacity: line2.opacity,
            transform: `translate3d(0, ${line2.translateY}px, 0)`,
          }}
        >
          {sc.headlineLines[1]}
        </div>
      </div>
    </div>
  );
};

/**
 * Architectural 0px-corner HUD telemetry cards anchored cleanly in the bottom margin.
 */
export const ModelingHUD: React.FC<{
  frame: number;
  timeline: ModelingTimeline;
}> = ({ frame, timeline }) => {
  let sceneIdx = 0;
  for (let i = 0; i < timeline.scenes.length; i++) {
    if (frame >= timeline.scenes[i].startFrame) {
      sceneIdx = i;
    }
  }
  const sc = timeline.scenes[sceneIdx];
  const localFrame = frame - sc.startFrame;

  const cardWf = waterfallEntry(localFrame, 5, 42, 12);
  const kpiWf = waterfallEntry(localFrame, 10, 48, 12);

  // Per-act live telemetry
  const act1PolyProgress = interpolate(localFrame, [10, 120], [0, 1], {
    easing: POWER4_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const act1StageLabel =
    localFrame < 36 ? "WIREFRAME" : localFrame < 126 ? "PBR SCAN" : "PAINTED 3D";

  const act2StageLabel =
    localFrame < 24 ? "CLAY MESH" : localFrame < 108 ? "SHADER PASS" : "WIND ACTIVE";
  const act2WindSpeed = interpolate(localFrame, [76, 130], [0, 14], {
    easing: POWER4_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const act3TotalTris = interpolate(localFrame, [8, 95], [40000, 120000], {
    easing: POWER4_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const accentColor =
    sceneIdx === 1 ? SITE_PALETTE.terracotta : SITE_PALETTE.logoEmerald;
  const badgeBg =
    sceneIdx === 1 ? SITE_PALETTE.terracottaBg : SITE_PALETTE.sageLight;

  return (
    <div
      style={{
        position: "absolute",
        bottom: 108,
        left: TAX_SAFE.marginX,
        right: TAX_SAFE.marginX,
        pointerEvents: "none",
        zIndex: 35,
        opacity: cardWf.opacity,
        transform: `translate3d(0, ${cardWf.translateY}px, 0)`,
      }}
    >
      <div
        style={{
          backgroundColor: SITE_PALETTE.bgWhite,
          border: `2px solid ${SITE_PALETTE.pineDeep}`,
          padding: "22px 26px",
          boxShadow: "0 20px 50px rgba(17, 23, 20, 0.14)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 18,
        }}
      >
        <div style={{ flex: 1 }}>
          <div
            style={{
              fontFamily: MONO_FONT,
              fontSize: 17,
              fontWeight: 700,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              color: accentColor,
              marginBottom: 6,
            }}
          >
            {sceneIdx === 0 && `STEP 01 · ${act1StageLabel}`}
            {sceneIdx === 1 && `STEP 02 · ${act2StageLabel}`}
            {sceneIdx === 2 && "STEP 03 · 3D MODELING PIPELINE"}
          </div>
          <div
            style={{
              fontFamily: SERIF_FONT,
              fontSize: 34,
              fontWeight: 700,
              lineHeight: 1.12,
              color: SITE_PALETTE.inkBlack,
            }}
          >
            {sc.title}
          </div>
          <div
            style={{
              fontFamily: SANS_FONT,
              fontSize: 21,
              fontWeight: 600,
              color: SITE_PALETTE.inkMuted,
              marginTop: 6,
            }}
          >
            {sc.subtitle}
          </div>
        </div>

        <div
          style={{
            backgroundColor: badgeBg,
            border: `2px solid ${accentColor}`,
            padding: "14px 20px",
            textAlign: "right",
            minWidth: 256,
            opacity: kpiWf.opacity,
            transform: `translate3d(0, ${kpiWf.translateY * 0.35}px, 0)`,
          }}
        >
          <div
            style={{
              fontFamily: MONO_FONT,
              fontSize: 15,
              fontWeight: 700,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              color: accentColor,
            }}
          >
            {sceneIdx === 0 && "POLYGON MESH"}
            {sceneIdx === 1 && "VERTEX WIND"}
            {sceneIdx === 2 && "ACTIVE TRIS"}
          </div>
          <div
            style={{
              fontFamily: SANS_FONT,
              fontSize: 40,
              fontWeight: 800,
              fontVariantNumeric: "tabular-nums",
              color: SITE_PALETTE.inkCharcoal,
              marginTop: 2,
            }}
          >
            {sceneIdx === 0 && (
              <RollingOdometer
                value={Math.round(40000 * act1PolyProgress)}
                suffix=" △"
                fontSize={40}
                fontWeight={800}
                color={SITE_PALETTE.logoForest}
              />
            )}
            {sceneIdx === 1 && `${(act2WindSpeed / 10).toFixed(1)} m/s`}
            {sceneIdx === 2 && (
              <RollingOdometer
                value={Math.round(act3TotalTris)}
                suffix=" △"
                fontSize={38}
                fontWeight={800}
                color={SITE_PALETTE.logoForest}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
