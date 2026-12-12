import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { TimelineData, TimelineWord } from "../theme";
import { ISO_COLORS, ISO_FONT } from "./tunisiaTheme";

interface WordChunk {
  words: TimelineWord[];
  startFrame: number;
  endFrame: number;
  chipColor: [string, string, string];
}

const SCENE_CHIP_TONES: Record<number, [string, string, string]> = {
  1: ["#C9746B", "#A95A52", "#7E403B"], // Clay 500 DT
  2: ["#4B98A4", "#1F6E7A", "#164C56"], // Teal architecture
  3: ["#4B98A4", "#1F6E7A", "#164C56"], // Teal speed/design
  4: ["#E58565", "#D96543", "#A4492F"], // Coral 1 client
  5: ["#E3B45A", "#D49B35", "#A27422"], // Ochre ROI
  6: ["#6EA884", "#4A8B64", "#346448"], // Olive CTA
};

function buildWordChunks(timeline: TimelineData): WordChunk[] {
  const chunks: WordChunk[] = [];
  for (const scene of timeline.scenes) {
    const tones = SCENE_CHIP_TONES[scene.sceneNumber] ?? SCENE_CHIP_TONES[2];
    const ws = scene.words;
    let i = 0;
    while (i < ws.length) {
      const slice = ws.slice(i, i + 5);
      const nextChunkFirst = ws[i + 5];
      const startFrame = slice[0].startFrame;
      const endFrame = nextChunkFirst
        ? nextChunkFirst.startFrame - 1
        : Math.min(scene.endFrame - 4, slice[slice.length - 1].endFrame + 24);
      chunks.push({
        words: slice,
        startFrame,
        endFrame: Math.max(startFrame + 16, endFrame),
        chipColor: tones,
      });
      i += 5;
    }
  }
  return chunks;
}

export const IsoMapSubtitles: React.FC<{
  timeline: TimelineData;
  visible: boolean;
}> = ({ timeline, visible }) => {
  const frame = useCurrentFrame();
  if (!visible) return null;

  // Hide cleanly before Beat 6 CTA card rises so bottom area stays clutter-free
  const beat6 = timeline.scenes[timeline.scenes.length - 1];
  const ctaFadeOut = interpolate(
    frame,
    [beat6.startFrame + Math.round(beat6.durationFrames * 0.25), beat6.startFrame + Math.round(beat6.durationFrames * 0.42)],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  if (ctaFadeOut <= 0.01) return null;

  const chunks = React.useMemo(() => buildWordChunks(timeline), [timeline]);
  const active = chunks.find(
    (c) => frame >= c.startFrame - 2 && frame <= c.endFrame
  );
  if (!active) return null;

  const cardReveal = interpolate(
    frame,
    [active.startFrame - 2, active.startFrame + 7],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <div
      style={{
        position: "absolute",
        left: 72,
        right: 72,
        bottom: 138,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        opacity: cardReveal * ctaFadeOut,
        translate: `0px ${((1 - cardReveal) * 14).toFixed(1)}px`,
      }}
    >
      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 16,
          backgroundColor: ISO_COLORS.cardPaper,
          border: `2.5px solid ${ISO_COLORS.ink}`,
          borderRadius: 6,
          padding: "16px 24px",
          boxShadow: `6px 8px 0px ${ISO_COLORS.ink}`,
          maxWidth: 920,
        }}
      >
        {/* Tiny isometric cube legend chip */}
        <svg
          width="26"
          height="28"
          viewBox="-14 -15 28 30"
          style={{ flexShrink: 0 }}
        >
          <polygon
            points="0,-13 11.2,-6.5 0,0 -11.2,-6.5"
            fill={active.chipColor[0]}
          />
          <polygon
            points="-11.2,-6.5 0,0 0,13 -11.2,6.5"
            fill={active.chipColor[1]}
          />
          <polygon
            points="11.2,-6.5 0,0 0,13 11.2,6.5"
            fill={active.chipColor[2]}
          />
        </svg>

        <div
          style={{
            fontFamily: ISO_FONT,
            fontSize: 34,
            fontWeight: 500,
            lineHeight: 1.28,
            color: ISO_COLORS.ink,
            display: "flex",
            flexWrap: "wrap",
            gap: "0px 10px",
          }}
        >
          {active.words.map((w, idx) => {
            const isSpoken = frame >= w.startFrame;
            const isCurrent = frame >= w.startFrame && frame <= w.endFrame + 2;
            return (
              <span
                key={`${w.startFrame}-${idx}`}
                style={{
                  color: isCurrent
                    ? ISO_COLORS.teal
                    : isSpoken
                      ? ISO_COLORS.ink
                      : ISO_COLORS.inkSoft,
                  fontWeight: isCurrent ? 700 : 600,
                }}
              >
                {w.word}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
};
