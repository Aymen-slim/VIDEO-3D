import React from "react";
import { Composition, Still } from "remotion";
import { VurderBoligenPromo, TIMELINE } from "./VurderBoligenPromo";
import { BoligskattPromo, TAX_TIMELINE } from "./tax/BoligskattPromo";
import { ArvetBoligPromo, ARVET_TIMELINE } from "./arvet/ArvetBoligPromo";
import {
  MellomfinansieringSitePromo,
  MELLOM_TIMELINE,
} from "./mellom/MellomfinansieringPromo";
import { Mellom66Promo, MELLOM66_TIMELINE } from "./mellom/Mellom66Promo";
import {
  Oppussing35Promo,
  OPPUSSING35_TIMELINE,
} from "./oppussing/Oppussing35Promo";
import {
  DokumentavgiftPromo,
  DOK_TIMELINE,
} from "./dokumentavgift/DokumentavgiftPromo";
import { Mellom16Promo, M16_TIMELINE } from "./mellom16/Mellom16Promo";
import { Arvet15Promo, ARVET15_TIMELINE } from "./arvet15/Arvet15Promo";
import {
  SamlivsbruddPromo,
  SAMLIVSBRUDD14_TIMELINE,
} from "./samlivsbrudd14/SamlivsbruddPromo";
import {
  Snittbolig09Promo,
  SNITTBOLIG09_TIMELINE,
} from "./snittbolig09/Snittbolig09Promo";
import { Snittbolig09Cover } from "./snittbolig09/Snittbolig09Cover";
import { ModelingShowcasePromo } from "./modeling10s/ModelingShowcasePromo";
import { MODELING_TIMELINE } from "./modeling10s/modelingTimeline";
import {
  TunisiaWebPromo,
  TUNISIA_WEB_TIMELINE,
} from "./tunisiaWeb/TunisiaWebPromo";
import { DEFAULT_TUNISIA_WEB_PROPS } from "./tunisiaWeb/tunisiaTheme";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="TunisiaWebIsoAd"
        component={TunisiaWebPromo}
        durationInFrames={TUNISIA_WEB_TIMELINE.totalFrames}
        fps={TUNISIA_WEB_TIMELINE.fps}
        width={TUNISIA_WEB_TIMELINE.width}
        height={TUNISIA_WEB_TIMELINE.height}
        defaultProps={DEFAULT_TUNISIA_WEB_PROPS}
      />
      <Composition
        id="ModelingShowcase10s"
        component={ModelingShowcasePromo}
        durationInFrames={MODELING_TIMELINE.totalFrames}
        fps={MODELING_TIMELINE.fps}
        width={MODELING_TIMELINE.width}
        height={MODELING_TIMELINE.height}
      />
      <Composition
        id="VurderBoligenPromo-done"
        component={VurderBoligenPromo}
        durationInFrames={TIMELINE.totalFrames}
        fps={TIMELINE.fps}
        width={TIMELINE.width}
        height={TIMELINE.height}
      />
      <Composition
        id="BoligskattFellen40s"
        component={BoligskattPromo}
        durationInFrames={TAX_TIMELINE.totalFrames}
        fps={TAX_TIMELINE.fps}
        width={TAX_TIMELINE.width}
        height={TAX_TIMELINE.height}
      />
      <Composition
        id="ArvetBolig58s"
        component={ArvetBoligPromo}
        durationInFrames={ARVET_TIMELINE.totalFrames}
        fps={ARVET_TIMELINE.fps}
        width={ARVET_TIMELINE.width}
        height={ARVET_TIMELINE.height}
      />
      {/* Daylight Architectural Editorial edition (60fps, STYLE_ARVET_EDITORIAL_3D.md) */}
      <Composition
        id="Mellomfinansiering66s"
        component={Mellom66Promo}
        durationInFrames={MELLOM66_TIMELINE.totalFrames}
        fps={MELLOM66_TIMELINE.fps}
        width={MELLOM66_TIMELINE.width}
        height={MELLOM66_TIMELINE.height}
      />
      <Composition
        id="Oppussing35s"
        component={Oppussing35Promo}
        durationInFrames={OPPUSSING35_TIMELINE.totalFrames}
        fps={OPPUSSING35_TIMELINE.fps}
        width={OPPUSSING35_TIMELINE.width}
        height={OPPUSSING35_TIMELINE.height}
      />
      <Composition
        id="Dokumentavgift38s"
        component={DokumentavgiftPromo}
        durationInFrames={DOK_TIMELINE.totalFrames}
        fps={DOK_TIMELINE.fps}
        width={DOK_TIMELINE.width}
        height={DOK_TIMELINE.height}
      />
      <Composition
        id="Mellomfinansiering36s"
        component={Mellom16Promo}
        durationInFrames={M16_TIMELINE.totalFrames}
        fps={M16_TIMELINE.fps}
        width={M16_TIMELINE.width}
        height={M16_TIMELINE.height}
      />
      <Composition
        id="ArvetSosken36s"
        component={Arvet15Promo}
        durationInFrames={ARVET15_TIMELINE.totalFrames}
        fps={ARVET15_TIMELINE.fps}
        width={ARVET15_TIMELINE.width}
        height={ARVET15_TIMELINE.height}
      />
      <Composition
        id="Samlivsbrudd40s"
        component={SamlivsbruddPromo}
        durationInFrames={SAMLIVSBRUDD14_TIMELINE.totalFrames}
        fps={SAMLIVSBRUDD14_TIMELINE.fps}
        width={SAMLIVSBRUDD14_TIMELINE.width}
        height={SAMLIVSBRUDD14_TIMELINE.height}
      />
      <Composition
        id="Snittboligen40s"
        component={Snittbolig09Promo}
        durationInFrames={SNITTBOLIG09_TIMELINE.totalFrames}
        fps={SNITTBOLIG09_TIMELINE.fps}
        width={SNITTBOLIG09_TIMELINE.width}
        height={SNITTBOLIG09_TIMELINE.height}
      />
      <Still
        id="Snittboligen40sCover"
        component={Snittbolig09Cover}
        width={1080}
        height={1920}
      />
      <Composition
        id="Mellomfinansiering66sSite"
        component={MellomfinansieringSitePromo}
        durationInFrames={MELLOM_TIMELINE.totalFrames}
        fps={MELLOM_TIMELINE.fps}
        width={MELLOM_TIMELINE.width}
        height={MELLOM_TIMELINE.height}
      />
    </>
  );
};
