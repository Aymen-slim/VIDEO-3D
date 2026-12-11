import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { Easing, interpolate, spring } from "remotion";
import { TimelineData } from "../theme";
import { SITE_PALETTE } from "./taxTheme";
import {
  DaylightStudioStage,
  HookTaxScene3D,
  TimelineBridge24M,
  TaxMathComparison3D,
  NorwegianCabinScene3D,
} from "./Tax3DAssets";
import { TaxPhone3D } from "./TaxPhone3D";
import { TaxPostProcessing } from "./TaxPostProcessing";

const EASE_OUT = Easing.bezier(0.16, 1, 0.3, 1);
const EASE_IN_OUT = Easing.bezier(0.65, 0, 0.35, 1);

interface CamPose {
  pos: [number, number, number];
  lookAt: [number, number, number];
  fov: number;
  focusDist: number;
  focusRange: number;
  bokehScale: number;
}

function lerp3(
  a: [number, number, number],
  b: [number, number, number],
  t: number
): [number, number, number] {
  const u = Math.max(0, Math.min(1, t));
  return [
    a[0] + (b[0] - a[0]) * u,
    a[1] + (b[1] - a[1]) * u,
    a[2] + (b[2] - a[2]) * u,
  ];
}

const SyncCamera: React.FC<{ pose: CamPose }> = ({ pose }) => {
  const { camera } = useThree();
  const cam = camera as THREE.PerspectiveCamera;
  cam.position.set(pose.pos[0], pose.pos[1], pose.pos[2]);
  cam.lookAt(pose.lookAt[0], pose.lookAt[1], pose.lookAt[2]);
  if (Math.abs(cam.fov - pose.fov) > 0.01) {
    cam.fov = pose.fov;
    cam.updateProjectionMatrix();
  }
  return null;
};

/**
 * Cinema4D / Octane Architectural Studio IBL Softbox Rig.
 * Baked ONCE at startup (`frames={1}`, `resolution={256}` -> ZERO per-frame GPU overhead!)
 * Gives brushed brass, glass columns, titanium smartphone, roof tiles, and terrazzo realistic highlights.
 */
const StudioIBL: React.FC = () => (
  <Environment resolution={256} frames={1}>
    {/* Large Overhead Daylight Architectural Softbox */}
    <Lightformer
      form="rect"
      intensity={2.2}
      color="#FFFDF8"
      scale={[24, 14, 1]}
      position={[0, 14, 4]}
      rotation={[Math.PI / 2, 0, 0]}
    />
    {/* Warm Nordic Afternoon Key Strip (Right-Front) */}
    <Lightformer
      form="rect"
      intensity={2.4}
      color="#FFF3DF"
      scale={[10, 12, 1]}
      position={[14, 6, 10]}
      target={[0, 2, 0]}
    />
    {/* Cool Scandinavian Sage Sky Bounce Fill (Left) */}
    <Lightformer
      form="rect"
      intensity={1.5}
      color="#E4EFE8"
      scale={[14, 10, 1]}
      position={[-14, 7, 4]}
      target={[0, 2, 0]}
    />
    {/* Rim Backlight Strip for Crisp Silhouettes & Glass Speculars */}
    <Lightformer
      form="ring"
      intensity={1.8}
      color="#FFFFFF"
      scale={10}
      position={[0, 8, -14]}
      target={[0, 2, 0]}
    />
  </Environment>
);

export interface TaxWorldStageProps {
  frame: number;
  fps: number;
  timeline: TimelineData;
}

/**
 * Unified 7-Scene High-Detail Scandinavian Architectural Editorial 3D Stage
 * for "22 %-fellen: Budaksept-datoen" (100% VurderBoligen.no palette).
 */
