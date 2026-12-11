import React from "react";
import rawArvet15Timeline from "./arvet15-timeline.json";
import type { TimelineData } from "../theme";
import {
  buildDefaultSeams,
  EditorialCaptions,
  EditorialNavbar,
  EditorialPromoShell,
} from "../kit";
import { Arvet15WorldStage } from "./Arvet15WorldStage";
import { Arvet15HUD } from "./Arvet15HUD";

export const ARVET15_TIMELINE = rawArvet15Timeline as TimelineData;

const ARVET15_SEAMS = buildDefaultSeams(ARVET15_TIMELINE.scenes.length, [2, 4]);

const TERRACOTTA_WORDS = [
  "utgifter",
  "takst",
  "rydding",
  "styling",
  "megler",
  "gevinstskatt",
  "dødsfallet",
  "trekkes",
];

const EMERALD_WORDS = [
  "arvet",
  "søsken",
  "inngangsverdien",
  "skattefritt",
  "markedsverdien",
  "slipper",
  "nettoutbetalingen",
  "gratis",
  "vurderboligen.no",
];

export const Arvet15Promo: React.FC = () => {
  return (
    <EditorialPromoShell
      timeline={ARVET15_TIMELINE}
      seams={ARVET15_SEAMS}
      initialCameraPos={[3.4, 10.6, 30.2]}
      initialFov={38}
      renderWorld={({ frame, fps, timeline }) => (
        <Arvet15WorldStage frame={frame} fps={fps} timeline={timeline} />
      )}
      renderHUD={({ frame, fps, timeline }) => (
        <Arvet15HUD frame={frame} fps={fps} timeline={timeline} />
      )}
      renderNavbar={({ frame, timeline }) => (
        <EditorialNavbar frame={frame} timeline={timeline} topicLabel="ARVET BOLIG · SØSKEN" />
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
