import React from "react";
import { Audio } from "@remotion/media";
import { interpolate, staticFile, useCurrentFrame } from "remotion";
import { TimelineData } from "./theme";

export interface AudioTrackProps {
  timeline: TimelineData;
}

/**
 * Sidechain-ducked moody 96 BPM Nordic documentary instrumental bed (-16 dB under VO,
 * gently blooming up between scenes and on the End Card hold).
 */
const DuckedBgmTrack: React.FC<{ timeline: TimelineData }> = ({ timeline }) => {
  const frame = useCurrentFrame();

  // Check if any narrator VO is currently speaking (with 10-frame smooth attack/release)
  let duckFactor = 0;
  for (const sc of timeline.scenes) {
    const start = sc.voStartFrame;
    const end = sc.voStartFrame + sc.voDurationFrames - 18;
    if (frame >= start - 10 && frame <= end + 14) {
      const att = interpolate(frame, [start - 10, start + 4], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      const rel = interpolate(frame, [end - 2, end + 14], [1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      duckFactor = Math.max(duckFactor, Math.min(att, rel));
    }
  }

  // -16 dB (~0.16) under VO, swelling to -11.5 dB (~0.26) in breath moments / End Card
  const baseVol = 0.255 - duckFactor * 0.095;
  const fadeIn = interpolate(frame, [0, 24], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fadeOut = interpolate(
    frame,
    [timeline.totalFrames - 50, timeline.totalFrames],
    [1, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );

  return (
    <Audio
      src={staticFile(timeline.bgmFile)}
      volume={baseVol * fadeIn * fadeOut}
      loop
    />
  );
};

/**
 * Full Layered Audio Mix:
 *  1. Mastered Norwegian Bokmål VO per scene (0 dB, frame-locked to timeline.json)
 *  2. Ducked 96 BPM Nordic documentary hip-hop/ambient bed (-16 dB under voice)
 *  3. Frame-synced SFX (whoosh, laser-hum, odometer ticks, checklist stamps, radar ping, UI tap, riser)
 */
export const AudioTrack: React.FC<AudioTrackProps> = ({ timeline }) => {
  return (
    <>
      <DuckedBgmTrack timeline={timeline} />

      {timeline.scenes.map((sc) => (
        <Audio
          key={sc.id}
          name={`VO ${sc.sceneNumber}`}
          src={staticFile(sc.voFile)}
          from={sc.voStartFrame}
          volume={1.0}
        />
      ))}

      {timeline.sfxCues.map((cue, idx) => (
        <Audio
          key={`sfx-${idx}-${cue.frame}`}
          name={cue.label}
          src={staticFile(cue.file)}
          from={cue.frame}
          volume={cue.volume}
        />
      ))}
    </>
  );
};
