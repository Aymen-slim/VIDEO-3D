import React from "react";
import { interpolate } from "remotion";
import { MELLOM_MONO, MELLOM_SANS } from "./mellomFonts";
import { useMellomTheme } from "./mellomTheme";

export interface MellomStreetWorldProps {
  frame: number;
  /** Horizontal world camera offset in pixels (0 = left-mid, positive = pan right) */
  scrollX?: number;
  /** 0..1 intensity of pulsing #1FD18B demand rings around houses */
  ringsIntensity?: number;
  /** Show macro leader callout pin over House #1 ("GAMMEL BOLIG · 6,2M") */
  showMacroPin?: boolean;
  /** Show vertical "3 MND / OVERLAPP · 2026" hairline milestone marker */
  milestoneOpacity?: number;
  /** Speed multiplier for street traffic & pedestrians */
  trafficSpeed?: number;
}

const HOUSE_POSITIONS = [110, 445, 780, 1115, 1450, 2170, 2505];

/**
 * Rich Monochrome Architectural Street Elevation (@HYPERSKALERS DNA):
 * - Multi-layered dusk sky with subtle stars, cloud bands, distant mountain ridge & 3 canopy foliage layers
 * - Detailed Nordic gabled houses: shingled roofs, eaves cast shadow, chimneys, gutters, clapboard siding,
 *   recessed shuttered windows with curtains & warm interior room silhouettes, front porches/steps,
 *   sectional garage doors with 4 top glass lites, foundation plinths, bushes, trash bins, chain-link fences
 * - Exterior heat-pump / metering asset units with louvers, conduit pipes & concentric #1FD18B sonar bloom rings
 * - Corrugated financing depot with diamond chain-link fence & numbered bays 1..8 with detailed rear-view vans
 * - Overhead utility poles with sagging power cables, tungsten streetlamps casting cones + asphalt light pools,
 *   walking silhouette pedestrians, parked driveway cars & multi-tone moving vehicles with headlights/taillights
 */
