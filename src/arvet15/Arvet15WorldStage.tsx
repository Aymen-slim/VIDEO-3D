import React from "react";
import { interpolate, spring } from "remotion";
import type { TimelineData } from "../theme";
import {
  computeCameraLockedPhoneTransform,
  dampedImpactRecoil,
  DaylightStudioStage,
  drawHomeIndicator,
  drawKobleTilMeglerStep5,
  drawPhoneCtaButton,
  drawPhoneTapHand,
  drawSharpRect,
  drawVurderBoligenPhoneHeader,
  EASE_IN_OUT,
  EASE_OUT,
  getActiveScene,
  lerp3,
  PHONE_SCREEN_W,
  SITE_PALETTE,
  StudioIBL,
  StudioLights,
  SyncCamera,
  TaxPostProcessing,
  TitaniumPhone3D,
  type CamPose,
} from "../kit";
import {
  Scene1InheritedHome3D,
  Scene2Checklist3D,
  Scene3InngangsverdiDossier3D,
  Scene4TaxFreeRule3D,
  Scene5DeductionsAndSplit3D,
} from "./Arvet153DAssets";

function drawArvet15PhoneScreen(ctx: CanvasRenderingContext2D, progress: number) {
  const p = Math.max(0, Math.min(1, progress));
  const verifiedDeductions = p >= 0.35;
  const showLeadStep = p >= 0.80;

  drawVurderBoligenPhoneHeader(ctx);

  if (!showLeadStep) {
    ctx.textAlign = "left";
    ctx.fillStyle = SITE_PALETTE.pineDeep;
    ctx.font = "700 22px 'Albert Sans', Arial, sans-serif";
    ctx.fillText("ARVET BOLIG · NETTO PER ARVING", 44, 272);

    ctx.fillStyle = SITE_PALETTE.inkBlack;
    ctx.font = "700 42px 'Source Serif 4', Georgia, serif";
    ctx.fillText("Hva får hvert søsken?", 44, 328);

    ctx.fillStyle = SITE_PALETTE.inkMuted;
    ctx.font = "500 23px 'Albert Sans', Arial, sans-serif";
    ctx.fillText("Trekk fra utgifter før overskuddet fordeles", 44, 370);

    drawSharpRect(ctx, 44, 404, PHONE_SCREEN_W - 88, 344, SITE_PALETTE.sageLight, SITE_PALETTE.sageMid, 2.5);

    ctx.fillStyle = SITE_PALETTE.inkCharcoal;
    ctx.font = "700 22px 'Albert Sans', Arial, sans-serif";
    ctx.fillText("1. Salgsverdi & antall søsken", 72, 448);

    drawSharpRect(ctx, 72, 466, PHONE_SCREEN_W - 144, 64, SITE_PALETTE.bgWhite, SITE_PALETTE.pineDeep, 2.5);
    ctx.fillStyle = SITE_PALETTE.inkBlack;
    ctx.font = "800 30px 'Albert Sans', Arial, sans-serif";
    ctx.fillText("6 000 000 kr · 3 arvinger", 94, 510);

    ctx.fillStyle = SITE_PALETTE.inkCharcoal;
    ctx.font = "700 22px 'Albert Sans', Arial, sans-serif";
    ctx.fillText("2. Utgifter som trekkes fra først", 72, 574);

    drawSharpRect(
      ctx,
      72,
      592,
      PHONE_SCREEN_W - 144,
      62,
      SITE_PALETTE.bgWhite,
      verifiedDeductions ? SITE_PALETTE.terracotta : SITE_PALETTE.borderStrong,
      2.5
    );
    ctx.fillStyle = verifiedDeductions ? SITE_PALETTE.terracotta : SITE_PALETTE.inkCharcoal;
    ctx.font = "700 22px 'Albert Sans', Arial, sans-serif";
    ctx.fillText("Takst, rydding, styling & megler (−165 000 kr)", 90, 631);

    drawSharpRect(
      ctx,
      72,
      674,
      PHONE_SCREEN_W - 144,
      54,
      SITE_PALETTE.bgWhite,
      SITE_PALETTE.logoEmerald,
      2.5
    );
    ctx.fillStyle = SITE_PALETTE.logoForest;
    ctx.font = "700 21px 'Albert Sans', Arial, sans-serif";
    ctx.fillText("✓ Inngangsverdi ved dødsfall (0 kr gevinstskatt)", 90, 709);

    drawSharpRect(
      ctx,
      44,
      776,
      PHONE_SCREEN_W - 88,
      298,
      SITE_PALETTE.sageLight,
      SITE_PALETTE.logoEmerald,
      3.5
    );
    drawSharpRect(ctx, 72, 804, 410, 42, SITE_PALETTE.logoEmerald);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "800 20px 'Albert Sans', Arial, sans-serif";
    ctx.fillText("NETTO UTBETALING / ARVING", 86, 832);

    ctx.fillStyle = SITE_PALETTE.logoForest;
    ctx.font = "800 68px 'Albert Sans', Arial, sans-serif";
    ctx.fillText("1 945 000 kr", 72, 926);

    ctx.fillStyle = SITE_PALETTE.inkMuted;
    ctx.font = "600 22px 'Albert Sans', Arial, sans-serif";
    ctx.fillText("Netto til fordeling (3 søsken): 5 835 000 kr", 72, 982);
    ctx.fillStyle = SITE_PALETTE.inkCharcoal;
    ctx.font = "600 21px 'Albert Sans', Arial, sans-serif";
    ctx.fillText("Gevinstskatt: 0 kr · Fradrag trukket før deling", 72, 1024);

    drawPhoneCtaButton(ctx, {
      label: "Beregn nettoutbetaling →",
      progress: p,
    });
    drawPhoneTapHand(ctx, { progress: p });
  } else {
    drawKobleTilMeglerStep5(ctx, {
      eyebrow: "STEG 5 AV 5 · ARVET BOLIG & SØSKEN",
      headline: "Nøytral verdivurdering først",
      sampleName: "Astrid Solberg",
      bullets: [
        "Dokumenterer markedsverdi ved dødsfallet (§ 9-7)",
        "Enig mellom søsken før boligen legges ut",
        "0 kr · Under 60 sek · Helt uforpliktende",
      ],
    });
  }

  drawHomeIndicator(ctx);
}

