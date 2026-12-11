import React from "react";
import { interpolate, spring } from "remotion";
import { MELLOM_MONO, MELLOM_SANS } from "./mellomFonts";
import { easeOutExpo, useMellomTheme } from "./mellomTheme";

export interface MicroClipProps {
  /** Global frame for subtle ambient pulse */
  frame: number;
  /** Local frame inside this <=3s micro-clip (0..duration) */
  localFrame: number;
  /** Duration of this micro-clip in frames (<= 90) */
  durationFrames: number;
  fps: number;
}

/** Subtle unified architectural drafting grid + faint Nordic roofline silhouette behind spotlight cards */
const MicroBackdropGrid: React.FC = () => {
  const T = useMellomTheme();
  return (
    <svg
      width="1080"
      height="1920"
      viewBox="0 0 1080 1920"
      fill="none"
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
    >
      {/* Fine Architectural Drafting Grid */}
      {Array.from({ length: 14 }).map((_, i) => (
        <line key={`v-${i}`} x1={i * 84} y1="360" x2={i * 84} y2="1760" stroke="rgba(255,255,255,0.035)" strokeWidth="1" />
      ))}
      {Array.from({ length: 18 }).map((_, i) => (
        <line key={`h-${i}`} x1="0" y1={360 + i * 84} x2="1080" y2={360 + i * 84} stroke="rgba(255,255,255,0.035)" strokeWidth="1" />
      ))}
      {/* Faint Nordic Neighborhood Roofline Silhouette along Lower Horizon */}
      <g opacity="0.22">
        <path
          d="M 0 1575 L 90 1575 L 90 1485 L 210 1425 L 330 1485 L 330 1575 L 405 1575 L 405 1475 L 540 1410 L 675 1475 L 675 1575 L 750 1575 L 750 1490 L 880 1430 L 1010 1490 L 1010 1575 L 1080 1575 L 1080 1920 L 0 1920 Z"
          fill={T.surface1}
          stroke={T.borderLight}
          strokeWidth="1.5"
        />
        <line x1="0" y1="1635" x2="1080" y2="1635" stroke={T.borderLight} strokeWidth="2" strokeDasharray="28 24" />
      </g>
      {/* Subtle Architectural Corner Crosshairs */}
      <path d="M 68 445 L 68 415 L 98 415" stroke={T.accentBorder} strokeWidth="2" opacity="0.45" />
      <path d="M 1012 445 L 1012 415 L 982 415" stroke={T.accentBorder} strokeWidth="2" opacity="0.45" />
      <path d="M 68 1665 L 68 1695 L 98 1695" stroke={T.accentBorder} strokeWidth="2" opacity="0.45" />
      <path d="M 1012 1665 L 1012 1695 L 982 1695" stroke={T.accentBorder} strokeWidth="2" opacity="0.45" />
    </svg>
  );
};

/**
 * CLIP 1 — Dual Nordic House Bridge ("GAMMEL BOLIG · IKKE SOLGT" <-> "NY BOLIG · OVERTAKELSE")
 * Immediate visual hook for buying before selling, with glowing energy bridge & moving van.
 */
