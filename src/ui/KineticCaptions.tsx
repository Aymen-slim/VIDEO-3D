import React, { useMemo } from "react";
import { interpolate, spring } from "remotion";
import { INTER_FONT } from "../fonts";
import { PALETTE, SAFE_AREA, TimelineData, TimelineWord } from "../theme";

interface WordChunk {
  words: TimelineWord[];
  startFrame: number;
  endFrame: number;
}

/**
 * Group a scene's words into crisp 3-5 word chunks (~24-30 chars) so captions always fit
 * cleanly in 2 compact lines inside the 920px safe area with zero clipping.
 */
function buildChunks(words: TimelineWord[], sceneEndFrame: number): WordChunk[] {
  const chunks: WordChunk[] = [];
  let current: TimelineWord[] = [];
  let charCount = 0;

  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const nextLen = charCount + w.word.length + (current.length > 0 ? 1 : 0);
    if (current.length >= 4 || (current.length >= 3 && nextLen > 27)) {
      chunks.push({
        words: current,
        startFrame: current[0].startFrame,
        endFrame: w.startFrame,
      });
      current = [w];
      charCount = w.word.length;
    } else {
      current.push(w);
      charCount = nextLen;
    }
  }

  if (current.length > 0) {
    chunks.push({
      words: current,
      startFrame: current[0].startFrame,
      endFrame: sceneEndFrame,
    });
  }

  return chunks;
}

export interface KineticCaptionsProps {
  frame: number;
  fps: number;
  timeline: TimelineData;
}

/**
 * Upper-Third (top: 11%) Studio Kinetic Captions:
 * - Bold Inter 800 crisp white with rich drop shadow
 * - Exact active spoken word wrapped in a motion-design blue selection bounding box
 *   (rgba(37,99,235,0.38) fill, #60a5fa border, 4 white corner handles) with subtle spring pop.
 */
export const KineticCaptions: React.FC<KineticCaptionsProps> = ({
  frame,
  fps,
  timeline,
}) => {
  // Precompute all caption chunks across scenes
  const allSceneChunks = useMemo(
    () =>
      timeline.scenes.map((sc) => ({
        scene: sc,
        chunks: buildChunks(sc.words, sc.endFrame),
      })),
    [timeline]
  );

  // Locate active scene & active caption chunk
  const sceneEntry = allSceneChunks.find(
    (entry) => frame >= entry.scene.startFrame && frame < entry.scene.endFrame
  );
  if (!sceneEntry) return null;

  const { scene, chunks } = sceneEntry;
  const localFrame = frame - scene.startFrame;

  // Fade captions out gracefully as Scene 6 transitions into the clean End Card
  let globalAlpha = 1;
  if (scene.sceneNumber === 6) {
    globalAlpha = interpolate(localFrame, [115, 148], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  }
  if (globalAlpha <= 0.01) return null;

  // Find active chunk (allow first chunk to appear slightly before first word speaks)
  const activeChunk =
    chunks.find((c, idx) => {
      const enterStart = idx === 0 ? scene.startFrame + 6 : c.startFrame;
      return frame >= enterStart && frame < c.endFrame;
    }) ?? null;

  if (!activeChunk) return null;

  const chunkEntryFrame =
    activeChunk === chunks[0] ? scene.startFrame + 6 : activeChunk.startFrame;
  const chunkAge = Math.max(0, frame - chunkEntryFrame);
  const chunkSpring = spring({
    frame: chunkAge,
    fps,
    config: { damping: 22, stiffness: 300, mass: 0.55 },
  });
  const chunkOpacity = interpolate(chunkAge, [0, 4], [0.65, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Determine exact active spoken word inside the chunk
  let activeWordIdx = -1;
  for (let i = 0; i < activeChunk.words.length; i++) {
    const w = activeChunk.words[i];
    const nextStart =
      i + 1 < activeChunk.words.length
        ? activeChunk.words[i + 1].startFrame
        : activeChunk.endFrame;
    if (frame >= w.startFrame && frame < nextStart) {
      activeWordIdx = i;
      break;
    }
  }

  return (
    <div
      style={{
        position: "absolute",
        top: `${SAFE_AREA.captionTopPercent}%`,
        left: SAFE_AREA.marginX,
        right: SAFE_AREA.marginX,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        opacity: globalAlpha * chunkOpacity,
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
          gap: "12px 16px",
          maxWidth: 920,
          textAlign: "center",
        }}
      >
        {activeChunk.words.map((w, idx) => {
          const isActive = idx === activeWordIdx;
          const wordPop = isActive
            ? spring({
                frame: Math.max(0, frame - w.startFrame),
                fps,
                config: { damping: 14, stiffness: 280, mass: 0.55 },
              })
            : 0;
          const scale = isActive ? 0.94 + wordPop * 0.08 : 1;

          return (
            <span
              key={`${w.startFrame}-${idx}`}
              style={{
                position: "relative",
                display: "inline-block",
                fontFamily: INTER_FONT,
                fontWeight: 800,
                fontSize: 56,
                lineHeight: 1.18,
                letterSpacing: "-0.025em",
                color: PALETTE.textPrimary,
                padding: isActive ? "5px 15px 7px 15px" : "5px 4px 7px 4px",
                backgroundColor: isActive ? PALETTE.captionBoxFill : "transparent",
                border: isActive
                  ? `2.5px solid ${PALETTE.captionBoxBorder}`
                  : "2.5px solid transparent",
                borderRadius: 4,
                transform: `scale(${scale})`,
                textShadow:
                  "0 6px 24px rgba(0, 0, 0, 0.92), 0 2px 6px rgba(0, 0, 0, 0.96)",
                boxShadow: isActive
                  ? "0 0 26px rgba(37, 99, 235, 0.35)"
                  : "none",
              }}
            >
              {w.word}

              {/* 4 Crisp White Motion-Design Selection Corner Handles */}
              {isActive && (
                <>
                  <CornerHandle top={-5.5} left={-5.5} />
                  <CornerHandle top={-5.5} right={-5.5} />
                  <CornerHandle bottom={-5.5} left={-5.5} />
                  <CornerHandle bottom={-5.5} right={-5.5} />
                </>
              )}
            </span>
          );
        })}
      </div>
    </div>
  );
};

const CornerHandle: React.FC<{
  top?: number;
  bottom?: number;
  left?: number;
  right?: number;
}> = ({ top, bottom, left, right }) => (
  <span
    style={{
      position: "absolute",
      top,
      bottom,
      left,
      right,
      width: 9,
      height: 9,
      backgroundColor: "#ffffff",
      border: "1.5px solid #2563eb",
      borderRadius: 1,
      boxShadow: "0 1px 4px rgba(0,0,0,0.65)",
      display: "block",
    }}
  />
);
