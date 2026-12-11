import React from "react";
import { Easing, interpolate, spring } from "remotion";
import { INTER_FONT } from "../fonts";
import { PALETTE, SAFE_AREA, TimelineData } from "../theme";
import { RollingOdometer } from "./RollingOdometer";

const EASE_OUT = Easing.bezier(0.16, 1, 0.3, 1);

const END_CARD_CITIES = [
  "Oslo",
  "Bærum",
  "Bergen",
  "Stavanger",
  "Trondheim",
  "Drammen",
];

const MAP_CITIES_STRIP = [
  "Oslo",
  "Bærum",
  "Bergen",
  "Stavanger",
  "Trondheim",
  "Drammen",
  "Kristiansand",
  "Tromsø",
];

export interface SceneHUDProps {
  frame: number;
  fps: number;
  timeline: TimelineData;
}

/**
 * Architectural Glass HUD Overlays (Scenes 1-5) + High-Contrast VurderBoligen.no End Card (Scene 6).
 * Every element respects 9:16 title-safe margins (sides >= 80px, bottom >= 130px).
 */
export const SceneHUD: React.FC<SceneHUDProps> = ({ frame, fps, timeline }) => {
  let sceneIdx = 0;
  for (let i = 0; i < timeline.scenes.length; i++) {
    if (frame >= timeline.scenes[i].startFrame) {
      sceneIdx = i;
    }
  }
  const sc = timeline.scenes[sceneIdx];
  const localFrame = frame - sc.startFrame;
  const dur = sc.durationFrames;

  // Quick snappy cut-out fade on final 10 frames of scenes 1..5
  const exitAlpha =
    sceneIdx < 5
      ? interpolate(localFrame, [dur - 12, dur - 2], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        fontFamily: INTER_FONT,
        zIndex: 30,
      }}
    >
      {/* Subtle Top Brand Watermark (Scenes 1-5, hides when Scene 6 End Card takes over) */}
      {sceneIdx < 5 && (
        <div
          style={{
            position: "absolute",
            top: 64,
            left: SAFE_AREA.marginX,
            right: SAFE_AREA.marginX,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            opacity: 0.85,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div
              style={{
                width: 10,
                height: 10,
                borderRadius: "50%",
                backgroundColor: PALETTE.emeraldLaser,
                boxShadow: `0 0 12px ${PALETTE.emeraldLaser}`,
              }}
            />
            <span
              style={{
                fontSize: 22,
                fontWeight: 700,
                letterSpacing: "0.02em",
                color: PALETTE.textPrimary,
              }}
            >
              Vurder<span style={{ color: PALETTE.emeraldLaser }}>Boligen</span>.no
            </span>
          </div>
          <div
            style={{
              fontSize: 19,
              fontWeight: 600,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: PALETTE.textSecondary,
              backgroundColor: "rgba(12, 17, 22, 0.56)",
              border: `1px solid ${PALETTE.glassBorder}`,
              padding: "6px 14px",
              borderRadius: 999,
            }}
          >
            {`0${sceneIdx + 1} / 06`}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* SCENE 1 HUD — Rolling Odometer to 6 500 000 kr + Property Perimeter    */}
      {/* ===================================================================== */}
      {sceneIdx === 0 && (
        <Scene1HUD localFrame={localFrame} fps={fps} exitAlpha={exitAlpha} />
      )}

      {/* ===================================================================== */}
      {/* SCENE 2 HUD — Invoice/Checklist Card (400 000+ kr)                     */}
      {/* ===================================================================== */}
      {sceneIdx === 1 && (
        <Scene2HUD localFrame={localFrame} fps={fps} exitAlpha={exitAlpha} />
      )}

      {/* ===================================================================== */}
      {/* SCENE 3 HUD — 1 450 m² Tomt + +38 % Tomteverdi                         */}
      {/* ===================================================================== */}
      {sceneIdx === 2 && (
        <Scene3HUD localFrame={localFrame} fps={fps} exitAlpha={exitAlpha} />
      )}

      {/* ===================================================================== */}
      {/* SCENE 4 HUD — Norway Cities Strip + 10-Year Growth Odometer            */}
      {/* ===================================================================== */}
      {sceneIdx === 3 && (
        <Scene4HUD localFrame={localFrame} fps={fps} exitAlpha={exitAlpha} />
      )}

      {/* ===================================================================== */}
      {/* SCENE 5 HUD — Minimal Phone Badge                                      */}
      {/* ===================================================================== */}
      {sceneIdx === 4 && (
        <Scene5HUD localFrame={localFrame} fps={fps} exitAlpha={exitAlpha} />
      )}

      {/* ===================================================================== */}
      {/* SCENE 6 — Neighborhood Pull-Back Tag + Full VurderBoligen.no End Card  */}
      {/* ===================================================================== */}
      {sceneIdx === 5 && <Scene6EndCard localFrame={localFrame} fps={fps} />}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 1 HUD                                                                */
/* -------------------------------------------------------------------------- */
const Scene1HUD: React.FC<{ localFrame: number; fps: number; exitAlpha: number }> = ({
  localFrame,
  fps,
  exitAlpha,
}) => {
  const enter = spring({
    frame: Math.max(0, localFrame - 28),
    fps,
    config: { damping: 18, stiffness: 150, mass: 0.85 },
  });
  const rollT = interpolate(localFrame, [42, 162], [0, 1], {
    easing: EASE_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const currentVal = 1_250_000 + (6_500_000 - 1_250_000) * rollT;

  return (
    <div
      style={{
        position: "absolute",
        bottom: 165,
        left: SAFE_AREA.marginX,
        right: SAFE_AREA.marginX,
        opacity: enter * exitAlpha,
        transform: `translateY(${(1 - enter) * 44}px)`,
      }}
    >
      <div
        style={{
          backgroundColor: PALETTE.glassBg,
          backdropFilter: "blur(18px)",
          border: `1.5px solid rgba(52, 211, 153, 0.36)`,
          borderLeft: `6px solid ${PALETTE.emeraldLaser}`,
          borderRadius: 24,
          padding: "28px 34px",
          boxShadow: "0 24px 60px rgba(0, 0, 0, 0.6)",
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
              fontSize: 22,
              fontWeight: 700,
              letterSpacing: "0.09em",
              textTransform: "uppercase",
              color: PALETTE.emeraldBright,
            }}
          >
            ● Estimert boligverdi
          </span>
          <span
            style={{
              fontSize: 21,
              fontWeight: 600,
              color: PALETTE.textSecondary,
              backgroundColor: "rgba(52, 211, 153, 0.12)",
              padding: "5px 14px",
              borderRadius: 999,
            }}
          >
            Enebolig · 1 450 m²
          </span>
        </div>

        <RollingOdometer
          value={currentVal}
          minDigits={7}
          fontSize={74}
          fontWeight={900}
          color="#ffffff"
          suffix=" kr"
        />

        <div
          style={{
            marginTop: 10,
            fontSize: 24,
            fontWeight: 500,
            color: PALETTE.textMuted,
          }}
        >
          Tomtegrense og markedsverdi kartlagt automatisk
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 2 HUD — RENOVATION INVOICE CHECKLIST                                 */
/* -------------------------------------------------------------------------- */
const Scene2HUD: React.FC<{ localFrame: number; fps: number; exitAlpha: number }> = ({
  localFrame,
  fps,
  exitAlpha,
}) => {
  const enter = spring({
    frame: Math.max(0, localFrame - 12),
    fps,
    config: { damping: 18, stiffness: 155, mass: 0.9 },
  });

  const items = [
    { label: "Kjøkken & baderom", cost: "220 000 kr", trigger: 38, color: PALETTE.redAlert },
    { label: "Fasade, maling & stillas", cost: "105 000 kr", trigger: 84, color: PALETTE.amberWarn },
    { label: "Elektriker & rørlegger", cost: "85 000 kr", trigger: 130, color: PALETTE.amberWarn },
  ];

  const costT = interpolate(localFrame, [42, 168], [0, 1], {
    easing: EASE_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const costVal = 400_000 * costT;

  const badgeSpring = spring({
    frame: Math.max(0, localFrame - 178),
    fps,
    config: { damping: 16, stiffness: 180, mass: 0.75 },
  });

  return (
    <div
      style={{
        position: "absolute",
        bottom: 145,
        left: SAFE_AREA.marginX,
        right: SAFE_AREA.marginX,
        opacity: enter * exitAlpha,
        transform: `translateY(${(1 - enter) * 52}px)`,
      }}
    >
      <div
        style={{
          backgroundColor: "rgba(14, 19, 25, 0.86)",
          backdropFilter: "blur(20px)",
          border: `1.5px solid rgba(251, 191, 36, 0.42)`,
          borderLeft: `6px solid ${PALETTE.amberWarn}`,
          borderRadius: 24,
          padding: "26px 32px",
          boxShadow: "0 24px 64px rgba(0, 0, 0, 0.68)",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 18,
          }}
        >
          <span
            style={{
              fontSize: 21,
              fontWeight: 800,
              letterSpacing: "0.09em",
              textTransform: "uppercase",
              color: PALETTE.amberWarn,
            }}
          >
            ▲ Oppussingskostnad før salg
          </span>
          <span
            style={{
              fontSize: 20,
              fontWeight: 700,
              color: "#fca5a5",
              backgroundColor: "rgba(248, 113, 113, 0.16)",
              padding: "4px 12px",
              borderRadius: 999,
            }}
          >
            Lav avkastning
          </span>
        </div>

        {/* Checklist rows ticking off with red/amber checkmarks */}
        <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 20 }}>
          {items.map((item, idx) => {
            const checkPop = spring({
              frame: Math.max(0, localFrame - item.trigger),
              fps,
              config: { damping: 14, stiffness: 240, mass: 0.6 },
            });
            const checked = localFrame >= item.trigger;
            return (
              <div
                key={idx}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "10px 14px",
                  borderRadius: 12,
                  backgroundColor: checked
                    ? "rgba(251, 191, 36, 0.09)"
                    : "rgba(30, 41, 59, 0.35)",
                  border: `1px solid ${
                    checked ? "rgba(251, 191, 36, 0.28)" : "rgba(148, 163, 184, 0.12)"
                  }`,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <span
                    style={{
                      width: 30,
                      height: 30,
                      borderRadius: 8,
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 19,
                      fontWeight: 900,
                      backgroundColor: checked ? item.color : "rgba(148,163,184,0.18)",
                      color: checked ? "#140f08" : "transparent",
                      transform: `scale(${checked ? 0.8 + checkPop * 0.2 : 0.9})`,
                    }}
                  >
                    ✓
                  </span>
                  <span
                    style={{
                      fontSize: 27,
                      fontWeight: 600,
                      color: checked ? "#f8fafc" : "#94a3b8",
                    }}
                  >
                    {item.label}
                  </span>
                </div>
                <span
                  style={{
                    fontSize: 26,
                    fontWeight: 800,
                    fontVariantNumeric: "tabular-nums",
                    color: checked ? item.color : "#64748b",
                  }}
                >
                  {item.cost}
                </span>
              </div>
            );
          })}
        </div>

        {/* Total Rolling Counter */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "baseline",
            borderTop: "1px solid rgba(148, 163, 184, 0.2)",
            paddingTop: 16,
          }}
        >
          <span style={{ fontSize: 24, fontWeight: 700, color: PALETTE.textSecondary }}>
            Total utgift:
          </span>
          <RollingOdometer
            value={costVal}
            minDigits={6}
            fontSize={62}
            fontWeight={900}
            color={PALETTE.amberWarn}
            suffix="+ kr"
          />
        </div>
      </div>

      {/* Emerald Alternative Callout Pill: "Selg «som den er» uten oppussing" */}
      <div
        style={{
          marginTop: 16,
          opacity: badgeSpring,
          transform: `translateY(${(1 - badgeSpring) * 18}px) scale(${0.95 + badgeSpring * 0.05})`,
          backgroundColor: "rgba(6, 78, 59, 0.88)",
          border: `1.5px solid ${PALETTE.emeraldLaser}`,
          borderRadius: 16,
          padding: "16px 26px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 12,
          boxShadow: "0 12px 32px rgba(5, 150, 105, 0.32)",
        }}
      >
        <span style={{ fontSize: 28, fontWeight: 800, color: PALETTE.emeraldBright }}>✓</span>
        <span style={{ fontSize: 29, fontWeight: 800, color: "#ecfdf5" }}>
          Selg «som den er» uten oppussing
        </span>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 3 HUD — HIDDEN PLOT VALUE (+38 % TOMTEVERDI)                         */
/* -------------------------------------------------------------------------- */
const Scene3HUD: React.FC<{ localFrame: number; fps: number; exitAlpha: number }> = ({
  localFrame,
  fps,
  exitAlpha,
}) => {
  const enter = spring({
    frame: Math.max(0, localFrame - 34),
    fps,
    config: { damping: 18, stiffness: 150, mass: 0.85 },
  });
  const pctT = interpolate(localFrame, [115, 220], [0, 38], {
    easing: EASE_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const splitReveal = spring({
    frame: Math.max(0, localFrame - 110),
    fps,
    config: { damping: 16, stiffness: 170, mass: 0.75 },
  });

  return (
    <div
      style={{
        position: "absolute",
        bottom: 155,
        left: SAFE_AREA.marginX,
        right: SAFE_AREA.marginX,
        opacity: enter * exitAlpha,
        transform: `translateY(${(1 - enter) * 44}px)`,
      }}
    >
      {/* Floating Parcel Size Badge */}
      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 12,
          backgroundColor: "rgba(14, 19, 25, 0.84)",
          border: `1.5px solid rgba(251, 191, 36, 0.55)`,
          borderRadius: 999,
          padding: "10px 22px",
          marginBottom: 14,
        }}
      >
        <span style={{ color: PALETTE.amberWarn, fontSize: 22, fontWeight: 800 }}>◆</span>
        <span style={{ fontSize: 25, fontWeight: 800, color: "#fef3c7" }}>
          1 450 m² tomt · Fradelingspotensial
        </span>
      </div>

      <div
        style={{
          backgroundColor: PALETTE.glassBg,
          backdropFilter: "blur(18px)",
          border: `1.5px solid rgba(52, 211, 153, 0.45)`,
          borderLeft: `6px solid ${PALETTE.emeraldLaser}`,
          borderRadius: 24,
          padding: "28px 34px",
          boxShadow: "0 24px 60px rgba(0, 0, 0, 0.65)",
        }}
      >
        <div style={{ display: "flex", alignItems: "baseline", gap: 18 }}>
          <RollingOdometer
            value={pctT}
            minDigits={2}
            prefix="+"
            suffix=" %"
            fontSize={78}
            fontWeight={900}
            color={PALETTE.emeraldLaser}
          />
          <span
            style={{
              fontSize: 38,
              fontWeight: 800,
              color: "#ffffff",
              letterSpacing: "-0.02em",
            }}
          >
            tomteverdi
          </span>
        </div>

        <div
          style={{
            marginTop: 12,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            opacity: splitReveal,
          }}
        >
          <span style={{ fontSize: 28, fontWeight: 700, color: PALETTE.emeraldBright }}>
            Plass til 2–3 enheter
          </span>
          <span
            style={{
              fontSize: 21,
              fontWeight: 700,
              color: "#fef3c7",
              backgroundColor: "rgba(251, 191, 36, 0.16)",
              border: "1px solid rgba(251, 191, 36, 0.4)",
              padding: "6px 16px",
              borderRadius: 999,
            }}
          >
            Skjult utviklingsverdi
          </span>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 4 HUD — NORWAY MAP CITIES + 10-YEAR GROWTH ODOMETER                  */
/* -------------------------------------------------------------------------- */
const Scene4HUD: React.FC<{ localFrame: number; fps: number; exitAlpha: number }> = ({
  localFrame,
  fps,
  exitAlpha,
}) => {
  const cardEnter = spring({
    frame: Math.max(0, localFrame - 95),
    fps,
    config: { damping: 18, stiffness: 150, mass: 0.85 },
  });

  // Value rolls smoothly from 6 500 000 kr -> 11 102 939 kr over 10-year compounding beat
  const growthT = interpolate(localFrame, [132, 290], [0, 1], {
    easing: EASE_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const totalValue = 6_500_000 + 4_602_939 * growthT;
  const deltaValue = 4_602_939 * growthT;

  return (
    <div
      style={{
        position: "absolute",
        bottom: 138,
        left: SAFE_AREA.marginX,
        right: SAFE_AREA.marginX,
        opacity: cardEnter * exitAlpha,
        transform: `translateY(${(1 - cardEnter) * 48}px)`,
      }}
    >
      {/* Active Norwegian City Pills Strip */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 8,
          marginBottom: 14,
          justifyContent: "center",
        }}
      >
        {MAP_CITIES_STRIP.map((city, idx) => {
          const lit = localFrame >= 105 + idx * 12;
          return (
            <span
              key={city}
              style={{
                fontSize: 19,
                fontWeight: 700,
                padding: "6px 14px",
                borderRadius: 999,
                backgroundColor: lit
                  ? "rgba(52, 211, 153, 0.2)"
                  : "rgba(15, 23, 42, 0.68)",
                border: `1px solid ${
                  lit ? "rgba(52, 211, 153, 0.65)" : "rgba(148, 163, 184, 0.2)"
                }`,
                color: lit ? "#ecfdf5" : "#94a3b8",
              }}
            >
              {lit ? "● " : ""}
              {city}
            </span>
          );
        })}
      </div>

      {/* 10-Year Value Compounding Dashboard Card */}
      <div
        style={{
          backgroundColor: PALETTE.glassBg,
          backdropFilter: "blur(20px)",
          border: `1.5px solid rgba(52, 211, 153, 0.42)`,
          borderLeft: `6px solid ${PALETTE.emeraldLaser}`,
          borderRadius: 24,
          padding: "24px 32px",
          boxShadow: "0 24px 64px rgba(0, 0, 0, 0.68)",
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
              fontWeight: 700,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: PALETTE.textSecondary,
            }}
          >
            5,5 % årlig prisvekst · 10 år
          </span>
          <span
            style={{
              fontSize: 20,
              fontWeight: 700,
              color: PALETTE.amberWarn,
            }}
          >
            Fra 6 500 000 kr
          </span>
        </div>

        <RollingOdometer
          value={totalValue}
          minDigits={8}
          fontSize={70}
          fontWeight={900}
          color="#ffffff"
          suffix=" kr"
        />

        <div
          style={{
            marginTop: 12,
            display: "flex",
            alignItems: "center",
            gap: 14,
            backgroundColor: "rgba(16, 185, 129, 0.14)",
            border: "1px solid rgba(52, 211, 153, 0.34)",
            borderRadius: 14,
            padding: "10px 18px",
          }}
        >
          <RollingOdometer
            value={deltaValue}
            minDigits={7}
            prefix="+"
            suffix=" kr"
            fontSize={34}
            fontWeight={800}
            color={PALETTE.emeraldLaser}
          />
          <span style={{ fontSize: 24, fontWeight: 600, color: "#d1fae5" }}>
            estimert prisvekst
          </span>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 5 HUD — MINIMAL FLOATING BADGE (KEEPING 3D SMARTPHONE HERO!)         */
/* -------------------------------------------------------------------------- */
const Scene5HUD: React.FC<{ localFrame: number; fps: number; exitAlpha: number }> = ({
  localFrame,
  fps,
  exitAlpha,
}) => {
  const enter = spring({
    frame: Math.max(0, localFrame - 20),
    fps,
    config: { damping: 18, stiffness: 160, mass: 0.8 },
  });

  return (
    <div
      style={{
        position: "absolute",
        bottom: 135,
        left: SAFE_AREA.marginX,
        right: SAFE_AREA.marginX,
        display: "flex",
        justifyContent: "center",
        opacity: enter * exitAlpha,
        transform: `translateY(${(1 - enter) * 28}px)`,
      }}
    >
      <div
        style={{
          backgroundColor: "rgba(12, 17, 22, 0.82)",
          backdropFilter: "blur(16px)",
          border: "1.5px solid rgba(52, 211, 153, 0.45)",
          borderRadius: 999,
          padding: "14px 30px",
          display: "inline-flex",
          alignItems: "center",
          gap: 14,
          boxShadow: "0 16px 40px rgba(0, 0, 0, 0.55)",
        }}
      >
        <span
          style={{
            width: 12,
            height: 12,
            borderRadius: "50%",
            backgroundColor: PALETTE.emeraldLaser,
            boxShadow: `0 0 12px ${PALETTE.emeraldLaser}`,
          }}
        />
        <span style={{ fontSize: 26, fontWeight: 800, color: "#ffffff" }}>
          vurderboligen.no
        </span>
        <span style={{ fontSize: 23, fontWeight: 600, color: PALETTE.textSecondary }}>
          · Verdivurdering på sekunder
        </span>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 6 — NEIGHBORHOOD PULL-BACK INTO HIGH-CONTRAST END CARD               */
/* -------------------------------------------------------------------------- */
const Scene6EndCard: React.FC<{ localFrame: number; fps: number }> = ({
  localFrame,
  fps,
}) => {
  // Smooth cinematic veil rise after 1.6s of glowing neighborhood pull-back
  const backdropAlpha = interpolate(localFrame, [92, 148], [0, 0.93], {
    easing: EASE_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const cardSpring = spring({
    frame: Math.max(0, localFrame - 118),
    fps,
    config: { damping: 18, stiffness: 140, mass: 0.9 },
  });

  const ctaSpring = spring({
    frame: Math.max(0, localFrame - 165),
    fps,
    config: { damping: 15, stiffness: 170, mass: 0.75 },
  });

  // Animated diagonal light sheen sweeping across the CTA button
  const sheenX = interpolate(localFrame, [215, 290], [-140, 140], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Early pull-back micro-pill before End Card takes center stage
  const pullbackPillAlpha = interpolate(localFrame, [10, 28, 90, 118], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <>
      {pullbackPillAlpha > 0.01 && (
        <div
          style={{
            position: "absolute",
            bottom: 165,
            left: SAFE_AREA.marginX,
            right: SAFE_AREA.marginX,
            display: "flex",
            justifyContent: "center",
            opacity: pullbackPillAlpha,
          }}
        >
          <div
            style={{
              backgroundColor: PALETTE.glassBg,
              backdropFilter: "blur(16px)",
              border: "1.5px solid rgba(52, 211, 153, 0.48)",
              borderRadius: 999,
              padding: "16px 32px",
              fontSize: 28,
              fontWeight: 800,
              color: "#ecfdf5",
              letterSpacing: "-0.01em",
            }}
          >
            <span style={{ color: PALETTE.emeraldLaser }}>● </span>
            Verdivurdering for hele nabolaget
          </div>
        </div>
      )}

      {/* High-Contrast VurderBoligen.no Studio End Card */}
      {backdropAlpha > 0.01 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `radial-gradient(circle at 50% 34%, rgba(16, 48, 40, ${backdropAlpha * 0.96}) 0%, rgba(10, 15, 20, ${backdropAlpha}) 56%, rgba(7, 11, 15, ${Math.min(0.98, backdropAlpha * 1.04)}) 100%)`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: `140px ${SAFE_AREA.marginX}px 180px ${SAFE_AREA.marginX}px`,
            textAlign: "center",
          }}
        >
          <div
            style={{
              opacity: cardSpring,
              transform: `translateY(${(1 - cardSpring) * 44}px) scale(${0.96 + cardSpring * 0.04})`,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              width: "100%",
              maxWidth: 900,
            }}
          >
            {/* Architectural Emerald Emblem */}
            <div
              style={{
                width: 112,
                height: 112,
                borderRadius: 28,
                backgroundColor: "rgba(52, 211, 153, 0.14)",
                border: "2px solid rgba(52, 211, 153, 0.62)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                marginBottom: 30,
                boxShadow: "0 0 50px rgba(52, 211, 153, 0.3)",
              }}
            >
              <svg width="62" height="62" viewBox="0 0 64 64" fill="none">
                <path
                  d="M10 31L32 12L54 31V52H10V31Z"
                  stroke="#34d399"
                  strokeWidth="4.5"
                  strokeLinejoin="round"
                />
                <path
                  d="M25 52V37H39V52"
                  stroke="#a7f3d0"
                  strokeWidth="4"
                  strokeLinejoin="round"
                />
                <circle cx="32" cy="24" r="3.5" fill="#fbbf24" />
              </svg>
            </div>

            {/* Brand Logotype */}
            <div
              style={{
                fontSize: 78,
                fontWeight: 900,
                letterSpacing: "-0.035em",
                color: "#ffffff",
                lineHeight: 1.05,
                marginBottom: 20,
              }}
            >
              Vurder<span style={{ color: PALETTE.emeraldLaser }}>Boligen</span>.no
            </div>

            {/* Primary Value Prop Headline */}
            <div
              style={{
                fontSize: 46,
                fontWeight: 700,
                lineHeight: 1.24,
                color: "#e2e8f0",
                maxWidth: 780,
                marginBottom: 46,
              }}
            >
              Sjekk boligverdien din på sekunder — og finn riktig megler lokalt
            </div>

            {/* Staggered Norwegian City Pills */}
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "center",
                gap: 14,
                maxWidth: 780,
                marginBottom: 52,
              }}
            >
              {END_CARD_CITIES.map((city, idx) => {
                const pillPop = spring({
                  frame: Math.max(0, localFrame - (136 + idx * 6)),
                  fps,
                  config: { damping: 16, stiffness: 210, mass: 0.7 },
                });
                return (
                  <span
                    key={city}
                    style={{
                      opacity: pillPop,
                      transform: `translateY(${(1 - pillPop) * 16}px) scale(${0.92 + pillPop * 0.08})`,
                      fontSize: 28,
                      fontWeight: 700,
                      color: "#ecfdf5",
                      backgroundColor: "rgba(30, 41, 59, 0.78)",
                      border: "1.5px solid rgba(52, 211, 153, 0.42)",
                      borderRadius: 999,
                      padding: "12px 26px",
                      boxShadow: "0 8px 24px rgba(0, 0, 0, 0.35)",
                    }}
                  >
                    <span style={{ color: PALETTE.emeraldLaser, marginRight: 8 }}>●</span>
                    {city}
                  </span>
                );
              })}
            </div>

            {/* Luminous Primary CTA Button */}
            <div
              style={{
                position: "relative",
                overflow: "hidden",
                opacity: ctaSpring,
                transform: `scale(${0.9 + ctaSpring * 0.1})`,
                background: "linear-gradient(135deg, #34d399 0%, #10b981 100%)",
                borderRadius: 24,
                padding: "30px 56px",
                boxShadow:
                  "0 20px 56px rgba(16, 185, 129, 0.45), 0 0 0 2px rgba(167, 243, 208, 0.55) inset",
                marginBottom: 34,
              }}
            >
              <span
                style={{
                  position: "relative",
                  zIndex: 2,
                  fontSize: 40,
                  fontWeight: 900,
                  letterSpacing: "-0.02em",
                  color: "#032217",
                }}
              >
                Start gratis prisvurdering →
              </span>
              {/* Specular light sweep sheen */}
              <div
                style={{
                  position: "absolute",
                  top: -20,
                  bottom: -20,
                  left: "50%",
                  width: 90,
                  transform: `translateX(${sheenX * 4}px) skewX(-24deg)`,
                  background:
                    "linear-gradient(90deg, transparent, rgba(255,255,255,0.52), transparent)",
                  zIndex: 1,
                }}
              />
            </div>

            {/* Trust Micro-Bar */}
            <div
              style={{
                opacity: ctaSpring,
                fontSize: 29,
                fontWeight: 700,
                letterSpacing: "0.02em",
                color: PALETTE.emeraldBright,
                display: "flex",
                alignItems: "center",
                gap: 16,
              }}
            >
              <span>Gratis</span>
              <span style={{ opacity: 0.45 }}>·</span>
              <span>Uforpliktende</span>
              <span style={{ opacity: 0.45 }}>·</span>
              <span>GDPR-trygg</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