export const DualHouseKeyHandoverClip: React.FC<MicroClipProps> = ({ frame, localFrame, durationFrames, fps }) => {
  const T = useMellomTheme();
  const p = Math.max(0, Math.min(1, localFrame / Math.max(1, durationFrames)));
  const pop = spring({ frame: localFrame, fps, config: { damping: 16, stiffness: 210 } });
  const arcDraw = easeOutExpo(interpolate(p, [0.1, 0.72], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const vanX = interpolate(p, [0, 1], [190, 720]);
  const pulse = 0.72 + 0.28 * Math.sin(frame * 0.18);

  return (
    <div style={{ position: "absolute", inset: 0, background: T.stageRadialBg, overflow: "hidden" }}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" fill="none" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="mcBloom1" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="6" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <radialGradient id="mcSpill1" cx="50%" cy="20%" r="80%">
            <stop offset="0%" stopColor={T.tungstenWarm} stopOpacity="0.34" />
            <stop offset="100%" stopColor={T.tungsten} stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Ground Road & Sidewalk */}
        <rect x="0" y="1210" width="1080" height="30" fill={T.sidewalkTop} />
        <rect x="0" y="1240" width="1080" height="680" fill={T.asphaltMid} />
        <line x1="0" y1="1380" x2="1080" y2="1380" stroke="#5A606D" strokeWidth="4" strokeDasharray="36 28" />

        {/* Distant Tree Canopies */}
        {[140, 390, 690, 930].map((tx, i) => (
          <ellipse key={i} cx={tx} cy={955 + (i % 2) * 18} rx="98" ry="66" fill={T.tree2} opacity="0.82" />
        ))}

        {/* LEFT HOUSE: GAMMEL BOLIG · IKKE SOLGT (with "TIL SALGS" yard sign) */}
        <g transform={`translate(58, 935) scale(${0.96 + 0.04 * pop})`}>
          <ellipse cx="185" cy="276" rx="195" ry="16" fill="#040507" opacity="0.75" />
          <polygon points="-16,80 185,-22 386,80" fill={T.roofTop} stroke={T.archLight} strokeWidth="2" />
          <rect x="-16" y="75" width="402" height="8" fill={T.fascia} />
          <rect x="0" y="83" width="370" height="192" fill={T.sidingMid} />
          {[106, 130, 154, 178, 202, 226, 250].map((y) => (
            <line key={y} x1="0" y1={y} x2="370" y2={y} stroke={T.sidingLine} strokeWidth="1.5" />
          ))}
          {/* Warm Shuttered Window */}
          <ellipse cx="82" cy="195" rx="68" ry="62" fill="url(#mcSpill1)" />
          <rect x="38" y="108" width="88" height="72" fill={T.tungsten} opacity="0.92" stroke={T.garageTop} strokeWidth="3" />
          <line x1="82" y1="108" x2="82" y2="180" stroke="#23262E" strokeWidth="3" />
          <line x1="38" y1="144" x2="126" y2="144" stroke="#23262E" strokeWidth="3" />
          {/* Garage with 4 glass lites */}
          <rect x="194" y="108" width="152" height="167" fill={T.garageMid} />
          {[0, 1, 2, 3].map((k) => (
            <rect key={k} x={204 + k * 34} y="118" width="26" height="16" fill="#1E2129" />
          ))}
          {[148, 178, 208, 238].map((gy) => (
            <line key={gy} x1="194" y1={gy} x2="346" y2={gy} stroke="#8B919E" strokeWidth="1.6" />
          ))}
          {/* "TIL SALGS" Yard Sign */}
          <g transform="translate(148, 198)">
            <rect x="14" y="34" width="5" height="44" fill="#9EA4B0" />
            <rect x="-26" y="0" width="84" height="36" rx="4" fill={T.warn} />
            <text x="16" y="23" textAnchor="middle" fill="#FFFFFF" fontFamily={MELLOM_MONO} fontSize="13" fontWeight="800">
              TIL SALGS
            </text>
          </g>
          {/* Floating Label */}
          <rect x="38" y="-82" width="294" height="42" rx="8" fill={T.voidSoft} stroke={T.warnBorder} strokeWidth="1.8" />
          <text x="185" y="-55" textAnchor="middle" fill={T.textPrimary} fontFamily={MELLOM_MONO} fontSize="17" fontWeight="700">
            GAMMEL BOLIG · IKKE SOLGT
          </text>
        </g>

        {/* RIGHT HOUSE: NY BOLIG · OVERTAKELSE */}
        <g transform={`translate(646, 935) scale(${0.96 + 0.04 * pop})`}>
          <ellipse cx="185" cy="276" rx="195" ry="16" fill="#040507" opacity="0.75" />
          <polygon points="-16,80 185,-22 386,80" fill={T.roofTop} stroke={T.accent} strokeWidth="2.2" />
          <rect x="-16" y="75" width="402" height="8" fill={T.fascia} />
          <rect x="0" y="83" width="370" height="192" fill={T.sidingMid} />
          {[106, 130, 154, 178, 202, 226, 250].map((y) => (
            <line key={y} x1="0" y1={y} x2="370" y2={y} stroke={T.sidingLine} strokeWidth="1.5" />
          ))}
          {/* Bright Lit Windows */}
          <ellipse cx="275" cy="195" rx="74" ry="66" fill="url(#mcSpill1)" />
          <rect x="228" y="108" width="96" height="72" fill={T.tungstenWarm} opacity="0.95" stroke={T.garageTop} strokeWidth="3" />
          <line x1="276" y1="108" x2="276" y2="180" stroke="#23262E" strokeWidth="3" />
          <line x1="228" y1="144" x2="324" y2="144" stroke="#23262E" strokeWidth="3" />
          <rect x="28" y="108" width="152" height="167" fill={T.garageTop} />
          {[0, 1, 2, 3].map((k) => (
            <rect key={k} x={38 + k * 34} y="118" width="26" height="16" fill="#1E2129" />
          ))}
          {/* Clean Matching "KJØPT ✓" Yard Sign on Right Lawn */}
          <g transform="translate(242, 198)">
            <rect x="36" y="34" width="5" height="44" fill="#9EA4B0" />
            <rect x="-10" y="0" width="96" height="36" rx="4" fill={T.accent} opacity={pulse} filter="url(#mcBloom1)" />
            <text x="38" y="23" textAnchor="middle" fill={T.ctaButtonText} fontFamily={MELLOM_MONO} fontSize="13" fontWeight="800">
              KJØPT ✓
            </text>
          </g>
          {/* Floating Label */}
          <rect x="44" y="-82" width="282" height="42" rx="8" fill={T.voidSoft} stroke={T.accent} strokeWidth="1.8" />
          <text x="185" y="-55" textAnchor="middle" fill={T.accentCore} fontFamily={MELLOM_MONO} fontSize="17" fontWeight="700">
            NY BOLIG · OVERTAKELSE
          </text>
        </g>

        {/* LUMINOUS BRIDGE FINANCING ARC LINKING BOTH HOMES */}
        <g filter="url(#mcBloom1)">
          <path
            d="M 244 850 Q 540 600 832 850"
            stroke={T.accent}
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray="780"
            strokeDashoffset={780 * (1 - arcDraw)}
          />
          <path
            d="M 244 850 Q 540 600 832 850"
            stroke={T.accentBeamCore}
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeDasharray="780"
            strokeDashoffset={780 * (1 - arcDraw)}
          />
        </g>

        {/* Center Bridge Pill */}
        <g transform="translate(540, 700)" opacity={arcDraw}>
          <rect x="-195" y="-32" width="390" height="64" rx="14" fill={T.voidSoft} stroke={T.accent} strokeWidth="2" />
          <text x="0" y="-4" textAnchor="middle" fill={T.accentCore} fontFamily={MELLOM_MONO} fontSize="15" fontWeight="700" letterSpacing="2">
            MELLOMFINANSIERING · 2026
          </text>
          <text x="0" y="20" textAnchor="middle" fill={T.textPrimary} fontFamily={MELLOM_SANS} fontSize="22" fontWeight="800">
            2 BOLIGER SAMTIDIG
          </text>
        </g>

        {/* Animated Moving Van Gliding Between Homes */}
        <g transform={`translate(${vanX}, 1295)`}>
          <ellipse cx="92" cy="70" rx="95" ry="11" fill="#040507" opacity="0.82" />
          <rect x="0" y="10" width="176" height="54" rx="8" fill={T.vanBody} stroke="#23262E" strokeWidth="2" />
          <path d="M 126 16 L 160 16 L 172 34 L 126 34 Z" fill="#181B22" />
          <rect x="18" y="28" width="90" height="5" rx="2.5" fill={T.vanStripe} />
          <text x="18" y="48" fill={T.vanText} fontFamily={MELLOM_MONO} fontSize="12" fontWeight="800">
            FLYTTELASS →
          </text>
          <circle cx="36" cy="64" r="14" fill="#0B0C10" stroke="#7D8390" strokeWidth="3.5" />
          <circle cx="142" cy="64" r="14" fill="#0B0C10" stroke="#7D8390" strokeWidth="3.5" />
        </g>
      </svg>
    </div>
  );
};

/**
 * CLIP 4 — Architectural House Blueprint Valuation Scanner ("6 200 000 kr")
 */
export const HouseValuationScanClip: React.FC<MicroClipProps> = ({ localFrame, durationFrames, fps }) => {
  const T = useMellomTheme();
  const p = Math.max(0, Math.min(1, localFrame / Math.max(1, durationFrames)));
  const scanY = interpolate(p, [0.05, 0.85], [560, 1185], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const numVal = Math.round(easeOutExpo(Math.min(1, p * 1.45)) * 6200000);
  const pop = spring({ frame: localFrame, fps, config: { damping: 16, stiffness: 220 } });
  const fmtKr = (n: number) => `${n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ")} kr`;

  return (
    <div style={{ position: "absolute", inset: 0, background: T.stageRadialBg, overflow: "hidden" }}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" fill="none" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="scanGlow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="7" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <linearGradient id="scanTrail" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={T.accent} stopOpacity="0" />
            <stop offset="100%" stopColor={T.accent} stopOpacity="0.32" />
          </linearGradient>
        </defs>

        {/* Subtle Architectural CAD Grid */}
        {Array.from({ length: 14 }).map((_, i) => (
          <line key={`v-${i}`} x1={80 * i} y1="380" x2={80 * i} y2="1640" stroke="rgba(255,255,255,0.04)" strokeWidth="1" />
        ))}
        {Array.from({ length: 16 }).map((_, i) => (
          <line key={`h-${i}`} x1="0" y1={380 + 80 * i} x2="1080" y2={380 + 80 * i} stroke="rgba(255,255,255,0.04)" strokeWidth="1" />
        ))}

        {/* Detailed Architectural 2-Story House CAD Elevation */}
        <g transform={`translate(145, 560) scale(${0.95 + 0.05 * pop})`}>
          {/* Dimension Lines */}
          <line x1="0" y1="-26" x2="790" y2="-26" stroke={T.accentBorder} strokeWidth="1.5" strokeDasharray="6 6" />
          <text x="395" y="-36" textAnchor="middle" fill={T.accentCore} fontFamily={MELLOM_MONO} fontSize="16" fontWeight="700" letterSpacing="2">
            148 m² BRA · TOMT 640 m² · VERDIVURDERING
          </text>

          {/* Roof & Chimney */}
          <rect x="570" y="34" width="52" height="106" fill={T.roofBot} stroke={T.archLight} strokeWidth="2" />
          <polygon points="10,195 395,25 780,195" fill={T.roofTop} stroke={T.accent} strokeWidth="2.5" />
          {[70, 110, 150].map((ry) => (
            <line key={ry} x1={395 - (ry - 25) * 2.1} y1={ry} x2={395 + (ry - 25) * 2.1} y2={ry} stroke={T.sidingLine} strokeWidth="1.5" />
          ))}

          {/* Main 2-Story Facade */}
          <rect x="48" y="195" width="694" height="415" fill={T.surface1} stroke={T.archLight} strokeWidth="2.5" />
          {[245, 295, 345, 395, 445, 495, 545].map((y) => (
            <line key={y} x1="48" y1={y} x2="742" y2={y} stroke="rgba(255,255,255,0.06)" strokeWidth="1.5" />
          ))}
          {/* 2nd Floor Windows */}
          {[104, 294, 520].map((wx, i) => (
            <g key={i} transform={`translate(${wx}, 240)`}>
              <rect x="0" y="0" width="136" height="114" fill={i === 1 ? T.tungsten : T.voidSoft} fillOpacity={i === 1 ? 0.35 : 0.9} stroke={T.accentBorder} strokeWidth="2.2" />
              <line x1="68" y1="0" x2="68" y2="114" stroke={T.archLight} strokeWidth="2" />
              <line x1="0" y1="57" x2="136" y2="57" stroke={T.archLight} strokeWidth="2" />
            </g>
          ))}
          {/* 1st Floor Entrance + Double Garage */}
          <rect x="104" y="425" width="110" height="185" fill={T.voidSoft} stroke={T.archLight} strokeWidth="2" />
          <rect x="275" y="410" width="388" height="200" fill={T.garageMid} fillOpacity="0.16" stroke={T.accent} strokeWidth="2.2" />
          {[452, 494, 536, 578].map((gy) => (
            <line key={gy} x1="275" y1={gy} x2="663" y2={gy} stroke={T.accentBorder} strokeWidth="1.4" />
          ))}

          {/* Corner CAD Reticles */}
          <path d="M -24 20 L -24 -10 L 6 -10" stroke={T.accent} strokeWidth="3" />
          <path d="M 814 20 L 814 -10 L 784 -10" stroke={T.accent} strokeWidth="3" />
          <path d="M -24 590 L -24 620 L 6 620" stroke={T.accent} strokeWidth="3" />
          <path d="M 814 590 L 814 620 L 784 620" stroke={T.accent} strokeWidth="3" />
        </g>

        {/* Glowing Horizontal Laser Scan Beam Sweeping Down House */}
        <rect x="115" y={scanY - 120} width="850" height="120" fill="url(#scanTrail)" />
        <g filter="url(#scanGlow)">
          <line x1="115" y1={scanY} x2="965" y2={scanY} stroke={T.accent} strokeWidth="5" />
          <line x1="115" y1={scanY} x2="965" y2={scanY} stroke="#FFFFFF" strokeWidth="2" />
        </g>
      </svg>

      {/* Bottom Giant Valuation HUD Lock-In Card */}
      <div
        style={{
          position: "absolute",
          left: 88,
          right: 88,
          bottom: 245,
          padding: "28px 34px",
          borderRadius: 22,
          background: T.cardActiveBg,
          border: `2px solid ${T.accent}`,
          boxShadow: `0 28px 75px rgba(0,0,0,0.85), 0 0 36px ${T.accentGlow}`,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontFamily: MELLOM_SANS,
        }}
      >
        <div>
          <div style={{ fontFamily: MELLOM_MONO, fontSize: 15, color: T.accentCore, fontWeight: 700, letterSpacing: "0.1em" }}>
            ESTIMERT MARKEDSVERDI · 2026
          </div>
          <div style={{ fontSize: 64, fontWeight: 800, color: T.textPrimary, fontVariantNumeric: "tabular-nums", letterSpacing: "-0.03em", marginTop: 4 }}>
            {fmtKr(numVal)}
          </div>
        </div>
        <div
          style={{
            padding: "12px 18px",
            borderRadius: 12,
            background: T.accentDim,
            border: `1.5px solid ${T.accent}`,
            fontFamily: MELLOM_MONO,
            fontSize: 20,
            fontWeight: 800,
            color: T.accentCore,
          }}
        >
          100 %
        </div>
      </div>
    </div>
  );
};

/**
 * CLIP 5 — Mortgage Ledger Vault Zoom ("2 600 000 kr Restlån · 42 % · 5,3 %")
 */
export const RestlanSliceClip: React.FC<MicroClipProps> = ({ localFrame, durationFrames, fps }) => {
  const T = useMellomTheme();
  const p = Math.max(0, Math.min(1, localFrame / Math.max(1, durationFrames)));
  const pop = spring({ frame: localFrame, fps, config: { damping: 16, stiffness: 220 } });
  const ringSweep = easeOutExpo(Math.min(1, p * 1.4));
  const r = 138;
  const circ = 2 * Math.PI * r;

  return (
    <div style={{ position: "absolute", inset: 0, background: T.stageRadialBg, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
      <MicroBackdropGrid />
      <div
        style={{
          position: "relative",
          zIndex: 2,
          width: 900,
          marginTop: 70,
          borderRadius: 28,
          background: T.ipadBg,
          border: `2px solid ${T.borderLight}`,
          boxShadow: "0 44px 100px rgba(0,0,0,0.88)",
          padding: "40px 42px",
          fontFamily: MELLOM_SANS,
          color: T.textPrimary,
          transform: `scale(${0.92 + 0.08 * pop})`,
          opacity: pop,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingBottom: 20, borderBottom: `1px solid ${T.borderLight}` }}>
          <span style={{ fontFamily: MELLOM_MONO, fontSize: 16, color: T.archLight, fontWeight: 700, letterSpacing: "0.1em" }}>
            02 · EKSISTERENDE BOLIGLÅN
          </span>
          <span style={{ fontFamily: MELLOM_MONO, fontSize: 15, color: T.textSecondary, padding: "5px 12px", borderRadius: 8, background: T.surface2 }}>
            5,3 % NOMINELL RENTE
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 36, marginTop: 34 }}>
          {/* Animated 42 % Radial Debt Ring */}
          <svg width="320" height="320" viewBox="0 0 320 320" style={{ flexShrink: 0 }}>
            <circle cx="160" cy="160" r={r} stroke={T.surface2} strokeWidth="26" fill="none" />
            <circle
              cx="160"
              cy="160"
              r={r}
              stroke={T.archBright}
              strokeWidth="26"
              strokeLinecap="round"
              fill="none"
              strokeDasharray={circ}
              strokeDashoffset={circ * (1 - 0.42 * ringSweep)}
              transform="rotate(-90 160 160)"
            />
            <text x="160" y="152" textAnchor="middle" fill={T.textPrimary} fontFamily={MELLOM_SANS} fontSize="66" fontWeight="800">
              {Math.round(42 * ringSweep)} %
            </text>
            <text x="160" y="190" textAnchor="middle" fill={T.archLight} fontFamily={MELLOM_MONO} fontSize="16" fontWeight="700" letterSpacing="2">
              BELÅNINGSGRAD
            </text>
          </svg>

          {/* Right Metric Breakdown */}
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 18 }}>
            <div>
              <div style={{ fontFamily: MELLOM_MONO, fontSize: 14, color: T.archLight }}>RESTLÅN PÅ GAMMEL BOLIG</div>
              <div style={{ fontSize: 56, fontWeight: 800, fontVariantNumeric: "tabular-nums", letterSpacing: "-0.03em", marginTop: 4 }}>
                2 600 000 kr
              </div>
            </div>
            <div style={{ padding: "18px 20px", borderRadius: 14, background: T.surface1, border: `1px solid ${T.borderLight}` }}>
              <div style={{ fontSize: 16, color: T.textSecondary }}>Løper videre helt til overtakelse</div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginTop: 8 }}>
                <span style={{ fontFamily: MELLOM_MONO, fontSize: 14, color: T.archLight }}>NETTO RENTE / MND</span>
                <span style={{ fontSize: 28, fontWeight: 800, color: T.textPrimary }}>8 957 kr</span>
              </div>
            </div>
            <div style={{ padding: "16px 20px", borderRadius: 14, background: T.accentDim, border: `1.5px solid ${T.accent}` }}>
              <div style={{ fontFamily: MELLOM_MONO, fontSize: 14, color: T.accentCore, fontWeight: 700 }}>
                FRIGJØR RESTEN → 3 600 000 KR (58 %)
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * CLIP 7 — Precision Interest Rate Tachometer ("5,3 % -> 6,8 % · +1,5 % rentepåslag")
 */