export const TaxWorldStage: React.FC<TaxWorldStageProps> = ({ frame, fps, timeline }) => {
  let sceneIdx = 0;
  for (let i = 0; i < timeline.scenes.length; i++) {
    if (frame >= timeline.scenes[i].startFrame) {
      sceneIdx = i;
    }
  }
  const activeScene = timeline.scenes[sceneIdx];
  const localFrame = frame - activeScene.startFrame;
  const dur = activeScene.durationFrames;

  let pose: CamPose = {
    pos: [2, 8, 25],
    lookAt: [0.4, 2.6, 0],
    fov: 46,
    focusDist: 25,
    focusRange: 20,
    bokehScale: 0.7,
  };

  if (sceneIdx === 0) {
    // SCENE 1: Sunlit architectural estate + high-res MAI 2026 calendar + brass-framed 22% equity slice
    const t = interpolate(localFrame, [0, dur], [0, 1], {
      easing: EASE_IN_OUT,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    pose = {
      pos: lerp3([3.4, 10.2, 28.8], [1.0, 8.0, 25.0], t),
      lookAt: lerp3([0.4, 2.7, -0.3], [0.6, 2.9, -0.4], t),
      fov: 46,
      focusDist: 26.5 - t * 3.0,
      focusRange: 24,
      bokehScale: 0.65,
    };
  } else if (sceneIdx === 1) {
    // SCENE 2: Sweeping showcase pan across the 24-month printed MND 1..24 architectural timeline bridge
    const t = interpolate(localFrame, [0, dur], [0, 1], {
      easing: EASE_IN_OUT,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    pose = {
      pos: lerp3([-7.2, 12.2, 24.5], [4.6, 10.8, 23.0], t),
      lookAt: lerp3([-0.4, 1.5, 0.2], [0.6, 1.5, 0.4], t),
      fov: 46,
      focusDist: 24,
      focusRange: 22,
      bokehScale: 0.65,
    };
  } else if (sceneIdx === 2) {
    // SCENE 3: Dramatic angled push-in onto OVERTAKELSE glass gate & slamming engraved BUDAKSEPT monolith!
    const t = interpolate(localFrame, [0, dur], [0, 1], {
      easing: EASE_OUT,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const impactShake =
      localFrame >= 112 && localFrame <= 128
        ? Math.sin((localFrame - 112) * 1.9) * Math.exp(-(localFrame - 112) * 0.22) * 0.26
        : 0;
    // Slight left offset so we clearly read the engraved "BUDAKSEPT" face on the monolith!
    const p = lerp3([1.8, 10.2, 21.8], [0.4, 8.0, 17.5], t);
    p[1] += impactShake;
    pose = {
      pos: p,
      lookAt: lerp3([2.4, 2.1, 0.9], [3.6, 2.2, 1.0], t),
      fov: 45,
      focusDist: 19.0 - t * 2.5,
      focusRange: 16,
      bokehScale: 0.85,
    };
  } else if (sceneIdx === 3) {
    // SCENE 4: Cinema4D 3D Architectural Financial Graph (Backplane + Fluted Towers + Engraved Plaques)
    const t = interpolate(localFrame, [0, dur], [0, 1], {
      easing: EASE_IN_OUT,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    pose = {
      pos: lerp3([-1.4, 7.6, 27.6], [1.4, 6.8, 25.4], t),
      lookAt: [0, 3.8, 0.0],
      fov: 46,
      focusDist: 26.2,
      focusRange: 22,
      bokehScale: 0.65,
    };
  } else if (sceneIdx === 4) {
    // SCENE 5: Sunlit Alpine Norwegian Hytte on Granite Outcrop + 8 Printed ÅR 1..8 Monoliths
    const t = interpolate(localFrame, [0, dur], [0, 1], {
      easing: EASE_IN_OUT,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    pose = {
      pos: lerp3([-4.2, 9.6, 27.6], [2.8, 8.2, 25.0], t),
      lookAt: [0, 2.4, 0.2],
      fov: 46,
      focusDist: 26,
      focusRange: 24,
      bokehScale: 0.65,
    };
  } else if (sceneIdx === 5) {
    // SCENE 6: Brushed Slate-Pine 3D Smartphone gleams in foreground over sunlit landscaped estate bokeh!
    const t = interpolate(localFrame, [0, dur], [0, 1], {
      easing: EASE_IN_OUT,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    pose = {
      pos: lerp3([3.6, 6.6, 21.8], [1.6, 6.0, 20.4], t),
      lookAt: [-0.8, 2.7, -0.5],
      fov: 42,
      focusDist: 9.0,
      focusRange: 3.0,
      bokehScale: 4.0,
    };
  } else {
    // SCENE 7: Smooth pull-back across the sunlit architectural estate into clean editorial End Card
    const t = interpolate(localFrame, [0, dur], [0, 1], {
      easing: EASE_OUT,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    pose = {
      pos: lerp3([2.0, 8.8, 24.0], [0.0, 16.5, 31.0], t),
      lookAt: [0, 2.3, 0],
      fov: 45,
      focusDist: 28,
      focusRange: 22,
      bokehScale: 1.4 + t * 1.4,
    };
  }

  // --- PER-SCENE ANIMATION DRIVERS ---
  const hookSlam =
    sceneIdx === 0
      ? spring({
          frame: Math.max(0, localFrame - 10),
          fps,
          config: { damping: 14, stiffness: 170, mass: 0.9 },
        })
      : 1;
  const hookSlice =
    sceneIdx === 0
      ? interpolate(localFrame, [70, 155], [0, 1], {
          easing: EASE_OUT,
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;

  const rulePop =
    sceneIdx === 1
      ? interpolate(localFrame, [28, 195], [0, 1], {
          easing: EASE_OUT,
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : sceneIdx === 2
      ? 1
      : 0;

  const budakseptDrop =
    sceneIdx === 2
      ? spring({
          frame: Math.max(0, localFrame - 108),
          fps,
          config: { damping: 13, stiffness: 210, mass: 0.85 },
        })
      : 0;

  const mathRise =
    sceneIdx === 3
      ? spring({
          frame: Math.max(0, localFrame - 8),
          fps,
          config: { damping: 17, stiffness: 140, mass: 0.9 },
        })
      : 0;
  const mathSlice =
    sceneIdx === 3
      ? interpolate(localFrame, [78, 185], [0, 1], {
          easing: EASE_OUT,
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;

  const cabinSpin =
    sceneIdx === 4
      ? spring({
          frame: localFrame,
          fps,
          config: { damping: 16, stiffness: 120, mass: 0.95 },
        })
      : 0;
  const cabinYears =
    sceneIdx === 4
      ? interpolate(localFrame, [38, 175], [0, 1], {
          easing: EASE_OUT,
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;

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

  const phoneTransform = useMemo(() => {
    const cPos = new THREE.Vector3(...pose.pos);
    const cTarget = new THREE.Vector3(...pose.lookAt);
    const forward = cTarget.clone().sub(cPos).normalize();
    const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();
    const up = new THREE.Vector3().crossVectors(right, forward).normalize();

    const dist = 9.0;
    const riseOffsetY = (1 - phoneRise) * -5.4 - 0.34;
    const floatY = Math.sin(frame * 0.045) * 0.06;
    const pPos = cPos
      .clone()
      .addScaledVector(forward, dist)
      .addScaledVector(up, riseOffsetY + floatY);

    const baseYaw = Math.atan2(cPos.x - pPos.x, cPos.z - pPos.z);
    const sweep = interpolate(localFrame, [0, Math.max(1, dur)], [0.24, -0.14], {
      easing: EASE_IN_OUT,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    return {
      pos: [pPos.x, pPos.y, pPos.z] as [number, number, number],
      rot: [0.05, baseYaw + sweep, -0.02] as [number, number, number],
    };
  }, [pose.pos, pose.lookAt, phoneRise, frame, localFrame, dur]);

  return (
    <>
      <color attach="background" args={[SITE_PALETTE.sageLight]} />
      <fog attach="fog" args={[SITE_PALETTE.sageLight, 44, 138]} />

      <SyncCamera pose={pose} />

      {/* STUDIO IBL SOFTBOX ENVIRONMENT (BAKED ONCE -> OCTANE-QUALITY REFLECTIONS!) */}
      <StudioIBL />

      {/* SCANDINAVIAN GOLDEN-DAYLIGHT ARCHITECTURAL LIGHTING */}
      <ambientLight intensity={0.45} color="#FFFFFF" />
      <hemisphereLight args={["#FFFFFF", SITE_PALETTE.sageMid, 0.72]} />
      <directionalLight
        position={[18, 28, 22]}
        intensity={1.9}
        color="#FFF8EC"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-22}
        shadow-camera-right={22}
        shadow-camera-top={22}
        shadow-camera-bottom={-22}
        shadow-camera-near={4}
        shadow-camera-far={95}
        shadow-bias={-0.0004}
        shadow-normalBias={0.04}
      />
      <directionalLight position={[-18, 16, -14]} intensity={0.55} color="#DFECE5" />

      {/* 1. MUSEUM TERRAZZO, NORDIC OAK & BRASS GALLERY PLINTH */}
      <DaylightStudioStage />

      {/* 2. SCENE 1 (+ SCENE 6 BOKEH & SCENE 7 PULLBACK): LANDSCAPED ESTATE + MAI 2026 CALENDAR + 22% SLICE */}
      <HookTaxScene3D
        visible={sceneIdx === 0 || sceneIdx === 5 || sceneIdx === 6}
        slamSpring={sceneIdx === 0 ? hookSlam : 1}
        sliceProgress={sceneIdx === 0 ? hookSlice : sceneIdx === 6 ? 0.85 : 0.45}
        frame={frame}
      />

      {/* 3. SCENES 2 & 3: 24-MONTH PRINTED BRIDGE + GLASS OVERTAKELSE + ENGRAVED BUDAKSEPT MONOLITH */}
      <TimelineBridge24M
        visible={sceneIdx === 1 || sceneIdx === 2}
        rulePopProgress={rulePop}
        isTrapScene={sceneIdx === 2}
        budakseptDrop={budakseptDrop}
        frame={frame}
      />

      {/* 4. SCENE 4: CINEMA4D FLUTED 3D FINANCIAL GRAPH + GRADUATED NOK BACKPLANE + PLAQUES */}
      <TaxMathComparison3D
        visible={sceneIdx === 3}
        riseProgress={mathRise}
        sliceProgress={mathSlice}
        frame={frame}
      />

      {/* 5. SCENE 5: ARCHITECTURAL ALPINE NORWEGIAN HYTTE + GRANITE SVABERG + PRINTED ÅR 1..8 RAIL */}
      <NorwegianCabinScene3D
        visible={sceneIdx === 4}
        spinSpring={cabinSpin}
        yearsProgress={cabinYears}
        frame={frame}
      />

      {/* 6. SCENE 6: BRUSHED SLATE-PINE 3D SMARTPHONE WITH REAL VURDERBOLIGEN.NO UI */}
      <TaxPhone3D
        position={phoneTransform.pos}
        rotation={phoneTransform.rot}
        scale={0.78}
        uiProgress={phoneUiProgress}
        visible={phoneVisible}
      />

      {/* 7. DAYLIGHT EDITORIAL POST-PROCESSING (ZERO PER-FRAME SHADER REBUILDS) */}
      <TaxPostProcessing
        frame={frame}
        focusDistance={pose.focusDist}
        focusRange={pose.focusRange}
        bokehScale={pose.bokehScale}
        bloomIntensity={sceneIdx === 5 ? 0.35 : 0.62}
      />
    </>
  );
};
