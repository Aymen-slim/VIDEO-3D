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
  Scene1SplitHome3D,
  Scene2Formula3D,
  Scene3Valuations3D,
  Scene4DebtDeduction3D,
  Scene5SalgskostAndSplit3D,
  Scene6DokumentavgiftDossier3D,
} from "./Samlivsbrudd143DAssets";

function drawSamlivsbruddPhoneScreen(ctx: CanvasRenderingContext2D, progress: number) {
  const p = Math.max(0, Math.min(1, progress));
  const showCosts = p >= 0.24;
  const costLerp = Math.max(0, Math.min(1, (p - 0.24) / 0.16));
  const showExemption = p >= 0.48;
  const showLeadStep = p >= 0.80;

  // Dynamic buyout calculation: 1 300 000 kr (without costs) -> 1 230 000 kr (after -140k/2)
  const rawSum = 1300000 - Math.round((70000 * costLerp) / 5000) * 5000;
  const formattedSum = rawSum.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");

  drawVurderBoligenPhoneHeader(ctx);

  if (!showLeadStep) {
    ctx.textAlign = "left";
    ctx.fillStyle = SITE_PALETTE.pineDeep;
    ctx.font = "700 22px 'Albert Sans', Arial, sans-serif";
    ctx.fillText("SAMLIVSBRUDDKALKULATOR · 2026", 44, 266);

    ctx.fillStyle = SITE_PALETTE.inkBlack;
    ctx.font = "700 40px 'Source Serif 4', Georgia, serif";
    ctx.fillText("Hva blir utkjøpssummen?", 44, 320);

    ctx.fillStyle = SITE_PALETTE.inkMuted;
    ctx.font = "500 22px 'Albert Sans', Arial, sans-serif";
    ctx.fillText("Snitt av 2–3 takster, minus gjeld & salgskost", 44, 360);

    // Input breakdown container
    drawSharpRect(ctx, 44, 392, PHONE_SCREEN_W - 88, 364, SITE_PALETTE.sageLight, SITE_PALETTE.sageMid, 2.5);

    ctx.fillStyle = SITE_PALETTE.inkCharcoal;
    ctx.font = "700 21px 'Albert Sans', Arial, sans-serif";
    ctx.fillText("1. Markedsverdi (snitt av 3 takster)", 72, 434);

    drawSharpRect(ctx, 72, 448, PHONE_SCREEN_W - 144, 58, SITE_PALETTE.bgWhite, SITE_PALETTE.pineDeep, 2.5);
    ctx.fillStyle = SITE_PALETTE.inkBlack;
    ctx.font = "800 29px 'Albert Sans', Arial, sans-serif";
    ctx.fillText("6 000 000 kr", 92, 487);

    ctx.fillStyle = SITE_PALETTE.inkCharcoal;
    ctx.font = "700 21px 'Albert Sans', Arial, sans-serif";
    ctx.fillText("2. Trekk fra felles gjeld & salgskostnader", 72, 540);

    drawSharpRect(ctx, 72, 554, PHONE_SCREEN_W - 144, 56, SITE_PALETTE.bgWhite, SITE_PALETTE.borderStrong, 2.5);
    ctx.fillStyle = SITE_PALETTE.inkBlack;
    ctx.font = "700 24px 'Albert Sans', Arial, sans-serif";
    ctx.fillText("Boliglån som trekkes fra: − 3 400 000 kr", 92, 591);

    drawSharpRect(
      ctx,
      72,
      624,
      PHONE_SCREEN_W - 144,
      54,
      showCosts ? SITE_PALETTE.terracottaBg : SITE_PALETTE.bgWhite,
      showCosts ? SITE_PALETTE.terracotta : SITE_PALETTE.borderStrong,
      2.5
    );
    ctx.fillStyle = showCosts ? SITE_PALETTE.terracotta : SITE_PALETTE.inkCharcoal;
    ctx.font = "700 22px 'Albert Sans', Arial, sans-serif";
    ctx.fillText(
      showCosts ? "✓ Fiktive salgskostnader: − 140 000 kr" : "Fiktive salgskostnader: − 140 000 kr",
      92,
      659
    );

    drawSharpRect(
      ctx,
      72,
      690,
      PHONE_SCREEN_W - 144,
      50,
      SITE_PALETTE.bgWhite,
      showExemption ? SITE_PALETTE.logoEmerald : SITE_PALETTE.sageMid,
      2.5
    );
    ctx.fillStyle = showExemption ? SITE_PALETTE.logoForest : SITE_PALETTE.inkMuted;
    ctx.font = "700 21px 'Albert Sans', Arial, sans-serif";
    ctx.fillText("✓ 0 kr dokumentavgift (samboer ≥ 2 år)", 92, 722);

    // Result Box
    drawSharpRect(
      ctx,
      44,
      780,
      PHONE_SCREEN_W - 88,
      296,
      SITE_PALETTE.sageLight,
      SITE_PALETTE.logoEmerald,
      3.5
    );
    drawSharpRect(ctx, 72, 808, 430, 42, SITE_PALETTE.logoEmerald);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "800 20px 'Albert Sans', Arial, sans-serif";
    ctx.fillText("RETTFERDIG UTKJØPSSUM (50 %)", 86, 836);

    ctx.fillStyle = SITE_PALETTE.logoForest;
    ctx.font = "800 68px 'Albert Sans', Arial, sans-serif";
    ctx.fillText(`${formattedSum} kr`, 72, 926);

    ctx.fillStyle = SITE_PALETTE.inkMuted;
    ctx.font = "600 22px 'Albert Sans', Arial, sans-serif";
    ctx.fillText(
      showCosts
        ? "Netto 2 460 000 kr ÷ 2 · Nytt lån 4,63 mill."
        : "Brutto 2 600 000 kr ÷ 2 · før salgskost",
      72,
      980
    );
    ctx.fillStyle = showExemption ? SITE_PALETTE.logoForest : SITE_PALETTE.terracotta;
    ctx.font = "700 21px 'Albert Sans', Arial, sans-serif";
    ctx.fillText(
      showExemption
        ? "Dokumentavgift: 0 kr (spar 75 000 kr)"
        : showCosts
        ? "− 70 000 kr overbetaling unngått"
        : "Beregner salgskostnader & fritak …",
      72,
      1022
    );

    drawPhoneCtaButton(ctx, {
      label: "Beregn utkjøpssum →",
      progress: p,
    });
    drawPhoneTapHand(ctx, { progress: p });
  } else {
    drawKobleTilMeglerStep5(ctx, {
      eyebrow: "STEG 5 AV 5 · SAMLIVSBRUDD",
      headline: "Få nøytrale verdivurderinger",
      sampleName: "Maren Solberg",
      bullets: [
        "Innhent 2–3 uavhengige verdivurderinger",
        "Trygt grunnlag for rettferdig utkjøpssum",
        "0 kr · Under 60 sek · Vi spør aldri om e-post",
      ],
    });
  }

  drawHomeIndicator(ctx);
}

