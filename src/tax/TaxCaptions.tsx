import React, { useMemo } from "react";
import { interpolate, spring } from "remotion";
import { TimelineData, TimelineWord } from "../theme";
import { SANS_FONT } from "./taxFonts";
import { SITE_PALETTE, TAX_SAFE } from "./taxTheme";

interface CaptionChunk {
  words: TimelineWord[];
  startFrame: number;
  endFrame: number;
}

// High-impact trap/warning words highlight in VurderBoligen.no Terracotta (#B85A3F)!
const TERRACOTTA_WORDS = new Set([
  "feil",
  "dato",
  "440",
  "koste",
  "skatt",
  "fellen",
  "ikke",
  "overtakelsen",
  "aksepterer",
  "budet",
  "tidlig",
  "22",
  "forsvinner",
  "felle",
]);

function isWarningToken(word: string): boolean {
  const clean = word.toLowerCase().replace(/[^a-zæøå0-9]+/g, " ").trim();
  return clean.split(" ").some((part) => TERRACOTTA_WORDS.has(part));
}

function buildChunks(words: TimelineWord[], sceneEnd: number): CaptionChunk[] {
  const chunks: CaptionChunk[] = [];
  let cur: TimelineWord[] = [];
  let chars = 0;
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const nextLen = chars + w.word.length + (cur.length > 0 ? 1 : 0);
    if (cur.length >= 4 || (cur.length >= 3 && nextLen > 26)) {
      chunks.push({ words: cur, startFrame: cur[0].startFrame, endFrame: w.startFrame });
      cur = [w];
      chars = w.word.length;
    } else {
      cur.push(w);
      chars = nextLen;
    }
  }
  if (cur.length > 0) {
    chunks.push({ words: cur, startFrame: cur[0].startFrame, endFrame: sceneEnd });
  }
  return chunks;
}

export interface TaxCaptionsProps {
  frame: number;
  fps: number;
  timeline: TimelineData;
}

/**
 * Editorial Scandinavian Kinetic Captions styled 100% in VurderBoligen.no's palette:
 * - Upper third (top: 10.5%), sharp 0px architectural corners
 * - High-contrast #000000 ink on light daylight studio sky
 * - Active spoken word pops in sharp Olive-Sage (#B8C49E + #5D726A border) or Terracotta (#B85A3F)
 *   on tax-warning keywords, with 4 crisp architectural square corner ticks!
 */
export const TaxCaptions: React.FC<TaxCaptionsProps> = ({ frame, fps, timeline }) => {
  const sceneChunks = useMemo(
    () => timeline.scenes.map((sc) => ({ scene: sc, chunks: buildChunks(sc.words, sc.endFrame) })),
    [timeline]
  );

  const entry = sceneChunks.find(
    (s) => frame >= s.scene.startFrame && frame < s.scene.endFrame
  );
  if (!entry) return null;

  const { scene, chunks } = entry;
  const localFrame = frame - scene.startFrame;

  // Fade captions smoothly out when Scene 7 End Card glides over full frame
  let alpha = 1;
  if (scene.sceneNumber === 7) {
    alpha = interpolate(localFrame, [55, 84], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  }
  if (alpha <= 0.01) return null;

  const activeChunk =
    chunks.find((c, idx) => {
      const start = idx === 0 ? scene.startFrame + 4 : c.startFrame;
      return frame >= start && frame < c.endFrame;
    }) ?? null;

  if (!activeChunk) return null;

  const chunkStart = activeChunk === chunks[0] ? scene.startFrame + 4 : activeChunk.startFrame;
  const age = Math.max(0, frame - chunkStart);
  const chunkSpring = spring({
    frame: age,
    fps,
    config: { damping: 22, stiffness: 320, mass: 0.5 },
  });
  const chunkOp = interpolate(age, [0, 3], [0.72, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  let activeIdx = -1;
  for (let i = 0; i < activeChunk.words.length; i++) {
    const w = activeChunk.words[i];
    const nextStart =
      i + 1 < activeChunk.words.length
        ? activeChunk.words[i + 1].startFrame
        : activeChunk.endFrame;
    if (frame >= w.startFrame && frame < nextStart) {
      activeIdx = i;
      break;
    }
  }

  return (
    <div
      style={{
        position: "absolute",
        top: `${TAX_SAFE.captionTopPercent}%`,
        left: TAX_SAFE.marginX,
        right: TAX_SAFE.marginX,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        opacity: alpha * chunkOp,
        transform: `translateY(${(1 - chunkSpring) * 10}px)`,
        zIndex: 40,
      }}
    >
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          alignItems: "center",
          gap: "10px 14px",
          maxWidth: 936,
          padding: "16px 24px",
          backgroundColor: "rgba(255, 255, 255, 0.84)",
          border: `1.5px solid ${SITE_PALETTE.sageMid}`,
          boxShadow: "0 14px 36px rgba(41, 40, 35, 0.10)",
          borderRadius: 0,
        }}
      >
        {activeChunk.words.map((w, idx) => {
          const isActive = idx === activeIdx;
          const warn = isWarningToken(w.word);
          const pop = isActive
            ? spring({
                frame: Math.max(0, frame - w.startFrame),
                fps,
                config: { damping: 14, stiffness: 300, mass: 0.5 },
              })
            : 0;
          const sc = isActive ? 0.95 + pop * 0.07 : 1;

          const activeBg = warn ? SITE_PALETTE.terracotta : SITE_PALETTE.sageAction;
          const activeBorder = warn ? SITE_PALETTE.terracotta : SITE_PALETTE.pineDeep;
          const activeInk = warn ? "#FFFFFF" : SITE_PALETTE.inkBlack;

          return (
            <span
              key={`${w.startFrame}-${idx}`}
              style={{
                position: "relative",
                display: "inline-block",
                fontFamily: SANS_FONT,
                fontWeight: 800,
                fontSize: 52,
                lineHeight: 1.15,
                letterSpacing: "-0.025em",
                color: isActive ? activeInk : SITE_PALETTE.inkCharcoal,
                padding: isActive ? "4px 14px 6px 14px" : "4px 4px 6px 4px",
                backgroundColor: isActive ? activeBg : "transparent",
                border: isActive ? `2px solid ${activeBorder}` : "2px solid transparent",
                borderRadius: 0,
                transform: `scale(${sc})`,
              }}
            >
              {w.word}
              {isActive && (
                <>
                  <TickCorner top={-4.5} left={-4.5} color={activeBorder} />
                  <TickCorner top={-4.5} right={-4.5} color={activeBorder} />
                  <TickCorner bottom={-4.5} left={-4.5} color={activeBorder} />
                  <TickCorner bottom={-4.5} right={-4.5} color={activeBorder} />
                </>
              )}
            </span>
          );
        })}
      </div>
    </div>
  );
};

const TickCorner: React.FC<{
  top?: number;
  bottom?: number;
  left?: number;
  right?: number;
  color: string;
}> = ({ top, bottom, left, right, color }) => (
  <span
    style={{
      position: "absolute",
      top,
      bottom,
      left,
      right,
      width: 8,
      height: 8,
      backgroundColor: "#FFFFFF",
      border: `2px solid ${color}`,
      display: "block",
    }}
  />
);
