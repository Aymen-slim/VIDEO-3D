import React from "react";
import { SITE_PALETTE } from "../tokens";

export interface VurderBoligenLogoMarkProps {
  size?: number;
}

/**
 * Sharp-miter geometric VurderBoligen.no SVG house + upward trend arrow mark.
 */
export const VurderBoligenLogoMark: React.FC<VurderBoligenLogoMarkProps> = ({
  size = 42,
}) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
    <path
      d="M8 31L32 10L56 31V54H8V31Z"
      stroke={SITE_PALETTE.logoForest}
      strokeWidth="5"
      strokeLinejoin="miter"
    />
    <path
      d="M19 44L28 35L35 41L46 27"
      stroke={SITE_PALETTE.logoEmerald}
      strokeWidth="4.8"
      strokeLinecap="square"
      strokeLinejoin="miter"
    />
    <path
      d="M38 27H46V35"
      stroke={SITE_PALETTE.logoEmerald}
      strokeWidth="4.8"
      strokeLinecap="square"
      strokeLinejoin="miter"
    />
  </svg>
);