export interface Samlivsbrudd14WorldStageProps {
  frame: number;
  fps: number;
  timeline: TimelineData;
}

export const Samlivsbrudd14WorldStage: React.FC<Samlivsbrudd14WorldStageProps> = ({
  frame,
  fps,
  timeline,
}) => {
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
      pos: lerp3([3.2, 10.6, 30.2], [1.0, 8.3, 27.6], t),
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
      pos: lerp3([-1.6, 8.6, 35.4], [1.4, 7.8, 33.4], t),
      lookAt: [0, 2.85, -0.15],
      fov: 36,
      focusDist: 34.0,
      focusRange: 25,
      bokehScale: 0.65,
    };
  } else if (sceneIdx === 2) {
    const t = interpolate(localFrame, [0, dur], [0, 1], {
      easing: EASE_IN_OUT,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const p = lerp3([-1.8, 8.4, 35.2], [0.8, 7.6, 32.6], t);
    p[1] += dampedImpactRecoil(localFrame, 305, 0.16);
    pose = {
      pos: p,
      lookAt: [0, 2.95, 0.15],
      fov: 36,
      focusDist: 33.2,
      focusRange: 25,
      bokehScale: 0.65,
    };
  } else if (sceneIdx === 3) {
    const t = interpolate(localFrame, [0, dur], [0, 1], {
      easing: EASE_IN_OUT,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const p = lerp3([-1.4, 8.4, 34.0], [1.2, 7.5, 31.8], t);
    p[1] += dampedImpactRecoil(localFrame, 112, 0.16);
    pose = {
      pos: p,
      lookAt: [0, 2.85, 0.1],
      fov: 36,
      focusDist: 32.4,
      focusRange: 24,
      bokehScale: 0.65,
    };
  } else if (sceneIdx === 4) {
    const t = interpolate(localFrame, [0, dur], [0, 1], {
      easing: EASE_IN_OUT,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    pose = {
      pos: lerp3([-1.8, 8.4, 35.4], [1.4, 7.4, 33.2], t),
      lookAt: [0.25, 2.9, -0.1],
      fov: 36,
      focusDist: 34.0,
      focusRange: 25,
      bokehScale: 0.6,
    };
  } else if (sceneIdx === 5) {
    const t = interpolate(localFrame, [0, dur], [0, 1], {
      easing: EASE_OUT,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const p = lerp3([-1.2, 10.2, 24.4], [0.2, 8.8, 22.0], t);
    p[1] += dampedImpactRecoil(localFrame, 342);
    pose = {
      pos: p,
      lookAt: lerp3([0.0, 3.1, 0.0], [0.15, 2.95, 0.0], t),
      fov: 38 - 2.2 * t,
      focusDist: 23.4 - t * 2.0,
      focusRange: 18,
      bokehScale: 0.75,
    };
  } else if (sceneIdx === 6) {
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
          frame: Math.max(0, localFrame - 64),
          fps,
          config: { damping: 14, stiffness: 160, mass: 0.9 },
        })
      : 1;

  const phoneVisible = sceneIdx === 6;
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
    verticalBias: -0.32,
  });

  return (
    <>
      <color attach="background" args={[SITE_PALETTE.sageLight]} />
      <fog attach="fog" args={[SITE_PALETTE.sageLight, 48, 145]} />

      <SyncCamera pose={pose} />
      <StudioIBL />
      <StudioLights />

      <DaylightStudioStage />

      <Scene1SplitHome3D
        visible={sceneIdx === 0 || sceneIdx === 6 || sceneIdx === 7}
        localFrame={sceneIdx === 0 ? localFrame : 200}
        keyDropSpring={keyDropSpring}
      />
      <Scene2Formula3D visible={sceneIdx === 1} localFrame={localFrame} />
      <Scene3Valuations3D visible={sceneIdx === 2} localFrame={localFrame} />
      <Scene4DebtDeduction3D visible={sceneIdx === 3} localFrame={localFrame} frame={frame} />
      <Scene5SalgskostAndSplit3D visible={sceneIdx === 4} localFrame={localFrame} frame={frame} />
      <Scene6DokumentavgiftDossier3D visible={sceneIdx === 5} localFrame={localFrame} />

      <TitaniumPhone3D
        position={phoneTransform.pos}
        rotation={phoneTransform.rot}
        scale={0.76}
        uiProgress={phoneUiProgress}
        visible={phoneVisible}
        drawScreen={drawSamlivsbruddPhoneScreen}
      />

      <TaxPostProcessing
        frame={frame}
        focusDistance={pose.focusDist}
        focusRange={pose.focusRange}
        bokehScale={pose.bokehScale}
        bloomIntensity={sceneIdx === 6 ? 0.35 : 0.48}
        multisampling={4}
      />
    </>
  );
};
