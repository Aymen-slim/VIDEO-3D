import React from "react";
import { interpolate, spring } from "remotion";
import { MELLOM_MONO, MELLOM_SANS } from "./mellomFonts";
import { easeOutExpo, useMellomTheme } from "./mellomTheme";

/** Rich dark walnut wood desk surface with tungsten overhead lamp pool, notebook/pen & steaming mug */
export const WoodDeskBackdrop: React.FC<{ frame: number }> = ({ frame }) => {
  const T = useMellomTheme();
  const steamDrift = (frame * 0.04) % (Math.PI * 2);
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background:
          "linear-gradient(180deg, #120E0B 0%, #241A13 34%, #2B1F16 58%, #1A120D 84%, #0A0807 100%)",
        overflow: "hidden",
      }}
    >
      {/* Subtle Horizontal Walnut Plank Grain & Desk Props */}
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }} fill="none">
        <defs>
          <radialGradient id="deskLampPool" cx="50%" cy="46%" r="55%">
            <stop offset="0%" stopColor={T.tungstenWarm} stopOpacity="0.22" />
            <stop offset="55%" stopColor={T.tungsten} stopOpacity="0.06" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Fine Wood Plank Seams & Subtle Grain Fibers */}
        {[190, 410, 645, 895, 1140, 1390, 1630, 1815].map((y, idx) => (
          <g key={idx}>
            <line x1="0" y1={y} x2="1080" y2={y + 3} stroke="#0B0806" strokeWidth="2.5" opacity="0.55" />
            <line x1="0" y1={y + 2} x2="1080" y2={y + 5} stroke="#634835" strokeWidth="1" opacity="0.22" />
          </g>
        ))}
        {[275, 515, 760, 1020, 1270, 1510, 1720].map((y, idx) => (
          <path
            key={`g-${idx}`}
            d={`M 0 ${y} Q 340 ${y - 8} 680 ${y + 4} T 1080 ${y - 2}`}
            stroke="#593F2D"
            strokeWidth="1.2"
            opacity="0.16"
          />
        ))}

        {/* Warm Overhead Desk Lamp Pool */}
        <rect width="1080" height="1920" fill="url(#deskLampPool)" />

        {/* Subtle Dark Matte Leather Desk Pad Underneath iPad */}
        <rect
          x="52"
          y="530"
          width="976"
          height="840"
          rx="26"
          fill={T.voidSoft}
          opacity="0.62"
          stroke={T.borderLight}
          strokeWidth="1.5"
        />

        {/* Minimalist Dark Notebook & Brushed Pen Silhouette along Lower Left */}
        <g transform="translate(68, 1465) rotate(-7)">
          <rect x="6" y="10" width="215" height="260" rx="10" fill="#060504" opacity="0.55" />
          <rect x="0" y="0" width="215" height="260" rx="10" fill={T.surface2} stroke={T.surface3} strokeWidth="2" />
          <line x1="22" y1="0" x2="22" y2="260" stroke={T.voidSoft} strokeWidth="4" />
          <rect x="178" y="0" width="8" height="260" fill={T.accent} opacity="0.55" />
        </g>
        <g transform="translate(310, 1535) rotate(14)">
          <rect x="3" y="6" width="12" height="185" rx="6" fill="#050404" opacity="0.5" />
          <rect x="0" y="0" width="11" height="182" rx="5.5" fill="#464B56" />
          <rect x="0" y="22" width="11" height="6" fill={T.accent} opacity="0.7" />
        </g>
      </svg>

      {/* Desk Front Seam */}
      <div
        style={{
          position: "absolute",
          left: 44,
          right: 44,
          bottom: 108,
          height: 4,
          background: "rgba(0,0,0,0.7)",
          boxShadow: "0 1px 0 rgba(255,255,255,0.06)",
        }}
      />

      {/* Detailed Ceramic Coffee Mug + Coaster + Handle + Rising Steam at Lower Right */}
      <div
        style={{
          position: "absolute",
          right: 76,
          bottom: 225,
          width: 112,
          height: 112,
          borderRadius: "50%",
          background: "#1B1612",
          border: "1.5px solid rgba(255,255,255,0.08)",
          boxShadow: "-10px 18px 34px rgba(0,0,0,0.72)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {/* Mug Handle */}
        <div
          style={{
            position: "absolute",
            right: -12,
            top: 44,
            width: 24,
            height: 20,
            borderRadius: "0 10px 10px 0",
            border: "5px solid #B4BAC6",
            borderLeft: "none",
          }}
        />
        {/* Mug Rim & Dark Espresso Surface */}
        <div
          style={{
            width: 82,
            height: 82,
            borderRadius: "50%",
            background: "radial-gradient(circle at 38% 36%, #3D281A 0%, #1B110B 68%, #0E0906 100%)",
            border: "6px solid #C9CDD6",
            boxShadow: "inset 0 6px 14px rgba(0,0,0,0.7)",
            position: "relative",
          }}
        >
          {/* Specular Coffee Sheen */}
          <div
            style={{
              position: "absolute",
              top: 12,
              left: 14,
              width: 24,
              height: 10,
              borderRadius: "50%",
              background: "rgba(232,218,178,0.18)",
              transform: "rotate(-24deg)",
            }}
          />
          {/* Rising Steam Wisps */}
          <div
            style={{
              position: "absolute",
              top: -22,
              left: 16 + Math.sin(steamDrift) * 5,
              width: 34,
              height: 24,
              borderRadius: "50%",
              background: "rgba(255,255,255,0.11)",
              filter: "blur(7px)",
            }}
          />
        </div>
      </div>
    </div>
  );
};

export interface BoligOkonomiIPadProps {
  frame: number;
  fps: number;
  mode: "structure" | "monthly" | "split";
  /** Local animation progress 0..1 inside the active mode */
  progress: number;
  /** Used in Scene 4 to switch between 3 mnd (85 107 kr) and 6 mnd (170 214 kr) */
  monthsCount?: 3 | 6;
}

/**
 * Dark-Mode Apple-style `Boligøkonomi` iPad Dashboard (Scenes 2–4):
 * - Brushed aluminum bezel highlight + subtle OLED diagonal glass sheen
 * - mode="structure": Zero dead space — Proportion Bar + compact Rente/Overlapp Timeline Panel + Twin Spec Cards
 * - mode="monthly": Staggered snap-grid cost rows with micro share bars + rolling odometer total + tax deduction pill
 * - mode="split": 6-month overlap grid + single-line giant equation bar
 */
