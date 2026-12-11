import React from "react";
import { Easing, interpolate, spring } from "remotion";
import { TimelineData } from "../theme";
import { RollingOdometer } from "../ui/RollingOdometer";
import { SANS_FONT, SERIF_FONT } from "./taxFonts";
import { SITE_PALETTE, TAX_SAFE } from "./taxTheme";

const EASE_OUT = Easing.bezier(0.16, 1, 0.3, 1);

/**
 * Exact VurderBoligen.no Brand Mark (dark forest house outline + emerald upward arrow).
 */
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

export interface TaxHUDProps {
  frame: number;
  fps: number;
  timeline: TimelineData;
}

/**
 * Authentic https://vurderboligen.no/ Scandinavian Editorial HUD across all 7 scenes:
 * - Strict 0px sharp architectural corners (--kr-radius: 0px)
 * - #FFFFFF / #EDF0E7 / #DCE2CF surfaces, #5D726A pine, #B8C49E olive-sage CTAs, #B85A3F terracotta alerts
 * - Source Serif 4 editorial headings + Albert Sans tabular numerals
 */
export const TaxHUD: React.FC<TaxHUDProps> = ({ frame, fps, timeline }) => {
  let sceneIdx = 0;
  for (let i = 0; i < timeline.scenes.length; i++) {
    if (frame >= timeline.scenes[i].startFrame) {
      sceneIdx = i;
    }
  }
  const sc = timeline.scenes[sceneIdx];
  const localFrame = frame - sc.startFrame;
  const dur = sc.durationFrames;

  const exitAlpha =
    sceneIdx < 6
      ? interpolate(localFrame, [dur - 10, dur - 2], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1;

  const totalProgress = Math.min(1, frame / Math.max(1, timeline.totalFrames));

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
      {/* Top Editorial VurderBoligen.no Navbar Strip (Scenes 1..6) */}
      {sceneIdx < 6 && (
        <div
          style={{
            position: "absolute",
            top: 52,
            left: TAX_SAFE.marginX,
            right: TAX_SAFE.marginX,
            display: "flex",
            flexDirection: "column",
            gap: 10,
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
                fontSize: 19,
                fontWeight: 700,
                letterSpacing: "0.07em",
                textTransform: "uppercase",
                color: SITE_PALETTE.pineDark,
                backgroundColor: SITE_PALETTE.bgWhite,
                border: `1.5px solid ${SITE_PALETTE.pineDeep}`,
                padding: "5px 14px",
              }}
            >
              Skatteloven § 9-3
            </div>
          </div>

          {/* Crisp 0px Pine Progress Track */}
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
      )}

      {sceneIdx === 0 && <Scene1HookCard localFrame={localFrame} fps={fps} exitAlpha={exitAlpha} />}
      {sceneIdx === 1 && <Scene2RuleCard localFrame={localFrame} fps={fps} exitAlpha={exitAlpha} />}
      {sceneIdx === 2 && <Scene3TrapCard localFrame={localFrame} fps={fps} exitAlpha={exitAlpha} />}
      {sceneIdx === 3 && <Scene4MathCard localFrame={localFrame} fps={fps} exitAlpha={exitAlpha} />}
      {sceneIdx === 4 && <Scene5CabinCard localFrame={localFrame} fps={fps} exitAlpha={exitAlpha} />}
      {sceneIdx === 5 && <Scene6PhonePill localFrame={localFrame} fps={fps} exitAlpha={exitAlpha} />}
      {sceneIdx === 6 && <Scene7EditorialEndCard localFrame={localFrame} fps={fps} />}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 1: 22 %-FELLEN HOOK CARD (-440 000 kr)                               */
/* -------------------------------------------------------------------------- */
const Scene1HookCard: React.FC<{ localFrame: number; fps: number; exitAlpha: number }> = ({
  localFrame,
  fps,
  exitAlpha,
}) => {
  const enter = spring({
    frame: Math.max(0, localFrame - 20),
    fps,
    config: { damping: 17, stiffness: 180, mass: 0.8 },
  });
  const roll = interpolate(localFrame, [72, 165], [0, 1], {
    easing: EASE_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        bottom: 145,
        left: TAX_SAFE.marginX,
        right: TAX_SAFE.marginX,
        opacity: enter * exitAlpha,
        transform: `translateY(${(1 - enter) * 40}px)`,
      }}
    >
      <div
        style={{
          backgroundColor: SITE_PALETTE.bgWhite,
          border: `2px solid ${SITE_PALETTE.terracotta}`,
          borderLeft: `8px solid ${SITE_PALETTE.terracotta}`,
          padding: "26px 32px",
          boxShadow: "0 20px 50px rgba(41, 40, 35, 0.14)",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 8,
          }}
        >
          <span
            style={{
              fontSize: 21,
              fontWeight: 800,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: SITE_PALETTE.terracotta,
            }}
          >
            ▲ 22 %-fellen ved boligsalg
          </span>
          <span
            style={{
              fontSize: 20,
              fontWeight: 700,
              backgroundColor: SITE_PALETTE.terracottaBg,
              color: SITE_PALETTE.terracotta,
              border: `1px solid ${SITE_PALETTE.terracotta}`,
              padding: "4px 12px",
            }}
          >
            Én feil dato
          </span>
        </div>

        <RollingOdometer
          value={440_000 * roll}
          minDigits={6}
          prefix="−"
          suffix=" kr"
          fontSize={74}
          fontWeight={800}
          color={SITE_PALETTE.terracotta}
        />

        <div
          style={{
            marginTop: 8,
            fontSize: 25,
            fontWeight: 600,
            color: SITE_PALETTE.inkMuted,
          }}
        >
          Unødvendig gevinstskatt ved 2 mill. kr i verdistigning
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 2: SKATTELOVEN § 9-3 — 12 MND. EIE + 12 AV 24 MND. BOTID            */
/* -------------------------------------------------------------------------- */
const Scene2RuleCard: React.FC<{ localFrame: number; fps: number; exitAlpha: number }> = ({
  localFrame,
  fps,
  exitAlpha,
}) => {
  const enter = spring({
    frame: Math.max(0, localFrame - 8),
    fps,
    config: { damping: 18, stiffness: 180, mass: 0.8 },
  });
  const c1 = spring({
    frame: Math.max(0, localFrame - 58),
    fps,
    config: { damping: 14, stiffness: 250, mass: 0.6 },
  });
  const c2 = spring({
    frame: Math.max(0, localFrame - 125),
    fps,
    config: { damping: 14, stiffness: 250, mass: 0.6 },
  });

  return (
    <div
      style={{
        position: "absolute",
        bottom: 145,
        left: TAX_SAFE.marginX,
        right: TAX_SAFE.marginX,
        opacity: enter * exitAlpha,
        transform: `translateY(${(1 - enter) * 40}px)`,
      }}
    >
      <div
        style={{
          backgroundColor: SITE_PALETTE.bgWhite,
          border: `2px solid ${SITE_PALETTE.pineDeep}`,
          borderLeft: `8px solid ${SITE_PALETTE.pineDeep}`,
          padding: "26px 32px",
          boxShadow: "0 20px 50px rgba(41, 40, 35, 0.14)",
        }}
      >
        <div
          style={{
            fontFamily: SERIF_FONT,
            fontSize: 34,
            fontWeight: 700,
            color: SITE_PALETTE.inkBlack,
            marginBottom: 18,
          }}
        >
          To krav for 0 % skatt på bolig
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {[
            { title: "Eiertid: Over 12 måneder", sub: "Fra kjøp til salgstidspunkt", pop: c1 },
            { title: "Botid: Minst 12 av siste 24 mnd.", sub: "Folkeregistrert / faktisk bruk", pop: c2 },
          ].map((row, idx) => (
            <div
              key={idx}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 16,
                backgroundColor: SITE_PALETTE.sageLight,
                border: `1.5px solid ${row.pop > 0.2 ? SITE_PALETTE.pineDeep : SITE_PALETTE.sageMid}`,
                padding: "14px 18px",
              }}
            >
              <span
                style={{
                  width: 36,
                  height: 36,
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: row.pop > 0.2 ? SITE_PALETTE.logoEmerald : SITE_PALETTE.sageMid,
                  color: "#FFFFFF",
                  fontSize: 22,
                  fontWeight: 800,
                  transform: `scale(${0.8 + row.pop * 0.2})`,
                }}
              >
                ✓
              </span>
              <div>
                <div style={{ fontSize: 27, fontWeight: 800, color: SITE_PALETTE.inkBlack }}>
                  {row.title}
                </div>
                <div style={{ fontSize: 21, fontWeight: 500, color: SITE_PALETTE.inkMuted }}>
                  {row.sub}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 3: THE TRAP — OVERTAKELSE VS BUDAKSEPT                               */
/* -------------------------------------------------------------------------- */
const Scene3TrapCard: React.FC<{ localFrame: number; fps: number; exitAlpha: number }> = ({
  localFrame,
  fps,
  exitAlpha,
}) => {
  const enter = spring({
    frame: Math.max(0, localFrame - 10),
    fps,
    config: { damping: 18, stiffness: 180, mass: 0.8 },
  });
  const slam = spring({
    frame: Math.max(0, localFrame - 110),
    fps,
    config: { damping: 13, stiffness: 240, mass: 0.7 },
  });

  return (
    <div
      style={{
        position: "absolute",
        bottom: 145,
        left: TAX_SAFE.marginX,
        right: TAX_SAFE.marginX,
        opacity: enter * exitAlpha,
        transform: `translateY(${(1 - enter) * 40}px)`,
      }}
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 16,
        }}
      >
        {/* Left: OVERTAKELSE (WRONG!) */}
        <div
          style={{
            backgroundColor: SITE_PALETTE.bgWhite,
            border: `2px solid ${SITE_PALETTE.borderStrong}`,
            padding: "24px 24px",
            opacity: 0.88,
          }}
        >
          <div
            style={{
              fontSize: 20,
              fontWeight: 800,
              letterSpacing: "0.06em",
              color: SITE_PALETTE.inkMuted,
              marginBottom: 10,
            }}
          >
            ✕ TELLER IKKE
          </div>
          <div
            style={{
              fontFamily: SERIF_FONT,
              fontSize: 34,
              fontWeight: 700,
              color: SITE_PALETTE.inkMuted,
              textDecoration: slam > 0.3 ? "line-through" : "none",
              marginBottom: 8,
            }}
          >
            Overtakelse
          </div>
          <div style={{ fontSize: 22, fontWeight: 500, color: SITE_PALETTE.inkMuted }}>
            Nøkkeloverlevering 2–3 mnd. senere teller ikke
          </div>
        </div>

        {/* Right: BUDAKSEPT (THE REAL DATE!) */}
        <div
          style={{
            backgroundColor: slam > 0.2 ? SITE_PALETTE.terracotta : SITE_PALETTE.sageLight,
            border: `2.5px solid ${SITE_PALETTE.terracotta}`,
            padding: "24px 24px",
            transform: `scale(${0.96 + slam * 0.05})`,
            boxShadow:
              slam > 0.2 ? "0 18px 44px rgba(184, 90, 63, 0.35)" : "0 10px 26px rgba(0,0,0,0.08)",
          }}
        >
          <div
            style={{
              fontSize: 20,
              fontWeight: 800,
              letterSpacing: "0.06em",
              color: slam > 0.2 ? "#FFF1F0" : SITE_PALETTE.terracotta,
              marginBottom: 10,
            }}
          >
            ▲ SKATTEETATENS DATO
          </div>
          <div
            style={{
              fontFamily: SERIF_FONT,
              fontSize: 36,
              fontWeight: 700,
              color: slam > 0.2 ? "#FFFFFF" : SITE_PALETTE.inkBlack,
              marginBottom: 8,
            }}
          >
            Budaksept
          </div>
          <div
            style={{
              fontSize: 22,
              fontWeight: 600,
              color: slam > 0.2 ? "#FFF1F0" : SITE_PALETTE.inkCharcoal,
            }}
          >
            Dagen du sier «ja» til budet avgjør alt!
          </div>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 4: MATH COMPARISON — 440 000 KR VS 0 KR                              */
/* -------------------------------------------------------------------------- */
const Scene4MathCard: React.FC<{ localFrame: number; fps: number; exitAlpha: number }> = ({
  localFrame,
  fps,
  exitAlpha,
}) => {
  const enter = spring({
    frame: Math.max(0, localFrame - 10),
    fps,
    config: { damping: 18, stiffness: 180, mass: 0.8 },
  });
  const roll = interpolate(localFrame, [78, 165], [0, 1], {
    easing: EASE_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const savePop = spring({
    frame: Math.max(0, localFrame - 190),
    fps,
    config: { damping: 16, stiffness: 200, mass: 0.7 },
  });

  return (
    <div
      style={{
        position: "absolute",
        bottom: 138,
        left: TAX_SAFE.marginX,
        right: TAX_SAFE.marginX,
        opacity: enter * exitAlpha,
        transform: `translateY(${(1 - enter) * 40}px)`,
      }}
    >
      <div
        style={{
          backgroundColor: SITE_PALETTE.bgWhite,
          border: `2px solid ${SITE_PALETTE.sageMid}`,
          padding: "22px 26px",
          boxShadow: "0 20px 50px rgba(41, 40, 35, 0.14)",
        }}
      >
        <div
          style={{
            fontSize: 21,
            fontWeight: 800,
            letterSpacing: "0.07em",
            textTransform: "uppercase",
            color: SITE_PALETTE.pineDeep,
            marginBottom: 14,
            textAlign: "center",
          }}
        >
          Eksempel · 2 000 000 kr i gevinst
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          {/* Left: 2 uker for tidlig */}
          <div
            style={{
              backgroundColor: SITE_PALETTE.terracottaBg,
              border: `2px solid ${SITE_PALETTE.terracotta}`,
              padding: "18px 20px",
            }}
          >
            <div style={{ fontSize: 20, fontWeight: 800, color: SITE_PALETTE.terracotta }}>
              2 uker for tidlig
            </div>
            <RollingOdometer
              value={440_000 * roll}
              minDigits={6}
              suffix=" kr"
              fontSize={44}
              fontWeight={800}
              color={SITE_PALETTE.terracotta}
            />
            <div style={{ fontSize: 20, fontWeight: 600, color: SITE_PALETTE.inkCharcoal }}>
              22 % skatt rett ut
            </div>
          </div>

          {/* Right: Riktig budaksept-dato */}
          <div
            style={{
              backgroundColor: SITE_PALETTE.sageLight,
              border: `2px solid ${SITE_PALETTE.logoEmerald}`,
              padding: "18px 20px",
            }}
          >
            <div style={{ fontSize: 20, fontWeight: 800, color: SITE_PALETTE.logoEmerald }}>
              Riktig budaksept
            </div>
            <div
              style={{
                fontSize: 44,
                fontWeight: 800,
                lineHeight: 1.26,
                color: SITE_PALETTE.logoForest,
              }}
            >
              0 kr
            </div>
            <div style={{ fontSize: 20, fontWeight: 600, color: SITE_PALETTE.inkCharcoal }}>
              100 % skattefritt salg
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Olive-Sage Highlight Strip */}
      <div
        style={{
          marginTop: 14,
          opacity: savePop,
          transform: `translateY(${(1 - savePop) * 16}px)`,
          backgroundColor: SITE_PALETTE.sageAction,
          border: `2px solid ${SITE_PALETTE.pineDeep}`,
          padding: "14px 24px",
          textAlign: "center",
          fontSize: 28,
          fontWeight: 800,
          color: SITE_PALETTE.inkBlack,
        }}
      >
        ✓ 2 uker tålmodighet = 440 000 kr spart
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 5: CABIN (HYTTE) 5-OF-8-YEAR RULE                                    */
/* -------------------------------------------------------------------------- */
const Scene5CabinCard: React.FC<{ localFrame: number; fps: number; exitAlpha: number }> = ({
  localFrame,
  fps,
  exitAlpha,
}) => {
  const enter = spring({
    frame: Math.max(0, localFrame - 10),
    fps,
    config: { damping: 18, stiffness: 180, mass: 0.8 },
  });

  return (
    <div
      style={{
        position: "absolute",
        bottom: 145,
        left: TAX_SAFE.marginX,
        right: TAX_SAFE.marginX,
        opacity: enter * exitAlpha,
        transform: `translateY(${(1 - enter) * 40}px)`,
      }}
    >
      <div
        style={{
          backgroundColor: SITE_PALETTE.bgWhite,
          border: `2px solid ${SITE_PALETTE.pineDeep}`,
          borderLeft: `8px solid ${SITE_PALETTE.pineDeep}`,
          padding: "24px 30px",
          boxShadow: "0 20px 50px rgba(41, 40, 35, 0.14)",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 10,
          }}
        >
          <span
            style={{
              fontSize: 20,
              fontWeight: 800,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: SITE_PALETTE.pineDeep,
            }}
          >
            Hytte & Fritidsbolig · § 9-3 (4)
          </span>
          <span
            style={{
              fontSize: 19,
              fontWeight: 800,
              color: SITE_PALETTE.terracotta,
              backgroundColor: SITE_PALETTE.terracottaBg,
              border: `1px solid ${SITE_PALETTE.terracotta}`,
              padding: "4px 12px",
            }}
          >
            Også fra budaksept
          </span>
        </div>

        <div
          style={{
            fontFamily: SERIF_FONT,
            fontSize: 38,
            fontWeight: 700,
            color: SITE_PALETTE.inkBlack,
            marginBottom: 14,
          }}
        >
          5 år eiertid · 5 av siste 8 år i bruk
        </div>

        <div style={{ fontSize: 24, fontWeight: 600, color: SITE_PALETTE.inkMuted }}>
          Ellers utløses 22 % gevinstskatt på hele hyttegevinsten
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 6: MINIMAL EDITORIAL PILL BELOW 3D SMARTPHONE                        */
/* -------------------------------------------------------------------------- */
const Scene6PhonePill: React.FC<{ localFrame: number; fps: number; exitAlpha: number }> = ({
  localFrame,
  fps,
  exitAlpha,
}) => {
  const enter = spring({
    frame: Math.max(0, localFrame - 16),
    fps,
    config: { damping: 18, stiffness: 170, mass: 0.8 },
  });

  return (
    <div
      style={{
        position: "absolute",
        bottom: 132,
        left: TAX_SAFE.marginX,
        right: TAX_SAFE.marginX,
        display: "flex",
        justifyContent: "center",
        opacity: enter * exitAlpha,
        transform: `translateY(${(1 - enter) * 26}px)`,
      }}
    >
      <div
        style={{
          backgroundColor: SITE_PALETTE.bgWhite,
          border: `2px solid ${SITE_PALETTE.pineDeep}`,
          padding: "14px 28px",
          display: "inline-flex",
          alignItems: "center",
          gap: 12,
          boxShadow: "0 14px 36px rgba(41, 40, 35, 0.14)",
        }}
      >
        <span
          style={{
            width: 12,
            height: 12,
            backgroundColor: SITE_PALETTE.logoEmerald,
          }}
        />
        <span style={{ fontSize: 25, fontWeight: 800, color: SITE_PALETTE.logoForest }}>
          vurderboligen.no/verktoy/gevinstskatt
        </span>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 7: FULL VURDERBOLIGEN.NO SCANDINAVIAN EDITORIAL END CARD             */
/* -------------------------------------------------------------------------- */
const Scene7EditorialEndCard: React.FC<{ localFrame: number; fps: number }> = ({
  localFrame,
  fps,
}) => {
  const veilAlpha = interpolate(localFrame, [35, 78], [0, 0.96], {
    easing: EASE_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const cardSpring = spring({
    frame: Math.max(0, localFrame - 52),
    fps,
    config: { damping: 18, stiffness: 155, mass: 0.85 },
  });

  const ctaSpring = spring({
    frame: Math.max(0, localFrame - 92),
    fps,
    config: { damping: 15, stiffness: 180, mass: 0.75 },
  });

  const sheenX = interpolate(localFrame, [130, 210], [-140, 140], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  if (veilAlpha <= 0.01) return null;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        backgroundColor: `rgba(237, 240, 231, ${veilAlpha})`,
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
          opacity: cardSpring,
          transform: `translateY(${(1 - cardSpring) * 40}px)`,
          boxShadow: "0 28px 70px rgba(41, 40, 35, 0.14)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
        }}
      >
        {/* Exact VurderBoligen Brand Mark + Wordmark */}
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

        {/* Eyebrow Pill */}
        <div
          style={{
            fontSize: 22,
            fontWeight: 800,
            letterSpacing: "0.09em",
            textTransform: "uppercase",
            color: SITE_PALETTE.terracotta,
            backgroundColor: SITE_PALETTE.terracottaBg,
            border: `1.5px solid ${SITE_PALETTE.terracotta}`,
            padding: "8px 20px",
            marginBottom: 24,
          }}
        >
          Unngå 22 %-fellen i 2026
        </div>

        {/* Editorial Source Serif 4 Headline */}
        <div
          style={{
            fontFamily: SERIF_FONT,
            fontSize: 64,
            fontWeight: 700,
            lineHeight: 1.12,
            letterSpacing: "-0.02em",
            color: SITE_PALETTE.inkBlack,
            marginBottom: 22,
          }}
        >
          Sjekk budaksept-datoen før du selger bolig eller hytte
        </div>

        <div
          style={{
            fontSize: 30,
            fontWeight: 500,
            lineHeight: 1.38,
            color: SITE_PALETTE.inkMuted,
            marginBottom: 44,
            maxWidth: 740,
          }}
        >
          Gratis gevinstskatt-kalkulator og uforpliktende verdivurdering fra lokale meglere
        </div>

        {/* Exact VurderBoligen.no Primary Olive-Sage CTA Button (#B8C49E, 0px corners, #000000 ink!) */}
        <div
          style={{
            position: "relative",
            overflow: "hidden",
            width: "100%",
            opacity: ctaSpring,
            transform: `scale(${0.92 + ctaSpring * 0.08})`,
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
              fontSize: 40,
              fontWeight: 800,
              color: SITE_PALETTE.inkBlack,
              letterSpacing: "-0.02em",
            }}
          >
            Sjekk skatten din gratis →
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

        {/* Direct Calculator URL */}
        <div
          style={{
            fontSize: 28,
            fontWeight: 800,
            color: SITE_PALETTE.logoEmerald,
            marginBottom: 38,
            opacity: ctaSpring,
          }}
        >
          vurderboligen.no/verktoy/gevinstskatt
        </div>

        {/* 3 Sharp Architectural Trust Strips (Mirroring /koble-til-megler!) */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr 1fr",
            gap: 12,
            width: "100%",
            opacity: ctaSpring,
          }}
        >
          {[
            { top: "0 kr", bottom: "Under 60 sek" },
            { top: "Ingen e-post", bottom: "Kun navn & mobil" },
            { top: "GDPR-trygg", bottom: "Lokale meglere" },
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
