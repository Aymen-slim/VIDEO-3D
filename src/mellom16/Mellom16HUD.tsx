import React from "react";
import { interpolate } from "remotion";
import { TimelineData } from "../theme";
import { RollingOdometer } from "../ui/RollingOdometer";
import { MONO_FONT, SANS_FONT, SERIF_FONT } from "../arvet/arvetFonts";
import { POWER4_OUT, waterfallEntry } from "./mellom16Motion";
import { SITE_PALETTE, TAX_SAFE } from "../tax/taxTheme";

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

export interface Mellom16NavbarProps {
  frame: number;
  timeline: TimelineData;
}

/**
 * Persistent Top Editorial Navbar Strip (rock-steady above seam transforms across Scenes 1..7).
 */
export const Mellom16Navbar: React.FC<Mellom16NavbarProps> = ({ frame, timeline }) => {
  let sceneIdx = 0;
  for (let i = 0; i < timeline.scenes.length; i++) {
    if (frame >= timeline.scenes[i].startFrame) {
      sceneIdx = i;
    }
  }
  if (sceneIdx >= 7) return null;

  const totalProgress = Math.min(1, frame / Math.max(1, timeline.totalFrames));
  const chapterTag = `0${sceneIdx + 1}/08 · MELLOMFINANSIERING`;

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

export interface Mellom16HUDProps {
  frame: number;
  fps: number;
  timeline: TimelineData;
}

export const Mellom16HUD: React.FC<Mellom16HUDProps> = ({ frame, timeline }) => {
  let sceneIdx = 0;
  for (let i = 0; i < timeline.scenes.length; i++) {
    if (frame >= timeline.scenes[i].startFrame) {
      sceneIdx = i;
    }
  }
  const sc = timeline.scenes[sceneIdx];
  const localFrame = frame - sc.startFrame;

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
      {sceneIdx === 0 && <Scene1HookCard localFrame={localFrame} />}
      {sceneIdx === 1 && <Scene2DossierCard localFrame={localFrame} />}
      {sceneIdx === 2 && <Scene3DaysCard localFrame={localFrame} />}
      {sceneIdx === 3 && <Scene4RateCard localFrame={localFrame} />}
      {sceneIdx === 4 && <Scene5StressCard localFrame={localFrame} />}
      {sceneIdx === 5 && <Scene6PlanCard localFrame={localFrame} />}
      {sceneIdx === 6 && <Scene7PhoneStrip localFrame={localFrame} />}
      {sceneIdx === 7 && <Scene8EditorialEndCard localFrame={localFrame} />}
    </div>
  );
};

const Scene1HookCard: React.FC<{ localFrame: number }> = ({ localFrame }) => {
  const cCard = waterfallEntry(localFrame, 6, 48, 12);
  const cRight = waterfallEntry(localFrame, 42, 36, 12);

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
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
        <div
          style={{
            backgroundColor: SITE_PALETTE.bgWhite,
            border: `2px solid ${SITE_PALETTE.pineDeep}`,
            padding: "20px 22px",
            boxShadow: "0 18px 42px rgba(17, 23, 20, 0.12)",
          }}
        >
          <div style={{ fontFamily: MONO_FONT, fontSize: 16, fontWeight: 700, color: SITE_PALETTE.pineDeep }}>
            GAMMEL BOLIG
          </div>
          <div style={{ fontSize: 38, fontWeight: 800, color: SITE_PALETTE.inkBlack, marginTop: 4 }}>
            Ikke solgt
          </div>
          <div style={{ fontSize: 20, fontWeight: 600, color: SITE_PALETTE.inkMuted, marginTop: 4 }}>
            Eksisterende lån løper
          </div>
        </div>

        <div
          style={{
            backgroundColor: SITE_PALETTE.terracottaBg,
            border: `2px solid ${SITE_PALETTE.terracotta}`,
            padding: "20px 22px",
            boxShadow: "0 18px 42px rgba(17, 23, 20, 0.12)",
            opacity: cRight.opacity,
            transform: `translate3d(0, ${cRight.translateY * 0.45}px, 0)`,
          }}
        >
          <div style={{ fontFamily: MONO_FONT, fontSize: 16, fontWeight: 700, color: SITE_PALETTE.terracotta }}>
            NY BOLIG
          </div>
          <div style={{ fontSize: 38, fontWeight: 800, color: SITE_PALETTE.terracotta, marginTop: 4 }}>
            Kjøpt først
          </div>
          <div style={{ fontSize: 20, fontWeight: 600, color: SITE_PALETTE.inkCharcoal, marginTop: 4 }}>
            Krever mellomfinansiering
          </div>
        </div>
      </div>
    </div>
  );
};

