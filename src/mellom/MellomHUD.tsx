import React from "react";
import { Easing, interpolate } from "remotion";
import { TimelineData } from "../theme";
import { RollingOdometer } from "../ui/RollingOdometer";
import { MONO_FONT, SANS_FONT, SERIF_FONT } from "../arvet/arvetFonts";
import { POWER4_OUT, waterfallEntry } from "./mellomMotion";
import { SITE_PALETTE, TAX_SAFE } from "../tax/taxTheme";

const EASE_OUT = Easing.bezier(0.16, 1, 0.3, 1);
const BRASS = "#C8A96E";

const LogoMark: React.FC<{ size?: number }> = ({ size = 42 }) => (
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
    <path d="M38 27H46V35" stroke={SITE_PALETTE.logoEmerald} strokeWidth="4.8" strokeLinecap="square" />
  </svg>
);

export interface MellomNavbarProps {
  frame: number;
  timeline: TimelineData;
}

export const MellomNavbar: React.FC<MellomNavbarProps> = ({ frame, timeline }) => {
  let sceneIdx = 0;
  for (let i = 0; i < timeline.scenes.length; i++) {
    if (frame >= timeline.scenes[i].startFrame) sceneIdx = i;
  }
  if (sceneIdx >= timeline.scenes.length - 1) return null;

  const totalProgress = Math.min(1, frame / Math.max(1, timeline.totalFrames));
  const pad = (n: number) => String(n).padStart(2, "0");
  const chapterTag = `${pad(sceneIdx + 1)}/${pad(timeline.scenes.length)} · MELLOMFINANSIERING`;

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
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <LogoMark size={40} />
          <div style={{ fontFamily: SANS_FONT, fontSize: 30, fontWeight: 800, letterSpacing: "-0.02em" }}>
            <span style={{ color: SITE_PALETTE.logoForest }}>Vurder</span>
            <span style={{ color: SITE_PALETTE.logoEmerald }}>Boligen</span>
          </div>
        </div>
        <div
          style={{
            fontFamily: MONO_FONT,
            fontSize: 21,
            fontWeight: 700,
            letterSpacing: "0.08em",
            color: SITE_PALETTE.pineDark,
          }}
        >
          {chapterTag}
        </div>
      </div>
      <div style={{ height: 4, backgroundColor: SITE_PALETTE.sageMid }}>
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

/* ---------------- shared card shell ---------------- */

const CardBase: React.FC<{ children: React.ReactNode; border?: string }> = ({
  children,
  border = SITE_PALETTE.pineDeep,
}) => (
  <div
    style={{
      backgroundColor: SITE_PALETTE.bgWhite,
      border: `2px solid ${border}`,
      padding: "22px 26px",
      boxShadow: "0 20px 46px rgba(17, 23, 20, 0.14)",
    }}
  >
    {children}
  </div>
);

const Eyebrow: React.FC<{ children: React.ReactNode; color?: string }> = ({
  children,
  color = SITE_PALETTE.pineDeep,
}) => (
  <div
    style={{
      fontFamily: MONO_FONT,
      fontSize: 20,
      fontWeight: 700,
      letterSpacing: "0.14em",
      color,
      marginBottom: 8,
    }}
  >
    {children}
  </div>
);

/* ---------------- scene cards ---------------- */

const Scene1HookCard: React.FC<{ localFrame: number; dur: number }> = ({ localFrame, dur }) => {
  const a = waterfallEntry(localFrame, 6);
  const b = waterfallEntry(localFrame, 20);
  const odoVal = interpolate(localFrame, [dur * 0.3, dur * 0.72], [0, 85107], {
    easing: POWER4_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const locked = localFrame >= dur * 0.72;
  return (
    <div style={{ position: "absolute", bottom: 112, left: TAX_SAFE.marginX, right: TAX_SAFE.marginX }}>
      <div
        style={{
          opacity: a.opacity,
          transform: `translate3d(0, ${a.translateY}px, 0)`,
          backgroundColor: SITE_PALETTE.bgWhite,
          border: `2px solid ${locked ? BRASS : SITE_PALETTE.pineDeep}`,
          padding: "22px 26px",
          boxShadow: "0 20px 46px rgba(17, 23, 20, 0.14)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 24,
        }}
      >
        <div
          style={{
            opacity: b.opacity,
            transform: `translate3d(0, ${b.translateY * 0.4}px, 0)`,
          }}
        >
          <Eyebrow>MELLOMFINANSIERING · OVERLAPP</Eyebrow>
          <div
            style={{
              fontFamily: SERIF_FONT,
              fontSize: 40,
              fontWeight: 700,
              color: SITE_PALETTE.inkBlack,
              lineHeight: 1.12,
              maxWidth: 430,
            }}
          >
            Ny bolig før den gamle er solgt?
          </div>
        </div>
        <div style={{ textAlign: "right" }}>
          <RollingOdometer
            value={odoVal}
            minDigits={5}
            suffix="kr"
            fontSize={56}
            fontWeight={800}
            color={SITE_PALETTE.logoForest}
          />
          <div
            style={{
              fontFamily: MONO_FONT,
              fontSize: 20,
              fontWeight: 700,
              letterSpacing: "0.12em",
              color: locked ? SITE_PALETTE.terracotta : SITE_PALETTE.inkMuted,
              marginTop: 4,
            }}
          >
            TOTALT · 3 MND OVERLAPP
          </div>
        </div>
      </div>
    </div>
  );
};

const Scene2StructureCard: React.FC<{
  localFrame: number;
  dur: number;
  variant?: "value" | "split";
}> = ({ localFrame, dur, variant = "split" }) => {
  const a = waterfallEntry(localFrame, 8);
  const w1 = waterfallEntry(localFrame, Math.round(dur * 0.42));
  const w2 = waterfallEntry(localFrame, Math.round(dur * 0.6));
  if (variant === "value") {
    return (
      <div style={{ position: "absolute", bottom: 112, left: TAX_SAFE.marginX, right: TAX_SAFE.marginX }}>
        <div style={{ opacity: a.opacity, transform: `translate3d(0, ${a.translateY}px, 0)` }}>
          <CardBase>
            <Eyebrow>BOLIGVERDI · FØR SPLITTING</Eyebrow>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 20 }}>
              <div
                style={{
                  fontFamily: SANS_FONT,
                  fontSize: 64,
                  fontWeight: 800,
                  color: SITE_PALETTE.pineDark,
                  letterSpacing: "-0.03em",
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                6 200 000 <span style={{ fontSize: 34 }}>kr</span>
              </div>
              <div
                style={{
                  fontFamily: MONO_FONT,
                  fontSize: 20,
                  fontWeight: 700,
                  letterSpacing: "0.1em",
                  color: SITE_PALETTE.inkMuted,
                }}
              >
                SLIK SPLITTES LÅNET →
              </div>
            </div>
          </CardBase>
        </div>
      </div>
    );
  }
  return (
    <div style={{ position: "absolute", bottom: 112, left: TAX_SAFE.marginX, right: TAX_SAFE.marginX }}>
      <div style={{ opacity: a.opacity, transform: `translate3d(0, ${a.translateY}px, 0)` }}>
        <CardBase>
          <Eyebrow>6 200 000 KR · SLIK SPLITTES LÅNET</Eyebrow>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1.35fr", gap: 14 }}>
            <div
              style={{
                backgroundColor: SITE_PALETTE.pineDark,
                padding: "18px 20px",
                opacity: w1.opacity,
                transform: `translate3d(0, ${w1.translateY * 0.5}px, 0)`,
              }}
            >
              <div style={{ fontFamily: MONO_FONT, fontSize: 19, fontWeight: 700, letterSpacing: "0.1em", color: SITE_PALETTE.sageMid }}>
                RESTLÅN
              </div>
              <div style={{ fontFamily: SANS_FONT, fontSize: 40, fontWeight: 800, color: "#FFFFFF", marginTop: 4 }}>
                2,6 mill.
              </div>
            </div>
            <div
              style={{
                backgroundColor: SITE_PALETTE.butter,
                border: `2px solid ${BRASS}`,
                padding: "18px 20px",
                opacity: w2.opacity,
                transform: `translate3d(0, ${w2.translateY * 0.5}px, 0)`,
              }}
            >
              <div style={{ fontFamily: MONO_FONT, fontSize: 19, fontWeight: 700, letterSpacing: "0.1em", color: SITE_PALETTE.pineDark }}>
                BUNDET EGENKAPITAL · 6,8 %
              </div>
              <div style={{ fontFamily: SANS_FONT, fontSize: 40, fontWeight: 800, color: SITE_PALETTE.logoForest, marginTop: 4 }}>
                3,6 mill.
              </div>
            </div>
          </div>
        </CardBase>
      </div>
    </div>
  );
};

const MonthlyRow: React.FC<{
  dot: string;
  amount: string;
  label: string;
  active: boolean;
  mono?: boolean;
}> = ({ dot, amount, label, active, mono }) => (
  <div
    style={{
      display: "flex",
      justifyContent: "space-between",
      alignItems: "baseline",
      padding: "7px 0",
      opacity: active ? 1 : 0.28,
      borderBottom: `1.5px solid ${SITE_PALETTE.gridline}`,
    }}
  >
    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
      <span style={{ width: 14, height: 14, backgroundColor: dot, display: "inline-block" }} />
      <span style={{ fontFamily: SANS_FONT, fontSize: 24, fontWeight: 700, color: SITE_PALETTE.inkCharcoal }}>
        {label}
      </span>
    </div>
    <span
      style={{
        fontFamily: mono ? MONO_FONT : SANS_FONT,
        fontSize: 27,
        fontWeight: 800,
        color: SITE_PALETTE.inkBlack,
        fontVariantNumeric: "tabular-nums",
        whiteSpace: "nowrap",
      }}
    >
      {amount}
    </span>
  </div>
);

const Scene3MonthlyCard: React.FC<{ localFrame: number; dur: number }> = ({ localFrame, dur }) => {
  const a = waterfallEntry(localFrame, 6);
  const totalP = interpolate(localFrame, [dur * 0.8, dur * 0.9], [0, 1], {
    easing: EASE_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div style={{ position: "absolute", bottom: 112, left: TAX_SAFE.marginX, right: TAX_SAFE.marginX }}>
      <div style={{ opacity: a.opacity, transform: `translate3d(0, ${a.translateY}px, 0)` }}>
        <CardBase border={SITE_PALETTE.logoEmerald}>
          <div style={{ display: "flex", gap: 22, justifyContent: "space-between" }}>
            <div style={{ flex: 1.4, minWidth: 0 }}>
              <Eyebrow>MÅNEDSKOSTNAD · ETTER FRADRAG</Eyebrow>
              <MonthlyRow dot={SITE_PALETTE.terracotta} amount="15 912 kr" label="Mellomfinansiering" active={localFrame > dur * 0.08} />
              <MonthlyRow dot={SITE_PALETTE.pineDeep} amount="8 957 kr" label="Renter, gammelt lån" active={localFrame > dur * 0.3} />
              <MonthlyRow dot="#A9A89F" amount="3 500 kr" label="Faste bokostnader" active={localFrame > dur * 0.48} />
              <MonthlyRow dot={SITE_PALETTE.logoEmerald} amount="−7 014 kr" label="Skattefradrag 22 %" active={localFrame > dur * 0.64} mono />
            </div>
            <div style={{ flex: 0.6, textAlign: "right", alignSelf: "center", minWidth: 0 }}>
              <div
                style={{
                  fontFamily: MONO_FONT,
                  fontSize: 19,
                  fontWeight: 700,
                  letterSpacing: "0.12em",
                  color: SITE_PALETTE.inkMuted,
                }}
              >
                NETTO PER MÅNED
              </div>
              <div
                style={{
                  fontFamily: SANS_FONT,
                  fontSize: 46,
                  fontWeight: 800,
                  color: SITE_PALETTE.logoForest,
                  fontVariantNumeric: "tabular-nums",
                  transform: `scale(${0.85 + 0.15 * totalP})`,
                  opacity: totalP,
                }}
              >
                28 369 kr
              </div>
            </div>
          </div>
        </CardBase>
      </div>
    </div>
  );
};

const Scene4MonthsCard: React.FC<{ localFrame: number; dur: number }> = ({ localFrame, dur }) => {
  const a = waterfallEntry(localFrame, 6);
  const flipped = localFrame >= dur * 0.52;
  const flipP = interpolate(localFrame, [dur * 0.52, dur * 0.66], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div style={{ position: "absolute", bottom: 112, left: TAX_SAFE.marginX, right: TAX_SAFE.marginX }}>
      <div style={{ opacity: a.opacity, transform: `translate3d(0, ${a.translateY}px, 0)` }}>
        <CardBase border={flipped ? SITE_PALETTE.terracotta : SITE_PALETTE.pineDeep}>
          <Eyebrow color={flipped ? SITE_PALETTE.terracotta : SITE_PALETTE.pineDeep}>
            {flipped ? "TAR SALGET 6 MÅNEDER?" : "MED TRE MÅNEDERS OVERLAPP"}
          </Eyebrow>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <div
              style={{
                backgroundColor: flipped ? SITE_PALETTE.neutralLight : SITE_PALETTE.pineDark,
                padding: "18px 20px",
                opacity: 1 - flipP * 0.55,
              }}
            >
              <div style={{ fontFamily: MONO_FONT, fontSize: 19, fontWeight: 700, letterSpacing: "0.1em", color: flipped ? SITE_PALETTE.inkMuted : SITE_PALETTE.sageMid, textAlign: "center" }}>
                3 MND TOTALT
              </div>
              <div style={{ fontFamily: SANS_FONT, fontSize: 42, fontWeight: 800, color: flipped ? SITE_PALETTE.inkMuted : "#FFFFFF", textAlign: "center", fontVariantNumeric: "tabular-nums" }}>
                85 107 kr
              </div>
            </div>
            <div
              style={{
                backgroundColor: flipped ? SITE_PALETTE.terracotta : SITE_PALETTE.bgWhite,
                border: `2px solid ${SITE_PALETTE.terracotta}`,
                padding: "18px 20px",
                opacity: 0.55 + flipP * 0.45,
              }}
            >
              <div style={{ fontFamily: MONO_FONT, fontSize: 19, fontWeight: 700, letterSpacing: "0.1em", color: flipped ? "#FFFFFF" : SITE_PALETTE.terracotta, textAlign: "center" }}>
                6 MND TOTALT
              </div>
              <div style={{ fontFamily: SANS_FONT, fontSize: 42, fontWeight: 800, color: flipped ? "#FFFFFF" : SITE_PALETTE.terracotta, textAlign: "center", fontVariantNumeric: "tabular-nums" }}>
                170 214 kr
              </div>
            </div>
          </div>
        </CardBase>
      </div>
    </div>
  );
};

const Scene5StressCard: React.FC<{
  localFrame: number;
  dur: number;
  variant?: "caliper" | "etakst";
}> = ({ localFrame, dur, variant = "caliper" }) => {
  const a = waterfallEntry(localFrame, 6);
  const barP = interpolate(localFrame, [dur * 0.22, dur * 0.52], [0, 1], {
    easing: POWER4_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const stampP = interpolate(localFrame, [dur * 0.6, dur * 0.68], [0, 1], {
    easing: EASE_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div style={{ position: "absolute", bottom: 112, left: TAX_SAFE.marginX, right: TAX_SAFE.marginX }}>
      <div style={{ opacity: a.opacity, transform: `translate3d(0, ${a.translateY}px, 0)` }}>
        <CardBase border={SITE_PALETTE.terracotta}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 24 }}>
            <div style={{ flex: 1.2 }}>
              <Eyebrow color={SITE_PALETTE.terracotta}>
                {variant === "etakst" ? "KRAV FØR FINANSIERINGSBEVIS" : "BANKENS STRESSTEST · −10–15 %"}
              </Eyebrow>
              <div style={{ height: 16, backgroundColor: SITE_PALETTE.sageMid, position: "relative" }}>
                <div
                  style={{
                    position: "absolute",
                    left: 0,
                    top: 0,
                    bottom: 0,
                    width: `${85 * barP}%`,
                    backgroundColor: SITE_PALETTE.terracotta,
                  }}
                />
              </div>
              <div style={{ fontFamily: MONO_FONT, fontSize: 20, fontWeight: 700, color: SITE_PALETTE.inkCharcoal, marginTop: 10, fontVariantNumeric: "tabular-nums" }}>
                5 270 000 – 5 580 000 kr
              </div>
            </div>
            {variant === "etakst" && (
              <div
                style={{
                  backgroundColor: BRASS,
                  padding: "14px 20px",
                  transform: `rotate(-3deg) scale(${0.6 + 0.4 * stampP})`,
                  opacity: stampP,
                  boxShadow: "0 10px 24px rgba(17,23,20,0.18)",
                }}
              >
                <div style={{ fontFamily: MONO_FONT, fontSize: 24, fontWeight: 700, letterSpacing: "0.06em", color: SITE_PALETTE.logoForest, whiteSpace: "nowrap" }}>
                  E-TAKST KREVES
                </div>
              </div>
            )}
          </div>
        </CardBase>
      </div>
    </div>
  );
};

const Scene6PhoneStrip: React.FC<{ localFrame: number }> = ({ localFrame }) => {
  const wf = waterfallEntry(localFrame, 14);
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
        <span style={{ fontFamily: MONO_FONT, fontSize: 22, fontWeight: 700, color: SITE_PALETTE.logoEmerald }}>
          /verktoy/mellomfinansiering
        </span>
        <span style={{ fontFamily: SANS_FONT, fontSize: 26, fontWeight: 800, color: SITE_PALETTE.logoForest, fontVariantNumeric: "tabular-nums" }}>
          28 369 kr/mnd · 85 107 kr
        </span>
      </div>
    </div>
  );
};

const Scene7EndCard: React.FC<{ localFrame: number }> = ({ localFrame }) => {
  const a = waterfallEntry(localFrame, 4);
  const b = waterfallEntry(localFrame, 16);
  const c = waterfallEntry(localFrame, 30);
  const d = waterfallEntry(localFrame, 44);
  return (
    <div
      style={{
        position: "absolute",
        top: 520,
        left: TAX_SAFE.marginX,
        right: TAX_SAFE.marginX,
        fontFamily: SANS_FONT,
      }}
    >
      <div
        style={{
          backgroundColor: SITE_PALETTE.bgWhite,
          border: `2.5px solid ${SITE_PALETTE.pineDeep}`,
          padding: "38px 40px 34px",
          boxShadow: "0 28px 64px rgba(17, 23, 20, 0.16)",
          textAlign: "center",
          opacity: a.opacity,
          transform: `translate3d(0, ${a.translateY}px, 0)`,
        }}
      >
        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 12, marginBottom: 20 }}>
          <LogoMark size={50} />
          <div style={{ fontSize: 34, fontWeight: 800, letterSpacing: "-0.025em" }}>
            <span style={{ color: SITE_PALETTE.logoForest }}>Vurder</span>
            <span style={{ color: SITE_PALETTE.logoEmerald }}>Boligen</span>
          </div>
        </div>
        <div
          style={{
            opacity: b.opacity,
            transform: `translate3d(0, ${b.translateY * 0.5}px, 0)`,
            fontFamily: SERIF_FONT,
            fontSize: 56,
            fontWeight: 700,
            color: SITE_PALETTE.inkBlack,
            lineHeight: 1.1,
          }}
        >
          Hva koster overlappet ditt?
        </div>
        <div
          style={{
            opacity: b.opacity,
            fontFamily: MONO_FONT,
            fontSize: 24,
            fontWeight: 700,
            color: SITE_PALETTE.logoEmerald,
            marginTop: 12,
          }}
        >
          /verktoy/mellomfinansiering
        </div>
        <div
          style={{
            opacity: c.opacity,
            transform: `translate3d(0, ${c.translateY * 0.5}px, 0) scale(${1 - c.translateY / 900})`,
            backgroundColor: SITE_PALETTE.sageAction,
            border: `2px solid ${SITE_PALETTE.pineDeep}`,
            padding: "22px 28px",
            marginTop: 26,
            color: SITE_PALETTE.inkBlack,
            fontSize: 34,
            fontWeight: 800,
          }}
        >
          Beregn mellomfinansiering · 0 kr →
        </div>
        <div
          style={{
            opacity: d.opacity,
            fontFamily: MONO_FONT,
            fontSize: 20,
            fontWeight: 700,
            letterSpacing: "0.14em",
            color: SITE_PALETTE.pineDark,
            marginTop: 20,
          }}
        >
          HELT GRATIS · UTEN FORPLIKTELSER · UNDER 60 SEK
        </div>
      </div>
    </div>
  );
};

/* ---------------- root HUD ---------------- */

export interface MellomHUDProps {
  frame: number;
  fps: number;
  timeline: TimelineData;
}

export const MellomHUD: React.FC<MellomHUDProps> = ({ frame, timeline }) => {
  let sceneIdx = 0;
  for (let i = 0; i < timeline.scenes.length; i++) {
    if (frame >= timeline.scenes[i].startFrame) sceneIdx = i;
  }
  const active = timeline.scenes[sceneIdx];
  const localFrame = frame - active.startFrame;
  const dur = active.durationFrames;
  /** Replay a split screen's card at the matching point of the master beat. */
  const phased = (ph: [number, number]) =>
    (ph[0] + Math.min(1, localFrame / Math.max(1, dur)) * (ph[1] - ph[0])) * dur;

  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", fontFamily: SANS_FONT, zIndex: 30 }}>
      {sceneIdx === 0 && <Scene1HookCard localFrame={localFrame} dur={dur} />}
      {sceneIdx === 1 && <Scene2StructureCard localFrame={phased([0, 0.3])} dur={dur} variant="value" />}
      {sceneIdx === 2 && <Scene2StructureCard localFrame={phased([0.28, 1])} dur={dur} variant="split" />}
      {sceneIdx === 3 && <Scene3MonthlyCard localFrame={phased([0, 0.58])} dur={dur} />}
      {sceneIdx === 4 && <Scene3MonthlyCard localFrame={phased([0.55, 1])} dur={dur} />}
      {sceneIdx === 5 && <Scene4MonthsCard localFrame={phased([0, 0.3])} dur={dur} />}
      {sceneIdx === 6 && <Scene4MonthsCard localFrame={phased([0.28, 1])} dur={dur} />}
      {sceneIdx === 7 && <Scene5StressCard localFrame={phased([0, 0.6])} dur={dur} variant="caliper" />}
      {sceneIdx === 8 && <Scene5StressCard localFrame={phased([0.55, 1])} dur={dur} variant="etakst" />}
      {sceneIdx === 9 && <Scene6PhoneStrip localFrame={localFrame} />}
      {sceneIdx === 10 && <Scene7EndCard localFrame={localFrame} />}
    </div>
  );
};
