import React from "react";
import { Audio } from "@remotion/media";
import { interpolate, staticFile, useCurrentFrame } from "remotion";
import { TimelineData } from "../theme";

/**
 * Isometric Infographic Sound Mix (STYLE.md §7):
 *  - Acoustic marimba/kalimba BGM ducked ~8 dB under French VO
 *  - Intentional quiet Focus+Context dip in Beat 4 before WhatsApp confirmation chime
 *  - Frame-synced tactile foley SFX cues
 */
const DuckedIsoBgm: React.FC<{ timeline: TimelineData }> = ({ timeline }) => {
  const frame = useCurrentFrame();

  let duckFactor = 0;
  for (const sc of timeline.scenes) {
    const start = sc.voStartFrame;
    const end = sc.voStartFrame + sc.voDurationFrames - 10;
    if (frame >= start - 8 && frame <= end + 12) {
      const att = interpolate(frame, [start - 8, start + 4], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      const rel = interpolate(frame, [end - 2, end + 12], [1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      duckFactor = Math.max(duckFactor, Math.min(att, rel));
    }
  }

  // Beat 4 Focus+Context musical drop (silence/pulse dip before WhatsApp arrival)
  const beat4 = timeline.scenes[3];
  const focusDip = beat4
    ? interpolate(
        frame,
        [
          beat4.startFrame + 16,
          beat4.startFrame + 40,
          beat4.endFrame - 24,
          beat4.endFrame,
        ],
        [0, 0.55, 0.55, 0],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
      )
    : 0;

  const baseVol = (0.28 - duckFactor * 0.11) * (1 - focusDip);
  const fadeIn = interpolate(frame, [0, 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fadeOut = interpolate(
    frame,
    [timeline.totalFrames - 40, timeline.totalFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <Audio
      src={staticFile(timeline.bgmFile)}
      volume={Math.max(0.02, baseVol * fadeIn * fadeOut)}
      loop
    />
  );
};

export const TunisiaWebAudio: React.FC<{ timeline: TimelineData }> = ({
  timeline,
}) => {
  return (
    <>
      <DuckedIsoBgm timeline={timeline} />

      {timeline.scenes.map((sc) => (
        <Audio
          key={sc.id}
          name={`VO Beat ${sc.sceneNumber}`}
          src={staticFile(sc.voFile)}
          from={sc.voStartFrame}
          volume={1.0}
        />
      ))}

      {timeline.sfxCues.map((cue, idx) => (
        <Audio
          key={`iso-sfx-${idx}-${cue.frame}`}
          name={cue.label}
          src={staticFile(cue.file)}
          from={cue.frame}
          volume={cue.volume}
        />
      ))}
    </>
  );
};