const Scene2DossierCard: React.FC<{ localFrame: number }> = ({ localFrame }) => {
  const cCard = waterfallEntry(localFrame, 6, 44, 12);
  const stamped = localFrame >= 104;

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
          border: `2px solid ${stamped ? SITE_PALETTE.terracotta : SITE_PALETTE.pineDeep}`,
          borderLeft: `6px solid ${SITE_PALETTE.terracotta}`,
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
              color: SITE_PALETTE.terracotta,
              marginBottom: 6,
            }}
          >
            MELLOMFINANSIERING · KONTROLL
          </div>
          <div
            style={{
              fontFamily: SERIF_FONT,
              fontSize: 44,
              fontWeight: 700,
              lineHeight: 1.1,
              color: SITE_PALETTE.inkBlack,
            }}
          >
            Regn nøye før du byr
          </div>
        </div>

        <div
          style={{
            backgroundColor: SITE_PALETTE.terracottaBg,
            border: `2px solid ${SITE_PALETTE.terracotta}`,
            padding: "14px 22px",
            textAlign: "right",
            minWidth: 168,
          }}
        >
          <div style={{ fontFamily: MONO_FONT, fontSize: 15, fontWeight: 700, color: SITE_PALETTE.terracotta }}>
            BELASTNING
          </div>
          <div style={{ fontSize: 44, fontWeight: 800, color: SITE_PALETTE.terracotta }}>
            2 LÅN
          </div>
        </div>
      </div>
    </div>
  );
};

const Scene3DaysCard: React.FC<{ localFrame: number }> = ({ localFrame }) => {
  const cCard = waterfallEntry(localFrame, 8, 44, 12);
  const odoProg = interpolate(localFrame, [42, 134], [0, 1], {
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
          border: `2px solid ${SITE_PALETTE.pineDeep}`,
          padding: "22px 26px",
          boxShadow: "0 20px 50px rgba(17, 23, 20, 0.14)",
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
              marginBottom: 6,
            }}
          >
            OMSETNINGSTID · NORGE
          </div>
          <div
            style={{
              fontFamily: SERIF_FONT,
              fontSize: 40,
              fontWeight: 700,
              color: SITE_PALETTE.inkBlack,
            }}
          >
            Snittid å selge bolig
          </div>
          <div style={{ fontSize: 20, fontWeight: 600, color: SITE_PALETTE.inkMuted, marginTop: 4 }}>
            Nesten 2 måneder før oppgjøret kommer
          </div>
        </div>

        <div
          style={{
            backgroundColor: SITE_PALETTE.terracottaBg,
            border: `2px solid ${SITE_PALETTE.terracotta}`,
            padding: "14px 20px",
            textAlign: "right",
            minWidth: 250,
          }}
        >
          <div style={{ fontFamily: MONO_FONT, fontSize: 16, fontWeight: 700, color: SITE_PALETTE.terracotta }}>
            NORGESSNITT
          </div>
          <div style={{ marginTop: 2 }}>
            <RollingOdometer
              value={Math.round(55 * odoProg)}
              suffix=" dager"
              fontSize={44}
              fontWeight={800}
              color={SITE_PALETTE.terracotta}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

const Scene4RateCard: React.FC<{ localFrame: number }> = ({ localFrame }) => {
  const cCard = waterfallEntry(localFrame, 8, 44, 12);
  const clamped = localFrame >= 242;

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
          border: `2px solid ${clamped ? SITE_PALETTE.terracotta : SITE_PALETTE.pineDeep}`,
          borderLeft: `6px solid ${SITE_PALETTE.terracotta}`,
          padding: "22px 26px",
          boxShadow: "0 20px 50px rgba(17, 23, 20, 0.14)",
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
              marginBottom: 6,
            }}
          >
            STYRINGSRENTE · NORGES BANK
          </div>
          <div
            style={{
              fontFamily: SERIF_FONT,
              fontSize: 40,
              fontWeight: 700,
              color: SITE_PALETTE.inkBlack,
            }}
          >
            {clamped ? "Dyrt med to lån samtidig" : "4,5 % styringsrente"}
          </div>
          <div style={{ fontSize: 20, fontWeight: 600, color: SITE_PALETTE.inkMuted, marginTop: 4 }}>
            {clamped ? "Renter på både gammel og ny bolig" : "Høy rentebelastning på mellomlån"}
          </div>
        </div>

        <div
          style={{
            backgroundColor: SITE_PALETTE.terracottaBg,
            border: `2px solid ${SITE_PALETTE.terracotta}`,
            padding: "14px 22px",
            textAlign: "right",
            minWidth: 190,
          }}
        >
          <div style={{ fontFamily: MONO_FONT, fontSize: 15, fontWeight: 700, color: SITE_PALETTE.terracotta }}>
            {clamped ? "STATUS" : "RENTE"}
          </div>
          <div
            style={{
              fontSize: 44,
              fontWeight: 800,
              fontVariantNumeric: "tabular-nums",
              color: SITE_PALETTE.terracotta,
            }}
          >
            {clamped ? "2 LÅN" : "4,5 %"}
          </div>
        </div>
      </div>
    </div>
  );
};

