import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import rawMellomTimeline from "./mellom-timeline.json";
import { AudioTrack } from "../AudioTrack";
import { TimelineData } from "../theme";
import {
  MELLOM_PALETTE,
  MELLOM_SITE_PALETTE,
  MellomThemePalette,
  MellomThemeProvider,
  MellomTimeline,
  easeInOutQuart,
  easeOutExpo,
} from "./mellomTheme";
import { MellomCaptions } from "./MellomCaptions";
import {
  BezierBeamLayer,
  BezierBeamSpec,
  MellomStreetWorld,
  PerspectiveStreetGlide,
} from "./MellomStreetWorld";
import {
  BoligOkonomiIPad,
  TabletopLockscreenPhone,
  WallStressCalendar,
  WoodDeskBackdrop,
} from "./MellomDevicesUI";
import { MellomCutawayHQ } from "./MellomCutawayHQ";
import {
  CostSpotlightClip,
  DoubleRunningCostsClip,
  DualHouseKeyHandoverClip,
  EtakstStampClip,
  HouseValuationScanClip,
  RateSpreadGaugeClip,
} from "./MellomMicroClips";
import "./mellomFonts";

export const MELLOM_TIMELINE = rawMellomTimeline as MellomTimeline;

/** Exact house X anchors from MellomStreetWorld used to lock Scene 4 Bezier beams to house rings */
const STREET_RING_WORLD_XS = [110 + 142, 445 + 142, 780 + 142, 1115 + 142, 1450 + 142];

interface BeatWindow {
  id: number;
  start: number;
  end: number;
}

/**
 * Natural sentence-synced visual beats (no artificial 3-second cap!):
 * Every cut aligns directly with a real spoken Norwegian clause boundary,
 * giving each detailed architectural visual comfortable time to breathe (~3.2s–8.9s).
 */
const BEATS: BeatWindow[] = [
  // Scene 1 [0..253] (8.43s)
  { id: 1, start: 0, end: 103 },       // 3.43s — "Vurderer du å kjøpe ny bolig før du har solgt den gamle?"
  { id: 2, start: 103, end: 253 },     // 5.00s — "Her er hva tre måneder med mellomfinansiering faktisk koster deg i 2026."
  // Scene 2 [253..638] (12.83s)
  { id: 3, start: 253, end: 422 },     // 5.63s — "La oss si at boligen din er verdt 6,2 mill., med 2,6 mill. i restlån."
  { id: 4, start: 422, end: 542 },     // 4.00s — "Da må du mellomfinansiere 3,6 mill. i bundet egenkapital,"
  { id: 5, start: 542, end: 638 },     // 3.20s — "vanligvis til rundt 6,8 % rente."
  // Scene 3 [638..1163] (17.50s)
  { id: 6, start: 638, end: 826 },     // 6.27s — "Etter 22 % skattefradrag betaler du 15 912 kr i måneden på mellomfinansieringen,"
  { id: 7, start: 826, end: 906 },     // 2.67s — "8 957 kr i renter på det gamle lånet,"
  { id: 8, start: 906, end: 1035 },    // 4.30s — "pluss 3 500 kr i faste bokostnader uten fradrag."
  { id: 9, start: 1035, end: 1163 },   // 4.27s — "Totalt 28 369 kr i måneden netto."
  // Scene 4 [1163..1410] (8.23s — smooth continuous split-plane flipping 3 mnd -> 6 mnd at f=1294)
  { id: 10, start: 1163, end: 1410 },  // 8.23s — "Med tre måneders overlapp 85 107 kr -> 6 mnd 170 214 kr."
  // Scene 5 [1410..1685] (9.17s)
  { id: 11, start: 1410, end: 1588 },  // 5.93s — "Og husk bankens skjulte kutt: stresstester ned 10–15 %,"
  { id: 12, start: 1588, end: 1685 },  // 3.23s — "og krever fersk E-takst før du får finansieringsbevis."
  // Scene 6 [1685..1952] (8.90s — smooth continuous 2-story cutaway HQ peeling -> floating calculator phone)
  { id: 13, start: 1685, end: 1952 },  // 8.90s — "Test dine egne tall ... få gratis lokal prisvurdering og salgstid."
  // Scene 7 [1952..2132] (6.00s — warm tabletop iPhone lockscreen bookend)
  { id: 14, start: 1952, end: 2132 },  // 6.00s — "Gratis, uten e-post, og helt uforpliktende på vurderboligen.no."
];

