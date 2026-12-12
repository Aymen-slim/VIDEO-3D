import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { TimelineData } from "../theme";
import timelineRaw from "./tunisia-web-timeline.json";
import { renderTunisiaIsoFrame } from "./isoWorld";
import { IsoMapSubtitles } from "./IsoMapSubtitles";
import { TunisiaWebAudio } from "./TunisiaWebAudio";
import {
  DEFAULT_TUNISIA_WEB_PROPS,
  ISO_COLORS,
  ISO_VIDEO,
  TunisiaWebProps,
} from "./tunisiaTheme";

export const TUNISIA_WEB_TIMELINE = timelineRaw as TimelineData;

export const TunisiaWebPromo: React.FC<Partial<TunisiaWebProps>> = (
  rawProps
) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const props: TunisiaWebProps = {
    ...DEFAULT_TUNISIA_WEB_PROPS,
    ...rawProps,
  };

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    renderTunisiaIsoFrame(ctx, frame, fps, TUNISIA_WEB_TIMELINE, props);
  }, [
    frame,
    fps,
    props.brandName,
    props.startingPrice,
    props.ctaText,
    props.ctaSubtext,
  ]);

  return (
    <AbsoluteFill style={{ backgroundColor: ISO_COLORS.bgPaper }}>
      <canvas
        ref={canvasRef}
        width={ISO_VIDEO.width}
        height={ISO_VIDEO.height}
        style={{
          width: "100%",
          height: "100%",
          display: "block",
        }}
      />
      <IsoMapSubtitles
        timeline={TUNISIA_WEB_TIMELINE}
        visible={props.showSubtitles}
      />
      <TunisiaWebAudio timeline={TUNISIA_WEB_TIMELINE} />
    </AbsoluteFill>
  );
};