const Scene5StressCard: React.FC<{ localFrame: number }> = ({ localFrame }) => {
  const cCard = waterfallEntry(localFrame, 6, 44, 12);
  const showTest = localFrame >= 112;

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
          border: `2px solid ${showTest ? SITE_PALETTE.terracotta : SITE_PALETTE.pineDeep}`,
          padding: "22px 26px",
          boxShadow: "0 20px 50px rgba(17, 23, 20, 0.14)",
        }}
      >
        {!showTest ? (
          <div>
            <div style={{ fontFamily: MONO_FONT, fontSize: 17, fontWeight: 700, color: SITE_PALETTE.pineDeep }}>
              ØKONOMISK SJEKK
            </div>
            <div
              style={{
                fontFamily: SERIF_FONT,
                fontSize: 44,
                fontWeight: 700,
                color: SITE_PALETTE.inkBlack,
                marginTop: 6,
              }}
            >
              Spørsmålet er enkelt.
            </div>
          </div>
        ) : (
          <>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div
                  style={{
                    fontFamily: MONO_FONT,
                    fontSize: 17,
                    fontWeight: 700,
                    letterSpacing: "0.06em",
                    color: SITE_PALETTE.terracotta,
                  }}
                >
                  STRESSTEST · DOBLE BOLIGKOSTNADER
                </div>
                <div
                  style={{
                    fontFamily: SERIF_FONT,
                    fontSize: 36,
                    fontWeight: 700,
                    color: SITE_PALETTE.inkBlack,
                    marginTop: 4,
                  }}
                >
                  Hvis salget drar ut
                </div>
              </div>
              <div
                style={{
                  fontFamily: MONO_FONT,
                  fontSize: 24,
                  fontWeight: 800,
                  color: SITE_PALETTE.terracotta,
                  backgroundColor: SITE_PALETTE.terracottaBg,
                  border: `1.5px solid ${SITE_PALETTE.terracotta}`,
                  padding: "8px 16px",
                }}
              >
                3–6 mnd
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 8, marginTop: 14 }}>
              {["M1", "M2", "M3", "M4", "M5", "M6"].map((lbl, idx) => {
                const stacked = localFrame >= 194 + idx * 24;
                const danger = idx >= 2;
                return (
                  <div
                    key={lbl}
                    style={{
                      textAlign: "center",
                      padding: "8px 4px",
                      backgroundColor: stacked
                        ? danger
                          ? SITE_PALETTE.terracotta
                          : SITE_PALETTE.pineDeep
                        : SITE_PALETTE.sageLight,
                      color: stacked ? "#FFFFFF" : SITE_PALETTE.inkCharcoal,
                      fontFamily: MONO_FONT,
                      fontSize: 18,
                      fontWeight: 700,
                      border: `1.5px solid ${stacked && danger ? SITE_PALETTE.terracotta : SITE_PALETTE.sageMid}`,
                    }}
                  >
                    {lbl} · {stacked ? "2×" : "1×"}
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

const Scene6PlanCard: React.FC<{ localFrame: number }> = ({ localFrame }) => {
  const cCard = waterfallEntry(localFrame, 8, 44, 12);
  const step1Done = localFrame >= 76;
  const step2Done = localFrame >= 190;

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
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
        <div
          style={{
            backgroundColor: step1Done ? SITE_PALETTE.sageLight : SITE_PALETTE.bgWhite,
            border: `2px solid ${step1Done ? SITE_PALETTE.logoEmerald : SITE_PALETTE.sageMid}`,
            padding: "18px 20px",
            boxShadow: "0 18px 42px rgba(17, 23, 20, 0.12)",
          }}
        >
          <div style={{ fontFamily: MONO_FONT, fontSize: 16, fontWeight: 700, color: SITE_PALETTE.logoEmerald }}>
            {step1Done ? "✓ STEG 1" : "STEG 1"}
          </div>
          <div style={{ fontSize: 28, fontWeight: 800, color: SITE_PALETTE.inkBlack, marginTop: 4 }}>
            Overtakelsesdato
          </div>
          <div style={{ fontSize: 19, fontWeight: 600, color: SITE_PALETTE.inkMuted, marginTop: 4 }}>
            Planlegg smart før bud
          </div>
        </div>

        <div
          style={{
            backgroundColor: step2Done ? SITE_PALETTE.sageLight : SITE_PALETTE.bgWhite,
            border: `2px solid ${step2Done ? SITE_PALETTE.logoEmerald : SITE_PALETTE.sageMid}`,
            padding: "18px 20px",
            boxShadow: "0 18px 42px rgba(17, 23, 20, 0.12)",
          }}
        >
          <div style={{ fontFamily: MONO_FONT, fontSize: 16, fontWeight: 700, color: SITE_PALETTE.logoEmerald }}>
            {step2Done ? "✓ STEG 2" : "STEG 2"}
          </div>
          <div style={{ fontSize: 28, fontWeight: 800, color: SITE_PALETTE.inkBlack, marginTop: 4 }}>
            Boligens verdi først
          </div>
          <div style={{ fontSize: 19, fontWeight: 600, color: SITE_PALETTE.inkMuted, marginTop: 4 }}>
            Realistisk salgsoversikt
          </div>
        </div>
      </div>
    </div>
  );
};

const Scene7PhoneStrip: React.FC<{ localFrame: number }> = ({ localFrame }) => {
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
          <div style={{ fontFamily: MONO_FONT, fontSize: 20, fontWeight: 700, color: SITE_PALETTE.logoForest }}>
            vurderboligen.no/verktoy/mellomfinansiering
          </div>
          <div style={{ fontSize: 20, fontWeight: 600, color: SITE_PALETTE.inkMuted, marginTop: 2 }}>
            Gratis · Test alle boligkalkulatorer på sekunder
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
 * Scene 8 End Card — Composed cleanly from Frame 0 for Inverse Zoom-Through (1.22 -> 1.0)
 */
const Scene8EditorialEndCard: React.FC<{ localFrame: number }> = ({ localFrame }) => {
  const sheenX = interpolate(localFrame, [24, 98], [-140, 140], {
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
          MELLOMFINANSIERING & BOLIGVERDI · 2026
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
          Regn på boligbyttet før du byr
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
          Test mellomfinansiering, planlegg overtakelse og få oversikt over boligens verdi først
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
            Test kalkulatorene gratis →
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
          vurderboligen.no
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
            { top: "3–6 mnd", bottom: "Dobbel bolig-test" },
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