export const BoligOkonomiIPad: React.FC<BoligOkonomiIPadProps> = ({
  fps,
  mode,
  progress,
  monthsCount = 3,
}) => {
  const T = useMellomTheme();
  const p = Math.max(0, Math.min(1, progress));

  // Scene 3 staggered block springs
  const block1 = spring({ frame: Math.max(0, Math.round(p * 180) - 6), fps, config: { damping: 16, stiffness: 260 } });
  const block2 = spring({ frame: Math.max(0, Math.round(p * 180) - 42), fps, config: { damping: 16, stiffness: 260 } });
  const block3 = spring({ frame: Math.max(0, Math.round(p * 180) - 82), fps, config: { damping: 16, stiffness: 260 } });
  const deductPop = spring({ frame: Math.max(0, Math.round(p * 180) - 110), fps, config: { damping: 18, stiffness: 240 } });

  const monthlyNet = Math.round(block1 * 15912 + block2 * 8957 + block3 * 3500);
  const fmtKr = (n: number) => `${n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ")} kr`;

  return (
    <div
      style={{
        width: 932,
        height: mode === "split" ? 612 : 744,
        borderRadius: 36,
        background: T.ipadBg,
        border: `10px solid ${T.ipadBezel}`,
        boxShadow:
          "0 44px 110px rgba(0, 0, 0, 0.9), 0 0 0 1.5px rgba(255,255,255,0.14), inset 0 1.5px 0 rgba(255,255,255,0.18)",
        padding: "20px 26px 24px",
        display: "flex",
        flexDirection: "column",
        color: T.textPrimary,
        fontFamily: MELLOM_SANS,
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Subtle Top-Left Diagonal Glass Specular Reflection */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(125deg, rgba(255,255,255,0.045) 0%, rgba(255,255,255,0.01) 28%, transparent 52%)",
          pointerEvents: "none",
        }}
      />

      {/* iPadOS Status Bar */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontSize: 13,
          fontWeight: 600,
          color: "#9CA3AF",
          marginBottom: 14,
          position: "relative",
          zIndex: 2,
        }}
      >
        <span>09:41 · Tir 2026</span>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ color: T.accent }}>● LIVE KALKULATOR</span>
          <span>100%</span>
        </div>
      </div>

      {/* App Header Row */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          paddingBottom: 14,
          borderBottom: `1px solid ${T.borderLight}`,
          marginBottom: 16,
          position: "relative",
          zIndex: 2,
        }}
      >
        <div>
          <div style={{ fontSize: 13, fontFamily: MELLOM_MONO, color: T.archLight, letterSpacing: "0.08em" }}>
            VURDERBOLIGEN · MELLOMFINANSIERING
          </div>
          <div style={{ fontSize: 32, fontWeight: 800, letterSpacing: "-0.02em", marginTop: 2 }}>
            {mode === "structure" && "Lånestruktur · 6 200 000 kr"}
            {mode === "monthly" && "Månedskostnad netto"}
            {mode === "split" && (monthsCount === 3 ? "3 mnd. overlapp" : "6 mnd. overlapp")}
          </div>
        </div>

        {/* Right Top Metric Counter */}
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: 13, fontFamily: MELLOM_MONO, color: T.archLight }}>
            {mode === "structure" ? "BUNDET KAPITAL" : mode === "monthly" ? "SUM / MND" : `${monthsCount} × 28 369 KR`}
          </div>
          <div
            style={{
              fontSize: 34,
              fontWeight: 800,
              fontVariantNumeric: "tabular-nums",
              color: monthsCount === 6 && mode === "split" ? T.warn : T.accent,
              textShadow:
                monthsCount === 6 && mode === "split"
                  ? `0 0 22px ${T.warnBorder}`
                  : `0 0 22px ${T.accentGlow}`,
            }}
          >
            {mode === "structure" && "3 600 000 kr"}
            {mode === "monthly" && `${fmtKr(monthlyNet)}/mnd`}
            {mode === "split" && (monthsCount === 3 ? "85 107 kr" : "170 214 kr")}
          </div>
        </div>
      </div>

      {/* MODE 1: LÅNESTRUKTUR (Dense, Zero Empty Vertical Gap!) */}
      {mode === "structure" && (
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 16, position: "relative", zIndex: 2 }}>
          {/* Top Card: Segmented Proportion Bar */}
          <div
            style={{
              background: T.cardNeutralBg,
              borderRadius: 16,
              border: `1px solid ${T.borderLight}`,
              padding: "22px 24px",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 14, fontSize: 18 }}>
              <span style={{ color: T.textSecondary, fontWeight: 600 }}>Estimert boligverdi</span>
              <span style={{ fontWeight: 800, fontVariantNumeric: "tabular-nums" }}>6 200 000 kr</span>
            </div>

            <div
              style={{
                height: 68,
                borderRadius: 12,
                background: T.void,
                border: `1px solid ${T.borderLight}`,
                padding: 6,
                display: "flex",
                gap: 8,
              }}
            >
              <div
                style={{
                  width: `${interpolate(easeOutExpo(p * 1.4), [0, 1], [0, 42])}%`,
                  borderRadius: 8,
                  background: `linear-gradient(180deg, ${T.surface3} 0%, ${T.surface2} 100%)`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 700,
                  fontSize: 17,
                  color: "#E5E7EB",
                  overflow: "hidden",
                  whiteSpace: "nowrap",
                }}
              >
                Restlån · 2,6M
              </div>
              <div
                style={{
                  width: `${interpolate(easeOutExpo(Math.max(0, (p - 0.16) * 1.35)), [0, 1], [0, 58])}%`,
                  borderRadius: 8,
                  background: T.accentDim,
                  border: `2px solid ${T.accent}`,
                  boxShadow: `0 0 26px ${T.accentGlow}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 800,
                  fontSize: 19,
                  color: T.accentCore,
                  overflow: "hidden",
                  whiteSpace: "nowrap",
                }}
              >
                Mellomfinansiering · 3,6M (6,8 %)
              </div>
            </div>
          </div>

          {/* Middle Data-Rich Panel: Rente-sammenligning + Overlapp-tidslinje (Eliminates old empty middle gap!) */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1.05fr 1fr",
              gap: 18,
              background: T.cardNeutralBg,
              borderRadius: 16,
              border: `1px solid ${T.borderLight}`,
              padding: "22px 22px",
            }}
          >
            {/* Left Half: 5,3 % vs 6,8 % Rate Comparison Bars */}
            <div style={{ display: "flex", flexDirection: "column", gap: 10, paddingRight: 16, borderRight: `1px solid ${T.borderLight}` }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontFamily: MELLOM_MONO, fontSize: 12, color: T.archLight, letterSpacing: "0.08em" }}>
                  RENTENIVÅ · 2026
                </span>
                <span
                  style={{
                    fontFamily: MELLOM_MONO,
                    fontSize: 12,
                    fontWeight: 700,
                    color: T.accentCore,
                    padding: "2px 8px",
                    borderRadius: 5,
                    background: T.accentDim,
                  }}
                >
                  +1,5 % PÅSLAG
                </span>
              </div>

              <div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, color: T.textSecondary, marginBottom: 4 }}>
                  <span>Vanlig boliglån</span>
                  <span style={{ fontFamily: MELLOM_MONO, fontWeight: 700 }}>5,3 %</span>
                </div>
                <div style={{ height: 10, borderRadius: 5, background: T.void, overflow: "hidden" }}>
                  <div
                    style={{
                      width: `${interpolate(easeOutExpo(p * 1.3), [0, 1], [0, 68])}%`,
                      height: "100%",
                      borderRadius: 5,
                      background: T.archLight,
                    }}
                  />
                </div>
              </div>

              <div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, color: T.textPrimary, fontWeight: 600, marginBottom: 4 }}>
                  <span>Mellomfinansiering</span>
                  <span style={{ fontFamily: MELLOM_MONO, fontWeight: 700, color: T.accent }}>6,8 %</span>
                </div>
                <div style={{ height: 10, borderRadius: 5, background: T.void, overflow: "hidden" }}>
                  <div
                    style={{
                      width: `${interpolate(easeOutExpo(Math.max(0, (p - 0.12) * 1.3)), [0, 1], [0, 92])}%`,
                      height: "100%",
                      borderRadius: 5,
                      background: `linear-gradient(90deg, ${T.accent} 0%, ${T.accentCore} 100%)`,
                      boxShadow: `0 0 12px ${T.accent}`,
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Right Half: Mini Overlapp-kostnadsskala (1 mnd · 3 mnd · 6 mnd) */}
            <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontFamily: MELLOM_MONO, fontSize: 12, color: T.archLight, letterSpacing: "0.08em" }}>
                  KOSTNAD OVER TID (NETTO)
                </span>
                <span style={{ fontFamily: MELLOM_MONO, fontSize: 12, color: T.textSecondary }}>28 369/mnd</span>
              </div>

              {/* 3 Mini Timeline Nodes */}
              <div style={{ position: "relative", paddingTop: 14, paddingBottom: 4 }}>
                <div
                  style={{
                    position: "absolute",
                    left: 22,
                    right: 22,
                    top: 23,
                    height: 3,
                    background: `linear-gradient(90deg, ${T.surface3} 0%, ${T.accent} 52%, ${T.warn} 100%)`,
                    borderRadius: 2,
                  }}
                />
                <div style={{ display: "flex", justifyContent: "space-between", position: "relative", zIndex: 2 }}>
                  {[
                    { m: "1 MND", kr: "28 369 kr", col: T.textSecondary, dot: T.archLight },
                    { m: "3 MND", kr: "85 107 kr", col: T.accentCore, dot: T.accent },
                    { m: "6 MND", kr: "170 214 kr", col: T.warn, dot: T.warn },
                  ].map((node) => (
                    <div key={node.m} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                      <div
                        style={{
                          width: 16,
                          height: 16,
                          borderRadius: "50%",
                          background: node.dot,
                          border: `3px solid ${T.surface1}`,
                          boxShadow: `0 0 12px ${node.dot}`,
                        }}
                      />
                      <span style={{ fontFamily: MELLOM_MONO, fontSize: 12, color: T.archLight, fontWeight: 700 }}>
                        {node.m}
                      </span>
                      <span style={{ fontSize: 16, fontWeight: 800, color: node.col, fontVariantNumeric: "tabular-nums" }}>
                        {node.kr}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Twin Bottom Spec Cards */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <div
              style={{
                background: T.cardNeutralBg,
                border: `1px solid ${T.borderLight}`,
                borderRadius: 16,
                padding: "24px 24px",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontFamily: MELLOM_MONO, fontSize: 13, color: T.archLight }}>EKSISTERENDE LÅN</span>
                <span style={{ fontFamily: MELLOM_MONO, fontSize: 12, color: T.textMuted }}>42 %</span>
              </div>
              <div style={{ fontSize: 32, fontWeight: 800, marginTop: 6, fontVariantNumeric: "tabular-nums" }}>
                2 600 000 kr
              </div>
              <div style={{ fontSize: 16, color: T.textSecondary, marginTop: 4 }}>5,3 % nominell · 8 957 kr/mnd netto</div>
            </div>
            <div
              style={{
                background: T.cardActiveBg,
                border: `1.5px solid ${T.accent}`,
                borderRadius: 16,
                padding: "24px 24px",
                boxShadow: `0 14px 36px ${T.accentGlow}, inset 0 1px 0 rgba(220, 226, 212, 0.25)`,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontFamily: MELLOM_MONO, fontSize: 13, color: T.accentCore, fontWeight: 700 }}>
                  BUNDET EGENKAPITAL
                </span>
                <span style={{ fontFamily: MELLOM_MONO, fontSize: 12, color: T.accentCore }}>58 %</span>
              </div>
              <div style={{ fontSize: 32, fontWeight: 800, marginTop: 6, fontVariantNumeric: "tabular-nums" }}>
                3 600 000 kr
              </div>
              <div style={{ fontSize: 16, color: T.accentCore, marginTop: 4 }}>
                6,8 % mellomfin. · 15 912 kr/mnd netto
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODE 2: STAGGERED SNAP-GRID MONTHLY COST BREAKDOWN */}
      {mode === "monthly" && (
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 14, position: "relative", zIndex: 2 }}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "92px 1fr 220px",
              gap: 12,
              fontSize: 13,
              fontFamily: MELLOM_MONO,
              color: "#6E7279",
              padding: "0 12px",
            }}
          >
            <span>POST</span>
            <span>KOSTNADSGJENNOMGANG</span>
            <span style={{ textAlign: "right" }}>NETTO / MND</span>
          </div>

          {[
            {
              tag: "LÅN A",
              title: "Mellomfinansiering (3,6M @ 6,8 %)",
              sub: "Etter 22 % rentefradrag · 56 % av total",
              val: "15 912 kr",
              barPct: 56,
              prog: block1,
              accent: true,
            },
            {
              tag: "LÅN B",
              title: "Gammelt boliglån (2,6M @ 5,3 %)",
              sub: "Etter 22 % rentefradrag · 32 % av total",
              val: "8 957 kr",
              barPct: 32,
              prog: block2,
              accent: false,
            },
            {
              tag: "DRIFT",
              title: "Faste bokostnader to boliger",
              sub: "Strøm · Kommunale avg. · 0 % fradrag",
              val: "3 500 kr",
              barPct: 12,
              prog: block3,
              accent: false,
            },
          ].map((row) => (
            <div
              key={row.tag}
              style={{
                display: "grid",
                gridTemplateColumns: "92px 1fr 220px",
                alignItems: "center",
                gap: 12,
                padding: "19px 20px",
                borderRadius: 15,
                background: row.accent ? T.cardActiveBg : T.cardNeutralBg,
                border: row.accent
                  ? `1.5px solid ${T.accent}`
                  : `1px solid ${T.borderLight}`,
                boxShadow: row.accent ? `0 12px 32px ${T.accentGlow}` : "0 8px 22px rgba(0,0,0,0.35)",
                opacity: row.prog,
                transform: `translateY(${(1 - row.prog) * 20}px) scale(${0.97 + 0.03 * row.prog})`,
              }}
            >
              <span
                style={{
                  fontFamily: MELLOM_MONO,
                  fontSize: 15,
                  fontWeight: 700,
                  color: row.accent ? T.accentCore : T.archLight,
                }}
              >
                {row.tag}
              </span>
              <div>
                <div style={{ fontSize: 21, fontWeight: 700 }}>{row.title}</div>
                <div style={{ fontSize: 14.5, color: T.textSecondary, marginTop: 3 }}>{row.sub}</div>
                <div style={{ marginTop: 8, height: 5, width: "86%", borderRadius: 3, background: "rgba(255,255,255,0.07)", overflow: "hidden" }}>
                  <div
                    style={{
                      width: `${row.barPct * row.prog}%`,
                      height: "100%",
                      borderRadius: 3,
                      background: row.accent ? T.accent : T.archLight,
                    }}
                  />
                </div>
              </div>
              <div
                style={{
                  textAlign: "right",
                  fontSize: 28,
                  fontWeight: 800,
                  fontVariantNumeric: "tabular-nums",
                  color: row.accent ? T.accentCore : T.textPrimary,
                }}
              >
                {row.val}
              </div>
            </div>
          ))}

          {/* Bottom Tax Credit & Final Burn-Rate Summary */}
          <div
            style={{
              marginTop: "auto",
              padding: "18px 22px",
              borderRadius: 15,
              background: T.cardActiveBg,
              border: `1.5px solid ${T.accent}`,
              boxShadow: `0 12px 34px ${T.accentGlow}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              opacity: deductPop,
              transform: `scale(${0.97 + 0.03 * deductPop})`,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <span
                style={{
                  padding: "6px 12px",
                  borderRadius: 7,
                  background: T.accentDim,
                  color: T.accentCore,
                  fontFamily: MELLOM_MONO,
                  fontSize: 15,
                  fontWeight: 700,
                }}
              >
                22 % SKATTEFRADRAG
              </span>
              <span style={{ fontSize: 18, color: T.textSecondary }}>−7 014 kr allerede trukket fra</span>
            </div>
            <div style={{ fontSize: 27, fontWeight: 800, color: T.accent, fontVariantNumeric: "tabular-nums" }}>
              28 369 kr/mnd
            </div>
          </div>
        </div>
      )}

      {/* MODE 3: SPLIT-PLANE 3 MND (85 107 kr) vs 6 MND (170 214 kr) */}
      {mode === "split" && (
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between", position: "relative", zIndex: 2 }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14 }}>
            {[1, 2, 3, 4, 5, 6].map((m) => {
              const active3 = m <= 3;
              const unlocked = active3 || monthsCount === 6;
              const isWarn = !active3 && monthsCount === 6;
              return (
                <div
                  key={m}
                  style={{
                    padding: "16px 18px",
                    borderRadius: 14,
                    background: isWarn
                      ? T.warnBg
                      : active3
                        ? T.accentDim
                        : "rgba(255,255,255,0.03)",
                    border: isWarn
                      ? `1.5px solid ${T.warn}`
                      : active3
                        ? `1.5px solid ${T.accent}`
                        : `1px solid ${T.borderHairline}`,
                    boxShadow: isWarn
                      ? `0 8px 24px ${T.warnBg}`
                      : active3
                        ? `0 8px 24px ${T.accentDim}`
                        : "none",
                    opacity: unlocked ? 1 : 0.28,
                    display: "flex",
                    flexDirection: "column",
                    gap: 6,
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontFamily: MELLOM_MONO, fontSize: 14, fontWeight: 700, color: isWarn ? T.warn : T.accentCore }}>
                      MÅNED {m}
                    </span>
                    <span
                      style={{
                        width: 7,
                        height: 7,
                        borderRadius: "50%",
                        background: isWarn ? T.warn : active3 ? T.accent : "#474B55",
                      }}
                    />
                  </div>
                  <div style={{ fontSize: 25, fontWeight: 800, fontVariantNumeric: "tabular-nums" }}>28 369 kr</div>
                </div>
              );
            })}
          </div>

          {/* Giant Single-Line Equation Bar */}
          <div
            style={{
              marginTop: 18,
              padding: "16px 24px",
              borderRadius: 15,
              background: T.surface1,
              border:
                monthsCount === 6
                  ? `1.5px solid ${T.warnBorder}`
                  : `1.5px solid ${T.accentBorder}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div style={{ fontSize: 21, color: T.textSecondary, fontWeight: 600 }}>
              {monthsCount === 3 ? "Normalt salgstid-snitt (3 mnd):" : "Ved tregt marked (6 mnd doblet):"}
            </div>
            <div
              style={{
                fontSize: 33,
                fontWeight: 800,
                fontVariantNumeric: "tabular-nums",
                whiteSpace: "nowrap",
                color: monthsCount === 6 ? T.warn : T.accent,
              }}
            >
              {monthsCount === 3 ? "3 × 28 369 = 85 107 kr" : "6 × 28 369 = 170 214 kr"}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export interface WallStressCalendarProps {
  /** 0..1 animation progress: marker slashes valuation & bank stress cut drops to 5,27M */
  progress: number;
}

/**
 * Scene 5 Full-Frame Architectural Office Wall + Venetian-Blind Window + Mounted Bank Stress Sheet
 * (Faithfully mirrors @HYPERSKALERS f_43_2.png layout — zero 40% dead void!)
 */
export const WallStressCalendar: React.FC<WallStressCalendarProps> = ({ progress }) => {
  const T = useMellomTheme();
  const p = Math.max(0, Math.min(1, progress));
  const slashP = interpolate(p, [0.15, 0.45], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const badgeP = interpolate(p, [0.34, 0.5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <div
      style={{
        position: "relative",
        width: 1080,
        height: 1920,
        background: T.wallBg,
        overflow: "hidden",
      }}
    >
      {/* Architectural Office Wall, Recessed Window with Venetian Blinds Looking Out at Street, & Desk Ledge */}
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" fill="none" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <radialGradient id="wallTungstenWash" cx="38%" cy="46%" r="58%">
            <stop offset="0%" stopColor={T.tungsten} stopOpacity="0.16" />
            <stop offset="62%" stopColor={T.surface3} stopOpacity="0.06" />
            <stop offset="100%" stopColor={T.void} stopOpacity="0.65" />
          </radialGradient>
          <linearGradient id="windowGlassSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#323742" />
            <stop offset="58%" stopColor="#5D6370" />
            <stop offset="100%" stopColor="#262A33" />
          </linearGradient>
          <filter id="windowOutBlur" x="-15%" y="-15%" width="130%" height="130%">
            <feGaussianBlur stdDeviation="5.5" />
          </filter>
        </defs>

        {/* Subtle Architectural Wall Plaster Texture Lines */}
        <rect width="1080" height="1920" fill="url(#wallTungstenWash)" />
        <line x1="0" y1="1520" x2="1080" y2="1520" stroke="#101216" strokeWidth="6" />

        {/* === RIGHT-SIDE RECESSED OFFICE WINDOW LOOKING OUT ONTO NEIGHBORHOOD STREET (f_43_2.png DNA!) === */}
        <g transform="translate(868, 430)">
          {/* Deep Recessed Architectural Wall Frame Shadow */}
          <rect x="-14" y="-12" width="240" height="1068" fill="#13151B" />
          <rect x="0" y="0" width="224" height="1044" fill="#4E535F" />
          {/* Inner Window Opening */}
          <g transform="translate(22, 22)">
            <clipPath id="officeWinClip">
              <rect x="0" y="0" width="192" height="1000" />
            </clipPath>
            <g clipPath="url(#officeWinClip)">
              {/* Blurred Outdoor Evening Neighborhood Vista */}
              <g filter="url(#windowOutBlur)">
                <rect x="-10" y="-10" width="220" height="1020" fill="url(#windowGlassSky)" />
                {/* Soft Distant Tree Silhouette */}
                <ellipse cx="48" cy="540" rx="54" ry="44" fill="#2A2E37" />
                <ellipse cx="145" cy="525" rx="68" ry="52" fill="#232730" />
                {/* Distant House Roof & Warm Lit Window */}
                <rect x="8" y="570" width="175" height="90" fill="#464B57" />
                <rect x="35" y="592" width="38" height="32" fill={T.tungsten} opacity="0.7" />
                {/* Driveway + White Parked Car Nose (echoes f_43_2.png!) */}
                <rect x="0" y="656" width="200" height="360" fill="#262A32" />
                <rect x="78" y="622" width="128" height="44" rx="14" fill="#DCE0E7" />
                <circle cx="116" cy="664" r="14" fill="#15171C" />
              </g>

              {/* Crisp Venetian Blinds at Top of Window */}
              {[0, 1, 2, 3, 4, 5, 6, 7].map((s) => (
                <g key={s} transform={`translate(0, ${s * 18})`}>
                  <rect x="0" y="0" width="192" height="13" fill="#8E94A0" />
                  <rect x="0" y="13" width="192" height="5" fill="#3B404C" />
                </g>
              ))}
              {/* Window Mullion & Glass Sheen */}
              <rect x="0" y="588" width="192" height="12" fill="#323640" />
              <polygon points="0,0 130,0 45,1000 0,1000" fill="#FFFFFF" opacity="0.06" />
            </g>
          </g>
          {/* Architectural Shadow Cast Left from Window Casing */}
          <rect x="-38" y="-12" width="24" height="1068" fill="#0B0D11" opacity="0.45" />
        </g>

        {/* Bottom Dark Walnut Office Desk Ledge & Soft Cast Shadow */}
        <rect x="0" y="1430" width="1080" height="490" fill="#1C140F" />
        <rect x="0" y="1430" width="1080" height="10" fill="#5A402C" />
        <rect x="0" y="1440" width="1080" height="28" fill="#0B0806" opacity="0.58" />
        {/* Desk Folder Stack, Calculator Pad & Ceramic Cup Silhouette along Desk Top */}
        <rect x="64" y="1460" width="305" height="20" rx="3" fill="#2E323C" />
        <rect x="80" y="1444" width="260" height="16" rx="2" fill="#D4D8E0" opacity="0.86" />
        <rect x="92" y="1438" width="180" height="6" rx="2" fill={T.accent} opacity="0.5" />
        <g transform="translate(650, 1365)">
          <ellipse cx="44" cy="108" rx="48" ry="12" fill="#070504" opacity="0.6" />
          <rect x="14" y="22" width="60" height="84" rx="8" fill="#23262F" stroke="#525763" strokeWidth="2" />
          <path d="M 74 38 C 92 38 92 78 74 78" stroke="#525763" strokeWidth="6" fill="none" />
        </g>
      </svg>

      {/* Mounted Wall Sheet + Right-Side Shaded Wall Counter ("−15% KUTTER BUFFER UTEN E-TAKST") */}
      <div
        style={{
          position: "absolute",
          top: 500,
          left: 38,
          width: 825,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 24,
        }}
      >
        {/* Crisp Architectural Paper Stress-Test Wall Sheet (Mounted with Metal Rail & Drop Shadow) */}
        <div
          style={{
            width: 632,
            background: T.paperBg,
            color: T.paperInk,
            borderRadius: 6,
            padding: "32px 28px 30px",
            boxShadow:
              "14px 28px 64px rgba(0, 0, 0, 0.78), 0 2px 0 rgba(255,255,255,0.6) inset",
            position: "relative",
            fontFamily: MELLOM_SANS,
          }}
        >
          {/* Top Metallic Wall-Calendar Mounting Bar & Pins */}
          <div
            style={{
              position: "absolute",
              top: -10,
              left: 0,
              right: 0,
              height: 14,
              borderRadius: "4px 4px 0 0",
              background: T.id === "vurderboligen-site" ? "linear-gradient(180deg, #147A53 0%, #0F3D2E 100%)" : "linear-gradient(180deg, #4B505C 0%, #24272F 100%)",
              display: "flex",
              justifyContent: "space-around",
              alignItems: "center",
            }}
          >
            <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#DCE2D4" }} />
            <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#DCE2D4" }} />
            <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#DCE2D4" }} />
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 14 }}>
            <span style={{ fontFamily: MELLOM_MONO, fontSize: 15, fontWeight: 700, letterSpacing: "0.1em", color: T.paperInk }}>
              BANKENS STRESSTEST · VERDI
            </span>
            <span style={{ fontFamily: MELLOM_MONO, fontSize: 15, fontWeight: 700, color: T.warnInk }}>
              −10 TIL −15 %
            </span>
          </div>

          {/* Primary Valuation vs Stress Cut Block */}
          <div
            style={{
              borderTop: `2.5px solid ${T.paperInk}`,
              borderBottom: `2.5px solid ${T.paperInk}`,
              padding: "20px 0",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              position: "relative",
            }}
          >
            <div>
              <div style={{ fontSize: 15, fontWeight: 700, color: "#525763" }}>Ditt eget anslag</div>
              <div style={{ fontSize: 40, fontWeight: 800, fontVariantNumeric: "tabular-nums", letterSpacing: "-0.02em" }}>
                6 200 000 kr
              </div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 15, fontWeight: 700, color: T.warnInk }}>Kutt inntil −15 %</div>
              <div style={{ fontSize: 31, fontWeight: 800, color: T.warnInk, fontVariantNumeric: "tabular-nums" }}>
                −930 000 kr
              </div>
            </div>

            {/* Authentic Thick Hand-Drawn Black Felt Marker Double-Slash across 6 200 000 kr */}
            <svg
              width="340"
              height="76"
              viewBox="0 0 340 76"
              style={{ position: "absolute", left: -6, top: 34, pointerEvents: "none" }}
            >
              <path
                d="M 6 35 Q 145 20 314 32"
                stroke="#111317"
                strokeWidth="8.5"
                strokeLinecap="round"
                fill="none"
                strokeDasharray="360"
                strokeDashoffset={360 * (1 - slashP)}
              />
              <path
                d="M 14 50 Q 160 39 306 46"
                stroke="#111317"
                strokeWidth="6.5"
                strokeLinecap="round"
                fill="none"
                strokeDasharray="360"
                strokeDashoffset={360 * (1 - Math.max(0, (slashP - 0.25) / 0.75))}
              />
            </svg>
          </div>

          {/* Wall-Calendar Style Scenario Grid (Adds Dense Editorial Craft matching f_43_2.png!) */}
          <div style={{ marginTop: 18 }}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1.1fr 1fr 1fr",
                padding: "8px 10px",
                background: T.paperHeaderBg,
                borderRadius: "4px 4px 0 0",
                fontFamily: MELLOM_MONO,
                fontSize: 12,
                fontWeight: 700,
                color: T.paperInk,
              }}
            >
              <span>SCENARIO</span>
              <span>SIKKERHETSGRAD</span>
              <span style={{ textAlign: "right" }}>VERDIGRUNNLAG</span>
            </div>
            {[
              { label: "Ditt estimat", cut: "0 % kutt", val: "6 200 000 kr", strike: true },
              { label: "Bank · Moderat", cut: "−10 % kutt", val: "5 580 000 kr", strike: false },
              { label: "Bank · Streng", cut: "−15 % kutt", val: "5 270 000 kr", strike: false, highlight: true },
            ].map((row, idx) => (
              <div
                key={idx}
                style={{
                  display: "grid",
                  gridTemplateColumns: "1.1fr 1fr 1fr",
                  padding: "15px 10px",
                  borderBottom: "1px solid #CFD3DA",
                  background: row.highlight ? "rgba(184,90,63,0.12)" : "transparent",
                  fontSize: 16.5,
                  fontWeight: row.highlight ? 800 : 600,
                  color: row.strike ? "#7A808D" : T.paperInk,
                  textDecoration: row.strike ? "line-through" : "none",
                }}
              >
                <span>{row.label}</span>
                <span style={{ color: row.highlight ? T.warnInk : "#525763", fontFamily: MELLOM_MONO, fontSize: 14 }}>
                  {row.cut}
                </span>
                <span style={{ textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{row.val}</span>
              </div>
            ))}
          </div>

          {/* Compact Buffer & Dokumentasjonskrav Strip */}
          <div
            style={{
              marginTop: 18,
              padding: "14px 16px",
              borderRadius: 6,
              background: T.paperNoteBg,
              borderLeft: `4px solid ${T.id === "vurderboligen-site" ? "#147A53" : "#15171A"}`,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              fontSize: 14.5,
              color: T.paperInk,
            }}
          >
            <div>
              <div style={{ fontFamily: MELLOM_MONO, fontSize: 11.5, fontWeight: 700, color: "#525763" }}>
                KONSEKVENS FOR FINANSIERINGSBEVIS
              </div>
              <div style={{ fontWeight: 700, marginTop: 3 }}>
                Inntil 930 000 kr mindre låneramme uten fersk megler-takst
              </div>
            </div>
          </div>

          {/* Accepted Range & Crisp Dark E-TAKST KREVES Stamp */}
          <div style={{ marginTop: 24, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <div style={{ fontSize: 14, fontFamily: MELLOM_MONO, color: "#525763", fontWeight: 700 }}>
                AKSEPTERT AV BANK
              </div>
              <div style={{ fontSize: 34, fontWeight: 800, color: T.paperInk, fontVariantNumeric: "tabular-nums" }}>
                5,27 – 5,58 mill.
              </div>
            </div>
            <div
              style={{
                padding: "11px 18px",
                borderRadius: 8,
                background: T.id === "vurderboligen-site" ? "#0F3D2E" : "#111317",
                color: T.id === "vurderboligen-site" ? "#EDF0E7" : T.accent,
                border: `2px solid ${T.id === "vurderboligen-site" ? "#147A53" : T.accent}`,
                boxShadow: "0 8px 22px rgba(0,0,0,0.28)",
                fontFamily: MELLOM_MONO,
                fontSize: 17,
                fontWeight: 700,
                opacity: badgeP,
                transform: `scale(${0.92 + 0.08 * badgeP})`,
              }}
            >
              E-TAKST KREVES
            </div>
          </div>
        </div>

        {/* Right Side Shaded Wall Column Counter */}
        <div
          style={{
            width: 174,
            color: T.textPrimary,
            fontFamily: MELLOM_SANS,
            opacity: 0.96,
          }}
        >
          <div
            style={{
              fontSize: 58,
              fontWeight: 800,
              lineHeight: 1,
              color: T.id === "vurderboligen-site" ? "#B8C49E" : T.accent,
              fontVariantNumeric: "tabular-nums",
              textShadow: `0 0 24px ${T.accentGlow}`,
            }}
          >
            −15%
          </div>
          <div
            style={{
              width: 108,
              height: 2,
              background: "rgba(255,255,255,0.52)",
              margin: "14px 0",
            }}
          />
          <div
            style={{
              fontFamily: MELLOM_MONO,
              fontSize: 16,
              fontWeight: 700,
              letterSpacing: "0.12em",
              color: "#E5E7EB",
              lineHeight: 1.45,
            }}
          >
            KUTTER BUFFER
            <br />
            UTEN E-TAKST
          </div>
        </div>
      </div>
    </div>
  );
};

export interface TabletopLockscreenPhoneProps {
  frame: number;
  fps: number;
  localFrame: number;
}

/**
 * Scene 7 Warm Tabletop iPhone Lockscreen Bookend
 * (Mirrors @HYPERSKALERS f_88_5.png: soft blurred neighborhood window behind phone,
 * rich layered walnut tabletop with contact shadow + minimalist house key fob & tumbler props,
 * titanium-bezeled OLED iPhone with crisp iOS flashlight & camera vector icons!)
 */
export const TabletopLockscreenPhone: React.FC<TabletopLockscreenPhoneProps> = ({ localFrame, fps }) => {
  const T = useMellomTheme();
  const n1 = spring({ frame: Math.max(0, localFrame - 16), fps, config: { damping: 16, stiffness: 210 } });
  const n2 = spring({ frame: Math.max(0, localFrame - 40), fps, config: { damping: 16, stiffness: 210 } });
  const n3 = spring({ frame: Math.max(0, localFrame - 64), fps, config: { damping: 16, stiffness: 210 } });

  const notifs = [
    {
      title: "Mellomfinansiering beregnet",
      sub: "85 107 kr (3 mnd) · 28 369 kr/mnd netto",
      time: "nå",
      prog: n1,
    },
    {
      title: "Fersk E-takst & salgstid klar",
      sub: "Lokal megler · Klar før budrunde",
      time: "nå",
      prog: n2,
    },
    {
      title: "vurderboligen.no",
      sub: "0 kr · Uten e-post · Under 60 sek →",
      time: "GRATIS",
      prog: n3,
      highlight: true,
    },
  ];

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
      }}
    >
      {/* === LAYER 1: SOFTLY BLURRED WINDOW VIEW OUT ONTO THE EVENING NEIGHBORHOOD & DEPOT (f_88_5.png DNA) === */}
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" fill="none" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="bgDuskSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={T.skyMid} />
            <stop offset="46%" stopColor={T.skyHorizon} />
            <stop offset="72%" stopColor={T.sidingMid} />
            <stop offset="100%" stopColor={T.ridgeNear} />
          </linearGradient>
          <filter id="bokehBg" x="-10%" y="-10%" width="120%" height="120%">
            <feGaussianBlur stdDeviation="9" />
          </filter>
        </defs>

        <g filter="url(#bokehBg)">
          <rect width="1080" height="1560" fill="url(#bgDuskSky)" />
          {/* Soft Trees & Horizon */}
          <ellipse cx="145" cy="965" rx="135" ry="96" fill="#232730" />
          <ellipse cx="940" cy="950" rx="145" ry="102" fill="#232730" />
          {/* Out-of-focus Neighborhood Houses & Depot Bays */}
          <rect x="0" y="1030" width="1080" height="530" fill="#292D36" />
          <rect x="20" y="1095" width="230" height="190" fill="#525763" />
          <rect x="52" y="1145" width="76" height="58" fill={T.tungsten} opacity="0.65" />
          <rect x="810" y="1080" width="260" height="215" fill={T.sidingBot} />
          <rect x="855" y="1150" width="160" height="145" fill={T.garageMid} opacity="0.72" />
          {/* Blurred Parked White Van Nose on Left */}
          <rect x="18" y="1285" width="155" height="140" rx="18" fill={T.vanBody} opacity="0.82" />
          <rect x="36" y="1310" width="52" height="44" rx="4" fill="#1D2028" />
          <rect x="98" y="1310" width="52" height="44" rx="4" fill="#1D2028" />
          {/* Soft Bokeh Ambient Highlight */}
          <circle cx="910" cy="1260" r="46" fill={T.accent} opacity="0.22" />
        </g>

        {/* Window Sill Bar Separating Glass from Warm Wooden Tabletop */}
        <rect x="0" y="1536" width="1080" height="24" fill="#2A241E" />
        <rect x="0" y="1536" width="1080" height="4" fill="#635446" opacity="0.75" />
      </svg>

      {/* === LAYER 2: WARM LAYERED WALNUT WOODEN TABLETOP + PROPS + CONTACT SHADOW === */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: 368,
          background:
            "linear-gradient(180deg, #755336 0%, #593D26 38%, #3B2718 74%, #22150C 100%)",
          borderTop: "4px solid #966F4D",
          boxShadow: "0 -26px 64px rgba(0,0,0,0.68)",
        }}
      >
        <svg width="1080" height="368" viewBox="0 0 1080 368" fill="none" style={{ position: "absolute", inset: 0 }}>
          {/* Horizontal Wooden Tabletop Plank Lines */}
          <line x1="0" y1="78" x2="1080" y2="78" stroke="#2D1C10" strokeWidth="3" opacity="0.7" />
          <line x1="0" y1="81" x2="1080" y2="81" stroke="#9C7452" strokeWidth="1.2" opacity="0.35" />
          <line x1="0" y1="186" x2="1080" y2="186" stroke="#22140B" strokeWidth="3.5" opacity="0.75" />
          <line x1="0" y1="292" x2="1080" y2="292" stroke="#180E07" strokeWidth="4" opacity="0.8" />

          {/* Grounded Dark Contact Shadow Ellipse Under iPhone Base */}
          <ellipse cx="540" cy="118" rx="340" ry="30" fill="#120A05" opacity="0.78" />
          <ellipse cx="540" cy="112" rx="285" ry="15" fill="#070402" opacity="0.88" />

          {/* Left Minimalist Prop: Brushed Metal House Key Fob with Emerald Accent Tag */}
          <g transform="translate(56, 128) rotate(-14)">
            <ellipse cx="64" cy="46" rx="68" ry="16" fill="#120B06" opacity="0.58" />
            <circle cx="24" cy="24" r="18" stroke="#9CA3AF" strokeWidth="4.5" fill="none" />
            <rect x="38" y="14" width="66" height="20" rx="5" fill="#2A2D36" stroke="#6E7480" strokeWidth="1.5" />
            <rect x="46" y="19" width="16" height="10" rx="2" fill={T.accent} opacity="0.85" />
            <path d="M 104 20 L 138 20 L 138 28 L 130 28 L 130 33 L 122 33 L 122 28 L 114 28 L 114 33 L 104 33 Z" fill="#C4C9D2" />
          </g>

          {/* Right Minimalist Prop: Frosted Smoked Glass Tumbler Base */}
          <g transform="translate(894, 48)">
            <ellipse cx="58" cy="112" rx="64" ry="18" fill="#120B06" opacity="0.62" />
            <path d="M 14 0 L 102 0 L 92 108 Q 58 122 24 108 Z" fill="rgba(30, 34, 42, 0.72)" stroke="rgba(255,255,255,0.22)" strokeWidth="2" />
            <ellipse cx="58" cy="0" rx="44" ry="10" fill="rgba(255,255,255,0.12)" stroke="rgba(255,255,255,0.28)" strokeWidth="1.5" />
            <path d="M 22 44 L 94 44 L 88 102 Q 58 114 28 102 Z" fill="rgba(22, 16, 12, 0.72)" />
            <line x1="28" y1="12" x2="34" y2="96" stroke="rgba(255,255,255,0.18)" strokeWidth="4" strokeLinecap="round" />
          </g>
        </svg>
      </div>

      {/* === LAYER 3: TITANIUM-BEZELED OBSIDIAN IPHONE RESTING ON WOOD TABLE === */}
      <div
        style={{
          width: 656,
          height: 1215,
          marginTop: 125,
          borderRadius: 74,
          background: "linear-gradient(155deg, #2D313B 0%, #0D0F14 52%, #1E2129 100%)",
          border: "8px solid #727886",
          boxShadow:
            "0 48px 110px rgba(0,0,0,0.88), 0 0 0 2px rgba(255,255,255,0.14), inset 0 2px 0 rgba(255,255,255,0.28)",
          padding: 18,
          position: "relative",
          zIndex: 10,
        }}
      >
        {/* Subtle Side Hardware Buttons */}
        <div style={{ position: "absolute", left: -12, top: 220, width: 4, height: 68, borderRadius: "3px 0 0 3px", background: "#686E7B" }} />
        <div style={{ position: "absolute", left: -12, top: 312, width: 4, height: 68, borderRadius: "3px 0 0 3px", background: "#686E7B" }} />
        <div style={{ position: "absolute", right: -12, top: 265, width: 4, height: 104, borderRadius: "0 3px 3px 0", background: "#686E7B" }} />

        <div
          style={{
            width: "100%",
            height: "100%",
            borderRadius: 58,
            background:
              T.id === "vurderboligen-site"
                ? "radial-gradient(circle at 48% 22%, #17382A 0%, #0D221A 66%, #07140F 100%)"
                : "radial-gradient(circle at 48% 22%, #262A34 0%, #111318 66%, #08090C 100%)",
            padding: "28px 26px 26px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            color: "#FFFFFF",
            fontFamily: MELLOM_SANS,
            position: "relative",
            overflow: "hidden",
          }}
        >
          {/* Subtle OLED Glass Diagonal Sheen */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: "linear-gradient(132deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.01) 34%, transparent 56%)",
              pointerEvents: "none",
            }}
          />

          {/* Dynamic Island */}
          <div
            style={{
              width: 162,
              height: 38,
              borderRadius: 20,
              background: "#000000",
              marginBottom: 22,
              display: "flex",
              alignItems: "center",
              justifyContent: "flex-end",
              paddingRight: 14,
            }}
          >
            <div style={{ width: 12, height: 12, borderRadius: "50%", background: "#141A29", border: "1px solid #26314A" }} />
          </div>

          {/* Lockscreen Date & Giant Time */}
          <div style={{ fontSize: 22, color: "#9CA3AF", fontWeight: 600 }}>Tirsdag 2026</div>
          <div
            style={{
              fontSize: 126,
              fontWeight: 700,
              letterSpacing: "-0.04em",
              lineHeight: 1.0,
              color: "rgba(255,255,255,0.94)",
              marginTop: 6,
            }}
          >
            09:41
          </div>

          {/* Focus / Valuation Status Pill */}
          <div
            style={{
              marginTop: 18,
              padding: "9px 20px",
              borderRadius: 999,
              background: T.accentDim,
              border: `1.5px solid ${T.accent}`,
              boxShadow: `0 0 24px ${T.accentGlow}`,
              color: T.accentCore,
              fontSize: 18,
              fontWeight: 700,
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <span>✓</span>
            <span>Trygg før budrunde</span>
          </div>

          {/* Stacked Frosted-Glass iOS Notifications */}
          <div
            style={{
              marginTop: "auto",
              marginBottom: 38,
              width: "100%",
              display: "flex",
              flexDirection: "column-reverse",
              gap: 14,
              position: "relative",
              zIndex: 2,
            }}
          >
            {notifs.map((n, i) => (
              <div
                key={i}
                style={{
                  padding: "18px 20px",
                  borderRadius: 24,
                  background: n.highlight ? T.cardActiveBg : T.cardNeutralBg,
                  border: n.highlight
                    ? `1.5px solid ${T.accent}`
                    : `1px solid ${T.borderLight}`,
                  boxShadow: n.highlight
                    ? `0 14px 36px ${T.accentGlow}`
                    : "0 10px 26px rgba(0, 0, 0, 0.42)",
                  display: "flex",
                  alignItems: "center",
                  gap: 16,
                  opacity: n.prog,
                  transform: `translateY(${(1 - n.prog) * 36}px) scale(${0.95 + 0.05 * n.prog})`,
                }}
              >
                <div
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 13,
                    background: T.vBadgeBg,
                    border: `1.5px solid ${T.vBadgeBorder}`,
                    boxShadow: `0 0 14px ${T.accentGlow}`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 24,
                    fontWeight: 800,
                    color: T.vBadgeText,
                    flexShrink: 0,
                  }}
                >
                  V
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: 19, fontWeight: 700, color: T.textPrimary }}>{n.title}</span>
                    <span
                      style={{
                        fontFamily: MELLOM_MONO,
                        fontSize: 13,
                        fontWeight: 700,
                        color: n.highlight ? T.accentCore : T.archLight,
                      }}
                    >
                      {n.time}
                    </span>
                  </div>
                  <div style={{ fontSize: 16, color: n.highlight ? T.accentCore : T.textSecondary, marginTop: 3 }}>
                    {n.sub}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Authentic iOS Bottom Flashlight & Camera Vector Controls */}
          <div
            style={{
              width: "100%",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              padding: "0 24px 14px",
              position: "relative",
              zIndex: 2,
            }}
          >
            {/* Flashlight Button */}
            <div
              style={{
                width: 56,
                height: 56,
                borderRadius: "50%",
                background: "rgba(255,255,255,0.13)",
                border: "1px solid rgba(255,255,255,0.16)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                <path d="M8 3H16L14.5 9V21H9.5V9L8 3Z" stroke="#FFFFFF" strokeWidth="1.9" strokeLinejoin="round" />
                <line x1="8" y1="6" x2="16" y2="6" stroke="#FFFFFF" strokeWidth="1.6" />
                <circle cx="12" cy="13.5" r="1.2" fill="#FFFFFF" />
              </svg>
            </div>

            {/* Subtle Center Lockscreen Focus Label */}
            <div style={{ fontSize: 15, color: "#B4BBC4", fontWeight: 600, letterSpacing: "0.02em" }}>
              Boligkjøp 2026
            </div>

            {/* Camera Button */}
            <div
              style={{
                width: 56,
                height: 56,
                borderRadius: "50%",
                background: "rgba(255,255,255,0.13)",
                border: "1px solid rgba(255,255,255,0.16)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path
                  d="M4 8.5C4 7.4 4.9 6.5 6 6.5H8.2L9.5 4.8H14.5L15.8 6.5H18C19.1 6.5 20 7.4 20 8.5V17.5C20 18.6 19.1 19.5 18 19.5H6C4.9 19.5 4 18.6 4 17.5V8.5Z"
                  stroke="#FFFFFF"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
                <circle cx="12" cy="13" r="3.4" stroke="#FFFFFF" strokeWidth="1.8" />
              </svg>
            </div>
          </div>

          <div style={{ width: 196, height: 6, borderRadius: 3, background: "rgba(255,255,255,0.5)" }} />
        </div>
      </div>
    </div>
  );
};
