import React, { useMemo } from "react";
import { spring, useVideoConfig } from "remotion";
import { MELLOM_SANS } from "./mellomFonts";
import { MellomTimeline, MellomWord, useMellomTheme } from "./mellomTheme";

export interface MellomCaptionsProps {
  frame: number;
  timeline: MellomTimeline;
}

interface CaptionChunk {
  words: MellomWord[];
  startFrame: number;
  endFrame: number;
}

/**
 * Exact @HYPERSKALERS top-third kinetic captions:
 * - Centered cleanly in upper obsidian void (`top: 215px`).
 * - Upcoming / trailing words: muted cool grey `#6E7279` (weight 500).
 * - Currently spoken word: crisp pure `#FFFFFF` (weight 700).
 * - Tagged `highlightBox` key words: enclosed in a sharp `2px solid #4C82F7` vector frame
 *   with two `9px` white-filled circular corner handles at top-left and bottom-right.
 */
export const MellomCaptions: React.FC<MellomCaptionsProps> = ({ frame, timeline }) => {
  const { fps } = useVideoConfig();
  const T = useMellomTheme();

  const chunks = useMemo<CaptionChunk[]>(() => {
    const out: CaptionChunk[] = [];
    for (let sIdx = 0; sIdx < timeline.scenes.length; sIdx++) {
      const sc = timeline.scenes[sIdx];
      const nextSceneStart =
        sIdx + 1 < timeline.scenes.length ? timeline.scenes[sIdx + 1].startFrame : timeline.totalFrames;

      let buf: MellomWord[] = [];
      for (const w of sc.words) {
        buf.push(w);
        const charLen = buf.reduce((acc, x) => acc + x.word.length + 1, 0);
        const endsClause = /[.,!?]$/.test(w.word);
        if (buf.length >= 3 || (buf.length >= 2 && (endsClause || charLen >= 22))) {
          out.push({
            words: buf,
            startFrame: buf[0].startFrame,
            endFrame: buf[buf.length - 1].endFrame + 4,
          });
          buf = [];
        }
      }
      if (buf.length > 0) {
        out.push({
          words: buf,
          startFrame: buf[0].startFrame,
          endFrame: Math.min(nextSceneStart - 2, buf[buf.length - 1].endFrame + 8),
        });
      }

      // Snap adjacent chunk endFrame cleanly to the next chunk start inside same scene
      for (let i = 0; i < out.length - 1; i++) {
        if (out[i].endFrame > out[i + 1].startFrame) {
          out[i].endFrame = out[i + 1].startFrame;
        } else if (out[i + 1].startFrame - out[i].endFrame <= 10) {
          out[i].endFrame = out[i + 1].startFrame;
        }
      }
    }
    return out;
  }, [timeline]);

  const activeChunk = chunks.find((c) => frame >= c.startFrame && frame < c.endFrame);
  if (!activeChunk) return null;

  return (
    <div
      style={{
        position: "absolute",
        top: 215,
        left: 72,
        right: 72,
        height: 112,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        pointerEvents: "none",
        zIndex: 45,
      }}
    >
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "center",
          gap: "10px 16px",
          fontFamily: MELLOM_SANS,
          fontSize: 47,
          lineHeight: 1.2,
          letterSpacing: "-0.025em",
          textAlign: "center",
          textShadow: "0 4px 20px rgba(8, 9, 11, 0.9)",
        }}
      >
        {activeChunk.words.map((w, idx) => {
          const isSpoken = frame >= w.startFrame;
          const isCurrent = frame >= w.startFrame && frame <= w.endFrame + 2;
          const showBox = Boolean(w.highlightBox && (isCurrent || isSpoken));
          const boxPop = showBox
            ? spring({
                frame: Math.max(0, frame - w.startFrame),
                fps,
                config: { damping: 18, stiffness: 380, mass: 0.55 },
              })
            : 0;

          if (w.highlightBox && isSpoken) {
            return (
              <span
                key={`${w.startFrame}-${idx}`}
                style={{
                  position: "relative",
                  display: "inline-flex",
                  alignItems: "center",
                  padding: "3px 13px",
                  fontWeight: 700,
                  color: T.textPrimary,
                  backgroundColor: T.id === "vurderboligen-site" ? `rgba(20, 122, 83, ${0.28 * boxPop})` : "transparent",
                  border: `2px solid rgba(${T.captionBoxRgb}, ${boxPop})`,
                  transform: `scale(${0.96 + 0.04 * boxPop})`,
                  borderRadius: 2,
                }}
              >
                {/* Top-left Figma corner handle */}
                <span
                  style={{
                    position: "absolute",
                    top: -5,
                    left: -5,
                    width: 9,
                    height: 9,
                    borderRadius: "50%",
                    backgroundColor: T.captionHandleFill,
                    border: `2px solid ${T.captionBoxBlue}`,
                    opacity: boxPop,
                  }}
                />
                {/* Bottom-right Figma corner handle */}
                <span
                  style={{
                    position: "absolute",
                    bottom: -5,
                    right: -5,
                    width: 9,
                    height: 9,
                    borderRadius: "50%",
                    backgroundColor: T.captionHandleFill,
                    border: `2px solid ${T.captionBoxBlue}`,
                    opacity: boxPop,
                  }}
                />
                {w.word}
              </span>
            );
          }

          return (
            <span
              key={`${w.startFrame}-${idx}`}
              style={{
                fontWeight: isSpoken ? 700 : 500,
                color: isSpoken ? T.textPrimary : T.textMuted,
              }}
            >
              {w.word}
            </span>
          );
        })}
      </div>
    </div>
  );
};
