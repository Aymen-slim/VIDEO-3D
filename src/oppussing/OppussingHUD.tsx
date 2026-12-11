import React from "react";
import { interpolate } from "remotion";
import { TimelineData } from "../theme";
import { MONO_FONT, SANS_FONT } from "../arvet/arvetFonts";
import { SITE_PALETTE, TAX_SAFE } from "../tax/taxTheme";
import { POWER4_OUT, waterfallEntry } from "./oppussingMotion";

/**
 * Daylight editorial HUD for Oppussing35s.
 * Navbar (NN/09) + one value card per screen, cascading in with the waterfall grammar.
 */

type Tone = "default" | "emerald" | "terracotta" | "cta" | "brass";

interface CardSpec {
  kicker: string;
  value: string;
  sub: string;
  tone: Tone;
  valueSize?: number;
}

const CARDS: CardSpec[] = [
  {
    kicker: "BOLIGVERDI I DAG",
    value: "5 400 000 kr",
    sub: "OPPUSSING FØR SALG",
    tone: "default",
  },
  {
    kicker: "NYTT KJØKKEN",
    value: "350 000 kr",
    sub: "DEL AV OPPUSSINGEN",
    tone: "default",
  },
  {
    kicker: "NYTT BAD",
    value: "280 000 kr",
    sub: "DEL AV OPPUSSINGEN",
    tone: "default",
  },
  {
    kicker: "TIL SAMMEN",
    value: "630 000 kr",
    sub: "OPPUSSINGSKOSTNAD",
    tone: "brass",
  },
  {
    kicker: "VERDIØKNING",
    value: "+400 000 kr",
    sub: "SELGER DU ETTERPÅ",
    tone: "emerald",
  },
  {
    kicker: "NETTO TAP",
    value: "−230 000 kr",
    sub: "DU FÅR IKKE IGJEN ALT",
    tone: "terracotta",
  },
  {
    kicker: "NABOLAGETS TAK",
    value: "5 800 000 kr",
    sub: "HØYESTE SALGSPRIS",
    tone: "default",
  },
  {
    kicker: "ETTER OPPUSSING",
    value: "6 030 000 kr",
    sub: "230 000 OVER TAKET",
    tone: "terracotta",
  },
  {
    kicker: "GRATIS VERDIVURDERING",
    value: "vurderboligen.no",
    sub: "0 kr · Under 60 sek · Ingen e-post",
    tone: "cta",
    valueSize: 66,
  },
];

function useSceneIndex(frame: number, timeline: TimelineData): number {
  let idx = 0;
  for (let i = 0; i < timeline.scenes.length; i++) {
    if (frame >= timeline.scenes[i].startFrame) idx = i;
  }
  return idx;
}

const LogoMark: React.FC<{ size?: number }> = ({ size = 38 }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden>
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
    />
  </svg>
);

export interface OppussingNavbarProps {
  frame: number;
  timeline: TimelineData;
}

