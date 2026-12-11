import React from "react";
import type { TimelineData } from "../../theme";
import { getActiveScene } from "../motion";
import { MONO_FONT, SANS_FONT, SITE_PALETTE, TAX_SAFE } from "../tokens";
import { VurderBoligenLogoMark } from "./VurderBoligenLogoMark";

export interface EditorialNavbarProps {
  frame: number;
  timeline: TimelineData;
  topicLabel: string;
  hideOnLastScene?: boolean;
}

/**
 * Persistent top editorial navbar strip (remains rock-steady above seam transforms).
 */
export const EditorialNavbar: React.FC<EditorialNavbarProps> = ({
  frame,
  timeline,
  topicLabel,
  hideOnLastScene = true,
}) => {
  const { sceneIdx } = getActiveScene(frame, timeline);
  const totalScenes = timeline.scenes.length;
  if (hideOnLastScene && sceneIdx >= totalScenes - 1) return null;

  const totalProgress = Math.min(1, frame / Math.max(1, timeline.totalFrames));
  const cur = String(sceneIdx + 1).padStart(2, "0");
  const tot = String(totalScenes).padStart(2, "0");
  const chapterTag = `${cur}/${tot} · ${topicLabel}`;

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
          <VurderBoligenLogoMark size={30} />
          <span
            style={{
              fontFamily: SANS_FONT,
              fontSize: 25,
              fontWeight: 800,
              letterSpacing: "-0.02em",
              color: SITE_PALETTE.logoForest,
            }}
          >
            Vurder<span style={{ color: SITE_PALETTE.logoEmerald }}>Boligen</span>.no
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
          {chapterTag}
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