export interface Arvet15WorldStageProps {
  frame: number;
  fps: number;
  timeline: TimelineData;
}

export const Arvet15WorldStage: React.FC<Arvet15WorldStageProps> = ({ frame, fps, timeline }) => {
  const { sceneIdx, localFrame, durationFrames: dur } = getActiveScene(frame, timeline);

  let pose: CamPose = {
    pos: [2, 8, 30],
    lookAt: [0, 2.2, 0],
    fov: 38,
    focusDist: 28,
    focusRange: 22,
    bokehScale: 0.65,
  };

  if (sceneIdx === 0) {
    const t = interpolate(localFrame, [0, dur], [0, 1], {
      easing: EASE_IN_OUT,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    pose = {
      pos: lerp3([3.4, 10.6, 30.2], [1.2, 8.4, 28.0], t),
      lookAt: [0.1, 2.15, 0.45],
      fov: 41 - 3 * t,
      focusDist: 29.0 - t * 2.0,
      focusRange: 24,
      bokehScale: 0.65,
    };
  } else if (sceneIdx === 1) {
    const t = interpolate(localFrame, [0, dur], [0, 1], {
      easing: EASE_IN_OUT,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    pose = {
      pos: lerp3([-2.0, 8.6, 33.8], [1.6, 7.6, 32.0], t),
      lookAt: [0, 2.9, -0.1],
      fov: 36,
      focusDist: 32.5,
      focusRange: 24,
      bokehScale: 0.65,
    };
  } else if (sceneIdx === 2) {
    const t = interpolate(localFrame, [0, dur], [0, 1], {
      easing: EASE_OUT,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const p = lerp3([-1.2, 10.2, 24.4], [0.2, 8.8, 22.4], t);
    p[1] += dampedImpactRecoil(localFrame, 108);
    pose = {
      pos: p,
      lookAt: lerp3([0.0, 3.1, 0.0], [0.15, 2.95, 0.0], t),
      fov: 37,
      focusDist: 23.4 - t * 1.8,
      focusRange: 18,
      bokehScale: 0.75,
    };
  } else if (sceneIdx === 3) {
    const t = interpolate(localFrame, [0, dur], [0, 1], {
      easing: EASE_IN_OUT,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    pose = {
      pos: lerp3([-2.0, 7.6, 34.8], [1.5, 7.0, 33.2], t),
      lookAt: [0, 3.2, -0.2],
      fov: 35,
      focusDist: 33.6,
      focusRange: 24,
      bokehScale: 0.6,
    };
  } else if (sceneIdx === 4) {
    const t = interpolate(localFrame, [0, dur], [0, 1], {
      easing: EASE_IN_OUT,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    pose = {
      pos: lerp3([-1.8, 8.2, 34.8], [1.6, 7.2, 33.0], t),
      lookAt: [0.3, 3.0, -0.15],
      fov: 35,
      focusDist: 33.4,
      focusRange: 24,
      bokehScale: 0.6,
    };
  } else if (sceneIdx === 5) {
    const t = interpolate(localFrame, [0, dur], [0, 1], {
      easing: EASE_IN_OUT,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    pose = {
      pos: lerp3([3.4, 6.8, 23.8], [1.4, 6.2, 22.4], t),
      lookAt: [-0.8, 2.6, -0.4],
      fov: 36,
      focusDist: 10.6,
      focusRange: 2.6,
      bokehScale: 4.5,
    };
  } else {
    const t = interpolate(localFrame, [0, dur], [0, 1], {
      easing: EASE_OUT,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    pose = {
      pos: lerp3([2.0, 8.8, 25.0], [0.0, 16.5, 32.0], t),
      lookAt: [0, 2.3, 0],
      fov: 38 + 7 * t,
      focusDist: 28,
      focusRange: 22,
      bokehScale: 1.4 + t * 1.4,
    };
  }

  const keyDropSpring =
    sceneIdx === 0
      ? spring({
          frame: Math.max(0, localFrame - 6),
          fps,
          config: { damping: 14, stiffness: 160, mass: 0.9 },
        })
      : 1;

  const phoneVisible = sceneIdx === 5;
  const phoneRise = phoneVisible
    ? spring({
        frame: localFrame,
        fps,
        config: { damping: 16, stiffness: 115, mass: 0.95 },
      })
    : 0;
  const phoneUiProgress = phoneVisible
    ? interpolate(localFrame, [16, dur - 18], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;

  const phoneTransform = computeCameraLockedPhoneTransform({
    camPos: pose.pos,
    camLookAt: pose.lookAt,
    localFrame,
    durationFrames: dur,
    phoneRise,
  });

  return (
    <>
      <color attach="background" args={[SITE_PALETTE.sageLight]} />
      <fog attach="fog" args={[SITE_PALETTE.sageLight, 48, 145]} />

      <SyncCamera pose={pose} />
      <StudioIBL />
      <StudioLights />

      <DaylightStudioStage />

      <Scene1InheritedHome3D
        visible={sceneIdx === 0 || sceneIdx === 5 || sceneIdx === 6}
        keyDropSpring={keyDropSpring}
      />
      <Scene2Checklist3D visible={sceneIdx === 1} localFrame={localFrame} />
      <Scene3InngangsverdiDossier3D visible={sceneIdx === 2} localFrame={localFrame} />
      <Scene4TaxFreeRule3D visible={sceneIdx === 3} localFrame={localFrame} />
      <Scene5DeductionsAndSplit3D visible={sceneIdx === 4} localFrame={localFrame} frame={frame} />

      <TitaniumPhone3D
        position={phoneTransform.pos}
        rotation={phoneTransform.rot}
        scale={0.78}
        uiProgress={phoneUiProgress}
        visible={phoneVisible}
        drawScreen={drawArvet15PhoneScreen}
      />

      <TaxPostProcessing
        frame={frame}
        focusDistance={pose.focusDist}
        focusRange={pose.focusRange}
        bokehScale={pose.bokehScale}
        bloomIntensity={sceneIdx === 5 ? 0.35 : 0.48}
        multisampling={4}
      />
    </>
  );
};
