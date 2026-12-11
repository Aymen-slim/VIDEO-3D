import React from "react";
import { waterfallEntry } from "../motion";
import { MONO_FONT, SITE_PALETTE, TAX_SAFE } from "../tokens";

export interface PhoneFooterStripProps {
  localFrame: number;
  url: string;
  subtitle: string;
  ctaBadge?: string;
}

/**
 * Compact bottom URL & action strip positioned beneath `TitaniumPhone3D`.
 */
export const PhoneFooterStrip: React.FC<PhoneFooterStripProps> = ({
  localFrame,
  url,
  subtitle,
  ctaBadge = "0 kr →",
}) => {
  const wf = waterfallEntry(localFrame, 10, 40, 12);

  return (
    <div
      style={{
        position: "absolute",
        bottom: 92,
        left: TAX_SAFE.marginX,
        right: TAX_SAFE.marginX,
        opacity: wf.opacity,
        transform: `translate3d(0, ${wf.translateY * 0.6}px, 0)`,
      }}
    >
      <div
        style={{
          backgroundColor: SITE_PALETTE.bgWhite,
          border: `2px solid ${SITE_PALETTE.pineDeep}`,
          padding: "18px 24px",
          boxShadow: "0 16px 40px rgba(17, 23, 20, 0.12)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div>
          <div
            style={{
              fontFamily: MONO_FONT,
              fontSize: 21,
              fontWeight: 700,
              color: SITE_PALETTE.logoForest,
            }}
          >
            {url}
          </div>
          <div
            style={{
              fontSize: 20,
              fontWeight: 600,
              color: SITE_PALETTE.inkMuted,
              marginTop: 2,
            }}
          >
            {subtitle}
          </div>
        </div>
        <div
          style={{
            backgroundColor: SITE_PALETTE.sageAction,
            border: `2px solid ${SITE_PALETTE.pineDeep}`,
            padding: "10px 18px",
            fontSize: 22,
            fontWeight: 800,
            color: SITE_PALETTE.inkBlack,
          }}
        >
          {ctaBadge}
        </div>
      </div>
    </div>
  );
};
