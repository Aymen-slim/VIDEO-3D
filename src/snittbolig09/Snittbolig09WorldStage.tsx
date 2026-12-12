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
  Scene1SnittboligDiorama3D,
  Scene2RegionalSpread3D,
  Scene3EiendomNorgeYtd3D,
  Scene4Ssb10Year3D,
  Scene5AverageVsYourHome3D,
  Scene6ThreeValueDrivers3D,
} from "./Snittbolig093DAssets";

function drawSnittboligPhoneScreen(ctx: CanvasRenderingContext2D, progress: number) {
  const p = Math.max(0, Math.min(1, progress));
  const d1 = p >= 0.16;
  const d2 = p >= 0.32;
  const d3 = p >= 0.48;
  const showLeadStep = p >= 0.8;

  drawVurderBoligenPhoneHeader(ctx);

  if (!showLeadStep) {
    ctx.textAlign = "left";
    ctx.fillStyle = SITE_PALETTE.pineDeep;
    ctx.font = "700 22px 'Albert Sans', Arial, sans-serif";
    ctx.fillText("BOLIGPRISER · NORGE 2026", 44, 266);

    ctx.fillStyle = SITE_PALETTE.inkBlack;
    ctx.font = "700 40px 'Source Serif 4', Georgia, serif";
    ctx.fillText("Hva er din bolig verdt?", 44, 320);

    ctx.fillStyle = SITE_PALETTE.inkMuted;
    ctx.font = "500 22px 'Albert Sans', Arial, sans-serif";
    ctx.fillText("Landssnittet er 4,86 mill. kr — få lokalt estimat", 44, 360);

    // Market reference strip (3 stat pills)
    const refStats = [
      { lbl: "SNITT NORGE", val: "4,86 mill." },
      { lbl: "EIENDOM NORGE", val: "+2,4 % i år" },
      { lbl: "SSB 10 ÅR", val: "+45,1 %" },
    ];
    const pillW = (PHONE_SCREEN_W - 88 - 20) / 3;
    refStats.forEach((st, idx) => {
      const px = 44 + idx * (pillW + 10);
      drawSharpRect(ctx, px, 388, pillW, 96, SITE_PALETTE.sageLight, SITE_PALETTE.sageMid, 2);
      ctx.textAlign = "center";
      ctx.fillStyle = SITE_PALETTE.pineDeep;
      ctx.font = "700 16px 'IBM Plex Mono', monospace";
      ctx.fillText(st.lbl, px + pillW / 2, 420);
      ctx.fillStyle = SITE_PALETTE.logoForest;
      ctx.font = "800 26px 'Albert Sans', Arial, sans-serif";
      ctx.fillText(st.val, px + pillW / 2, 460);
    });

    // Local valuation drivers container
    drawSharpRect(ctx, 44, 504, PHONE_SCREEN_W - 88, 252, SITE_PALETTE.sageLight, SITE_PALETTE.sageMid, 2.5);
    ctx.textAlign = "left";
    ctx.fillStyle = SITE_PALETTE.inkCharcoal;
    ctx.font = "700 21px 'Albert Sans', Arial, sans-serif";
    ctx.fillText("Lokal verdivurdering tar hensyn til:", 70, 544);

    const drivers = [
      { label: "Beliggenhet (sol, utsikt & nabolag)", active: d1, y: 562 },
      { label: "Standard & teknisk tilstand", active: d2, y: 624 },
      { label: "Lokal etterspørsel i ditt område", active: d3, y: 686 },
    ];
    drivers.forEach((dr) => {
      drawSharpRect(
        ctx,
        70,
        dr.y,
        PHONE_SCREEN_W - 140,
        52,
        SITE_PALETTE.bgWhite,
        dr.active ? SITE_PALETTE.logoEmerald : SITE_PALETTE.borderStrong,
        2.5
      );
      ctx.fillStyle = dr.active ? SITE_PALETTE.logoForest : SITE_PALETTE.inkCharcoal;
      ctx.font = "700 22px 'Albert Sans', Arial, sans-serif";
      ctx.fillText(dr.active ? `✓ ${dr.label}` : dr.label, 90, dr.y + 34);
    });

    // Emerald Result Card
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
    drawSharpRect(ctx, 72, 808, 494, 42, SITE_PALETTE.logoEmerald);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "800 19px 'Albert Sans', Arial, sans-serif";
    ctx.fillText("GRATIS & UFORPLIKTENDE VERDIVURDERING", 86, 836);

    ctx.fillStyle = SITE_PALETTE.logoForest;
    ctx.font = "800 62px 'Albert Sans', Arial, sans-serif";
    ctx.fillText("0 kr · Lokal takst", 72, 924);

    ctx.fillStyle = SITE_PALETTE.inkMuted;
    ctx.font = "600 22px 'Albert Sans', Arial, sans-serif";
    ctx.fillText("Skreddersydd til din adresse, standard og gate", 72, 978);

    ctx.fillStyle = d3 ? SITE_PALETTE.logoForest : SITE_PALETTE.pineDeep;
    ctx.font = "700 21px 'Albert Sans', Arial, sans-serif";
    ctx.fillText(
      d3
        ? "✓ Klar til å motta lokalt estimat på under 60 sek"
        : "Sammenligner lokale salgstall i nabolaget …",
      72,
      1022
    );

    drawPhoneCtaButton(ctx, {
      label: "Få gratis verdivurdering →",
      progress: p,
    });
    drawPhoneTapHand(ctx, { progress: p });
  } else {
    drawKobleTilMeglerStep5(ctx, {
      eyebrow: "STEG 5 AV 5 · VERDIVURDERING",
      headline: "Få gratis verdivurdering",
      sampleName: "Anders Bakken",
      bullets: [
        "Sammenlign 1–3 lokale verdivurderinger",
        "Tilpasset beliggenhet, standard & marked",
        "0 kr · Under 60 sek · Vi spør aldri om e-post",
      ],
    });
  }

  drawHomeIndicator(ctx);
}

