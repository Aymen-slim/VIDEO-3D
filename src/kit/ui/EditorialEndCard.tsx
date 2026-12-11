import React from "react";
import { interpolate } from "remotion";
import { MONO_FONT, SERIF_FONT, SITE_PALETTE, TAX_SAFE } from "../tokens";
import { VurderBoligenLogoMark } from "./VurderBoligenLogoMark";

export interface EndCardTrustTile {
  top: string;
  bottom: string;
}

export interface EditorialEndCardProps {
  localFrame: number;
  eyebrow: string;
  headline: string;
  subtitle: string;
  ctaLabel: string;
  url?: string;
  trustTiles?: [EndCardTrustTile, EndCardTrustTile, EndCardTrustTile];
  sheenRange?: [number, number];
}

/**
 * Full-screen Editorial End Card composed cleanly from localFrame 0 so the
 * `inverse-zoom-pull` (1.22 -> 1.0) executes with zero competing grow-from-small intro.
 */
export const EditorialEndCard: React.FC<EditorialEndCardProps> = ({
  localFrame,
  eyebrow,
  headline,
  subtitle,
  ctaLabel,
  url = "vurderboligen.no",
  trustTiles = [
    { top: "0 kr", bottom: "Under 60 sek" },
    { top: "Ingen e-post", bottom: "Kun navn & mobil" },
    { top: "Uforpliktende", bottom: "Hele Norge" },
  ],
  sheenRange = [24, 98],
}) => {
  const sheenX = interpolate(localFrame, sheenRange, [-140, 140], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        backgroundColor: "rgba(237, 240, 231, 0.96)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: `120px ${TAX_SAFE.marginX}px 140px ${TAX_SAFE.marginX}px`,
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 920,
          backgroundColor: SITE_PALETTE.bgWhite,
          border: `2.5px solid ${SITE_PALETTE.pineDeep}`,
          padding: "54px 48px",
          boxShadow: "0 28px 70px rgba(17, 23, 20, 0.14)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 16,
            marginBottom: 28,
            paddingBottom: 24,
            borderBottom: `2px solid ${SITE_PALETTE.sageMid}`,
            width: "100%",
            justifyContent: "center",
          }}
        >
          <VurderBoligenLogoMark size={58} />
          <div
            style={{
              fontSize: 60,
              fontWeight: 800,
              letterSpacing: "-0.03em",
              color: SITE_PALETTE.logoForest,
            }}
          >
            Vurder<span style={{ color: SITE_PALETTE.logoEmerald }}>Boligen</span>.no
          </div>
        </div>

        <div
          style={{
            fontFamily: MONO_FONT,
            fontSize: 20,
            fontWeight: 700,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: SITE_PALETTE.logoEmerald,
            backgroundColor: SITE_PALETTE.sageLight,
            border: `1.5px solid ${SITE_PALETTE.logoEmerald}`,
            padding: "8px 20px",
            marginBottom: 24,
          }}
        >
          {eyebrow}
        </div>

        <div
          style={{
            fontFamily: SERIF_FONT,
            fontSize: 60,
            fontWeight: 700,
            lineHeight: 1.12,
            letterSpacing: "-0.02em",
            color: SITE_PALETTE.inkBlack,
            marginBottom: 22,
          }}
        >
          {headline}
        </div>

        <div
          style={{
            fontSize: 29,
            fontWeight: 500,
            lineHeight: 1.38,
            color: SITE_PALETTE.inkMuted,
            marginBottom: 40,
            maxWidth: 740,
          }}
        >
          {subtitle}
        </div>

        <div
          style={{
            position: "relative",
            overflow: "hidden",
            width: "100%",
            backgroundColor: SITE_PALETTE.sageAction,
            border: `3px solid ${SITE_PALETTE.pineDeep}`,
            padding: "30px 36px",
            marginBottom: 24,
          }}
        >
          <span
            style={{
              position: "relative",
              zIndex: 2,
              fontSize: 38,
              fontWeight: 800,
              color: SITE_PALETTE.inkBlack,
              letterSpacing: "-0.02em",
            }}
          >
            {ctaLabel}
          </span>
          <div
            style={{
              position: "absolute",
              top: -20,
              bottom: -20,
              left: "50%",
              width: 90,
              transform: `translateX(${sheenX * 4}px) skewX(-24deg)`,
              background:
                "linear-gradient(90deg, transparent, rgba(255,255,255,0.55), transparent)",
              zIndex: 1,
            }}
          />
        </div>

        <div
          style={{
            fontFamily: MONO_FONT,
            fontSize: 24,
            fontWeight: 700,
            color: SITE_PALETTE.logoEmerald,
            marginBottom: 36,
          }}
        >
          {url}
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr 1fr",
            gap: 12,
            width: "100%",
          }}
        >
          {trustTiles.map((b, idx) => (
            <div
              key={idx}
              style={{
                backgroundColor: SITE_PALETTE.sageLight,
                border: `1.5px solid ${SITE_PALETTE.sageMid}`,
                padding: "16px 10px",
              }}
            >
              <div style={{ fontSize: 24, fontWeight: 800, color: SITE_PALETTE.logoForest }}>
                {b.top}
              </div>
              <div style={{ fontSize: 19, fontWeight: 600, color: SITE_PALETTE.inkMuted, marginTop: 4 }}>
                {b.bottom}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