export const MellomStreetWorld: React.FC<MellomStreetWorldProps> = ({
  frame,
  scrollX = 0,
  ringsIntensity = 0.75,
  showMacroPin = false,
  milestoneOpacity = 0,
  trafficSpeed = 1,
}) => {
  const T = useMellomTheme();
  const pulse = 0.72 + 0.28 * Math.sin(frame * 0.14);

  // Moving monochrome cars along the 2-lane avenue (deterministic from frame)
  const car1X = ((frame * 9.5 * trafficSpeed + 180) % 3160) - 220;
  const car2X = ((frame * 13.0 * trafficSpeed + 1480) % 3160) - 220;
  const car3X = 2940 - ((frame * 11.2 * trafficSpeed + 640) % 3160);
  const car4X = 2940 - ((frame * 8.6 * trafficSpeed + 1950) % 3160);

  // Walking silhouette pedestrians along the concrete sidewalk
  const ped1X = ((frame * 1.65 * trafficSpeed + 320) % 2800) + 40;
  const ped2X = 2760 - ((frame * 1.35 * trafficSpeed + 1180) % 2720);
  const ped3X = ((frame * 1.45 * trafficSpeed + 1840) % 2800) + 40;
  const stride1 = Math.sin(frame * 0.22) * 5;
  const stride2 = Math.sin(frame * 0.2 + 1.8) * 5;

  return (
    <div
      style={{
        position: "relative",
        width: 2880,
        height: 920,
        transform: `translate3d(${-scrollX}px, 0, 0)`,
        willChange: "transform",
      }}
    >
      <svg width="2880" height="920" viewBox="0 0 2880 920" fill="none">
        <defs>
          {/* Atmospheric Dusk Sky */}
          <linearGradient id="skyRich" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={T.skyTop} />
            <stop offset="42%" stopColor={T.skyMid} />
            <stop offset="76%" stopColor={T.skyHorizon} />
            <stop offset="100%" stopColor={T.skyGlow} />
          </linearGradient>

          {/* Architectural Siding Depth Gradient (darker under eaves shadow) */}
          <linearGradient id="sidingShade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={T.sidingTop} />
            <stop offset="18%" stopColor={T.sidingMid} />
            <stop offset="100%" stopColor={T.sidingBot} />
          </linearGradient>

          {/* Roof Shingle Gradient */}
          <linearGradient id="roofGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={T.roofTop} />
            <stop offset="100%" stopColor={T.roofBot} />
          </linearGradient>

          {/* Garage Door Gradient */}
          <linearGradient id="garageGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={T.garageTop} />
            <stop offset="65%" stopColor={T.garageMid} />
            <stop offset="100%" stopColor={T.garageBot} />
          </linearGradient>

          {/* Asphalt Roadway Depth */}
          <linearGradient id="asphaltRich" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={T.asphaltTop} />
            <stop offset="12%" stopColor={T.asphalt} />
            <stop offset="68%" stopColor={T.asphaltMid} />
            <stop offset="100%" stopColor={T.skyTop} />
          </linearGradient>

          {/* Sidewalk Concrete Gradient */}
          <linearGradient id="sidewalkGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={T.sidewalkTop} />
            <stop offset="75%" stopColor={T.sidewalkBot} />
            <stop offset="100%" stopColor={T.sidewalk} />
          </linearGradient>

          {/* Warm Tungsten Streetlamp Volumetric Cone */}
          <radialGradient id="tungstenConeRich" cx="50%" cy="0%" r="100%">
            <stop offset="0%" stopColor={T.tungstenWarm} stopOpacity="0.44" />
            <stop offset="45%" stopColor={T.tungsten} stopOpacity="0.16" />
            <stop offset="100%" stopColor={T.tungsten} stopOpacity="0" />
          </radialGradient>

          {/* Asphalt Streetlamp Ground Reflection Pool */}
          <radialGradient id="lampGroundPool" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={T.tungstenWarm} stopOpacity="0.24" />
            <stop offset="55%" stopColor={T.tungsten} stopOpacity="0.08" />
            <stop offset="100%" stopColor={T.tungsten} stopOpacity="0" />
          </radialGradient>

          {/* Window Warm Spill onto Lawn & Sidewalk */}
          <radialGradient id="windowSpill" cx="50%" cy="15%" r="85%">
            <stop offset="0%" stopColor={T.tungstenWarm} stopOpacity="0.34" />
            <stop offset="60%" stopColor={T.tungsten} stopOpacity="0.09" />
            <stop offset="100%" stopColor={T.tungsten} stopOpacity="0" />
          </radialGradient>

          {/* Multi-layer Sonar Ring Radial Bloom */}
          <radialGradient id="emeraldHaloWide" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={T.accentCore} stopOpacity="0.58" />
            <stop offset="38%" stopColor={T.accent} stopOpacity="0.28" />
            <stop offset="72%" stopColor={T.accent} stopOpacity="0.08" />
            <stop offset="100%" stopColor={T.accent} stopOpacity="0" />
          </radialGradient>

          {/* Headlight & Taillight Cones */}
          <linearGradient id="headlightR" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={T.tungstenWarm} stopOpacity="0.62" />
            <stop offset="100%" stopColor={T.tungstenWarm} stopOpacity="0" />
          </linearGradient>
          <linearGradient id="headlightL" x1="1" y1="0" x2="0" y2="0">
            <stop offset="0%" stopColor={T.tungstenWarm} stopOpacity="0.56" />
            <stop offset="100%" stopColor={T.tungstenWarm} stopOpacity="0" />
          </linearGradient>

          {/* Chain-Link Fence Diamond Pattern */}
          <pattern id="chainLinkPat" width="12" height="12" patternUnits="userSpaceOnUse">
            <path d="M 0 6 L 6 0 L 12 6 L 6 12 Z" fill="none" stroke="rgba(214,218,224,0.34)" strokeWidth="1" />
          </pattern>

          {/* Crisp SVG Bloom Filter for #1FD18B Rings & Streetlamp Bulbs */}
          <filter id="streetBloom" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="5.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* === LAYER 1: ATMOSPHERIC NIGHT SKY, STARS & DISTANT RIDGE === */}
        <rect width="2880" height="585" fill="url(#skyRich)" />

        {/* Subtle Dusk Stars & Cloud Wisps */}
        {[
          [140, 95], [310, 145], [520, 82], [790, 130], [1040, 74], [1290, 122],
          [1510, 88], [1740, 140], [1980, 92], [2210, 134], [2480, 85], [2720, 128],
        ].map(([sx, sy], i) => (
          <circle
            key={`star-${i}`}
            cx={sx}
            cy={sy}
            r={i % 3 === 0 ? 1.8 : 1.2}
            fill="#D6DAE0"
            opacity={0.18 + 0.14 * Math.sin(frame * 0.05 + i)}
          />
        ))}
        <ellipse cx="620" cy="215" rx="340" ry="34" fill="#2A2E38" opacity="0.18" />
        <ellipse cx="1640" cy="195" rx="410" ry="38" fill="#2A2E38" opacity="0.16" />
        <ellipse cx="2420" cy="220" rx="310" ry="30" fill="#2A2E38" opacity="0.17" />

        {/* Far Silhouette Ridge & Distant Neighborhood Roofs */}
        <path
          d="M0 470 Q240 355 540 420 T1120 385 T1720 420 T2300 375 T2880 430 L2880 585 L0 585 Z"
          fill={T.ridgeFar}
        />
        <path
          d="M0 505 Q310 430 680 470 T1400 455 T2100 480 T2880 450 L2880 585 L0 585 Z"
          fill={T.ridgeNear}
        />

        {/* === LAYER 2: 3 DEPTH LAYERS OF CANOPY TREES === */}
        {[70, 290, 560, 860, 1180, 1490, 1820, 2140, 2440, 2730].map((tx, idx) => (
          <g key={`tree-far-${idx}`} opacity={0.72}>
            <ellipse cx={tx} cy={380 + (idx % 3) * 14} rx={88} ry={58} fill={T.tree1} />
            <ellipse cx={tx - 38} cy={404 + (idx % 2) * 12} rx={62} ry={44} fill={T.tree2} />
            <ellipse cx={tx + 42} cy={408 + (idx % 2) * 10} rx={58} ry={40} fill={T.tree3} />
            <rect x={tx - 6} y={425} width="12" height="150" fill={T.ridgeFar} />
          </g>
        ))}

        {/* === LAYER 3: UTILITY POLES & SAGGING OVERHEAD POWER LINES === */}
        {[240, 960, 1680, 2400].map((px, idx, arr) => (
          <g key={`pole-${idx}`}>
            {/* Sagging Power Cables to next pole */}
            {idx < arr.length - 1 && (
              <>
                <path
                  d={`M ${px - 18} 312 Q ${(px + arr[idx + 1]) / 2} 348 ${arr[idx + 1] - 18} 312`}
                  stroke="#3A3F4B"
                  strokeWidth="1.6"
                  opacity="0.7"
                />
                <path
                  d={`M ${px + 18} 312 Q ${(px + arr[idx + 1]) / 2} 358 ${arr[idx + 1] + 18} 312`}
                  stroke="#2E323D"
                  strokeWidth="1.4"
                  opacity="0.65"
                />
                <path
                  d={`M ${px} 336 Q ${(px + arr[idx + 1]) / 2} 374 ${arr[idx + 1]} 336`}
                  stroke="#464B58"
                  strokeWidth="1.2"
                  opacity="0.55"
                />
              </>
            )}
            <rect x={px - 4} y="290" width="8" height="295" fill="#1C1F26" />
            <line x1={px - 26} y1="312" x2={px + 26} y2="312" stroke="#2D313B" strokeWidth="5" />
            <line x1={px - 20} y1="336" x2={px + 20} y2="336" stroke="#282C35" strokeWidth="4" />
            {/* Insulator caps */}
            <circle cx={px - 18} cy="309" r="3" fill="#525763" />
            <circle cx={px + 18} cy="309" r="3" fill="#525763" />
          </g>
        ))}

        {/* Lawn / Yard Base Strip behind sidewalk */}
        <rect x="0" y="546" width="2880" height="44" fill="#23262E" />

        {/* === LAYER 4: DETAILED NORDIC HOUSES WITH SHADOWS, TEXTURE, WINDOWS & ASSET UNITS === */}
        {HOUSE_POSITIONS.map((hx, idx) => {
          const isLit = idx % 2 === 0 || idx === 1;
          const isGarageWide = idx === 2 || idx === 5;
          const hasParkedCar = idx === 1 || idx === 4 || idx === 6;
          const sonarPhase1 = ((frame * 0.025 + idx * 0.27) % 1);
          const sonarPhase2 = ((frame * 0.025 + idx * 0.27 + 0.5) % 1);

          return (
            <g key={`house-${idx}`} transform={`translate(${hx}, 392)`}>
              {/* Ground Cast Contact Shadow under house */}
              <ellipse cx="152" cy="194" rx="162" ry="12" fill="#060709" opacity="0.72" />

              {/* Chain-link fence & Wooden side fence between properties */}
              <g transform="translate(292, 124)">
                <rect x="0" y="0" width="44" height="68" fill="url(#chainLinkPat)" />
                <line x1="0" y1="0" x2="44" y2="0" stroke="#7A808D" strokeWidth="2.5" />
                <rect x="-2" y="-4" width="5" height="72" fill="#636975" />
                <rect x="41" y="-4" width="5" height="72" fill="#636975" />
              </g>

              {/* Chimney with brick cap */}
              <g transform="translate(216, -24)">
                <rect x="0" y="0" width="26" height="58" fill="#323640" stroke="#4D525E" strokeWidth="1.5" />
                <rect x="-4" y="-4" width="34" height="7" fill="#525763" />
                <line x1="0" y1="14" x2="26" y2="14" stroke="#252830" strokeWidth="1.2" />
                <line x1="0" y1="28" x2="26" y2="28" stroke="#252830" strokeWidth="1.2" />
              </g>

              {/* Gable Roof with Shingle Courses & Eaves Overhang */}
              <polygon points="-20,52 145,-20 310,52" fill="url(#roofGrad)" stroke="#4F5563" strokeWidth="2" />
              {[4, 16, 28, 40].map((ry) => {
                const inset = (52 - ry) * 1.95;
                return (
                  <line
                    key={ry}
                    x1={-16 + inset * 0.72}
                    y1={ry}
                    x2={306 - inset * 0.72}
                    y2={ry}
                    stroke="#171A20"
                    strokeWidth="1.4"
                    opacity="0.75"
                  />
                );
              })}
              {/* Crisp White Roof Fascia & Gutter */}
              <rect x="-20" y="48" width="330" height="7" fill={T.fascia} />
              <rect x="-14" y="55" width="318" height="6" fill="#0B0C0F" opacity="0.58" />

              {/* Main Architectural Clapboard Facade */}
              <rect x="0" y="55" width="290" height="137" fill="url(#sidingShade)" />
              {[68, 80, 92, 104, 116, 128, 140, 152, 164, 176].map((ly) => (
                <line key={ly} x1="0" y1={ly} x2="290" y2={ly} stroke={T.sidingLine} strokeWidth="1.3" opacity="0.72" />
              ))}
              {/* Concrete Foundation Plinth */}
              <rect x="0" y="176" width="290" height="16" fill="#2A2D35" />
              {/* Vertical Rain Downspout */}
              <rect x="282" y="55" width="5" height="135" fill="#7D8390" />

              {/* Left Recessed Window with Dark Shutters, Curtains & Warm Interior Room Glow */}
              <g transform="translate(20, 72)">
                {/* Warm Tungsten Light Spill onto lower siding & yard */}
                {isLit && (
                  <ellipse cx="32" cy="96" rx="56" ry="52" fill="url(#windowSpill)" />
                )}
                {/* Side Shutters */}
                <rect x="-11" y="-2" width="10" height="58" rx="1" fill="#20232B" stroke="#363B46" strokeWidth="1" />
                <rect x="65" y="-2" width="10" height="58" rx="1" fill="#20232B" stroke="#363B46" strokeWidth="1" />
                {/* Window Outer Trim */}
                <rect x="-2" y="-3" width="68" height="60" rx="2" fill="#C4C9D2" />
                {/* Window Glass Interior */}
                <rect
                  x="2"
                  y="1"
                  width="60"
                  height="52"
                  fill={isLit ? T.tungsten : "#1D2028"}
                  opacity={isLit ? 0.92 : 1}
                />
                {/* Subtle Curtain & Lamp Silhouette inside lit window */}
                {isLit && (
                  <>
                    <path d="M2 1 L16 1 Q10 26 2 53 Z" fill="#8C7B5A" opacity="0.52" />
                    <path d="M62 1 L48 1 Q54 26 62 53 Z" fill="#8C7B5A" opacity="0.52" />
                    <path d="M24 34 L38 34 L35 24 L27 24 Z" fill="#FFFFFF" opacity="0.6" />
                    <rect x="30" y="34" width="2" height="18" fill="#5A4D38" opacity="0.45" />
                  </>
                )}
                {/* Mullion Crossbars & Sill */}
                <line x1="32" y1="1" x2="32" y2="53" stroke="#2D313A" strokeWidth="3" />
                <line x1="2" y1="27" x2="62" y2="27" stroke="#2D313A" strokeWidth="3" />
                <rect x="-5" y="55" width="74" height="5" fill="#D4D8E0" />
              </g>

              {/* Front Entrance Door with Awning, Porch Lamp & Concrete Steps */}
              <g transform="translate(98, 96)">
                {/* Porch Roof & Warm Sconce */}
                <polygon points="-8,0 44,0 38,-9 -2,-9" fill="#2A2D36" />
                <circle cx="38" cy="14" r="3" fill={T.tungstenWarm} />
                <circle cx="38" cy="14" r="14" fill="url(#windowSpill)" />
                {/* Door Frame & Recessed Panels */}
                <rect x="0" y="0" width="34" height="84" fill="#1D2028" stroke="#9EA4B0" strokeWidth="2" />
                <rect x="6" y="8" width="22" height="22" fill={isLit ? "#D8C69C" : "#2D313B"} opacity="0.82" />
                <rect x="6" y="38" width="22" height="36" fill="#252932" />
                <circle cx="28" cy="48" r="2.2" fill="#D4D8E0" />
                {/* Front Porch Steps */}
                <rect x="-6" y="84" width="46" height="6" fill="#7D8390" />
                <rect x="-10" y="90" width="54" height="6" fill="#5C616D" />
              </g>

              {/* Sectional Garage Door with 4 Upper Glass Lites (mirrors f_00_5.png!) */}
              <g transform={`translate(${isGarageWide ? 148 : 144}, 70)`}>
                <rect x="-4" y="-4" width={isGarageWide ? 128 : 124} height="126" fill="#23262E" />
                <rect x="0" y="0" width={isGarageWide ? 120 : 116} height="122" rx="2" fill="url(#garageGrad)" />
                {/* Top Row of 4 Glass Window Panes */}
                {[0, 1, 2, 3].map((pIdx) => (
                  <rect
                    key={pIdx}
                    x={8 + pIdx * 27}
                    y="9"
                    width="20"
                    height="13"
                    rx="1.5"
                    fill="#22252D"
                    stroke="#7D8390"
                    strokeWidth="1"
                  />
                ))}
                {/* Horizontal Panel Grooves */}
                {[32, 54, 76, 98].map((gy) => (
                  <line
                    key={gy}
                    x1="2"
                    y1={gy}
                    x2={isGarageWide ? 118 : 114}
                    y2={gy}
                    stroke="#818794"
                    strokeWidth="1.6"
                  />
                ))}
              </g>

              {/* Base Bushes & Recycling Bins along house front */}
              <g transform="translate(8, 174)">
                <ellipse cx="18" cy="12" rx="20" ry="12" fill="#1C2026" />
                <ellipse cx="42" cy="14" rx="16" ry="10" fill="#242932" />
              </g>
              {/* Trash & Recycling Bins */}
              <g transform="translate(262, 160)">
                <rect x="0" y="4" width="14" height="28" rx="2" fill="#3B404B" />
                <rect x="-1" y="2" width="16" height="4" rx="1" fill="#5B616E" />
                <rect x="16" y="6" width="13" height="26" rx="2" fill="#263B32" />
                <rect x="15" y="4" width="15" height="4" rx="1" fill="#395A4C" />
              </g>

              {/* Detailed Exterior Heat-Pump / Asset Metering Unit + Conduit Pipes */}
              <g transform="translate(106, 114)">
                {/* Concrete Pad + Contact Shadow */}
                <ellipse cx="36" cy="79" rx="44" ry="6" fill="#050608" opacity="0.72" />
                <rect x="-4" y="72" width="80" height="7" rx="2" fill="#636976" />
                {/* Curved Black Insulated Conduit Pipes to House Wall */}
                <path d="M 70 24 Q 88 24 88 12" stroke="#16181D" strokeWidth="4.5" fill="none" />
                <path d="M 70 62 Q 92 62 94 34" stroke="#22252D" strokeWidth="5.5" fill="none" />
                {/* Main Louvered Unit Housing */}
                <rect x="0" y="0" width="72" height="74" rx="4" fill="#2C3039" stroke="#6B717E" strokeWidth="2" />
                <rect x="-2" y="-3" width="76" height="8" rx="3" fill="#4E5360" />
                {[14, 21, 28, 35, 42, 49, 56, 63].map((ry) => (
                  <line key={ry} x1="8" y1={ry} x2="58" y2={ry} stroke="#575D6B" strokeWidth="2.2" />
                ))}
                {/* Side Electrical Tag */}
                <rect x="61" y="22" width="6" height="10" rx="1" fill="#D4D8E0" />
                <rect x="61" y="38" width="6" height="6" rx="1" fill={T.accent} opacity="0.85" />
              </g>

              {/* Optional Parked Car in Driveway */}
              {hasParkedCar && (
                <g transform="translate(178, 162)">
                  <ellipse cx="44" cy="30" rx="46" ry="6" fill="#060709" opacity="0.7" />
                  <rect x="4" y="10" width="82" height="18" rx="5" fill="#9DA3B0" />
                  <path d="M16 10 L26 1 L62 1 L74 10 Z" fill="#23262E" />
                  <circle cx="20" cy="28" r="6.5" fill="#101216" stroke="#6E7480" strokeWidth="2" />
                  <circle cx="70" cy="28" r="6.5" fill="#101216" stroke="#6E7480" strokeWidth="2" />
                </g>
              )}

              {/* === MULTI-RING EXPANDING #1FD18B SONAR PULSE & RADIAL BLOOM === */}
              {ringsIntensity > 0.02 && (
                <g transform="translate(142, 151)" opacity={ringsIntensity}>
                  {/* Wide Volumetric Atmospheric Bloom */}
                  <circle cx="0" cy="0" r="84" fill="url(#emeraldHaloWide)" opacity={0.82 * pulse} />
                  {/* Expanding Sonar Ripple #1 */}
                  <circle
                    cx="0"
                    cy="0"
                    r={22 + sonarPhase1 * 56}
                    stroke={T.accent}
                    strokeWidth={2.6 * (1 - sonarPhase1 * 0.6)}
                    opacity={(1 - sonarPhase1) * 0.85}
                  />
                  {/* Expanding Sonar Ripple #2 (Offset half-cycle) */}
                  <circle
                    cx="0"
                    cy="0"
                    r={22 + sonarPhase2 * 56}
                    stroke={T.accentCore}
                    strokeWidth={2.0 * (1 - sonarPhase2 * 0.5)}
                    opacity={(1 - sonarPhase2) * 0.65}
                  />
                  {/* Crisp Luminous Inner Core Ring */}
                  <circle
                    cx="0"
                    cy="0"
                    r="26"
                    stroke={T.accent}
                    strokeWidth="3"
                    filter="url(#streetBloom)"
                    opacity={0.92 * pulse}
                  />
                  <circle cx="0" cy="0" r="19" stroke={T.accentCore} strokeWidth="1.5" opacity="0.72" />
                </g>
              )}
            </g>
          );
        })}

        {/* === LAYER 5: CORRUGATED DEPOT + DIAMOND FENCE + NUMBERED BAYS 1..8 (f_00_5.png DNA) === */}
        <g transform="translate(1785, 342)">
          <rect x="0" y="0" width="370" height="244" fill="#2E323C" stroke="#525763" strokeWidth="2" />
          {Array.from({ length: 24 }).map((_, i) => (
            <line key={i} x1={i * 15.5} y1="0" x2={i * 15.5} y2="244" stroke="#22252D" strokeWidth="2.5" />
          ))}
          {/* Roof Fascia Bar */}
          <rect x="-6" y="-8" width="382" height="12" fill="#5A606D" />
          {/* Chain-Link Fence Across Lot */}
          <rect x="6" y="102" width="358" height="106" fill="url(#chainLinkPat)" />
          <line x1="6" y1="102" x2="364" y2="102" stroke="#9EA4B0" strokeWidth="3.5" />

          {/* Numbered Parking Bays 1..6 with Detailed Rear-View Vans */}
          {[1, 2, 3, 4, 5, 6].map((n, i) => (
            <g key={n} transform={`translate(${14 + i * 58}, 122)`}>
              {/* Ground Shadow */}
              <ellipse cx="24" cy="90" rx="25" ry="6" fill="#060709" opacity="0.85" />
              {/* Roof Rack */}
              <rect x="4" y="-6" width="40" height="4" rx="1" fill="#C4C8D0" />
              {/* Van Body */}
              <rect x="1" y="2" width="46" height="80" rx="6" fill="#CFD3DB" stroke="#23262E" strokeWidth="2" />
              {/* Split Rear Windows */}
              <rect x="5" y="10" width="17" height="26" rx="2" fill="#181B21" />
              <rect x="26" y="10" width="17" height="26" rx="2" fill="#181B21" />
              {/* Red Brake Lights */}
              <rect x="2" y="42" width="4.5" height="16" rx="1" fill="#7D2E28" />
              <rect x="41.5" y="42" width="4.5" height="16" rx="1" fill="#7D2E28" />
              {/* License Plate & Dark Bumper */}
              <rect x="15" y="54" width="18" height="7" rx="1" fill="#ECEFF4" />
              <rect x="1" y="70" width="46" height="10" rx="2" fill="#2A2D36" />
              {/* Tires */}
              <rect x="5" y="80" width="10" height="9" rx="2" fill="#0D0F12" />
              <rect x="33" y="80" width="10" height="9" rx="2" fill="#0D0F12" />
              {/* Bay Number Painted on Asphalt */}
              <text
                x="24"
                y="124"
                textAnchor="middle"
                fill="#C4C9D2"
                fontFamily={MELLOM_SANS}
                fontSize="22"
                fontWeight="800"
              >
                {n}
              </text>
            </g>
          ))}
        </g>

        {/* === LAYER 6: SIDEWALK, CURB SHADOW, PEDESTRIANS & ASPHALT AVENUE === */}
        <rect x="0" y="586" width="2880" height="32" fill="url(#sidewalkGrad)" />
        {/* Sidewalk Concrete Expansion Joints */}
        {Array.from({ length: 36 }).map((_, k) => (
          <line key={k} x1={k * 80} y1="586" x2={k * 80 - 12} y2="618" stroke="#363A44" strokeWidth="1.5" />
        ))}
        {/* Curb Lip & Drop Shadow onto Asphalt */}
        <rect x="0" y="618" width="2880" height="10" fill="#1E2128" />
        <rect x="0" y="628" width="2880" height="8" fill="#060709" opacity="0.65" />

        {/* Asphalt Roadway & Crisp Dashed Lane Divider */}
        <rect x="0" y="628" width="2880" height="292" fill="url(#asphaltRich)" />
        <line
          x1="0"
          y1="744"
          x2="2880"
          y2="744"
          stroke="#6A707C"
          strokeWidth="4.5"
          strokeDasharray="40 30"
        />

        {/* Walking Silhouette Pedestrians on Sidewalk */}
        {[
          { x: ped1X, s: stride1, dir: 1 },
          { x: ped2X, s: stride2, dir: -1 },
          { x: ped3X, s: -stride1, dir: 1 },
        ].map((ped, i) => (
          <g key={`ped-${i}`} transform={`translate(${ped.x}, 554)`}>
            <ellipse cx="0" cy="48" rx="10" ry="3.5" fill="#060709" opacity="0.68" />
            <circle cx="0" cy="8" r="5.5" fill="#8C929E" />
            <path d="M -5 15 L 5 15 L 7 32 L -7 32 Z" fill="#525763" />
            <line x1="-2" y1="32" x2={-2 - ped.s} y2="47" stroke="#2A2D36" strokeWidth="3.5" strokeLinecap="round" />
            <line x1="2" y1="32" x2={2 + ped.s} y2="47" stroke="#3B3F4A" strokeWidth="3.5" strokeLinecap="round" />
          </g>
        ))}

        {/* === LAYER 7: STREETLAMPS WITH VOLUMETRIC CONES & ASPHALT REFLECTION POOLS === */}
        {[70, 610, 1270, 2050, 2650].map((lx, i) => (
          <g key={`lamp-${i}`} transform={`translate(${lx}, 290)`}>
            {/* Ground Elliptical Light Pool on Asphalt */}
            <ellipse cx="42" cy="378" rx="125" ry="34" fill="url(#lampGroundPool)" />
            {/* Volumetric Tungsten Cone */}
            <polygon points="30,14 52,14 165,375 -80,375" fill="url(#tungstenConeRich)" />
            {/* Steel Lamp Post */}
            <rect x="-4" y="0" width="8" height="304" fill="#1C1F26" />
            <rect x="-8" y="294" width="16" height="12" fill="#2A2D36" />
            <path d="M0 6 Q30 -8 52 8 L12 13 Z" fill="#2E323C" />
            <ellipse cx="42" cy="11" rx="11" ry="4.5" fill={T.tungstenWarm} filter="url(#streetBloom)" />
          </g>
        ))}

        {/* === LAYER 8: DETAILED MULTI-TONE MOVING VEHICLES WITH HEADLIGHT CONES & RED TAILLIGHTS === */}
        {/* Car 1: Sleek Light Silver Sedan (Rightbound Top Lane) */}
        <g transform={`translate(${car1X}, 662)`}>
          <ellipse cx="66" cy="54" rx="68" ry="9" fill="#040507" opacity="0.82" />
          <polygon points="128,28 215,12 215,50 128,40" fill="url(#headlightR)" />
          <rect x="0" y="18" width="130" height="32" rx="9" fill="#D4D8E0" />
          <path d="M22 18 L40 2 L90 2 L110 18 Z" fill="#B5BAC4" />
          <path d="M43 5 L64 5 L64 16 L28 16 Z" fill="#1B1E26" />
          <path d="M68 5 L88 5 L103 16 L68 16 Z" fill="#1B1E26" />
          <rect x="0" y="24" width="5" height="9" rx="1" fill="#C94B3E" />
          <rect x="125" y="25" width="5" height="8" rx="1" fill={T.tungstenWarm} />
          <circle cx="28" cy="50" r="11" fill="#0E1014" stroke="#7A808D" strokeWidth="3" />
          <circle cx="28" cy="50" r="4" fill="#B5BAC4" />
          <circle cx="102" cy="50" r="11" fill="#0E1014" stroke="#7A808D" strokeWidth="3" />
          <circle cx="102" cy="50" r="4" fill="#B5BAC4" />
        </g>

        {/* Car 2: Branded VurderBoligen White Broker Van (Rightbound Top Lane) */}
        <g transform={`translate(${car2X}, 654)`}>
          <ellipse cx="76" cy="58" rx="78" ry="10" fill="#040507" opacity="0.82" />
          <polygon points="148,30 232,14 232,54 148,44" fill="url(#headlightR)" />
          <rect x="4" y="2" width="106" height="4" rx="1" fill="#8E94A0" />
          <rect x="0" y="8" width="150" height="46" rx="7" fill={T.vanBody} />
          <path d="M108 13 L136 13 L146 28 L108 28 Z" fill="#191C24" />
          <rect x="16" y="22" width="76" height="5" rx="2" fill={T.vanStripe} />
          <rect x="16" y="31" width="54" height="3.5" rx="1.5" fill="#474B55" />
          <rect x="0" y="26" width="5" height="12" rx="1" fill="#C94B3E" />
          <circle cx="30" cy="54" r="11.5" fill="#0E1014" stroke="#7A808D" strokeWidth="3" />
          <circle cx="120" cy="54" r="11.5" fill="#0E1014" stroke="#7A808D" strokeWidth="3" />
        </g>

        {/* Car 3: Obsidian SUV (Leftbound Bottom Lane) */}
        <g transform={`translate(${car3X}, 764)`}>
          <ellipse cx="66" cy="54" rx="68" ry="9" fill="#040507" opacity="0.85" />
          <polygon points="0,28 -88,12 -88,50 0,40" fill="url(#headlightL)" />
          <rect x="0" y="16" width="132" height="34" rx="8" fill="#323742" stroke="#4D525E" strokeWidth="1.2" />
          <path d="M18 16 L34 2 L104 2 L118 16 Z" fill="#232730" />
          <path d="M25 14 L38 5 L64 5 L64 14 Z" fill="#13151B" />
          <path d="M68 5 L100 5 L110 14 L68 14 Z" fill="#13151B" />
          <rect x="127" y="24" width="5" height="10" rx="1" fill="#C94B3E" />
          <rect x="0" y="25" width="5" height="8" rx="1" fill={T.tungstenWarm} />
          <circle cx="28" cy="50" r="11.5" fill="#0D0F13" stroke="#5A606D" strokeWidth="3" />
          <circle cx="104" cy="50" r="11.5" fill="#0D0F13" stroke="#5A606D" strokeWidth="3" />
        </g>

        {/* Car 4: Graphite Hatchback (Leftbound Bottom Lane) */}
        <g transform={`translate(${car4X}, 768)`}>
          <ellipse cx="56" cy="50" rx="58" ry="8" fill="#040507" opacity="0.82" />
          <polygon points="0,24 -76,10 -76,46 0,36" fill="url(#headlightL)" />
          <rect x="0" y="16" width="112" height="30" rx="8" fill="#5D6370" />
          <path d="M16 16 L32 4 L86 4 L100 16 Z" fill="#454A55" />
          <rect x="107" y="22" width="5" height="9" rx="1" fill="#C94B3E" />
          <circle cx="24" cy="46" r="10.5" fill="#0D0F13" stroke="#6E7480" strokeWidth="2.8" />
          <circle cx="88" cy="46" r="10.5" fill="#0D0F13" stroke="#6E7480" strokeWidth="2.8" />
        </g>

        {/* === SCENE 1 MACRO LEADER PIN: GAMMEL BOLIG · 6,2M (Locked over House #5 beside Depot) === */}
        {showMacroPin && (
          <g transform="translate(1592, 378)">
            <line x1="0" y1="0" x2="0" y2="112" stroke="#E8ECF0" strokeWidth="2.5" opacity="0.9" />
            <circle cx="0" cy="112" r="12" fill="url(#emeraldHaloWide)" />
            <circle cx="0" cy="112" r="5" fill={T.accent} />
            <rect
              x="-132"
              y="-44"
              width="264"
              height="40"
              rx="6"
              fill={T.voidSoft}
              stroke={T.accentBorder}
              strokeWidth="1.5"
            />
            <text
              x="0"
              y="-18"
              textAnchor="middle"
              fill={T.textPrimary}
              fontFamily={MELLOM_MONO}
              fontSize="18"
              fontWeight="700"
              letterSpacing="1.6"
            >
              GAMMEL BOLIG · 6,2M
            </text>
          </g>
        )}

        {/* === SCENE 1 MILESTONE DROP MARKER (3 MND · OVERLAPP 2026) === */}
        {milestoneOpacity > 0.02 && (
          <g transform="translate(2120, 260)" opacity={milestoneOpacity}>
            <line x1="0" y1="80" x2="0" y2="545" stroke={T.textPrimary} strokeWidth="3" opacity="0.88" />
            <circle cx="0" cy="545" r="14" fill="url(#emeraldHaloWide)" />
            <circle cx="0" cy="545" r="5.5" fill={T.accent} />
            <text
              x="0"
              y="32"
              textAnchor="middle"
              fill={T.textPrimary}
              fontFamily={MELLOM_SANS}
              fontSize="68"
              fontWeight="800"
              letterSpacing="-2"
            >
              3 MND
            </text>
            <text
              x="0"
              y="66"
              textAnchor="middle"
              fill={T.accentCore}
              fontFamily={MELLOM_MONO}
              fontSize="20"
              fontWeight="700"
              letterSpacing="3"
            >
              OVERLAPP · 2026
            </text>
          </g>
        )}
      </svg>
    </div>
  );
};

