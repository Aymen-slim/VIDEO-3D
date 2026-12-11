import React from "react";
import { interpolate, spring } from "remotion";
import { MELLOM_MONO, MELLOM_SANS } from "./mellomFonts";
import { easeOutExpo, useMellomTheme } from "./mellomTheme";

export interface MellomCutawayHQProps {
  frame: number;
  fps: number;
  localFrame: number;
  durationFrames: number;
  /** Optional override for floating calculator phone visibility (allows crisp multi-clip HQ cuts) */
  showPhone?: boolean;
  /** Optional local frame offset for phone spring animation */
  phoneFrame?: number;
}

/**
 * Scene 6 — Signature Rich 2-Story Architectural Cutaway HQ (@HYPERSKALERS f_56_5 & f_68_5 DNA):
 * - Exterior corrugated facade peels cleanly upward to expose a packed, lively 2-story headquarters:
 *   • Rooftop steel parapet & mechanical HVAC ductwork
 *   • Top Floor Left: LOKALE MEGLERE · E-TAKST (3 animated brokers at dual glowing #1FD18B monitors, mugs, clock)
 *   • Top Floor Right: MØTEROM (glass partition walls, 2 advisors at conference table, whiteboard, office plant)
 *   • Heavy cross-braced steel floor trusses with glowing #1FD18B power conduits & traveling white-hot star pulses
 *   • Bottom Floor Left: KALKULATOR & DATA (blinking server rack, live 37-day chart wall monitor)
 *   • Bottom Floor Center: E-TAKST VERIFISERING (raised platform, steel ladder, archive shelves, E-takst stamp unit, 2 active specialists)
 *   • Bottom Floor Right: Fleet loading bay (`VURDERBOLIGEN · E-TAKST 2026`)
 * - Grounded neighborhood street below with detailed townhouses, expanding #1FD18B sonar rings,
 *   utility pole with glowing power feed, and branded white-and-obsidian `VurderBoligen` broker van.
 * - Sleek titanium-bezeled dark iPhone slides in cleanly on the right without blocking the V-badge or specialists.
 */
