import React from "react";
import rawTimeline from "./snittbolig09-timeline.json";
import type { TimelineData } from "../theme";
import {
  buildDefaultSeams,
  EditorialCaptions,
  EditorialNavbar,
  EditorialPromoShell,
} from "../kit";
import { Snittbolig09WorldStage } from "./Snittbolig09WorldStage";
import { Snittbolig09HUD } from "./Snittbolig09HUD";

export const SNITTBOLIG09_TIMELINE = rawTimeline as TimelineData;

const SNITTBOLIG09_SEAMS = buildDefaultSeams(SNITTBOLIG09_TIMELINE.scenes.length, [1, 3, 5]);

const TERRACOTTA_WORDS = [
  "spriket",
  "enormt",
  "enormt.",
  "lite",
  "landsgjennomsnittet",
];

const EMERALD_WORDS = [
  "snittboligen",
  "4,86",
  "millioner",
  "eiendom",
  "norge",
  "steget",
  "2,4 %",
  "10 år",
  "ssb",
  "prisvekst",
  "45,1 %",
  "45,1 %.",
  "din",
  "bolig",
  "verdt",
  "beliggenhet",
  "beliggenhet,",
  "standard",
  "lokal",
  "etterspørsel",
  "hundretusener",
  "hundretusener.",
  "gratis",
  "uforpliktende",
  "verdivurdering",
  "vurderboligen.no",
  "vurderboligen.no.",
];

export const Snittbolig09Promo: React.FC = () => {
  return (
    <EditorialPromoShell
      timeline={SNITTBOLIG09_TIMELINE}
      seams={SNITTBOLIG09_SEAMS}
      initialCameraPos={[3.2, 10.6, 30.2]}
      initialFov={38}
      renderWorld={({ frame, fps, timeline }) => (
        <Snittbolig09WorldStage frame={frame} fps={fps} timeline={timeline} />
      )}
      renderHUD={({ frame, fps, timeline }) => (
        <Snittbolig09HUD frame={frame} fps={fps} timeline={timeline} />
      )}
      renderNavbar={({ frame, timeline }) => (
        <EditorialNavbar frame={frame} timeline={timeline} topicLabel="SNITTBOLIGEN · 4,86 MILL." />
      )}
      renderCaptions={({ frame, timeline }) => (
        <EditorialCaptions
          frame={frame}
          timeline={timeline}
          terracottaWords={TERRACOTTA_WORDS}
          emeraldWords={EMERALD_WORDS}
        />
      )}
    />
  );
};