export interface PerspectiveStreetGlideProps {
  /** 0..1 animation progress across the 3D equity blueprint sweep */
  progress: number;
}

/**
 * 3D Perspective Architectural Equity Slicer (Scene 2A):
 * Replaces empty black space with a dramatic monochrome Nordic house elevation
 * visibly sliced by glowing #1FD18B laser planes into 42% Restlån & 58% Bundet egenkapital,
 * over a reflective perspective architectural floor + 3 floating glass-rimmed 3D metric blocks.
 */
export const PerspectiveStreetGlide: React.FC<PerspectiveStreetGlideProps> = ({ progress }) => {
  const T = useMellomTheme();
  const p = Math.max(0, Math.min(1, progress));
  const rotY = interpolate(p, [0, 0.55, 1], [-24, -6, 0]);
  const transX = interpolate(p, [0, 0.55, 1], [120, 12, 0]);
  const scaleZ = interpolate(p, [0, 0.52, 1], [1.0, 0.96, 1.18]);
  const laserSweep = interpolate(p, [0.05, 0.65], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: T.stageRadialBg,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        perspective: 1050,
        overflow: "hidden",
      }}
    >
      {/* Architectural Blueprint Elevation Backdrop + Glowing Laser Cut Plane */}
      <svg
        width="1080"
        height="1920"
        viewBox="0 0 1080 1920"
        fill="none"
        style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      >
        <defs>
          <linearGradient id="floorReflect" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={T.slicerFloorTop} />
            <stop offset="35%" stopColor={T.slicerFloorMid} />
            <stop offset="100%" stopColor={T.skyTop} />
          </linearGradient>
          <linearGradient id="emeraldSliceBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={T.slicerRightWall} />
            <stop offset="100%" stopColor={T.accentDim} />
          </linearGradient>
          <filter id="laserBloom" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="7" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Reflective Perspective Horizon Floor + Architectural Grid */}
        <rect x="0" y="1025" width="1080" height="895" fill="url(#floorReflect)" />
        <line x1="0" y1="1025" x2="1080" y2="1025" stroke="rgba(255,255,255,0.22)" strokeWidth="2" />
        {/* Perspective Vanishing Grid Lines */}
        {[-620, -390, -190, 0, 190, 390, 620].map((dx, i) => (
          <line
            key={i}
            x1={540 + dx * 0.35}
            y1="1025"
            x2={540 + dx * 1.9}
            y2="1920"
            stroke="rgba(255,255,255,0.06)"
            strokeWidth="1.5"
          />
        ))}
        {[1085, 1170, 1290, 1450, 1660].map((gy, i) => (
          <line key={i} x1="0" y1={gy} x2="1080" y2={gy} stroke="rgba(255,255,255,0.05)" strokeWidth="1.5" />
        ))}

        {/* Monochrome Nordic House Architectural Elevation Being Sliced Behind Cards */}
        <g transform="translate(115, 420)" opacity={0.94}>
          {/* Subtle Ambient Glow Behind House */}
          <ellipse cx="425" cy="360" rx="440" ry="230" fill="rgba(31,209,139,0.08)" />

          {/* Left 42% Section (RESTLÅN · 2,6M) — Cool Architectural Monochrome */}
          <g>
            <polygon points="35,175 425,20 425,175" fill="#2A2E38" stroke="#4D5260" strokeWidth="2" />
            <rect x="65" y="175" width="305" height="430" fill="#22252E" stroke="#4D5260" strokeWidth="2" />
            {[215, 255, 295, 335, 375, 415, 455, 495, 535].map((ly) => (
              <line key={ly} x1="65" y1={ly} x2="370" y2={ly} stroke="#191C23" strokeWidth="2" />
            ))}
            {/* Windows in Restlån Wing */}
            <rect x="115" y="230" width="90" height="96" fill="#171920" stroke="#6E7480" strokeWidth="2.5" />
            <line x1="160" y1="230" x2="160" y2="326" stroke="#6E7480" strokeWidth="2" />
            <line x1="115" y1="278" x2="205" y2="278" stroke="#6E7480" strokeWidth="2" />
            <rect x="245" y="230" width="84" height="96" fill="#E8DAB2" opacity="0.22" stroke="#6E7480" strokeWidth="2.5" />
            <rect x="115" y="420" width="120" height="185" fill="#1A1D24" stroke="#525763" strokeWidth="2" />
            <text
              x="218"
              y="145"
              textAnchor="middle"
              fill="#8E94A0"
              fontFamily={MELLOM_MONO}
              fontSize="16"
              fontWeight="700"
              letterSpacing="2"
            >
              42 % · RESTLÅN
            </text>
          </g>

          {/* Right 58% Section (BUNDET KAPITAL · 3,6M) — Illuminated Cutaway */}
          <g>
            <polygon points="425,20 815,175 425,175" fill={T.slicerRightRoof} stroke={T.accentBorder} strokeWidth="2" />
            <rect
              x="370"
              y="175"
              width="415"
              height="430"
              fill="url(#emeraldSliceBg)"
              stroke={T.accentBorder}
              strokeWidth="2"
            />
            {[215, 255, 295, 335, 375, 415, 455, 495, 535].map((ly) => (
              <line key={ly} x1="370" y1={ly} x2="785" y2={ly} stroke={T.accentDim} strokeWidth="1.5" />
            ))}
            {/* Glowing Interior Floor Framing */}
            <rect x="420" y="230" width="130" height="104" fill={T.accentDim} stroke={T.accent} strokeWidth="2" />
            <rect x="590" y="230" width="130" height="104" fill={T.tungsten} fillOpacity="0.16" stroke={T.accent} strokeWidth="2" />
            <rect x="440" y="405" width="285" height="200" fill={T.accentDim} stroke={T.accent} strokeWidth="2" />
            <text
              x="580"
              y="145"
              textAnchor="middle"
              fill={T.accentCore}
              fontFamily={MELLOM_MONO}
              fontSize="16"
              fontWeight="700"
              letterSpacing="2"
            >
              58 % · BUNDET KAPITAL
            </text>
          </g>

          {/* Glowing Vertical Laser Slicer Plane */}
          <g filter="url(#laserBloom)">
            <line
              x1="370"
              y1={20 + 585 * (1 - laserSweep)}
              x2="370"
              y2="625"
              stroke={T.accent}
              strokeWidth="5"
            />
            <line
              x1="370"
              y1={20 + 585 * (1 - laserSweep)}
              x2="370"
              y2="625"
              stroke={T.accentBeamCore}
              strokeWidth="2"
            />
            <circle cx="370" cy={20 + 585 * (1 - laserSweep)} r="9" fill="#FFFFFF" />
          </g>
        </g>

        {/* Ground Shadow & Reflection Pool Directly Beneath the 3 Floating Cards */}
        <ellipse cx="540" cy="1260" rx="430" ry="42" fill="#040507" opacity="0.82" />
        <ellipse cx="760" cy="1256" rx="180" ry="26" fill={T.accentDim} />
      </svg>

      {/* 3D Perspective Row of Sleek Architectural Metric Cards */}
      <div
        style={{
          position: "relative",
          width: 970,
          height: 440,
          marginTop: 195,
          transformStyle: "preserve-3d",
          transform: `translate3d(${transX}px, 0px, 0) rotateX(6deg) rotateY(${rotY}deg) scale(${scaleZ})`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 24,
        }}
      >
        {[
          { label: "BOLIGVERDI", sub: "Estimert salgspris", val: "6 200 000 kr", share: "100 %", accent: false },
          { label: "RESTLÅN · 5,3 %", sub: "Eksisterende gjeld", val: "2 600 000 kr", share: "42 %", accent: false },
          { label: "BUNDET KAPITAL", sub: "Mellomfinansieres @ 6,8 %", val: "3 600 000 kr", share: "58 %", accent: true },
        ].map((card, i) => (
          <div
            key={card.label}
            style={{
              width: 300,
              height: 330,
              borderRadius: 18,
              background: card.accent ? T.cardActiveBg : T.cardNeutralBg,
              border: card.accent
                ? `2px solid ${T.accent}`
                : "1.5px solid rgba(255,255,255,0.18)",
              boxShadow: card.accent
                ? `0 30px 75px ${T.accentGlow}, inset 0 1px 0 rgba(220, 226, 212, 0.35)`
                : "0 28px 65px rgba(0, 0, 0, 0.78), inset 0 1px 0 rgba(255,255,255,0.16)",
              padding: "24px 22px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              transform: `translateZ(${(1 - Math.abs(i - 1)) * 42}px)`,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span
                style={{
                  fontFamily: MELLOM_MONO,
                  fontSize: 13,
                  fontWeight: 700,
                  color: card.accent ? T.accentCore : T.archLight,
                  letterSpacing: "0.08em",
                }}
              >
                0{i + 1} · {card.label}
              </span>
              <span
                style={{
                  width: 11,
                  height: 11,
                  borderRadius: "50%",
                  backgroundColor: card.accent ? T.accent : "#5B616E",
                  boxShadow: card.accent ? `0 0 16px ${T.accent}` : "none",
                }}
              />
            </div>

            <div style={{ marginTop: 6 }}>
              <div style={{ fontSize: 15, color: card.accent ? T.accentCore : T.archLight, fontWeight: 600 }}>
                {card.sub}
              </div>
              <div
                style={{
                  fontFamily: MELLOM_SANS,
                  fontSize: 33,
                  fontWeight: 800,
                  color: T.textPrimary,
                  fontVariantNumeric: "tabular-nums",
                  letterSpacing: "-0.025em",
                  marginTop: 8,
                  whiteSpace: "nowrap",
                }}
              >
                {card.val}
              </div>
              <div
                style={{
                  marginTop: 14,
                  height: 8,
                  borderRadius: 4,
                  background: "rgba(255,255,255,0.09)",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: card.share,
                    height: "100%",
                    borderRadius: 4,
                    background: card.accent
                      ? `linear-gradient(90deg, ${T.accent} 0%, ${T.accentCore} 100%)`
                      : T.archLight,
                    boxShadow: card.accent ? `0 0 14px ${T.accent}` : "none",
                  }}
                />
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginTop: 8,
                  fontFamily: MELLOM_MONO,
                  fontSize: 13,
                  color: card.accent ? T.accentCore : T.textMuted,
                }}
              >
                <span>ANDEL AV VERDI</span>
                <span style={{ fontWeight: 700 }}>{card.share}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Bottom Framing Summary Pill with Subtle Luminous Glow */}
      <div
        style={{
          position: "absolute",
          bottom: 210,
          padding: "16px 32px",
          borderRadius: 14,
          background: T.voidSoft,
          border: `1.5px solid ${T.accent}`,
          boxShadow: `0 18px 48px rgba(0,0,0,0.75), 0 0 28px ${T.accentGlow}`,
          display: "flex",
          alignItems: "center",
          gap: 16,
        }}
      >
        <span
          style={{
            padding: "4px 10px",
            borderRadius: 6,
            background: T.accentDim,
            fontFamily: MELLOM_MONO,
            fontSize: 18,
            color: T.accentCore,
            fontWeight: 700,
          }}
        >
          6,8 % RENTE
        </span>
        <span style={{ fontFamily: MELLOM_SANS, fontSize: 22, color: T.textPrimary, fontWeight: 700 }}>
          3 600 000 kr må mellomfinansieres
        </span>
      </div>
    </div>
  );
};

