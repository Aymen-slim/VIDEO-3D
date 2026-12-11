import React from "react";
import rawTimeline from "./samlivsbrudd14-timeline.json";
import type { TimelineData } from "../theme";
import {
  buildDefaultSeams,
  EditorialCaptions,
  EditorialNavbar,
  EditorialPromoShell,
} from "../kit";
import { Samlivsbrudd14WorldStage } from "./Samlivsbrudd14WorldStage";
import { Samlivsbrudd14HUD } from "./Samlivsbrudd14HUD";

export const SAMLIVSBRUDD14_TIMELINE = rawTimeline as TimelineData;

const SAMLIVSBRUDD14_SEAMS = buildDefaultSeams(SAMLIVSBRUDD14_TIMELINE.scenes.length, [1, 3, 5]);

const TERRACOTTA_WORDS = [
  "samlivsbrudd",
  "dyre",
  "feil",
  "feil.",
  "gjeld",
  "boliglån",
  "boliglån.",
  "glemmer",
  "fiktive",
  "salgskostnader",
  "salgskostnader,",
  "kostnadene",
];

const EMERALD_WORDS = [
  "kjøpe",
  "ut",
  "formelen",
  "2–3",
  "uavhengige",
  "verdivurderinger",
  "verdivurderinger,",
  "gjennomsnittet",
  "markedsverdi",
  "markedsverdi.",
  "ektefeller",
  "samboere",
  "2 års",
  "botid",
  "felles",
  "barn",
  "slipper",
  "dokumentavgift",
  "dokumentavgift.",
  "rettferdig",
  "utkjøpssum",
  "gratis",
  "vurderboligen.no",
  "vurderboligen.no.",
];

export const SamlivsbruddPromo: React.FC = () => {
  return (
    <EditorialPromoShell
      timeline={SAMLIVSBRUDD14_TIMELINE}
      seams={SAMLIVSBRUDD14_SEAMS}
      initialCameraPos={[3.2, 10.6, 30.2]}
      initialFov={38}
      renderWorld={({ frame, fps, timeline }) => (
        <Samlivsbrudd14WorldStage frame={frame} fps={fps} timeline={timeline} />
      )}
      renderHUD={({ frame, fps, timeline }) => (
        <Samlivsbrudd14HUD frame={frame} fps={fps} timeline={timeline} />
      )}
      renderNavbar={({ frame, timeline }) => (
        <EditorialNavbar frame={frame} timeline={timeline} topicLabel="SAMLIVSBRUDD · UTKJØP" />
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