export const MellomCutawayHQ: React.FC<MellomCutawayHQProps> = ({
  frame,
  fps,
  localFrame,
  showPhone = true,
  phoneFrame,
}) => {
  const T = useMellomTheme();
  const peel = easeOutExpo(
    interpolate(localFrame, [0, 24], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
  );
  const logoPop = spring({ frame: Math.max(0, localFrame - 14), fps, config: { damping: 14, stiffness: 260 } });
  const conduitP = interpolate(localFrame, [18, 56], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const phoneIn = showPhone
    ? spring({ frame: Math.max(0, (phoneFrame ?? localFrame - 78)), fps, config: { damping: 15, stiffness: 220 } })
    : 0;

  // Subtle living animations for workers, monitor glow & traveling electrical pulses
  const subtleBob = Math.sin(frame * 0.1) * 2.5;
  const workerShift = Math.sin(frame * 0.08) * 6;
  const pulsePhase = (frame * 0.025) % 1;
  const pulsePhase2 = (frame * 0.025 + 0.5) % 1;
  const ringPulse = 0.72 + 0.28 * Math.sin(frame * 0.14);

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: T.hqRadialBg,
        overflow: "hidden",
      }}
    >
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" fill="none" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="hqBloom" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="6.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="hqSoftGlow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="3.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <linearGradient id="ceilingCone" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={T.tungstenWarm} stopOpacity="0.22" />
            <stop offset="65%" stopColor={T.archBright} stopOpacity="0.06" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="emeraldScreenGlow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={T.accentDim} />
            <stop offset="100%" stopColor="rgba(0,0,0,0)" />
          </linearGradient>
          <radialGradient id="hqRingHalo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={T.accentCore} stopOpacity="0.55" />
            <stop offset="45%" stopColor={T.accent} stopOpacity="0.22" />
            <stop offset="100%" stopColor={T.accent} stopOpacity="0" />
          </radialGradient>
          <linearGradient id="hqRoadGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={T.asphaltTop} />
            <stop offset="55%" stopColor={T.asphaltMid} />
            <stop offset="100%" stopColor={T.skyTop} />
          </linearGradient>
        </defs>

        {/* === LAYER 1: SUBTLE BACKDROP SKY HORIZON & DISTANT TREES === */}
        <ellipse cx="540" cy="1180" rx="580" ry="180" fill={T.ridgeNear} opacity="0.65" />
        {[120, 290, 560, 820, 990].map((tx, idx) => (
          <ellipse key={idx} cx={tx} cy={1210 + (idx % 2) * 14} rx="72" ry="48" fill={T.tree2} opacity="0.85" />
        ))}

        {/* === LAYER 2: 2-STORY ARCHITECTURAL CUTAWAY HQ (x=136..1038, y=476..1180) === */}
        <g transform="translate(136, 476)">
          {/* Drop Shadow behind HQ */}
          <rect x="8" y="14" width="904" height="712" rx="6" fill="#040507" opacity="0.72" />

          {/* Rooftop Parapet, Flashing & Mechanical HVAC Ductwork */}
          <rect x="-4" y="-14" width="910" height="16" rx="2" fill="#464B57" stroke="#636976" strokeWidth="1.5" />
          <g transform="translate(640, -44)">
            <rect x="0" y="0" width="118" height="32" rx="3" fill="#2B2F39" stroke="#525763" strokeWidth="1.5" />
            {[16, 32, 48, 64, 80, 96].map((lx) => (
              <line key={lx} x1={lx} y1="6" x2={lx} y2="26" stroke="#4D525E" strokeWidth="2" />
            ))}
            <rect x="128" y="10" width="54" height="22" rx="2" fill="#23262F" stroke="#464B57" strokeWidth="1.5" />
          </g>

          {/* Building Main Outer Structural Shell */}
          <rect x="0" y="0" width="902" height="694" rx="4" fill={T.voidSoft} stroke={T.surface3} strokeWidth="3" />

          {/* Structural Steel Exterior Left Column */}
          <rect x="0" y="0" width="18" height="694" fill={T.surface2} />
          {[40, 120, 200, 280, 380, 460, 540, 620].map((ry) => (
            <circle key={ry} cx="9" cy={ry} r="2.2" fill={T.archLight} opacity="0.55" />
          ))}

          {/* ==================== TOP FLOOR (y = 0 .. 318) ==================== */}
          <g>
            {/* Room Back Wall Subtle Gradient Panels */}
            <rect x="18" y="4" width="548" height="314" fill={T.surface1} />
            <rect x="566" y="4" width="332" height="314" fill={T.voidSoft} />

            {/* Recessed Overhead Ceiling Light Strips + Volumetric Light Cones */}
            {[135, 305, 475, 730].map((lx, i) => (
              <g key={`top-light-${i}`}>
                <polygon points={`${lx - 44},12 ${lx + 44},12 ${lx + 108},314 ${lx - 108},314`} fill="url(#ceilingCone)" />
                <rect x={lx - 46} y="4" width="92" height="7" rx="2" fill="#E8ECF2" opacity="0.85" />
                <rect x={lx - 52} y="2" width="104" height="4" fill="#3B404C" />
              </g>
            ))}

            {/* Zone Header Bar: LOKALE MEGLERE · E-TAKST */}
            <rect x="34" y="22" width="276" height="26" rx="4" fill="rgba(13,15,20,0.82)" stroke={T.borderLight} />
            <circle cx="48" cy="35" r="4" fill={T.accent} opacity={conduitP} />
            <text
              x="60"
              y="40"
              fill="#D6DAE0"
              fontFamily={MELLOM_MONO}
              fontSize="14"
              fontWeight="700"
              letterSpacing="1.6"
            >
              LOKALE MEGLERE · E-TAKST
            </text>

            {/* Minimal Wall Clock & Framed Chart in Broker Office */}
            <g transform="translate(520, 44)">
              <circle cx="0" cy="0" r="15" fill="#12141A" stroke="#6E7480" strokeWidth="2" />
              <line x1="0" y1="0" x2="0" y2="-8" stroke="#E5E7EB" strokeWidth="2" strokeLinecap="round" />
              <line x1="0" y1="0" x2="7" y2="3" stroke={T.accent} strokeWidth="1.8" strokeLinecap="round" />
            </g>

            {/* 3 Animated Brokers at Dual-Monitor Desks */}
            {[122, 294, 466].map((dx, i) => {
              const lean = Math.sin(frame * 0.09 + i * 2.1) * 2.5;
              return (
                <g key={`broker-${i}`} transform={`translate(${dx}, 148)`}>
                  {/* Ambient Screen Glow Cast on Back Wall */}
                  <ellipse cx="0" cy="36" rx="58" ry="36" fill="url(#emeraldScreenGlow)" opacity={0.35 + conduitP * 0.65} />

                  {/* Desk Top, Legs, Modesty Panel & Coffee Mug */}
                  <rect x="-66" y="76" width="132" height="10" rx="2" fill="#5A606D" />
                  <rect x="-58" y="86" width="116" height="44" fill="#23262F" />
                  <rect x="-60" y="86" width="7" height="82" fill="#3B404C" />
                  <rect x="53" y="86" width="7" height="82" fill="#3B404C" />
                  {/* Tiny Coffee Mug on Desk */}
                  <rect x="-54" y="65" width="9" height="11" rx="1.5" fill="#C9CDD6" />
                  {/* Dual Glowing Monitors */}
                  <g opacity={0.4 + conduitP * 0.6}>
                    <rect x="-46" y="16" width="44" height="36" rx="3" fill="#0B1612" stroke={T.accent} strokeWidth="1.8" />
                    <rect x="4" y="16" width="44" height="36" rx="3" fill="#0B1612" stroke={T.accent} strokeWidth="1.8" />
                    <rect x="-39" y="25" width="28" height="4" rx="2" fill={T.accent} />
                    <rect x="-39" y="34" width="20" height="3" rx="1.5" fill="#9CA3AF" />
                    <path d="M 10 42 L 20 34 L 30 37 L 42 24" stroke={T.accentCore} strokeWidth="2" />
                    <rect x="-28" y="52" width="8" height="24" fill="#3B404C" />
                    <rect x="22" y="52" width="8" height="24" fill="#3B404C" />
                  </g>
                  {/* Ergonomic Office Chair Back */}
                  <rect x="-24" y="54" width="48" height="62" rx="10" fill="#2A2E37" stroke="#3F4452" strokeWidth="1.5" />
                  {/* Faceless Silhouette Specialist Sitting & Working */}
                  <g transform={`translate(${lean}, 0)`}>
                    <circle cx="0" cy="40" r="14" fill="#818794" />
                    <path d="M -22 96 Q 0 58 22 96 L 19 164 L -19 164 Z" fill="#525763" />
                    <path d="M -18 92 Q -26 78 -32 74" stroke="#6E7480" strokeWidth="5" strokeLinecap="round" />
                    <path d="M 18 92 Q 26 78 32 74" stroke="#6E7480" strokeWidth="5" strokeLinecap="round" />
                  </g>
                </g>
              );
            })}

            {/* === GLASS PARTITION WALL & MØTEROM (Right Side of Top Floor) === */}
            <g transform="translate(566, 4)">
              {/* Vertical Aluminum Mullion Glass Divider */}
              <rect x="0" y="0" width="8" height="314" fill="#3F4452" />
              <rect x="8" y="0" width="324" height="314" fill="rgba(214,218,224,0.03)" />
              <line x1="112" y1="0" x2="112" y2="314" stroke="rgba(255,255,255,0.08)" strokeWidth="2" />
              <line x1="224" y1="0" x2="224" y2="314" stroke="rgba(255,255,255,0.08)" strokeWidth="2" />
              {/* Diagonal Glass Reflection */}
              <polygon points="8,0 130,0 56,314 8,314" fill="#FFFFFF" opacity="0.03" />

              {/* MØTEROM Sign */}
              <rect x="24" y="18" width="150" height="26" rx="4" fill="rgba(13,15,20,0.82)" stroke={T.borderLight} />
              <text x="38" y="36" fill={T.textSecondary} fontFamily={MELLOM_MONO} fontSize="14" fontWeight="700" letterSpacing="1.8">
                MØTEROM · TAKST
              </text>

              {/* Wall Presentation Display inside Meeting Room */}
              <rect x="74" y="66" width="176" height="92" rx="5" fill="#0C1411" stroke={T.accentBorder} strokeWidth="1.8" />
              <text x="90" y="92" fill={T.accentCore} fontFamily={MELLOM_MONO} fontSize="12" fontWeight="700">
                BOLIGVERDI · 6,2M
              </text>
              <rect x="90" y="106" width="60" height="10" rx="2" fill="#464B57" />
              <rect x="156" y="106" width="76" height="10" rx="2" fill={T.accent} opacity="0.85" />
              <rect x="90" y="126" width="110" height="5" rx="2" fill="#6E7480" />
              <rect x="90" y="138" width="84" height="5" rx="2" fill="#464B57" />

              {/* Conference Table + 2 Seated Advisors */}
              <rect x="64" y="218" width="198" height="12" rx="3" fill="#5D6370" />
              <rect x="86" y="230" width="10" height="80" fill="#323640" />
              <rect x="228" y="230" width="10" height="80" fill="#323640" />
              {/* Advisor Left */}
              <g transform={`translate(94, ${172 + subtleBob * 0.6})`}>
                <circle cx="0" cy="8" r="13" fill="#7D8390" />
                <path d="M -16 24 L 12 24 L 18 68 L -18 68 Z" fill="#4D525E" />
                <rect x="-14" y="68" width="24" height="68" fill="#2D313B" />
              </g>
              {/* Advisor Right */}
              <g transform={`translate(232, ${172 - subtleBob * 0.6})`}>
                <circle cx="0" cy="8" r="13" fill="#8C929E" />
                <path d="M -12 24 L 16 24 L 18 68 L -18 68 Z" fill="#575D6B" />
                <rect x="-10" y="68" width="24" height="68" fill="#2D313B" />
              </g>
              {/* Potted Office Plant at Far Right Corner */}
              <g transform="translate(284, 240)">
                <path d="M 4 38 L 28 38 L 24 70 L 8 70 Z" fill="#3B404C" />
                <ellipse cx="16" cy="24" rx="16" ry="20" fill="#1F3A2F" />
                <ellipse cx="8" cy="30" rx="11" ry="14" fill="#2A5242" />
              </g>
            </g>
          </g>

          {/* === HEAVY STRUCTURAL STEEL FLOOR TRUSS (y = 318 .. 346) === */}
          <g transform="translate(0, 318)">
            <rect x="0" y="0" width="902" height="28" fill="#242730" stroke="#4D525E" strokeWidth="1.5" />
            {Array.from({ length: 30 }).map((_, k) => (
              <g key={k}>
                <line x1={k * 30} y1="2" x2={k * 30 + 15} y2="26" stroke="#13151B" strokeWidth="3.2" />
                <line x1={k * 30 + 15} y1="26" x2={k * 30 + 30} y2="2" stroke="#393E4A" strokeWidth="2.2" />
              </g>
            ))}
          </g>

          {/* ==================== BOTTOM FLOOR (y = 346 .. 668) ==================== */}
          <g transform="translate(0, 346)">
            <rect x="18" y="0" width="272" height="322" fill={T.surface1} />
            <rect x="290" y="0" width="310" height="322" fill={T.voidSoft} />
            <rect x="600" y="0" width="298" height="322" fill={T.void} />

            {/* Recessed Ceiling Light Cones on Bottom Floor */}
            {[155, 445, 745].map((lx, i) => (
              <g key={`bot-light-${i}`}>
                <polygon points={`${lx - 48},8 ${lx + 48},8 ${lx + 118},318 ${lx - 118},318`} fill="url(#ceilingCone)" />
                <rect x={lx - 48} y="2" width="96" height="6" rx="2" fill="#E5E9F0" opacity="0.8" />
              </g>
            ))}

            {/* Zone 1 (Left): KALKULATOR & DATA — Full Server Rack + Live Chart Monitor */}
            <g>
              <text
                x="32"
                y="34"
                fill="#C4C9D2"
                fontFamily={MELLOM_MONO}
                fontSize="13.5"
                fontWeight="700"
                letterSpacing="1.6"
              >
                DATA · SALGSTID
              </text>

              {/* High-Density Server Rack */}
              <g transform="translate(34, 86)">
                <rect x="0" y="0" width="94" height="226" rx="4" fill="#0B0C10" stroke="#4D525E" strokeWidth="2" />
                {Array.from({ length: 10 }).map((_, k) => (
                  <g key={k} transform={`translate(8, ${12 + k * 20})`}>
                    <rect x="0" y="0" width="78" height="14" rx="1.5" fill="#1F222A" />
                    <circle
                      cx="8"
                      cy="7"
                      r="2.4"
                      fill={T.accent}
                      opacity={conduitP * (0.5 + 0.5 * Math.sin(frame * 0.25 + k * 1.4))}
                    />
                    <circle cx="17" cy="7" r="2" fill="#9CA3AF" opacity="0.5" />
                    <rect x="30" y="5" width="40" height="4" rx="1" fill="#111318" />
                  </g>
                ))}
              </g>

              {/* Glowing Live Analytics Monitor on Wall */}
              <g transform="translate(142, 66)">
                <rect
                  x="0"
                  y="0"
                  width="136"
                  height="112"
                  rx="6"
                  fill="#0B1410"
                  stroke={T.accentBorder}
                  strokeWidth="2"
                />
                <text x="12" y="24" fill={T.accentCore} fontFamily={MELLOM_MONO} fontSize="11" fontWeight="700">
                  SALGSTID
                </text>
                <text x="12" y="45" fill="#FFFFFF" fontFamily={MELLOM_SANS} fontSize="20" fontWeight="800">
                  37 DAGER
                </text>
                <path
                  d="M 12 92 L 42 74 L 74 82 L 122 54"
                  stroke={T.accent}
                  strokeWidth="3"
                  strokeLinecap="round"
                  filter="url(#hqSoftGlow)"
                />
                <circle cx="122" cy="54" r="3.5" fill="#FFFFFF" />
              </g>

              {/* Small Utility Stool & Box */}
              <rect x="166" y="274" width="44" height="8" fill="#525763" />
              <line x1="176" y1="282" x2="172" y2="314" stroke="#3B404C" strokeWidth="4" />
              <line x1="200" y1="282" x2="204" y2="314" stroke="#3B404C" strokeWidth="4" />
              <rect x="226" y="274" width="38" height="38" rx="2" fill="#4E4234" stroke="#6E5D48" strokeWidth="1.5" />
            </g>

            {/* Zone 2 (Center): E-TAKST VERIFISERING — Shelving, Raised Platform, Ladder & 2 Active Specialists! */}
            <g transform="translate(290, 0)">
              <line x1="0" y1="0" x2="0" y2="322" stroke="#323640" strokeWidth="3" />

              {/* Upper Wall Storage Rack with Archive Boxes & Illuminated E-Takst Rings (f_68_5.png homage!) */}
              <rect x="18" y="34" width="272" height="6" fill="#464B57" />
              <rect x="28" y="6" width="52" height="28" rx="2" fill="#463C31" stroke="#665848" strokeWidth="1.2" />
              <rect x="88" y="10" width="46" height="24" rx="2" fill="#3D342B" stroke="#665848" strokeWidth="1.2" />
              <rect x="142" y="4" width="56" height="30" rx="2" fill="#4E4337" stroke="#6E5F4E" strokeWidth="1.2" />
              <rect x="208" y="10" width="66" height="24" rx="2" fill="#3A3229" stroke="#5E5142" strokeWidth="1.2" />

              {/* Glowing Emerald Verification Coils & Clean E-TAKST GODKJENT Badge (100% Unobstructed!) */}
              <rect x="18" y="96" width="272" height="6" fill="#3A3F4B" />
              <rect x="20" y="54" width="128" height="32" rx="5" fill="#0B1612" stroke={T.accent} strokeWidth="1.5" />
              <text x="84" y="74" textAnchor="middle" fill={T.accentCore} fontFamily={MELLOM_MONO} fontSize="11" fontWeight="700">
                E-TAKST GODKJENT
              </text>
              {[172, 206].map((cx, i) => (
                <circle
                  key={i}
                  cx={cx}
                  cy="70"
                  r="13"
                  stroke={T.accent}
                  strokeWidth="2.8"
                  opacity={0.45 + conduitP * 0.45}
                />
              ))}

              {/* Raised Steel Verification Platform + Access Ladder on Left */}
              <rect x="34" y="216" width="248" height="104" fill="#23262F" stroke="#4D525E" strokeWidth="2" />
              {[234, 254, 274, 294].map((py) => (
                <line key={py} x1="34" y1={py} x2="282" y2={py} stroke="#171920" strokeWidth="2" />
              ))}
              {/* Steel Ladder */}
              <g transform="translate(22, 212)">
                <line x1="0" y1="0" x2="0" y2="108" stroke="#9EA4B0" strokeWidth="3.5" />
                <line x1="22" y1="0" x2="22" y2="108" stroke="#9EA4B0" strokeWidth="3.5" />
                {[14, 32, 50, 68, 86, 102].map((ly) => (
                  <line key={ly} x1="0" y1={ly} x2="22" y2={ly} stroke="#8E94A0" strokeWidth="2.5" />
                ))}
              </g>

              {/* Central Illuminated E-Takst Verification Station with #1FD18B Halo */}
              <g transform="translate(116, 134)">
                <circle cx="38" cy="40" r="56" fill="url(#hqRingHalo)" opacity={conduitP * ringPulse} />
                <rect x="0" y="0" width="76" height="78" rx="4" fill="#232730" stroke="#7A808D" strokeWidth="2" />
                {[14, 24, 34, 44, 54, 64].map((ry) => (
                  <line key={ry} x1="10" y1={ry} x2="66" y2={ry} stroke="#575D6B" strokeWidth="2.2" />
                ))}
                <circle
                  cx="38"
                  cy="40"
                  r="38"
                  stroke={T.accent}
                  strokeWidth="2.5"
                  filter="url(#hqSoftGlow)"
                  opacity={0.45 + conduitP * 0.5}
                />
              </g>

              {/* Specialist #1 (Left of E-takst Station, leaning/inspecting) */}
              <g transform={`translate(${80 + workerShift * 0.6}, 102)`}>
                <circle cx="0" cy="14" r="13" fill="#8C929E" />
                {/* Cap */}
                <path d="M -13 10 Q 0 -2 15 10 L 20 12 L -13 12 Z" fill="#252832" />
                <path d="M -11 29 L 11 29 L 14 70 L -12 70 Z" fill="#525763" />
                {/* Arm reaching toward unit */}
                <path d="M 8 38 L 36 46" stroke="#6E7480" strokeWidth="7" strokeLinecap="round" />
                <path d="M -8 70 L -14 114" stroke="#2D313B" strokeWidth="10" strokeLinecap="round" />
                <path d="M 7 70 L 10 114" stroke="#3B3F4A" strokeWidth="10" strokeLinecap="round" />
              </g>

              {/* Specialist #2 (Right of E-takst Station, verifying clipboard/stamp) */}
              <g transform={`translate(${224 - workerShift * 0.6}, 104)`}>
                <circle cx="0" cy="14" r="13" fill="#9CA3AF" />
                <path d="M -12 29 L 10 29 L 12 70 L -14 70 Z" fill="#636976" />
                <path d="M -10 40 L -32 54" stroke="#7A808D" strokeWidth="7" strokeLinecap="round" />
                <path d="M -7 70 L -10 112" stroke="#2D313B" strokeWidth="10" strokeLinecap="round" />
                <path d="M 6 70 L 12 112" stroke="#3B3F4A" strokeWidth="10" strokeLinecap="round" />
              </g>
            </g>

            {/* Zone 3 (Right): Fleet Bay (`VURDERBOLIGEN` Interior Truck — anchors nicely behind floating phone!) */}
            <g transform="translate(600, 0)">
              <line x1="0" y1="0" x2="0" y2="322" stroke="#323640" strokeWidth="3" />
              <rect x="20" y="64" width="276" height="194" rx="8" fill="#232730" stroke="#4D525E" strokeWidth="2.5" />
              <rect x="32" y="78" width="252" height="162" rx="4" fill="#1A1D24" />
              <text x="54" y="148" fill="#6E7480" fontFamily={MELLOM_SANS} fontSize="24" fontWeight="800" letterSpacing="2">
                VURDERBOLIGEN
              </text>
              <text x="54" y="176" fill={T.accent} fontFamily={MELLOM_MONO} fontSize="14" fontWeight="700" letterSpacing="2">
                E-TAKST · 2026
              </text>
              <circle cx="212" cy="272" r="32" fill="#0B0C10" stroke="#525763" strokeWidth="6" />
              <circle cx="212" cy="272" r="13" fill="#3B404C" />
            </g>
          </g>

          {/* === BOTTOM CONCRETE + STEEL UNDER-FLOOR TRUSS (y = 668 .. 708) === */}
          <g transform="translate(-4, 668)">
            <rect x="0" y="0" width="910" height="36" fill="#20232B" stroke="#464B57" strokeWidth="2" />
            {Array.from({ length: 30 }).map((_, k) => (
              <g key={k}>
                <line x1={k * 30} y1="3" x2={k * 30 + 15} y2="33" stroke="#0F1116" strokeWidth="3.5" />
                <line x1={k * 30 + 15} y1="33" x2={k * 30 + 30} y2="3" stroke="#323640" strokeWidth="2.2" />
              </g>
            ))}
          </g>

          {/* === ANIMATED GLOWING CONDUITS + TRAVELING STAR PULSES INSIDE HQ === */}
          {conduitP > 0.02 && (
            <g>
              {/* Main Ceiling Truss Conduit */}
              <path
                d="M -60 175 L 24 175 L 24 332 L 880 332"
                stroke={T.accent}
                strokeWidth="4.2"
                strokeDasharray="1200"
                strokeDashoffset={1200 * (1 - conduitP)}
                filter="url(#hqBloom)"
              />
              <path
                d="M -60 175 L 24 175 L 24 332 L 880 332"
                stroke={T.accentBeamCore}
                strokeWidth="1.6"
                strokeDasharray="1200"
                strokeDashoffset={1200 * (1 - conduitP)}
              />
              {/* Branch Up to Brokers & Down to Server Rack */}
              <path
                d="M 24 332 L 24 452 L 130 452"
                stroke={T.accent}
                strokeWidth="3.2"
                strokeDasharray="400"
                strokeDashoffset={400 * (1 - conduitP)}
                filter="url(#hqSoftGlow)"
              />
              {/* Traveling Luminous White-Hot Energy Star-Pulses along Truss! */}
              {conduitP > 0.7 && (
                <>
                  <circle
                    cx={24 + pulsePhase * 840}
                    cy={332}
                    r="16"
                    fill={T.accent}
                    opacity="0.4"
                    filter="url(#hqBloom)"
                  />
                  <circle cx={24 + pulsePhase * 840} cy={332} r="4.5" fill="#FFFFFF" />
                  <circle
                    cx={24 + pulsePhase2 * 840}
                    cy={332}
                    r="14"
                    fill={T.accent}
                    opacity="0.35"
                    filter="url(#hqBloom)"
                  />
                  <circle cx={24 + pulsePhase2 * 840} cy={332} r="4" fill="#FFFFFF" />
                </>
              )}
            </g>
          )}

          {/* Exterior Corrugated Cladding Curtain Peeling Smoothly Upward */}
          <g
            transform={`translate(0, ${-peel * 720})`}
            opacity={1 - Math.max(0, (peel - 0.65) / 0.35)}
          >
            <rect x="0" y="0" width="902" height="694" fill="#3B3F4A" />
            {Array.from({ length: 30 }).map((_, k) => (
              <line key={k} x1={k * 30} y1="0" x2={k * 30} y2="694" stroke="#2B2E38" strokeWidth="3.2" />
            ))}
          </g>
        </g>

        {/* === LAYER 3: UTILITY POLE & POWER FEED ON LEFT === */}
        <g transform="translate(76, 615)">
          <rect x="-4.5" y="0" width="9" height="795" fill="#23262F" />
          <line x1="-30" y1="36" x2="30" y2="36" stroke="#3F4452" strokeWidth="6" />
          <line x1="-22" y1="74" x2="22" y2="74" stroke="#363A46" strokeWidth="5" />
          {/* Vertical Glowing Power Line Up Pole */}
          <line
            x1="0"
            y1="36"
            x2="0"
            y2="615"
            stroke={T.accent}
            strokeWidth="3.5"
            opacity={conduitP}
            filter="url(#hqSoftGlow)"
          />
          {/* Sagging Glowing Wire from Pole Insulator into HQ Wall */}
          <path
            d="M 0 36 Q 34 72 60 36"
            stroke={T.accent}
            strokeWidth="3.5"
            opacity={conduitP}
            filter="url(#hqBloom)"
          />
          <circle cx="0" cy="36" r="14" fill={T.accent} opacity={conduitP * 0.45} filter="url(#hqBloom)" />
          <circle cx="0" cy="36" r="5" fill="#FFFFFF" opacity={conduitP} />
        </g>

        {/* === LAYER 4: GROUNDED NEIGHBORHOOD TOWNHOUSES + SONAR RINGS + BRANDED VURDERBOLIGEN VAN === */}
        <g>
          {/* Sidewalk & Asphalt Avenue Base */}
          <rect x="0" y="1398" width="1080" height="22" fill={T.sidewalkBot} />
          <rect x="0" y="1420" width="1080" height="245" fill="url(#hqRoadGrad)" />
          <line
            x1="0"
            y1="1520"
            x2="1080"
            y2="1520"
            stroke="#5D6370"
            strokeWidth="4"
            strokeDasharray="36 28"
          />

          {/* 4 Detailed Nordic Townhouses Along Street Base */}
          {[185, 405, 625, 845].map((hx, i) => (
            <g key={`hq-house-${i}`} transform={`translate(${hx}, 1254)`}>
              {/* Shingled Roof */}
              <polygon points="-12,42 102,-8 216,42" fill={T.roofTop} stroke="#464B57" strokeWidth="1.5" />
              <rect x="-12" y="39" width="228" height="5" fill={T.fascia} />
              {/* Clapboard Siding */}
              <rect x="0" y="44" width="204" height="100" fill={T.sidingMid} />
              {[58, 72, 86, 100, 114, 128].map((ly) => (
                <line key={ly} x1="0" y1={ly} x2="204" y2={ly} stroke={T.sidingLine} strokeWidth="1.2" />
              ))}
              {/* Lit Window + Shutters */}
              <rect x="16" y="60" width="44" height="36" fill={T.tungsten} opacity="0.86" stroke={T.garageTop} strokeWidth="2" />
              <line x1="38" y1="60" x2="38" y2="96" stroke="#2D313B" strokeWidth="2" />
              <rect x="68" y="72" width="22" height="72" fill="#1F222A" />
              {/* Sectional Garage Door with 4 Glass Lites */}
              <rect x="100" y="54" width="90" height="90" fill={T.garageMid} />
              {[0, 1, 2, 3].map((p) => (
                <rect key={p} x={106 + p * 20} y="60" width="15" height="10" fill="#22252D" />
              ))}
              {[78, 96, 114, 130].map((gy) => (
                <line key={gy} x1="100" y1={gy} x2="190" y2={gy} stroke="#8C929E" strokeWidth="1.4" />
              ))}
              {/* Exterior Asset Unit + Multi-Ring Sonar Pulse */}
              <g transform="translate(154, 72)">
                <rect x="0" y="0" width="56" height="68" rx="3" fill="#262A33" stroke="#6E7480" strokeWidth="1.8" />
                {[14, 24, 34, 44, 54].map((ry) => (
                  <line key={ry} x1="8" y1={ry} x2="48" y2={ry} stroke="#525763" strokeWidth="2" />
                ))}
                <circle cx="28" cy="36" r="46" fill="url(#hqRingHalo)" opacity={(0.4 + conduitP * 0.6) * ringPulse} />
                <circle
                  cx="28"
                  cy="36"
                  r={24 + 5 * Math.sin(frame * 0.14 + i)}
                  stroke={T.accent}
                  strokeWidth="2.8"
                  filter="url(#hqSoftGlow)"
                  opacity={0.45 + conduitP * 0.55}
                />
              </g>
            </g>
          ))}

          {/* Overhead Street Power Line with Traveling Star Pulses Connecting Townhouses -> Utility Pole */}
          <path
            d="M 76 1230 L 1060 1230"
            stroke={T.accent}
            strokeWidth="3.5"
            strokeDasharray="1100"
            strokeDashoffset={1100 * (1 - conduitP)}
            filter="url(#hqBloom)"
          />
          {conduitP > 0.5 && (
            <>
              <circle
                cx={1040 - pulsePhase * 940}
                cy={1230}
                r="16"
                fill={T.accent}
                opacity="0.45"
                filter="url(#hqBloom)"
              />
              <circle cx={1040 - pulsePhase * 940} cy={1230} r="4.8" fill="#FFFFFF" />
            </>
          )}

          {/* Branded `VurderBoligen` Broker Van Parked Outside HQ */}
          <g transform="translate(36, 1388)">
            {/* Ground Contact Shadow */}
            <ellipse cx="116" cy="96" rx="120" ry="12" fill="#040507" opacity="0.88" />
            {/* Roof Ladder Rack */}
            <rect x="12" y="-4" width="154" height="6" rx="2" fill="#9CA3AF" />
            {[28, 60, 92, 124, 154].map((rx) => (
              <rect key={rx} x={rx} y="2" width="4" height="7" fill="#6E7480" />
            ))}
            {/* Van Main Body */}
            <path
              d="M 8 10 L 172 10 L 204 38 L 222 44 Q 230 48 230 60 L 230 82 Q 230 88 220 88 L 10 88 Q 2 88 2 80 L 2 18 Q 2 10 8 10 Z"
              fill={T.vanBody}
              stroke="#23262E"
              strokeWidth="2"
            />
            {/* Front Cabin Dark Glass */}
            <path d="M 164 16 L 194 40 L 164 40 Z" fill="#181B22" />
            {/* Branded Side Typography + Accent Stripe */}
            <rect x="20" y="34" width="132" height="5" rx="2.5" fill={T.vanStripe} />
            <text x="20" y="54" fill={T.vanText} fontFamily={MELLOM_SANS} fontSize="14.5" fontWeight="800" letterSpacing="0.5">
              VURDERBOLIGEN
            </text>
            <text x="20" y="69" fill="#525763" fontFamily={MELLOM_MONO} fontSize="10" fontWeight="700" letterSpacing="1.2">
              GRATIS E-TAKST · 2026
            </text>
            {/* Headlight, Bumper & Alloy Wheels */}
            <rect x="222" y="56" width="8" height="10" rx="2" fill={T.tungstenWarm} />
            <rect x="2" y="54" width="6" height="14" rx="1" fill="#C94B3E" />
            <circle cx="52" cy="88" r="18" fill="#0B0C10" stroke="#7D8390" strokeWidth="4" />
            <circle cx="52" cy="88" r="7" fill="#B8BDC7" />
            <circle cx="182" cy="88" r="18" fill="#0B0C10" stroke="#7D8390" strokeWidth="4" />
            <circle cx="182" cy="88" r="7" fill="#B8BDC7" />
          </g>
        </g>
      </svg>

      {/* Rounded Brand Square Badge Docking onto Left Wall */}
      <div
        style={{
          position: "absolute",
          left: 62,
          top: 616,
          width: 148,
          height: 148,
          borderRadius: 34,
          background: T.vBadgeBg,
          border: `3px solid ${T.vBadgeBorder}`,
          boxShadow: `0 22px 60px rgba(0,0,0,0.9), 0 0 42px ${T.accentGlow}`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          transform: `scale(${logoPop})`,
          opacity: logoPop,
        }}
      >
        <span
          style={{
            fontFamily: MELLOM_SANS,
            fontSize: 78,
            fontWeight: 800,
            color: T.vBadgeText,
            lineHeight: 1,
            textShadow: `0 0 24px ${T.accentGlow}`,
          }}
        >
          V
        </span>
      </div>

      {/* Floating Titanium-Bezeled Dark iPhone UI (`vurderboligen.no/verktoy/mellomfinansiering`) */}
      <div
        style={{
          position: "absolute",
          right: 26,
          top: 760,
          width: 408,
          borderRadius: 50,
          background: T.ipadBg,
          border: `6px solid ${T.ipadBezel}`,
          boxShadow:
            "0 40px 95px rgba(0,0,0,0.92), 0 0 0 1.5px rgba(255,255,255,0.12), inset 0 1.5px 0 rgba(255,255,255,0.22)",
          padding: "20px 22px 24px",
          color: T.textPrimary,
          fontFamily: MELLOM_SANS,
          transform: `translateY(${(1 - phoneIn) * 140}px) scale(${0.92 + 0.08 * phoneIn})`,
          opacity: phoneIn,
        }}
      >
        {/* Status Bar + Dynamic Island */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 13, color: T.textSecondary, marginBottom: 12 }}>
          <span style={{ fontWeight: 700 }}>09:41</span>
          <div style={{ width: 96, height: 22, borderRadius: 12, background: "#000000" }} />
          <span style={{ color: T.accentCore, fontFamily: MELLOM_MONO, fontWeight: 700, fontSize: 11.5 }}>
            GRATIS
          </span>
        </div>

        <div style={{ fontFamily: MELLOM_MONO, fontSize: 11.5, color: T.accentCore, letterSpacing: "0.08em" }}>
          /VERKTOY/MELLOMFINANSIERING
        </div>
        <div style={{ fontSize: 22, fontWeight: 800, marginTop: 3 }}>Din mellomfinansiering</div>

        {/* Clean Mini Architectural House Preview Card inside Phone */}
        <div
          style={{
            marginTop: 12,
            height: 82,
            borderRadius: 12,
            background: T.cardNeutralBg,
            border: `1px solid ${T.borderLight}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 18px",
          }}
        >
          <svg width="114" height="58" viewBox="0 0 114 58" fill="none">
            <polygon points="4,22 36,4 68,22" fill={T.roofTop} />
            <rect x="8" y="22" width="56" height="32" fill={T.garageTop} />
            <rect x="16" y="30" width="16" height="14" fill="#181B22" />
            <rect x="38" y="32" width="14" height="22" fill="#23262F" />
            <rect x="68" y="26" width="40" height="28" fill={T.archLight} />
            {[32, 39, 46].map((y) => (
              <line key={y} x1="72" y1={y} x2="104" y2={y} stroke="#23262F" strokeWidth="2" />
            ))}
          </svg>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontFamily: MELLOM_MONO, fontSize: 11, color: T.archLight }}>ESTIMERT VERDI</div>
            <div style={{ fontSize: 21, fontWeight: 800, fontVariantNumeric: "tabular-nums" }}>6 200 000 kr</div>
            <div style={{ fontFamily: MELLOM_MONO, fontSize: 11, color: T.accentCore }}>KLAR FOR E-TAKST</div>
          </div>
        </div>

        {/* Summary Numbers Card */}
        <div
          style={{
            marginTop: 12,
            padding: "13px 15px",
            borderRadius: 14,
            background: T.surface1,
            border: `1px solid ${T.borderLight}`,
            display: "flex",
            flexDirection: "column",
            gap: 8,
            fontSize: 14.5,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span style={{ color: T.textSecondary }}>Overlapp / mnd netto</span>
            <span style={{ fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>3 mnd · 28 369 kr</span>
          </div>
          <div
            style={{
              marginTop: 4,
              paddingTop: 10,
              borderTop: `1px solid ${T.borderLight}`,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "baseline",
            }}
          >
            <span style={{ color: T.accentCore, fontWeight: 700 }}>Total rentekost</span>
            <span style={{ fontSize: 24, fontWeight: 800, color: T.accent, fontVariantNumeric: "tabular-nums" }}>
              85 107 kr
            </span>
          </div>
        </div>

        {/* Branded CTA Button */}
        <div
          style={{
            marginTop: 14,
            padding: "14px 16px",
            borderRadius: 14,
            background: T.ctaButtonBg,
            color: T.ctaButtonText,
            fontWeight: 800,
            fontSize: 17.5,
            textAlign: "center",
            boxShadow: `0 12px 32px ${T.accentGlow}`,
          }}
        >
          Få gratis E-takst & salgstid →
        </div>
      </div>
    </div>
  );
};