export interface BezierBeamSpec {
  id: string;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  /** 0..1 comet travel progress */
  progress: number;
  color?: string;
}

/**
 * Draws lush luminous cubic Bezier energy beams (@HYPERSKALERS f_27_8.png DNA):
 * - Outer wide atmospheric glow trail + crisp bright core stroke
 * - White-hot glowing orb comet head with multi-layer radial halo
 * - Luminous docking impact flare where each beam lands on the iPad bezel
 */
export const BezierBeamLayer: React.FC<{ beams: BezierBeamSpec[] }> = ({ beams }) => {
  const T = useMellomTheme();
  return (
    <svg
      width="1080"
      height="1920"
      viewBox="0 0 1080 1920"
      style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 24 }}
      fill="none"
    >
      <defs>
        <filter id="beamOuterHalo" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="8" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="beamTightCore" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="2.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {beams.map((b) => {
        const p = Math.max(0, Math.min(1, b.progress));
        if (p <= 0.01) return null;

        const cx1 = b.startX;
        const cy1 = (b.startY + b.endY) * 0.5 + 85;
        const cx2 = b.endX;
        const cy2 = (b.startY + b.endY) * 0.5 - 75;

        // Evaluate cubic Bezier point at t = p for luminous comet orb
        const u = 1 - p;
        const hx =
          u * u * u * b.startX +
          3 * u * u * p * cx1 +
          3 * u * p * p * cx2 +
          p * p * p * b.endX;
        const hy =
          u * u * u * b.startY +
          3 * u * u * p * cy1 +
          3 * u * p * p * cy2 +
          p * p * p * b.endY;

        const d = `M ${b.startX} ${b.startY} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${b.endX} ${b.endY}`;
        const col = b.color || T.accent;
        const docked = p >= 0.94;
        const impactStrength = docked ? Math.min(1, (p - 0.94) / 0.06) : 0;

        return (
          <g key={b.id}>
            {/* Wide Luminous Outer Trail */}
            <path
              d={d}
              stroke={col}
              strokeWidth="8.5"
              strokeOpacity="0.24"
              strokeLinecap="round"
              strokeDasharray="1600"
              strokeDashoffset={1600 * (1 - p)}
              filter="url(#beamOuterHalo)"
            />
            {/* Mid Saturated Accent Beam */}
            <path
              d={d}
              stroke={col}
              strokeWidth="3.4"
              strokeOpacity="0.88"
              strokeLinecap="round"
              strokeDasharray="1600"
              strokeDashoffset={1600 * (1 - p)}
              filter="url(#beamTightCore)"
            />
            {/* Crisp Bright Core Filament */}
            <path
              d={d}
              stroke={T.accentBeamCore}
              strokeWidth="1.3"
              strokeOpacity="0.82"
              strokeLinecap="round"
              strokeDasharray="1600"
              strokeDashoffset={1600 * (1 - p)}
            />

            {/* Origin Launch Flare on House Ring */}
            <circle cx={b.startX} cy={b.startY} r="10" fill={col} opacity="0.4" filter="url(#beamOuterHalo)" />
            <circle cx={b.startX} cy={b.startY} r="3.5" fill="#FFFFFF" opacity="0.85" />

            {/* White-Hot Star Orb Comet Head while traveling */}
            {p > 0.03 && p < 0.99 && (
              <g>
                <circle cx={hx} cy={hy} r="24" fill={col} opacity="0.28" filter="url(#beamOuterHalo)" />
                <circle cx={hx} cy={hy} r="11" fill={col} opacity="0.72" filter="url(#beamTightCore)" />
                <circle cx={hx} cy={hy} r="5.5" fill="#FFFFFF" />
              </g>
            )}

            {/* Luminous Impact Burst where beam docks onto iPad bezel */}
            {docked && (
              <g opacity={0.55 + impactStrength * 0.45}>
                <ellipse cx={b.endX} cy={b.endY} rx="32" ry="12" fill={col} opacity="0.42" filter="url(#beamOuterHalo)" />
                <circle cx={b.endX} cy={b.endY} r="9" fill={col} opacity="0.85" filter="url(#beamTightCore)" />
                <circle cx={b.endX} cy={b.endY} r="4.2" fill="#FFFFFF" />
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
};
