import React, { useMemo } from "react";
import { interpolate } from "remotion";
import { TimelineData, TimelineWord } from "../theme";
import { SANS_FONT } from "./arvetFonts";
import { POWER4_IN, POWER4_OUT } from "./arvetMotion";
import { SITE_PALETTE, TAX_SAFE } from "../tax/taxTheme";

interface CaptionChunk {
  words: TimelineWord[];
  startFrame: number;
  endFrame: number;
}

const TERRACOTTA_WORDS = new Set([
  "feil",
  "koste",
  "hundre",
  "100",
  "dokumentavgift",
  "utkjøpte",
  "tjuefem",
  "125",
  "2,5",
  "vente",
  "krangel",
  "skatt",
]);

const EMERALD_WORDS = new Set([
  "0",
  "545",
  "e-takst",
  "gratis",
  "nøytral",
  "2,45",
  "7,5",
  "skatteloven",
  "9-7",
  "vurderboligen.no",
]);

function getHighlightTone(word: string): "terracotta" | "emerald" | "default" {
  const clean = word.toLowerCase().replace(/[^a-zæøå0-9.,%-]+/g, " ").trim();
  const parts = clean.split(" ");
  if (parts.some((p) => TERRACOTTA_WORDS.has(p))) return "terracotta";
  if (parts.some((p) => EMERALD_WORDS.has(p))) return "emerald";
  return "default";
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

export interface ArvetCaptionsProps {
  frame: number;
  fps: number;
  timeline: TimelineData;
}

/**
 * Architectural Kinetic Captions implementing cut-the-curve §4 Waterfall Cut:
 *  - Incoming words cascade leftward from +68px -> 0 on power4.out with 0.84x decaying gaps & 0.35 -> 1 ignition.
 *  - Outgoing words peel leftward (0 -> -68px) on mirrored power4.in during the final 9 frames of each chunk.
 */
export const ArvetCaptions: React.FC<ArvetCaptionsProps> = ({ frame, timeline }) => {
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

  // Hold captions clear above End Card during Scene 7 VO, fading cleanly right after final spoken word
  let alpha = 1;
  if (scene.sceneNumber === 7) {
    alpha = interpolate(localFrame, [320, 345], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  }
  if (alpha <= 0.01) return null;

  const activeChunk =
    chunks.find((c, idx) => {
      const start = idx === 0 ? scene.startFrame + 3 : c.startFrame;
      return frame >= start && frame < c.endFrame;
    }) ?? null;

  if (!activeChunk) return null;

  const isFirst = activeChunk === chunks[0];
  const chunkStart = isFirst ? scene.startFrame + 3 : activeChunk.startFrame;
  const age = Math.max(0, frame - chunkStart);
  const rem = Math.max(0, activeChunk.endFrame - frame);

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
        opacity: alpha,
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
          padding: "16px 26px",
          overflow: "hidden",
          backgroundColor: "rgba(255, 255, 255, 0.94)",
          border: `1.5px solid ${SITE_PALETTE.sageMid}`,
          borderLeft: `5px solid ${SITE_PALETTE.pineDeep}`,
          boxShadow: "0 14px 36px rgba(17, 23, 20, 0.09)",
          borderRadius: 0,
        }}
      >
        {activeChunk.words.map((w, idx) => {
          // Decaying entry cascade delay per word (1.6f * 0.84^idx)
          const entryDelay = idx === 0 ? 0 : idx * 1.4 * Math.pow(0.84, idx - 1);
          const entryT = Math.max(0, Math.min(1, (age - entryDelay) / 10));
          const entryEase = POWER4_OUT(entryT);

          // Mirrored exit peel during last 9 frames before chunk swap
          const exitWindow = 9;
          const exitOffset = idx * 1.1;
          const exitAge = Math.max(0, exitWindow - rem - exitOffset);
          const exitT = rem < exitWindow ? Math.max(0, Math.min(1, exitAge / 7)) : 0;
          const exitEase = POWER4_IN(exitT);

          const wordTx = (1 - entryEase) * 64 - exitEase * 68;
          const wordOp =
            (age < entryDelay ? 0 : 0.35 + 0.65 * entryEase) *
            Math.max(0, 1 - exitT * 1.45);

          const isActive = idx === activeIdx;
          const tone = getHighlightTone(w.word);
          const bg = !isActive
            ? "transparent"
            : tone === "terracotta"
            ? SITE_PALETTE.terracotta
            : tone === "emerald"
            ? SITE_PALETTE.logoEmerald
            : SITE_PALETTE.sageAction;
          const borderCol = !isActive
            ? "transparent"
            : tone === "terracotta"
            ? SITE_PALETTE.terracotta
            : tone === "emerald"
            ? SITE_PALETTE.logoEmerald
            : SITE_PALETTE.pineDeep;
          const ink =
            isActive && (tone === "terracotta" || tone === "emerald")
              ? "#FFFFFF"
              : isActive
              ? SITE_PALETTE.inkBlack
              : SITE_PALETTE.inkCharcoal;

          return (
            <span
              key={`${w.startFrame}-${idx}`}
              style={{
                display: "inline-block",
                fontFamily: SANS_FONT,
                fontSize: 44,
                fontWeight: isActive ? 800 : 700,
                lineHeight: 1.15,
                letterSpacing: "-0.018em",
                color: ink,
                backgroundColor: bg,
                border: `2px solid ${borderCol}`,
                padding: isActive ? "4px 12px" : "4px 4px",
                borderRadius: 0,
                opacity: wordOp,
                transform: `translate3d(${wordTx.toFixed(1)}px, 0, 0) scale(${isActive ? 1.04 : 1})`,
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