export const RateSpreadGaugeClip: React.FC<MicroClipProps> = ({ localFrame, durationFrames, fps }) => {
  const T = useMellomTheme();
  const p = Math.max(0, Math.min(1, localFrame / Math.max(1, durationFrames)));
  const sweep = easeOutExpo(Math.min(1, p * 1.35));
  const rateVal = interpolate(sweep, [0, 1], [5.3, 6.8]);
  const angleDeg = interpolate(sweep, [0, 1], [-22, 44]); // semi-circle needle swing
  const pop = spring({ frame: localFrame, fps, config: { damping: 16, stiffness: 220 } });

  return (
    <div style={{ position: "absolute", inset: 0, background: T.stageRadialBg, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
      <MicroBackdropGrid />
      <div
        style={{
          position: "relative",
          zIndex: 2,
          width: 910,
          marginTop: 75,
          borderRadius: 28,
          background: T.ipadBg,
          border: `2px solid ${T.accentBorder}`,
          boxShadow: `0 40px 100px rgba(0,0,0,0.88), 0 0 40px ${T.accentGlow}`,
          padding: "36px 40px 42px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          fontFamily: MELLOM_SANS,
          color: T.textPrimary,
          transform: `scale(${0.93 + 0.07 * pop})`,
        }}
      >
        <div style={{ width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <span style={{ fontFamily: MELLOM_MONO, fontSize: 15, color: T.accentCore, fontWeight: 700, letterSpacing: "0.1em" }}>
            RENTENIVÅ · MELLOMFINANSIERING 2026
          </span>
          <span style={{ fontFamily: MELLOM_MONO, fontSize: 15, fontWeight: 800, color: T.warn, padding: "5px 12px", borderRadius: 8, background: T.warnBg, border: `1px solid ${T.warnBorder}` }}>
            +1,5 % HØYERE RENTE
          </span>
        </div>

        {/* Semi-Circular Architectural Gauge */}
        <svg width="760" height="410" viewBox="0 0 760 410" fill="none">
          <defs>
            <filter id="gaugeBloom" filterUnits="userSpaceOnUse" x="0" y="0" width="760" height="410">
              <feGaussianBlur stdDeviation="7" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          {/* Base Track Arc */}
          <path d="M 90 355 A 290 290 0 0 1 670 355" stroke={T.surface2} strokeWidth="28" strokeLinecap="round" />
          {/* Normal Mortgage Arc (up to 5.3%) */}
          <path d="M 90 355 A 290 290 0 0 1 380 65" stroke={T.archLight} strokeWidth="28" strokeLinecap="round" opacity="0.6" />
          {/* Active Elevated Bridge Rate Glow Arc */}
          <path
            d="M 380 65 A 290 290 0 0 1 600 165"
            stroke={T.accent}
            strokeWidth="30"
            strokeLinecap="round"
            strokeDasharray="320"
            strokeDashoffset={320 * (1 - sweep)}
            filter="url(#gaugeBloom)"
          />
          {/* Tick Marks */}
          {[-75, -50, -25, 0, 25, 50, 75].map((deg, idx) => (
            <line
              key={idx}
              x1="380"
              y1="97"
              x2="380"
              y2="119"
              stroke={idx >= 4 ? T.accentCore : T.archLight}
              strokeWidth="3"
              transform={`rotate(${deg} 380 355)`}
            />
          ))}
          {/* Glowing Precision Needle (userSpaceOnUse filter prevents 0-width clip!) */}
          <g transform={`rotate(${angleDeg} 380 355)`} filter="url(#gaugeBloom)">
            <line x1="380" y1="355" x2="380" y2="110" stroke={T.accent} strokeWidth="8" strokeLinecap="round" />
            <line x1="380" y1="355" x2="380" y2="110" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" />
          </g>
          <circle cx="380" cy="355" r="18" fill={T.voidSoft} stroke={T.accent} strokeWidth="5" />

          {/* Clean Unobstructed Labels Outside Arc */}
          <text x="64" y="92" fill={T.archLight} fontFamily={MELLOM_MONO} fontSize="18" fontWeight="700">
            5,3 % BOLIGLÅN
          </text>
          <text x="518" y="42" fill={T.accentCore} fontFamily={MELLOM_MONO} fontSize="19" fontWeight="800">
            6,8 % MELLOMFIN.
          </text>
          <text x="380" y="302" textAnchor="middle" fill={T.textPrimary} fontFamily={MELLOM_SANS} fontSize="92" fontWeight="800">
            {rateVal.toFixed(1).replace(".", ",")} %
          </text>
        </svg>

        {/* Bottom Real-Time Daily Interest Ticker */}
        <div style={{ width: "100%", marginTop: 18, padding: "18px 24px", borderRadius: 16, background: T.surface1, border: `1px solid ${T.borderLight}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: 19, color: T.textSecondary, fontWeight: 600 }}>3 600 000 kr @ 6,8 % rente</span>
          <span style={{ fontFamily: MELLOM_MONO, fontSize: 24, fontWeight: 800, color: T.accentCore }}>
            20 400 kr / mnd brutto
          </span>
        </div>
      </div>
    </div>
  );
};

/**
 * CLIP 9 — Tax Shield Deduction Flow ("22 % skattefradrag -> -7 014 kr/mnd trukket fra")
 */
export const TaxDeductionFlowClip: React.FC<MicroClipProps> = ({ frame, localFrame, fps }) => {
  const T = useMellomTheme();
  const pop = spring({ frame: localFrame, fps, config: { damping: 16, stiffness: 220 } });
  const flowPhase = (frame * 0.05) % 1;

  return (
    <div style={{ position: "absolute", inset: 0, background: T.stageRadialBg, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
      <MicroBackdropGrid />
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" fill="none" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="taxBloom" filterUnits="userSpaceOnUse" x="0" y="0" width="1080" height="1920">
            <feGaussianBlur stdDeviation="7" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        {/* Flush-Connected Energy Pipes (Top Brutto -> Center 22% Filter -> Bottom Twin Output Cards) */}
        <path d="M 540 620 L 540 945" stroke={T.archLight} strokeWidth="5" strokeDasharray="14 10" />
        <path d="M 540 1060 L 295 1370" stroke={T.accent} strokeWidth="5.5" filter="url(#taxBloom)" />
        <path d="M 540 1060 L 785 1370" stroke={T.accentCore} strokeWidth="4" strokeDasharray="12 10" />

        {/* Flowing Luminous Particles */}
        <circle cx="540" cy={645 + flowPhase * 270} r="8" fill="#FFFFFF" filter="url(#taxBloom)" />
        <circle cx={540 - flowPhase * 245} cy={1060 + flowPhase * 305} r="9" fill={T.accent} filter="url(#taxBloom)" />
        <circle cx={540 + flowPhase * 245} cy={1060 + flowPhase * 305} r="8" fill={T.accentCore} filter="url(#taxBloom)" />
      </svg>

      <div style={{ position: "relative", zIndex: 5, width: 920, height: 1020, marginTop: 110, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "space-between", fontFamily: MELLOM_SANS, transform: `scale(${0.95 + 0.05 * pop})` }}>
        {/* Top Brutto Box */}
        <div style={{ width: 620, padding: "24px 32px", borderRadius: 20, background: T.cardNeutralBg, border: `1.5px solid ${T.borderLight}`, textAlign: "center" }}>
          <div style={{ fontFamily: MELLOM_MONO, fontSize: 15, color: T.archLight, letterSpacing: "0.1em" }}>BRUTTO RENTER TO LÅN / MND</div>
          <div style={{ fontSize: 52, fontWeight: 800, color: T.textPrimary, fontVariantNumeric: "tabular-nums", marginTop: 4 }}>31 883 kr</div>
        </div>

        {/* Center 22% Tax Shield Prism */}
        <div style={{ width: 460, padding: "26px 32px", borderRadius: 24, background: T.cardActiveBg, border: `2.5px solid ${T.accent}`, boxShadow: `0 20px 60px ${T.accentGlow}`, textAlign: "center" }}>
          <div style={{ fontFamily: MELLOM_MONO, fontSize: 16, color: T.accentCore, fontWeight: 700, letterSpacing: "0.12em" }}>SKATTESKJOLD · NORGE 2026</div>
          <div style={{ fontSize: 64, fontWeight: 800, color: T.accent, lineHeight: 1.05, marginTop: 6 }}>22 % FRADRAG</div>
        </div>

        {/* Bottom Twin Output Nodes */}
        <div style={{ width: "100%", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 26 }}>
          <div style={{ padding: "26px 28px", borderRadius: 20, background: T.cardActiveBg, border: `2px solid ${T.accent}`, boxShadow: `0 18px 46px ${T.accentGlow}` }}>
            <div style={{ fontFamily: MELLOM_MONO, fontSize: 14, color: T.accentCore, fontWeight: 700 }}>SPARTE SKATTEKRONER</div>
            <div style={{ fontSize: 44, fontWeight: 800, color: T.accent, fontVariantNumeric: "tabular-nums", marginTop: 8 }}>−7 014 kr/mnd</div>
            <div style={{ fontSize: 16, color: T.textSecondary, marginTop: 6 }}>Allerede trukket fra i regnestykket</div>
          </div>
          <div style={{ padding: "26px 28px", borderRadius: 20, background: T.cardNeutralBg, border: `1.5px solid ${T.borderLight}` }}>
            <div style={{ fontFamily: MELLOM_MONO, fontSize: 14, color: T.archLight, fontWeight: 700 }}>NETTO RENTER IGJEN</div>
            <div style={{ fontSize: 44, fontWeight: 800, color: T.textPrimary, fontVariantNumeric: "tabular-nums", marginTop: 8 }}>24 869 kr/mnd</div>
            <div style={{ fontSize: 16, color: T.textSecondary, marginTop: 6 }}>15 912 kr + 8 957 kr etter skatt</div>
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * CLIPS 10 & 11 — Macro Cost Spotlight Card (`bridge` = 15 912 kr/mnd | `old` = 8 957 kr/mnd)
 */
export const CostSpotlightClip: React.FC<MicroClipProps & { variant: "bridge" | "old" }> = ({
  localFrame,
  durationFrames,
  fps,
  variant,
}) => {
  const T = useMellomTheme();
  const p = Math.max(0, Math.min(1, localFrame / Math.max(1, durationFrames)));
  const pop = spring({ frame: localFrame, fps, config: { damping: 15, stiffness: 230 } });
  const isBridge = variant === "bridge";
  const targetVal = isBridge ? 15912 : 8957;
  const shownVal = Math.round(easeOutExpo(Math.min(1, p * 1.6)) * targetVal);
  const fmtKr = (n: number) => `${n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ")} kr`;

  return (
    <div style={{ position: "absolute", inset: 0, background: T.stageRadialBg, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
      <MicroBackdropGrid />
      <div
        style={{
          position: "relative",
          zIndex: 2,
          width: 900,
          marginTop: 70,
          borderRadius: 30,
          background: isBridge ? T.cardActiveBg : T.ipadBg,
          border: isBridge ? `2.5px solid ${T.accent}` : `2px solid ${T.borderLight}`,
          boxShadow: isBridge
            ? `0 44px 110px rgba(0,0,0,0.9), 0 0 54px ${T.accentGlow}`
            : "0 44px 110px rgba(0,0,0,0.9)",
          padding: "44px 46px",
          color: T.textPrimary,
          fontFamily: MELLOM_SANS,
          transform: `translateY(${(1 - pop) * 40}px) scale(${0.94 + 0.06 * pop})`,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span
            style={{
              padding: "8px 16px",
              borderRadius: 10,
              background: isBridge ? T.accentDim : T.surface2,
              border: isBridge ? `1.5px solid ${T.accent}` : `1px solid ${T.borderLight}`,
              fontFamily: MELLOM_MONO,
              fontSize: 17,
              fontWeight: 800,
              color: isBridge ? T.accentCore : T.archLight,
            }}
          >
            {isBridge ? "POST 01 · MELLOMFINANSIERING" : "POST 02 · GAMMELT BOLIGLÅN"}
          </span>
          <span style={{ fontFamily: MELLOM_MONO, fontSize: 17, color: T.textSecondary, fontWeight: 700 }}>
            {isBridge ? "3,6M @ 6,8 %" : "2,6M @ 5,3 %"}
          </span>
        </div>

        <div style={{ marginTop: 34 }}>
          <div style={{ fontSize: 22, color: T.textSecondary, fontWeight: 600 }}>
            {isBridge ? "Netto rentekostnad etter 22 % skattefradrag" : "Løpende renter på gammel bolig etter 22 % fradrag"}
          </div>
          <div
            style={{
              fontSize: 96,
              fontWeight: 800,
              fontVariantNumeric: "tabular-nums",
              letterSpacing: "-0.035em",
              color: isBridge ? T.accentCore : T.textPrimary,
              lineHeight: 1.04,
              marginTop: 12,
              textShadow: isBridge ? `0 0 36px ${T.accentGlow}` : "none",
            }}
          >
            {fmtKr(shownVal)}
          </div>
          <div style={{ fontFamily: MELLOM_MONO, fontSize: 20, color: isBridge ? T.accent : T.archLight, fontWeight: 700, marginTop: 4 }}>
            PER MÅNED NETTO
          </div>
        </div>

        {/* Share of Monthly Total Bar */}
        <div style={{ marginTop: 38 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontFamily: MELLOM_MONO, fontSize: 15, color: T.textSecondary, marginBottom: 10 }}>
            <span>ANDEL AV MÅNEDLIG OVERLAPP</span>
            <span style={{ color: isBridge ? T.accentCore : T.textPrimary, fontWeight: 800 }}>{isBridge ? "56 %" : "32 %"}</span>
          </div>
          <div style={{ height: 20, borderRadius: 10, background: T.void, overflow: "hidden", border: `1px solid ${T.borderLight}` }}>
            <div
              style={{
                width: `${(isBridge ? 56 : 32) * easeOutExpo(Math.min(1, p * 1.4))}%`,
                height: "100%",
                borderRadius: 10,
                background: isBridge ? `linear-gradient(90deg, ${T.accent} 0%, ${T.accentCore} 100%)` : T.archLight,
                boxShadow: isBridge ? `0 0 20px ${T.accent}` : "none",
              }}
            />
          </div>
        </div>

        {/* Tax Footnote Strip */}
        <div style={{ marginTop: 30, padding: "18px 22px", borderRadius: 14, background: T.voidSoft, border: `1px solid ${T.borderLight}`, display: "flex", justifyContent: "space-between", fontFamily: MELLOM_MONO, fontSize: 15 }}>
          <span style={{ color: T.textSecondary }}>{isBridge ? "BRUTTO: 20 400 kr/mnd" : "BRUTTO: 11 483 kr/mnd"}</span>
          <span style={{ color: T.accentCore, fontWeight: 700 }}>{isBridge ? "FRADRAG: −4 488 kr" : "FRADRAG: −2 526 kr"}</span>
        </div>
      </div>
    </div>
  );
};

/**
 * CLIP 12 — Double-House Running Utilities Meter ("+3 500 kr/mnd · 0 % skattefradrag")
 */
export const DoubleRunningCostsClip: React.FC<MicroClipProps> = ({ frame, localFrame, fps }) => {
  const T = useMellomTheme();
  const pop = spring({ frame: localFrame, fps, config: { damping: 16, stiffness: 220 } });
  const blink = 0.55 + 0.45 * Math.sin(frame * 0.28);

  return (
    <div style={{ position: "absolute", inset: 0, background: T.stageRadialBg, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
      <MicroBackdropGrid />
      <div
        style={{
          position: "relative",
          zIndex: 2,
          width: 910,
          marginTop: 75,
          borderRadius: 28,
          background: T.ipadBg,
          border: `2px solid ${T.warnBorder}`,
          boxShadow: "0 40px 100px rgba(0,0,0,0.88)",
          padding: "38px 42px",
          fontFamily: MELLOM_SANS,
          color: T.textPrimary,
          transform: `scale(${0.93 + 0.07 * pop})`,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 28 }}>
          <span style={{ fontFamily: MELLOM_MONO, fontSize: 16, color: T.archLight, fontWeight: 700, letterSpacing: "0.08em" }}>
            POST 03 · FASTE BOKOSTNADER (2 BOLIGER)
          </span>
          <span style={{ padding: "6px 14px", borderRadius: 8, background: T.warnBg, border: `1.5px solid ${T.warn}`, color: T.warn, fontFamily: MELLOM_MONO, fontSize: 15, fontWeight: 800 }}>
            0 % FRADRAG
          </span>
        </div>

        {/* Twin Utility Meter Cards */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 22 }}>
          {[
            { house: "GAMMEL BOLIG", items: ["Strøm & nettleie", "Kommunale avgifter", "Boligforsikring"], kr: "1 750 kr" },
            { house: "NY BOLIG", items: ["Strøm & oppvarming", "Felleskost / avg.", "Forsikring dag 1"], kr: "1 750 kr" },
          ].map((h, i) => (
            <div key={i} style={{ padding: "24px 24px", borderRadius: 18, background: T.surface1, border: `1px solid ${T.borderLight}` }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontFamily: MELLOM_MONO, fontSize: 14, color: T.accentCore, fontWeight: 700 }}>{h.house}</span>
                <span style={{ width: 10, height: 10, borderRadius: "50%", background: T.warn, opacity: blink }} />
              </div>
              <div style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: 9 }}>
                {h.items.map((it) => (
                  <div key={it} style={{ fontSize: 18, color: T.textSecondary, display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ color: T.warn }}>●</span>
                    <span>{it}</span>
                  </div>
                ))}
              </div>
              <div style={{ marginTop: 18, paddingTop: 14, borderTop: `1px solid ${T.borderLight}`, fontSize: 28, fontWeight: 800, fontVariantNumeric: "tabular-nums" }}>
                {h.kr} / mnd
              </div>
            </div>
          ))}
        </div>

        {/* Combined Bottom Bar */}
        <div style={{ marginTop: 26, padding: "22px 26px", borderRadius: 16, background: T.warnBg, border: `1.5px solid ${T.warn}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <div style={{ fontFamily: MELLOM_MONO, fontSize: 14, color: T.warn, fontWeight: 700 }}>DOBLE DRIFTSKOSTNADER</div>
            <div style={{ fontSize: 19, color: T.textPrimary, fontWeight: 600, marginTop: 2 }}>Ingen skattefradrag på faste bokostnader</div>
          </div>
          <div style={{ fontSize: 44, fontWeight: 800, color: T.warn, fontVariantNumeric: "tabular-nums" }}>+3 500 kr</div>
        </div>
      </div>
    </div>
  );
};

/**
 * CLIP 14 — Giant Monthly Burn Impact Punch ("28 369 kr / mnd netto" + 946 kr / dag)
 */
export const MonthlyBurnPunchClip: React.FC<MicroClipProps> = ({ localFrame, durationFrames, fps }) => {
  const T = useMellomTheme();
  const p = Math.max(0, Math.min(1, localFrame / Math.max(1, durationFrames)));
  const pop = spring({ frame: localFrame, fps, config: { damping: 14, stiffness: 240 } });
  const barP = easeOutExpo(Math.min(1, p * 1.5));

  return (
    <div style={{ position: "absolute", inset: 0, background: T.stageRadialBg, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
      <MicroBackdropGrid />
      <div
        style={{
          position: "relative",
          zIndex: 2,
          width: 920,
          marginTop: 70,
          padding: "52px 46px",
          borderRadius: 32,
          background: T.cardActiveBg,
          border: `2.5px solid ${T.accent}`,
          boxShadow: `0 44px 120px rgba(0,0,0,0.92), 0 0 60px ${T.accentGlow}`,
          textAlign: "center",
          fontFamily: MELLOM_SANS,
          color: T.textPrimary,
          transform: `scale(${0.92 + 0.08 * pop})`,
        }}
      >
        <div style={{ fontFamily: MELLOM_MONO, fontSize: 17, color: T.accentCore, fontWeight: 700, letterSpacing: "0.14em" }}>
          SAMLET MÅNEDSKOSTNAD · NETTO ETTER SKATT
        </div>
        <div
          style={{
            fontSize: 108,
            fontWeight: 800,
            fontVariantNumeric: "tabular-nums",
            letterSpacing: "-0.04em",
            lineHeight: 1.02,
            marginTop: 14,
            color: T.textPrimary,
            textShadow: `0 0 42px ${T.accentGlow}`,
          }}
        >
          28 369 kr
        </div>
        <div style={{ fontFamily: MELLOM_MONO, fontSize: 22, color: T.accent, fontWeight: 700, marginTop: 8 }}>
          HVER ENESTE MÅNED · 946 KR PER DAG
        </div>

        {/* 3-Segment Proportional Bar */}
        <div style={{ marginTop: 40, height: 34, borderRadius: 12, background: T.void, padding: 5, display: "flex", gap: 6, border: `1px solid ${T.borderLight}` }}>
          <div style={{ width: `${56 * barP}%`, borderRadius: 8, background: T.accent, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MELLOM_MONO, fontSize: 13, fontWeight: 800, color: T.ctaButtonText, overflow: "hidden", whiteSpace: "nowrap" }}>
            15 912 (56 %)
          </div>
          <div style={{ width: `${32 * barP}%`, borderRadius: 8, background: T.archLight, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MELLOM_MONO, fontSize: 13, fontWeight: 800, color: T.void, overflow: "hidden", whiteSpace: "nowrap" }}>
            8 957 (32 %)
          </div>
          <div style={{ width: `${12 * barP}%`, borderRadius: 8, background: T.warn, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MELLOM_MONO, fontSize: 12, fontWeight: 800, color: "#FFFFFF", overflow: "hidden", whiteSpace: "nowrap" }}>
            3,5k
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * CLIP 16 — ×2 Overlap Multiplier Cascade ("3 mnd 85 107 kr -> ×2 -> 6 mnd 170 214 kr")
 */
export const OverlapMultiplierClip: React.FC<MicroClipProps> = ({ localFrame, durationFrames, fps }) => {
  const T = useMellomTheme();
  const p = Math.max(0, Math.min(1, localFrame / Math.max(1, durationFrames)));
  const pop = spring({ frame: localFrame, fps, config: { damping: 16, stiffness: 220 } });
  const bar6 = easeOutExpo(interpolate(p, [0.12, 0.85], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));

  return (
    <div style={{ position: "absolute", inset: 0, background: T.stageRadialBg, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
      <MicroBackdropGrid />
      <div
        style={{
          position: "relative",
          zIndex: 2,
          width: 920,
          marginTop: 75,
          padding: "40px 42px",
          borderRadius: 28,
          background: T.ipadBg,
          border: `2px solid ${T.warnBorder}`,
          boxShadow: "0 44px 100px rgba(0,0,0,0.88)",
          fontFamily: MELLOM_SANS,
          color: T.textPrimary,
          transform: `scale(${0.93 + 0.07 * pop})`,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 30 }}>
          <span style={{ fontFamily: MELLOM_MONO, fontSize: 16, color: T.archLight, fontWeight: 700, letterSpacing: "0.09em" }}>
            SALGSTID-RISIKO · OVERLAPPSEFFEKT
          </span>
          <span style={{ padding: "6px 14px", borderRadius: 8, background: T.warnBg, border: `1.5px solid ${T.warn}`, color: T.warn, fontFamily: MELLOM_MONO, fontSize: 17, fontWeight: 800 }}>
            ×2 REGNING
          </span>
        </div>

        {/* Bar 1: 3 MND */}
        <div style={{ marginBottom: 28 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 10 }}>
            <span style={{ fontSize: 22, fontWeight: 700, color: T.textSecondary }}>Normalt salg · 3 måneder</span>
            <span style={{ fontSize: 34, fontWeight: 800, color: T.accentCore, fontVariantNumeric: "tabular-nums" }}>85 107 kr</span>
          </div>
          <div style={{ height: 54, borderRadius: 12, background: T.void, padding: 6, border: `1px solid ${T.borderLight}` }}>
            <div style={{ width: "50%", height: "100%", borderRadius: 8, background: T.accentDim, border: `2px solid ${T.accent}`, display: "flex", alignItems: "center", paddingLeft: 18, fontFamily: MELLOM_MONO, fontSize: 16, fontWeight: 800, color: T.accentCore }}>
              MND 1 · 2 · 3
            </div>
          </div>
        </div>

        {/* Bar 2: 6 MND Stretching Out to Full Width */}
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 10 }}>
            <span style={{ fontSize: 22, fontWeight: 700, color: T.textPrimary }}>Tregt marked · 6 måneder</span>
            <span style={{ fontSize: 40, fontWeight: 800, color: T.warn, fontVariantNumeric: "tabular-nums" }}>170 214 kr</span>
          </div>
          <div style={{ height: 64, borderRadius: 12, background: T.void, padding: 6, border: `1px solid ${T.warnBorder}` }}>
            <div
              style={{
                width: `${50 + 50 * bar6}%`,
                height: "100%",
                borderRadius: 8,
                background: `linear-gradient(90deg, ${T.accent} 0%, ${T.warn} 55%, ${T.warn} 100%)`,
                boxShadow: `0 0 28px ${T.warnBorder}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "0 20px",
                fontFamily: MELLOM_MONO,
                fontSize: 17,
                fontWeight: 800,
                color: "#FFFFFF",
                overflow: "hidden",
                whiteSpace: "nowrap",
              }}
            >
              <span>MND 1–3</span>
              <span>+85 107 KR EKSTRA (MND 4–6)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * CLIP 19 — Tight Macro Valuation Drop Meter ("6,2M -> -15 % -> 5,27M")
 */
export const StressCutMacroClip: React.FC<MicroClipProps> = ({ localFrame, durationFrames, fps }) => {
  const T = useMellomTheme();
  const p = Math.max(0, Math.min(1, localFrame / Math.max(1, durationFrames)));
  const drop = easeOutExpo(Math.min(1, p * 1.45));
  const curVal = Math.round(interpolate(drop, [0, 1], [6200000, 5270000]));
  const pop = spring({ frame: localFrame, fps, config: { damping: 16, stiffness: 220 } });
  const fmtKr = (n: number) => `${n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ")} kr`;

  return (
    <div style={{ position: "absolute", inset: 0, background: T.wallBg, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
      <MicroBackdropGrid />
      <div
        style={{
          position: "relative",
          zIndex: 2,
          width: 910,
          marginTop: 70,
          padding: "42px 44px",
          borderRadius: 28,
          background: T.ipadBg,
          border: `2px solid ${T.warn}`,
          boxShadow: "0 44px 110px rgba(0,0,0,0.9)",
          fontFamily: MELLOM_SANS,
          color: T.textPrimary,
          transform: `scale(${0.93 + 0.07 * pop})`,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontFamily: MELLOM_MONO, fontSize: 16, color: T.warn, fontWeight: 800, letterSpacing: "0.1em" }}>
            BANKENS STRESSTEST · VERDIKUTT
          </span>
          <span style={{ fontFamily: MELLOM_MONO, fontSize: 18, fontWeight: 800, color: T.warn }}>−930 000 KR</span>
        </div>

        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginTop: 22 }}>
          <div style={{ fontSize: 66, fontWeight: 800, fontVariantNumeric: "tabular-nums", letterSpacing: "-0.03em" }}>
            {fmtKr(curVal)}
          </div>
          <div style={{ fontSize: 44, fontWeight: 800, color: T.warn, fontVariantNumeric: "tabular-nums" }}>
            −{Math.round(15 * drop)} %
          </div>
        </div>

        {/* Hydraulic Drop Meter Bar with Shattered Hatched Cut Zone */}
        <div style={{ marginTop: 28, height: 78, borderRadius: 14, background: T.void, padding: 8, display: "flex", border: `1px solid ${T.borderLight}`, position: "relative", overflow: "hidden" }}>
          <div
            style={{
              width: `${100 - 15 * drop}%`,
              height: "100%",
              borderRadius: 10,
              background: T.cardActiveBg,
              border: `2px solid ${T.accent}`,
              display: "flex",
              alignItems: "center",
              paddingLeft: 20,
              fontFamily: MELLOM_MONO,
              fontSize: 18,
              fontWeight: 800,
              color: T.accentCore,
            }}
          >
            AKSEPTERT SIKKERHET (85 %)
          </div>
          <div
            style={{
              width: `${15 * drop}%`,
              height: "100%",
              marginLeft: 6,
              borderRadius: 10,
              background: T.warnBg,
              border: `2px dashed ${T.warn}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: MELLOM_MONO,
              fontSize: 17,
              fontWeight: 800,
              color: T.warn,
              overflow: "hidden",
            }}
          >
            −15%
          </div>
        </div>

        <div style={{ marginTop: 26, display: "flex", justifyContent: "space-between", fontSize: 18, color: T.textSecondary }}>
          <span>Ditt anslag: <strong style={{ color: T.textPrimary, textDecoration: "line-through" }}>6 200 000 kr</strong></span>
          <span>Bank-intervall: <strong style={{ color: T.accentCore }}>5,27 – 5,58 mill.</strong></span>
        </div>
      </div>
    </div>
  );
};

/**
 * CLIP 20 — Official E-Takst Verification Stamp & Bank Financing Certificate Unlock
 */
export const EtakstStampClip: React.FC<MicroClipProps> = ({ localFrame, fps }) => {
  const T = useMellomTheme();
  const cardPop = spring({ frame: localFrame, fps, config: { damping: 16, stiffness: 210 } });
  const stampPop = spring({ frame: Math.max(0, localFrame - 16), fps, config: { damping: 12, stiffness: 280 } });

  return (
    <div style={{ position: "absolute", inset: 0, background: T.wallBg, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
      <MicroBackdropGrid />
      <div
        style={{
          zIndex: 2,
          width: 890,
          marginTop: 70,
          borderRadius: 26,
          background: T.ipadBg,
          border: `2px solid ${T.accentBorder}`,
          boxShadow: `0 44px 110px rgba(0,0,0,0.9), 0 0 46px ${T.accentGlow}`,
          padding: "40px 44px",
          fontFamily: MELLOM_SANS,
          color: T.textPrimary,
          position: "relative",
          transform: `scale(${0.94 + 0.06 * cardPop})`,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingBottom: 18, borderBottom: `1px solid ${T.borderLight}` }}>
          <div>
            <div style={{ fontFamily: MELLOM_MONO, fontSize: 14, color: T.accentCore, fontWeight: 700, letterSpacing: "0.1em" }}>
              BANKKRAV FØR BUDRUNDE
            </div>
            <div style={{ fontSize: 36, fontWeight: 800, marginTop: 4 }}>Finansieringsbevis</div>
          </div>
          <div style={{ width: 58, height: 58, borderRadius: 16, background: T.vBadgeBg, border: `2px solid ${T.vBadgeBorder}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 30, fontWeight: 800, color: T.vBadgeText }}>
            V
          </div>
        </div>

        {/* Checklist Items */}
        <div style={{ marginTop: 26, display: "flex", flexDirection: "column", gap: 14 }}>
          {[
            { label: "Fersk E-takst fra lokal eiendomsmegler", status: "PÅKREVD · KLAR" },
            { label: "Forventet salgstid i ditt nabolag", status: "37 DAGER SNITT" },
            { label: "Stresstestet låneramme og buffer", status: "BEKREFTET" },
          ].map((row, idx) => (
            <div key={idx} style={{ padding: "18px 22px", borderRadius: 14, background: T.surface1, border: `1px solid ${T.borderLight}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 19, fontWeight: 600 }}>
                <span style={{ width: 26, height: 26, borderRadius: "50%", background: T.accentDim, border: `1.5px solid ${T.accent}`, color: T.accentCore, display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 15, fontWeight: 800 }}>
                  ✓
                </span>
                <span>{row.label}</span>
              </div>
              <span style={{ fontFamily: MELLOM_MONO, fontSize: 13.5, fontWeight: 700, color: T.accentCore }}>{row.status}</span>
            </div>
          ))}
        </div>

        {/* Slamming Illuminated Official E-TAKST Stamp */}
        <div
          style={{
            marginTop: 28,
            padding: "20px 28px",
            borderRadius: 16,
            background: T.cardActiveBg,
            border: `2.5px solid ${T.accent}`,
            boxShadow: `0 16px 44px ${T.accentGlow}`,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            opacity: stampPop,
            transform: `scale(${1.18 - 0.18 * stampPop})`,
          }}
        >
          <span style={{ fontFamily: MELLOM_MONO, fontSize: 22, fontWeight: 800, color: T.accentCore, letterSpacing: "0.08em" }}>
            GODKJENT E-TAKST ✓
          </span>
          <span style={{ fontSize: 19, fontWeight: 700, color: T.textPrimary }}>Klar for budrunde</span>
        </div>
      </div>
    </div>
  );
};

/**
 * CLIP 24 — Rapid 3-Badge Zero-Friction Proof Stack over Blurred Street Window
 * ("0 kr · Aldri e-post · Under 60 sek") — match-cuts straight into Clip 25's Tabletop Lockscreen!
 */
export const ZeroFrictionBadgesClip: React.FC<MicroClipProps> = ({ localFrame, fps }) => {
  const T = useMellomTheme();
  const p1 = spring({ frame: Math.max(0, localFrame - 2), fps, config: { damping: 16, stiffness: 250 } });
  const p2 = spring({ frame: Math.max(0, localFrame - 16), fps, config: { damping: 16, stiffness: 250 } });
  const p3 = spring({ frame: Math.max(0, localFrame - 30), fps, config: { damping: 16, stiffness: 250 } });

  const badges = [
    { num: "01", title: "0 kr — Helt gratis", sub: "Test dine egne tall med 2026-satser", prog: p1 },
    { num: "02", title: "Aldri e-post eller spam", sub: "Ingen innlogging eller skjulte krav", prog: p2 },
    { num: "03", title: "100 % uforpliktende", sub: "Få lokal E-takst & salgstid på under 60 sek", prog: p3, highlight: true },
  ];

  return (
    <div style={{ position: "absolute", inset: 0, background: T.hqRadialBg, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
      <MicroBackdropGrid />
      <div style={{ position: "relative", zIndex: 2, width: 900, marginTop: 70, display: "flex", flexDirection: "column", gap: 22, fontFamily: MELLOM_SANS, color: T.textPrimary }}>
        {badges.map((b) => (
          <div
            key={b.num}
            style={{
              padding: "28px 34px",
              borderRadius: 22,
              background: b.highlight ? T.cardActiveBg : T.ipadBg,
              border: b.highlight ? `2.5px solid ${T.accent}` : `1.5px solid ${T.borderLight}`,
              boxShadow: b.highlight
                ? `0 26px 70px rgba(0,0,0,0.85), 0 0 42px ${T.accentGlow}`
                : "0 22px 58px rgba(0,0,0,0.75)",
              display: "flex",
              alignItems: "center",
              gap: 24,
              opacity: b.prog,
              transform: `translateY(${(1 - b.prog) * 44}px) scale(${0.95 + 0.05 * b.prog})`,
            }}
          >
            <div
              style={{
                width: 62,
                height: 62,
                borderRadius: 18,
                background: b.highlight ? T.vBadgeBg : T.accentDim,
                border: `2px solid ${b.highlight ? T.vBadgeBorder : T.accent}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: MELLOM_MONO,
                fontSize: 22,
                fontWeight: 800,
                color: b.highlight ? T.vBadgeText : T.accentCore,
                flexShrink: 0,
              }}
            >
              ✓
            </div>
            <div>
              <div style={{ fontSize: 34, fontWeight: 800, letterSpacing: "-0.02em" }}>{b.title}</div>
              <div style={{ fontSize: 19, color: b.highlight ? T.accentCore : T.textSecondary, marginTop: 4 }}>{b.sub}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
