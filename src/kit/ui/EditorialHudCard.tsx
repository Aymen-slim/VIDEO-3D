import React from "react";
import { waterfallEntry } from "../motion";
import { SITE_PALETTE, TAX_SAFE } from "../tokens";

export interface EditorialHudCardProps {
  localFrame: number;
  delayFrames?: number;
  bottom?: number;
  borderColor?: string;
  leftAccentColor?: string;
  backgroundColor?: string;
  padding?: string;
  bare?: boolean;
  children: React.ReactNode;
}

/**
 * Bottom-safe (`TAX_SAFE.marginX`, `bottom: 112`) 0px-corner editorial card wrapper
 * with deterministic `waterfallEntry()` arrival cascade.
 */
export const EditorialHudCard: React.FC<EditorialHudCardProps> = ({
  localFrame,
  delayFrames = 6,
  bottom = 112,
  borderColor = SITE_PALETTE.pineDeep,
  leftAccentColor,
  backgroundColor = SITE_PALETTE.bgWhite,
  padding = "22px 26px",
  bare = false,
  children,
}) => {
  const wf = waterfallEntry(localFrame, delayFrames, 44, 12);

  return (
    <div
      style={{
        position: "absolute",
        bottom,
        left: TAX_SAFE.marginX,
        right: TAX_SAFE.marginX,
        opacity: wf.opacity,
        transform: `translate3d(0, ${wf.translateY}px, 0)`,
      }}
    >
      {bare ? (
        children
      ) : (
        <div
          style={{
            backgroundColor,
            border: `2px solid ${borderColor}`,
            borderLeft: leftAccentColor ? `6px solid ${leftAccentColor}` : undefined,
            padding,
            boxShadow: "0 20px 50px rgba(17, 23, 20, 0.14)",
          }}
        >
          {children}
        </div>
      )}
    </div>
  );
};