export const OppussingNavbar: React.FC<OppussingNavbarProps> = ({ frame, timeline }) => {
  const idx = useSceneIndex(frame, timeline);
  const num = String(idx + 1).padStart(2, "0");
  const total = String(timeline.scenes.length).padStart(2, "0");
  const totalProgress = Math.min(1, frame / Math.max(1, timeline.totalFrames));

  const barIn = interpolate(frame, [0, 14], [0, 1], {
    easing: POWER4_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        top: 44,
        left: TAX_SAFE.marginX,
        right: TAX_SAFE.marginX,
        display: "flex",
        flexDirection: "column",
        gap: 10,
        opacity: barIn,
        transform: `translateY(${(1 - barIn) * -12}px)`,
        pointerEvents: "none",
        zIndex: 45,
      }}
    >
      <div
        style={{
          height: 82,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 22px",
          backgroundColor: "rgba(255,255,255,0.93)",
          border: `1.5px solid ${SITE_PALETTE.sageMid}`,
          boxShadow: "0 10px 26px rgba(17,23,20,0.06)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <LogoMark size={38} />
          <span
            style={{
              fontFamily: SANS_FONT,
              fontSize: 34,
              fontWeight: 800,
              letterSpacing: "-0.02em",
            }}
          >
            <span style={{ color: SITE_PALETTE.logoForest }}>Vurder</span>
            <span style={{ color: SITE_PALETTE.logoEmerald }}>Boligen</span>
          </span>
        </div>
        <span
          style={{
            fontFamily: MONO_FONT,
            fontSize: 22,
            fontWeight: 600,
            letterSpacing: "0.14em",
            color: SITE_PALETTE.inkMuted,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {num}/{total} · OPPUSSING FØR SALG
        </span>
      </div>
      <div style={{ height: 4, width: "100%", backgroundColor: SITE_PALETTE.sageMid }}>
        <div
          style={{
            height: 4,
            width: `${totalProgress * 100}%`,
            backgroundColor: SITE_PALETTE.logoEmerald,
          }}
        />
      </div>
    </div>
  );
};

export interface OppussingHUDProps {
  frame: number;
  fps: number;
  timeline: TimelineData;
}

export const OppussingHUD: React.FC<OppussingHUDProps> = ({ frame, timeline }) => {
  const idx = useSceneIndex(frame, timeline);
  const scene = timeline.scenes[idx];
  const localFrame = frame - scene.startFrame;
  const card = CARDS[idx];

  const cardIn = waterfallEntry(localFrame, 8, 44, 12);
  const subIn = waterfallEntry(localFrame, 16, 34, 12);

  const isCta = card.tone === "cta";
  const valueColor =
    card.tone === "terracotta"
      ? SITE_PALETTE.terracotta
      : card.tone === "emerald"
        ? SITE_PALETTE.logoEmerald
        : isCta
          ? SITE_PALETTE.inkBlack
          : SITE_PALETTE.logoForest;

  const cardBg = isCta ? SITE_PALETTE.sageAction : "rgba(255,255,255,0.95)";
  const cardBorder = isCta ? SITE_PALETTE.pineDark : SITE_PALETTE.sageMid;
  const accentBorder =
    card.tone === "cta"
      ? SITE_PALETTE.pineDark
      : card.tone === "terracotta"
        ? SITE_PALETTE.terracotta
        : card.tone === "emerald"
          ? SITE_PALETTE.logoEmerald
          : card.tone === "brass"
            ? "#C8A96E"
            : SITE_PALETTE.pineDeep;

  return (
    <div
      style={{
        position: "absolute",
        left: TAX_SAFE.marginX,
        right: TAX_SAFE.marginX,
        bottom: 132,
        zIndex: 35,
        opacity: cardIn.opacity,
        transform: `translateY(${cardIn.translateY}px)`,
      }}
    >
      <div
        style={{
          backgroundColor: cardBg,
          border: `1.5px solid ${cardBorder}`,
          borderLeft: `6px solid ${accentBorder}`,
          boxShadow: "0 18px 44px rgba(17,23,20,0.10)",
          padding: isCta ? "26px 30px 30px" : "22px 30px 26px",
          display: "flex",
          flexDirection: "column",
          gap: 6,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span
            style={{
              fontFamily: MONO_FONT,
              fontSize: 23,
              fontWeight: 600,
              letterSpacing: "0.16em",
              color: isCta ? SITE_PALETTE.logoForest : SITE_PALETTE.inkMuted,
            }}
          >
            {card.kicker}
          </span>
          <span
            style={{
              fontFamily: MONO_FONT,
              fontSize: 21,
              fontWeight: 500,
              letterSpacing: "0.12em",
              color: SITE_PALETTE.inkMuted,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {String(idx + 1).padStart(2, "0")} / {String(timeline.scenes.length).padStart(2, "0")}
          </span>
        </div>
        <div
          style={{
            fontFamily: SANS_FONT,
            fontSize: card.valueSize ?? 78,
            fontWeight: 800,
            lineHeight: 1.02,
            letterSpacing: "-0.03em",
            color: valueColor,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {card.value}
        </div>
        <div
          style={{
            fontFamily: isCta ? SANS_FONT : MONO_FONT,
            fontSize: isCta ? 28 : 24,
            fontWeight: isCta ? 700 : 500,
            letterSpacing: isCta ? "-0.01em" : "0.08em",
            color: isCta ? SITE_PALETTE.logoForest : SITE_PALETTE.inkMuted,
            opacity: subIn.opacity,
            transform: `translateY(${subIn.translateY * 0.5}px)`,
          }}
        >
          {card.sub}
        </div>
      </div>
    </div>
  );
};
