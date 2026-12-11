import React from "react";
import { Easing, interpolate } from "remotion";
import { TimelineData } from "../theme";
import { RollingOdometer } from "../ui/RollingOdometer";
import { MONO_FONT, SANS_FONT, SERIF_FONT } from "./arvetFonts";
import { POWER4_OUT, waterfallEntry } from "./arvetMotion";
import { SITE_PALETTE, TAX_SAFE } from "../tax/taxTheme";

const EASE_OUT = Easing.bezier(0.16, 1, 0.3, 1);

const VurderBoligenLogoMark: React.FC<{ size?: number }> = ({ size = 42 }) => (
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

export interface ArvetNavbarProps {
  frame: number;
  timeline: TimelineData;
}

/**
 * Persistent Top Editorial Navbar Strip (remains rock-steady above seam transforms across Scenes 1..6).
 */
export const ArvetNavbar: React.FC<ArvetNavbarProps> = ({ frame, timeline }) => {
  let sceneIdx = 0;
  for (let i = 0; i < timeline.scenes.length; i++) {
    if (frame >= timeline.scenes[i].startFrame) {
      sceneIdx = i;
    }
  }
  if (sceneIdx >= 6) return null;

  const totalProgress = Math.min(1, frame / Math.max(1, timeline.totalFrames));
  const chapterTag = `0${sceneIdx + 1}/07 · SKATTELOVEN § 9-7`;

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

export interface ArvetHUDProps {
  frame: number;
  fps: number;
  timeline: TimelineData;
}

/**
 * Editorial HUD Cards for ArvetBolig58s (waterfallEntry cascades, IBM Plex Mono metadata,
 * composed Scene 7 End Card matching Inverse Zoom-Through Z-sign discipline).
 */
export const ArvetHUD: React.FC<ArvetHUDProps> = ({ frame, timeline }) => {
  let sceneIdx = 0;
  for (let i = 0; i < timeline.scenes.length; i++) {
    if (frame >= timeline.scenes[i].startFrame) {
      sceneIdx = i;
    }
  }
  const sc = timeline.scenes[sceneIdx];
  const localFrame = frame - sc.startFrame;
  const dur = sc.durationFrames;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        fontFamily: SANS_FONT,
        zIndex: 30,
      }}
    >
      {sceneIdx === 0 && <Scene1HookCard localFrame={localFrame} dur={dur} />}
      {sceneIdx === 1 && <Scene2RulesCard localFrame={localFrame} dur={dur} />}
      {sceneIdx === 2 && <Scene3DocFeeCard localFrame={localFrame} dur={dur} />}
      {sceneIdx === 3 && <Scene4EtakstCard localFrame={localFrame} dur={dur} />}
      {sceneIdx === 4 && <Scene5SplitCard localFrame={localFrame} dur={dur} />}
      {sceneIdx === 5 && <Scene6PhoneStrip localFrame={localFrame} />}
      {sceneIdx === 6 && <Scene7EditorialEndCard localFrame={localFrame} />}
    </div>
  );
};