/** Gentle horizontal whip-blur ONLY on major world-change transitions */
const MAJOR_WHIP_FRAMES = [253, 638, 1163, 1410, 1685];

export interface MellomfinansieringPromoProps {
  theme?: MellomThemePalette;
}

/**
 * Mellomfinansiering66s — 1080×1920 @ 30 fps (~71.1s balanced, unhurried architectural edit)
 * Smooth sentence-synced beats with rich 2D architectural detail and zero rushed 3-second cutting.
 * Supports both Dark-Tech (#1FD18B) and VurderBoligen.no Site Colors (#0F3D2E / #147A53 / #B8C49E).
 */
export const MellomfinansieringPromo: React.FC<MellomfinansieringPromoProps> = ({
  theme = MELLOM_PALETTE,
}) => {
  const T = theme;
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const activeBeat = BEATS.find((b) => frame >= b.start && frame < b.end) ?? BEATS[BEATS.length - 1];
  const bid = activeBeat.id;
  const localFrame = Math.max(0, frame - activeBeat.start);
  const beatDur = Math.max(1, activeBeat.end - activeBeat.start);
  const beatP = Math.max(0, Math.min(1, localFrame / beatDur));

  // Subtle horizontal whip-blur strictly on the 5 major world transitions
  let distToMajor = 999;
  for (const wf of MAJOR_WHIP_FRAMES) {
    const d = Math.abs(frame - wf);
    if (d < distToMajor) distToMajor = d;
  }
  const blurX = distToMajor <= 5 ? interpolate(distToMajor, [0, 5], [10, 0], { extrapolateRight: "clamp" }) : 0;

  // Smooth rise-in for final lockscreen bookend
  const s7Rise = spring({
    frame: Math.max(0, frame - 1952),
    fps,
    config: { damping: 18, stiffness: 150 },
  });

  const endFade = interpolate(
    frame,
    [MELLOM_TIMELINE.totalFrames - 18, MELLOM_TIMELINE.totalFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Scene 4 continuous split-plane variables (3 mnd -> 6 mnd flip right at spoken "Tar salget" f=1294)
  const s4Local = Math.max(0, frame - 1163);
  const s4Months: 3 | 6 = frame >= 1294 ? 6 : 3;
  const s4StreetScroll = interpolate(frame, [1163, 1410], [95, 580], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const s4Beams: BezierBeamSpec[] =
    bid === 10
      ? STREET_RING_WORLD_XS.map((worldX, i) => ({
          id: `beam-${i}`,
          startX: worldX - s4StreetScroll,
          startY: 1583,
          endX: 248 + (i % 3) * 292,
          endY: 1004,
          progress: interpolate(s4Local, [8 + i * 9, 44 + i * 9], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          color: s4Months === 6 && i >= 3 ? T.warn : T.accent,
        })).filter((b) => b.startX > -60 && b.startX < 1140)
      : [];

  return (
    <MellomThemeProvider theme={T}>
      <AbsoluteFill style={{ backgroundColor: T.void, overflow: "hidden" }}>
        {/* SVG Directional Horizontal Motion Blur Definition */}
        <svg width="0" height="0" style={{ position: "absolute" }}>
          <defs>
            <filter id="whipBlurFilter">
              <feGaussianBlur stdDeviation={`${blurX.toFixed(1)} 0`} />
            </filter>
          </defs>
        </svg>

        {/* Main Unhurried Sentence-Synced Stage */}
        <AbsoluteFill style={{ filter: blurX > 0.4 ? "url(#whipBlurFilter)" : undefined }}>
          {/* BEAT 1: Dual-House Bridge Handover ("Vurderer du å kjøpe ny bolig før du har solgt den gamle?") */}
          {bid === 1 && (
            <DualHouseKeyHandoverClip frame={frame} localFrame={localFrame} durationFrames={beatDur} fps={fps} />
          )}

          {/* BEAT 2: Continuous Architectural Street Pull-Back (Pin -> 3 MND Milestone) */}
          {bid === 2 && (
            <AbsoluteFill style={{ background: `linear-gradient(180deg, ${T.skyTop} 0%, ${T.skyMid} 36%, ${T.skyTop} 100%)` }}>
              <div
                style={{
                  position: "absolute",
                  left: "50%",
                  top: 1090,
                  transform: `translate(-50%, -460px) scale(${interpolate(easeInOutQuart(beatP), [0, 1], [1.66, 1.15])})`,
                  transformOrigin: "center center",
                }}
              >
                <MellomStreetWorld
                  frame={frame}
                  scrollX={interpolate(easeInOutQuart(beatP), [0, 1], [150, 740])}
                  showMacroPin={beatP < 0.44}
                  milestoneOpacity={interpolate(beatP, [0.42, 0.58, 0.94, 1], [0, 1, 1, 0.9], {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                  })}
                  ringsIntensity={0.94}
                  trafficSpeed={1.15}
                />
              </div>
            </AbsoluteFill>
          )}

          {/* BEAT 3: CAD House Laser Valuation Scanner (6 200 000 kr) */}
          {bid === 3 && (
            <HouseValuationScanClip frame={frame} localFrame={localFrame} durationFrames={beatDur} fps={fps} />
          )}

          {/* BEAT 4: 3D Architectural Equity Slicer (42% Restlån vs 58% Bundet kapital) */}
          {bid === 4 && <PerspectiveStreetGlide progress={beatP} />}

          {/* BEAT 5: Precision Interest Rate Tachometer (5,3 % -> 6,8 % rente) */}
          {bid === 5 && (
            <RateSpreadGaugeClip frame={frame} localFrame={localFrame} durationFrames={beatDur} fps={fps} />
          )}

          {/* BEAT 6: Macro Spotlight — Bridge Loan (15 912 kr/mnd etter 22 % skattefradrag) */}
          {bid === 6 && (
            <CostSpotlightClip frame={frame} localFrame={localFrame} durationFrames={beatDur} fps={fps} variant="bridge" />
          )}

          {/* BEAT 7: Macro Spotlight — Old Mortgage (8 957 kr/mnd) */}
          {bid === 7 && (
            <CostSpotlightClip frame={frame} localFrame={localFrame} durationFrames={beatDur} fps={fps} variant="old" />
          )}

          {/* BEAT 8: Twin-House Fixed Utilities (+3 500 kr/mnd · 0 % fradrag) */}
          {bid === 8 && (
            <DoubleRunningCostsClip frame={frame} localFrame={localFrame} durationFrames={beatDur} fps={fps} />
          )}

          {/* BEAT 9: Walnut Desk Boligøkonomi iPad (Monthly Net Sum = 28 369 kr/mnd) */}
          {bid === 9 && (
            <AbsoluteFill>
              <WoodDeskBackdrop frame={frame} />
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transform: `translateY(35px) scale(${interpolate(easeOutExpo(beatP), [0, 1], [0.96, 1.04])})`,
                }}
              >
                <BoligOkonomiIPad frame={frame} fps={fps} mode="monthly" progress={Math.min(1, 0.25 + beatP * 0.9)} />
              </div>
            </AbsoluteFill>
          )}

          {/* BEAT 10: Continuous Split-Plane Street Beams (3 mnd 85 107 kr -> 6 mnd 170 214 kr) */}
          {bid === 10 && (
            <AbsoluteFill style={{ background: `linear-gradient(180deg, ${T.skyTop} 0%, ${T.voidSoft} 55%, ${T.skyTop} 100%)` }}>
              <div style={{ position: "absolute", left: 0, right: 0, bottom: -40, height: 920 }}>
                <MellomStreetWorld frame={frame} scrollX={s4StreetScroll} ringsIntensity={1.0} trafficSpeed={1.2} />
              </div>
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transform: "translateY(-218px) scale(0.80)",
                }}
              >
                <BoligOkonomiIPad frame={frame} fps={fps} mode="split" progress={1} monthsCount={s4Months} />
              </div>
              <BezierBeamLayer beams={s4Beams} />
            </AbsoluteFill>
          )}

          {/* BEAT 11: Full Architectural Office Wall + Venetian-Blind Window + Bank Stress Sheet */}
          {bid === 11 && (
            <AbsoluteFill>
              <WallStressCalendar progress={interpolate(beatP, [0, 1], [0.08, 0.65])} />
            </AbsoluteFill>
          )}

          {/* BEAT 12: Official E-Takst Verification Stamp & Financing Certificate */}
          {bid === 12 && (
            <EtakstStampClip frame={frame} localFrame={localFrame} durationFrames={beatDur} fps={fps} />
          )}

          {/* BEAT 13: Continuous 2-Story Architectural Cutaway HQ (Peels -> Powers Up -> Phone Pop at f=1830) */}
          {bid === 13 && (
            <MellomCutawayHQ
              frame={frame}
              fps={fps}
              localFrame={localFrame}
              durationFrames={beatDur}
              showPhone={frame >= 1826}
              phoneFrame={Math.max(0, frame - 1826)}
            />
          )}

          {/* BEAT 14: Unhurried Warm Tabletop iPhone Lockscreen Bookend */}
          {bid === 14 && (
            <AbsoluteFill
              style={{
                background: T.void,
                transform: `translateY(${(1 - s7Rise) * 180}px)`,
                opacity: s7Rise,
              }}
            >
              <TabletopLockscreenPhone frame={frame} fps={fps} localFrame={localFrame} />
            </AbsoluteFill>
          )}
        </AbsoluteFill>

        {/* Cinematographic Studio Edge Vignette & Caption Scrims */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(ellipse 92% 76% at 50% 52%, rgba(0,0,0,0) 64%, rgba(5,6,8,0.52) 100%)",
            pointerEvents: "none",
            zIndex: 34,
          }}
        />
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 365,
            background: `linear-gradient(180deg, rgba(${T.scrimRgb},0.94) 0%, rgba(${T.scrimRgb},0.62) 62%, rgba(${T.scrimRgb},0) 100%)`,
            pointerEvents: "none",
            zIndex: 35,
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            height: 195,
            background: `linear-gradient(0deg, rgba(${T.scrimRgb},0.88) 0%, rgba(${T.scrimRgb},0) 100%)`,
            pointerEvents: "none",
            zIndex: 35,
          }}
        />

        {/* Exact @HYPERSKALERS Kinetic Top Captions */}
        <MellomCaptions frame={frame} timeline={MELLOM_TIMELINE} />

        {/* Clean Subtle Ending Fade */}
        {endFade < 0.999 && (
          <AbsoluteFill
            style={{
              backgroundColor: T.void,
              opacity: 1 - endFade,
              pointerEvents: "none",
              zIndex: 60,
            }}
          />
        )}

        {/* Layered Balanced Norwegian VO (1.18x) + 116 BPM Dark-Tech BGM + 21 Micro-SFX */}
        <AudioTrack timeline={MELLOM_TIMELINE as unknown as TimelineData} />
      </AbsoluteFill>
    </MellomThemeProvider>
  );
};

/** VurderBoligen.no Site-Colored Edition (Deep Pine #0F3D2E, Emerald #147A53, Sage #B8C49E, Brass #E5C169, Terracotta #B85A3F) */
export const MellomfinansieringSitePromo: React.FC = () => (
  <MellomfinansieringPromo theme={MELLOM_SITE_PALETTE} />
);