export interface Snittbolig09WorldStageProps {
  frame: number;
  fps: number;
  timeline: TimelineData;
}

export const Snittbolig09WorldStage: React.FC<Snittbolig09WorldStageProps> = ({
  frame,
  fps,
  timeline,
}) => {
  const { sceneIdx, localFrame, durationFrames: dur } = getActiveScene(frame, timeline);

  let pose: CamPose = {
    pos: [3.2, 10.6, 30.2],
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
      pos: lerp3([3.2, 10.6, 30.2], [1.0, 8.4, 27.8], t),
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
    const p = lerp3([-1.8, 8.6, 35.6], [1.2, 7.8, 33.4], t);
    p[1] += dampedImpactRecoil(localFrame, 132, 0.14);
    pose = {
      pos: p,
      lookAt: [0, 2.85, -0.1],
      fov: 36,
      focusDist: 34.2,
      focusRange: 25,
      bokehScale: 0.65,
    };
  } else if (sceneIdx === 2) {
    const t = interpolate(localFrame, [0, dur], [0, 1], {
      easing: EASE_IN_OUT,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const p = lerp3([-1.6, 8.4, 35.0], [1.2, 7.6, 32.8], t);
    p[1] += dampedImpactRecoil(localFrame, 285, 0.14);
    pose = {
      pos: p,
      lookAt: [0, 2.85, 0.05],
      fov: 36,
      focusDist: 33.5,
      focusRange: 25,
      bokehScale: 0.65,
    };
  } else if (sceneIdx === 3) {
    const t = interpolate(localFrame, [0, dur], [0, 1], {
      easing: EASE_IN_OUT,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const p = lerp3([-2.0, 8.6, 36.2], [1.4, 7.8, 33.6], t);
    p[1] += dampedImpactRecoil(localFrame, 285, 0.16);
    pose = {
      pos: p,
      lookAt: [0, 2.9, 0.05],
      fov: 36,
      focusDist: 34.5,
      focusRange: 25,
      bokehScale: 0.65,
    };
  } else if (sceneIdx === 4) {
    const t = interpolate(localFrame, [0, dur], [0, 1], {
      easing: EASE_IN_OUT,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    pose = {
      pos: lerp3([-1.4, 8.4, 34.4], [1.4, 7.6, 32.2], t),
      lookAt: [0.1, 2.85, 0.05],
      fov: 36,
      focusDist: 33.0,
      focusRange: 24,
      bokehScale: 0.65,
    };
  } else if (sceneIdx === 5) {
    const t = interpolate(localFrame, [0, dur], [0, 1], {
      easing: EASE_IN_OUT,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const p = lerp3([-1.6, 8.6, 35.0], [1.0, 7.8, 32.8], t);
    p[1] += dampedImpactRecoil(localFrame, 224, 0.16);
    pose = {
      pos: p,
      lookAt: [0, 2.85, 0.0],
      fov: 36,
      focusDist: 33.6,
      focusRange: 25,
      bokehScale: 0.65,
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
          frame: Math.max(0, localFrame - 148),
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
    ? interpolate(localFrame, [18, dur - 18], [0, 1], {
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

      <Scene1SnittboligDiorama3D
        visible={sceneIdx === 0 || sceneIdx === 6 || sceneIdx === 7}
        localFrame={sceneIdx === 0 ? localFrame : 220}
        keyDropSpring={keyDropSpring}
      />
      <Scene2RegionalSpread3D visible={sceneIdx === 1} localFrame={localFrame} />
      <Scene3EiendomNorgeYtd3D visible={sceneIdx === 2} localFrame={localFrame} />
      <Scene4Ssb10Year3D visible={sceneIdx === 3} localFrame={localFrame} />
      <Scene5AverageVsYourHome3D visible={sceneIdx === 4} localFrame={localFrame} frame={frame} />
      <Scene6ThreeValueDrivers3D visible={sceneIdx === 5} localFrame={localFrame} />

      <TitaniumPhone3D
        position={phoneTransform.pos}
        rotation={phoneTransform.rot}
        scale={0.76}
        uiProgress={phoneUiProgress}
        visible={phoneVisible}
        drawScreen={drawSnittboligPhoneScreen}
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