const Scene1HookCard: React.FC<{ localFrame: number; dur: number }> = ({ localFrame, dur }) => {
  // Weight-tiered waterfallEntry (no soft opacity fade fighting the snap!)
  const cCard = waterfallEntry(localFrame, 6, 48, 12);
  const cSub = waterfallEntry(localFrame, 9, 32, 10);
  const cKpi = waterfallEntry(localFrame, 12, 56, 12);

  const warnShow = localFrame >= Math.round(dur * 0.56);
  const odoProg = interpolate(localFrame, [Math.round(dur * 0.58), Math.round(dur * 0.88)], [0, 1], {
    easing: POWER4_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        bottom: 112,
        left: TAX_SAFE.marginX,
        right: TAX_SAFE.marginX,
        opacity: cCard.opacity,
        transform: `translate3d(0, ${cCard.translateY}px, 0)`,
      }}
    >
      <div
        style={{
          backgroundColor: SITE_PALETTE.bgWhite,
          border: `2px solid ${warnShow ? SITE_PALETTE.terracotta : SITE_PALETTE.pineDeep}`,
          padding: "24px 28px",
          boxShadow: "0 20px 50px rgba(17, 23, 20, 0.14)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 18,
        }}
      >
        <div>
          <div
            style={{
              fontFamily: MONO_FONT,
              fontSize: 18,
              fontWeight: 700,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              color: SITE_PALETTE.logoEmerald,
              marginBottom: 6,
            }}
          >
            ARVET BOLIG · NORGE 2026
          </div>
          <div
            style={{
              fontFamily: SERIF_FONT,
              fontSize: 38,
              fontWeight: 700,
              lineHeight: 1.12,
              color: SITE_PALETTE.inkBlack,
            }}
          >
            0 kr i arveavgift
          </div>
          <div
            style={{
              fontSize: 22,
              fontWeight: 600,
              color: SITE_PALETTE.inkMuted,
              marginTop: 6,
              opacity: cSub.opacity,
              transform: `translate3d(0, ${cSub.translateY * 0.35}px, 0)`,
            }}
          >
            {warnShow ? "Men 2 klassiske feil i oppgjøret koster dyrt" : "Avviklet i 2014 for bolig og hytte"}
          </div>
        </div>

        <div
          style={{
            backgroundColor: warnShow ? SITE_PALETTE.terracottaBg : SITE_PALETTE.sageLight,
            border: `2px solid ${warnShow ? SITE_PALETTE.terracotta : SITE_PALETTE.sageMid}`,
            padding: "14px 20px",
            textAlign: "right",
            minWidth: 268,
            opacity: cKpi.opacity,
            transform: `translate3d(0, ${cKpi.translateY * 0.35}px, 0)`,
          }}
        >
          <div
            style={{
              fontFamily: MONO_FONT,
              fontSize: 16,
              fontWeight: 700,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              color: warnShow ? SITE_PALETTE.terracotta : SITE_PALETTE.pineDeep,
            }}
          >
            {warnShow ? "2 FEIL KOSTER" : "ARVEAVGIFT"}
          </div>
          <div
            style={{
              fontSize: 44,
              fontWeight: 800,
              fontVariantNumeric: "tabular-nums",
              color: warnShow ? SITE_PALETTE.terracotta : SITE_PALETTE.logoForest,
              marginTop: 2,
            }}
          >
            {warnShow ? (
              <RollingOdometer
                value={Math.round(100000 * odoProg)}
                prefix="+"
                suffix=" kr"
                fontSize={44}
                fontWeight={800}
                color={SITE_PALETTE.terracotta}
              />
            ) : (
              "0 kr"
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const Scene2RulesCard: React.FC<{ localFrame: number; dur: number }> = ({ localFrame, dur }) => {
  // Composed container arrives with seam; tiles cascade inside cleanly
  const items = [
    { label: "Arveavgift (2014)", val: "0 kr", at: 24 },
    { label: "Privat skifteattest", val: "0 kr", at: Math.round(dur * 0.36) },
    { label: "Tinglysing (Kartverket)", val: "545 kr", at: Math.round(dur * 0.66) },
  ];

  return (
    <div
      style={{
        position: "absolute",
        bottom: 112,
        left: TAX_SAFE.marginX,
        right: TAX_SAFE.marginX,
      }}
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr 1fr",
          gap: 12,
          backgroundColor: SITE_PALETTE.bgWhite,
          border: `2px solid ${SITE_PALETTE.pineDeep}`,
          padding: 18,
          boxShadow: "0 20px 46px rgba(17, 23, 20, 0.12)",
        }}
      >
        {items.map((it, i) => {
          const active = localFrame >= it.at;
          const tileWf = waterfallEntry(localFrame, i * 3, 28, 10);
          return (
            <div
              key={i}
              style={{
                backgroundColor: active ? SITE_PALETTE.sageLight : SITE_PALETTE.neutralLight,
                border: `2px solid ${active ? SITE_PALETTE.logoEmerald : SITE_PALETTE.borderSubtle}`,
                padding: "14px 14px",
                opacity: tileWf.opacity,
                transform: `translate3d(0, ${tileWf.translateY * 0.4}px, 0)`,
              }}
            >
              <div style={{ fontSize: 19, fontWeight: 700, color: SITE_PALETTE.inkMuted }}>
                {it.label}
              </div>
              <div
                style={{
                  fontSize: 42,
                  fontWeight: 800,
                  fontVariantNumeric: "tabular-nums",
                  color: active ? SITE_PALETTE.logoForest : SITE_PALETTE.inkCharcoal,
                  marginTop: 6,
                }}
              >
                {it.val}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const Scene3DocFeeCard: React.FC<{ localFrame: number; dur: number }> = ({ localFrame, dur }) => {
  const leftWf = waterfallEntry(localFrame, 2, 34, 11);
  const rightWf = waterfallEntry(localFrame, 5, 44, 11);
  const countT = interpolate(
    localFrame,
    [Math.round(dur * 0.44), Math.round(dur * 0.85)],
    [0, 1],
    { easing: EASE_OUT, extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <div
      style={{
        position: "absolute",
        bottom: 112,
        left: TAX_SAFE.marginX,
        right: TAX_SAFE.marginX,
      }}
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 14,
          backgroundColor: SITE_PALETTE.bgWhite,
          border: `2px solid ${SITE_PALETTE.pineDeep}`,
          padding: 20,
          boxShadow: "0 20px 46px rgba(17, 23, 20, 0.14)",
        }}
      >
        <div
          style={{
            backgroundColor: SITE_PALETTE.sageLight,
            border: `2px solid ${SITE_PALETTE.logoEmerald}`,
            padding: "16px 20px",
            opacity: leftWf.opacity,
            transform: `translate3d(0, ${leftWf.translateY * 0.4}px, 0)`,
          }}
        >
          <div style={{ fontFamily: MONO_FONT, fontSize: 17, fontWeight: 700, color: SITE_PALETTE.logoEmerald }}>
            DIREKTE DØDSBOSALG
          </div>
          <div style={{ fontSize: 46, fontWeight: 800, color: SITE_PALETTE.logoForest, marginTop: 4 }}>
            545 kr
          </div>
          <div style={{ fontSize: 20, fontWeight: 600, color: SITE_PALETTE.inkMuted, marginTop: 4 }}>
            0 % dokumentavgift
          </div>
        </div>

        <div
          style={{
            backgroundColor: SITE_PALETTE.terracottaBg,
            border: `2px solid ${SITE_PALETTE.terracotta}`,
            padding: "16px 20px",
            opacity: rightWf.opacity,
            transform: `translate3d(0, ${rightWf.translateY * 0.4}px, 0)`,
          }}
        >
          <div style={{ fontFamily: MONO_FONT, fontSize: 17, fontWeight: 700, color: SITE_PALETTE.terracotta }}>
            UTKJØP 2/3 ANDEL (2,5 %)
          </div>
          <div
            style={{
              fontSize: 46,
              fontWeight: 800,
              fontVariantNumeric: "tabular-nums",
              color: SITE_PALETTE.terracotta,
              marginTop: 4,
            }}
          >
            <RollingOdometer
              value={Math.round(125000 * countT)}
              suffix=" kr"
              fontSize={46}
              fontWeight={800}
              color={SITE_PALETTE.terracotta}
            />
          </div>
          <div style={{ fontSize: 20, fontWeight: 600, color: SITE_PALETTE.inkMuted, marginTop: 4 }}>
            På 5 mill. kr utkjøpt søskendel
          </div>
        </div>
      </div>
    </div>
  );
};

const Scene4EtakstCard: React.FC<{ localFrame: number; dur: number }> = ({ localFrame, dur }) => {
  // Composed during Zoom-Through entry (matched Z sign!), badge confirms on exact stamp hit frame
  const stamped = localFrame >= Math.round(dur * 0.40);

  return (
    <div
      style={{
        position: "absolute",
        bottom: 112,
        left: TAX_SAFE.marginX,
        right: TAX_SAFE.marginX,
      }}
    >
      <div
        style={{
          backgroundColor: SITE_PALETTE.bgWhite,
          border: `2px solid ${stamped ? SITE_PALETTE.logoEmerald : SITE_PALETTE.pineDeep}`,
          padding: "22px 26px",
          boxShadow: "0 20px 46px rgba(17, 23, 20, 0.14)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 16,
        }}
      >
        <div>
          <div
            style={{
              fontFamily: MONO_FONT,
              fontSize: 17,
              fontWeight: 700,
              letterSpacing: "0.06em",
              color: SITE_PALETTE.pineDeep,
              marginBottom: 4,
            }}
          >
            FEIL #2 · SKRIFTELIG VERDIVURDERING
          </div>
          <div
            style={{
              fontFamily: SERIF_FONT,
              fontSize: 34,
              fontWeight: 700,
              color: SITE_PALETTE.inkBlack,
            }}
          >
            Innhent E-takst rett etter dødsfallet
          </div>
          <div style={{ fontSize: 21, fontWeight: 600, color: SITE_PALETTE.inkMuted, marginTop: 4 }}>
            Dokumenterer inngangsverdi · Hindrer søskenkonflikt
          </div>
        </div>

        <div
          style={{
            backgroundColor: stamped ? SITE_PALETTE.logoEmerald : SITE_PALETTE.sageLight,
            border: `2px solid ${stamped ? SITE_PALETTE.logoForest : SITE_PALETTE.pineDeep}`,
            padding: "14px 20px",
            textAlign: "center",
            minWidth: 214,
          }}
        >
          <div
            style={{
              fontFamily: MONO_FONT,
              fontSize: 16,
              fontWeight: 700,
              color: stamped ? "#FFFFFF" : SITE_PALETTE.pineDeep,
            }}
          >
            SKATTELOVEN
          </div>
          <div
            style={{
              fontSize: 36,
              fontWeight: 800,
              color: stamped ? "#FFFFFF" : SITE_PALETTE.inkBlack,
            }}
          >
            § 9-7 ✓
          </div>
        </div>
      </div>
    </div>
  );
};

const Scene5SplitCard: React.FC<{ localFrame: number; dur: number }> = ({ localFrame, dur }) => {
  const kpiWf = waterfallEntry(localFrame, 3, 36, 11);
  const countT = interpolate(
    localFrame,
    [Math.round(dur * 0.42), Math.round(dur * 0.88)],
    [0, 1],
    { easing: EASE_OUT, extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <div
      style={{
        position: "absolute",
        bottom: 112,
        left: TAX_SAFE.marginX,
        right: TAX_SAFE.marginX,
      }}
    >
      <div
        style={{
          backgroundColor: SITE_PALETTE.bgWhite,
          border: `2px solid ${SITE_PALETTE.logoEmerald}`,
          padding: "22px 26px",
          boxShadow: "0 20px 46px rgba(17, 23, 20, 0.14)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 16,
        }}
      >
        <div>
          <div style={{ fontFamily: MONO_FONT, fontSize: 17, fontWeight: 700, color: SITE_PALETTE.pineDeep }}>
            7 500 000 KR − 143 050 KR (MEGLER & OPPGJØR)
          </div>
          <div
            style={{
              fontFamily: SERIF_FONT,
              fontSize: 32,
              fontWeight: 700,
              color: SITE_PALETTE.inkBlack,
              marginTop: 4,
            }}
          >
            Netto fordeling til 3 arvinger
          </div>
          <div style={{ fontSize: 21, fontWeight: 600, color: SITE_PALETTE.inkMuted, marginTop: 4 }}>
            7 356 950 kr delt likt mellom tre søsken
          </div>
        </div>

        <div
          style={{
            backgroundColor: SITE_PALETTE.sageLight,
            border: `2px solid ${SITE_PALETTE.logoEmerald}`,
            padding: "14px 20px",
            textAlign: "right",
            minWidth: 290,
            opacity: kpiWf.opacity,
            transform: `translate3d(0, ${kpiWf.translateY * 0.4}px, 0)`,
          }}
        >
          <div style={{ fontFamily: MONO_FONT, fontSize: 16, fontWeight: 700, color: SITE_PALETTE.logoEmerald }}>
            PER ARVING (3 STK)
          </div>
          <div
            style={{
              fontSize: 40,
              fontWeight: 800,
              fontVariantNumeric: "tabular-nums",
              color: SITE_PALETTE.logoForest,
              marginTop: 2,
            }}
          >
            <RollingOdometer
              value={Math.round(2452317 * countT)}
              suffix=" kr"
              fontSize={40}
              fontWeight={800}
              color={SITE_PALETTE.logoForest}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

const Scene6PhoneStrip: React.FC<{ localFrame: number }> = ({ localFrame }) => {
  const wf = waterfallEntry(localFrame, 12, 34, 11);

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
          <div style={{ fontFamily: MONO_FONT, fontSize: 22, fontWeight: 700, color: SITE_PALETTE.logoForest }}>
            vurderboligen.no/verktoy/arvet-bolig
          </div>
          <div style={{ fontSize: 20, fontWeight: 600, color: SITE_PALETTE.inkMuted, marginTop: 2 }}>
            Gratis · Nøytral verdivurdering for hele familien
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
          0 kr →
        </div>
      </div>
    </div>
  );
};

/**
 * Scene 7 End Card — Composed cleanly from Frame 0 so the Inverse Zoom-Through (1.22 -> 1.0)
 * executes with zero competing grow-from-small intro (cut-the-curve §2 Sign Discipline!).
 */
const Scene7EditorialEndCard: React.FC<{ localFrame: number }> = ({ localFrame }) => {
  const sheenX = interpolate(localFrame, [42, 130], [-140, 140], {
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
        padding: `120px ${TAX_SAFE.marginX}px 160px ${TAX_SAFE.marginX}px`,
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 920,
          backgroundColor: SITE_PALETTE.bgWhite,
          border: `2.5px solid ${SITE_PALETTE.pineDeep}`,
          padding: "56px 48px",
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
          ARVET BOLIG & PRIVAT SKIFTE · 2026
        </div>

        <div
          style={{
            fontFamily: SERIF_FONT,
            fontSize: 62,
            fontWeight: 700,
            lineHeight: 1.12,
            letterSpacing: "-0.02em",
            color: SITE_PALETTE.inkBlack,
            marginBottom: 22,
          }}
        >
          Regn ut familieoppgjøret på sekunder
        </div>

        <div
          style={{
            fontSize: 29,
            fontWeight: 500,
            lineHeight: 1.38,
            color: SITE_PALETTE.inkMuted,
            marginBottom: 42,
            maxWidth: 740,
          }}
        >
          Se netto utbetaling per arving og få en gratis, nøytral verdivurdering hele familien kan enes om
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
            Beregn oppgjøret gratis →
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
            marginBottom: 38,
          }}
        >
          vurderboligen.no/verktoy/arvet-bolig
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr 1fr",
            gap: 12,
            width: "100%",
          }}
        >
          {[
            { top: "0 kr", bottom: "Under 60 sek" },
            { top: "Ingen e-post", bottom: "Kun navn & mobil" },
            { top: "Nøytral E-takst", bottom: "For hele familien" },
          ].map((b, idx) => (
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
