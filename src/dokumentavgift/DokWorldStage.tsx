import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RectAreaLightUniformsLib } from "three/addons/lights/RectAreaLightUniformsLib.js";
import { useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { Easing, interpolate, spring } from "remotion";
import { TimelineData } from "../theme";
import { SITE_PALETTE } from "../tax/taxTheme";
import { DaylightStudioStage } from "../tax/Tax3DAssets";
import { TaxPostProcessing } from "../tax/TaxPostProcessing";
import {
  Scene1TwoHomesContrast3D,
  Scene2StampReveal3D,
  Scene3SelveierFormula3D,
  Scene4StackedTotal3D,
  Scene5BorettslagZero3D,
  Scene6MaxBidErosion3D,
} from "./Dok3DAssets";
import { DokPhone3D } from "./DokPhone3D";

// Initialize LTC lookup tables once for physical RectAreaLight softboxes
RectAreaLightUniformsLib.init();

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

const StudioIBL: React.FC = () => {
  const { scene } = useThree();
  useLayoutEffect(() => {
    scene.environmentIntensity = 0.82;
  }, [scene]);

  return (
    <Environment resolution={256} frames={1}>
      <Lightformer
        form="rect"
        intensity={2.0}
        color="#FFFDF8"
        scale={[24, 14, 1]}
        position={[0, 14, 4]}
        rotation={[Math.PI / 2, 0, 0]}
      />
      <Lightformer
        form="rect"
        intensity={2.3}
        color="#FFF3DF"
        scale={[10, 12, 1]}
        position={[14, 6, 10]}
        target={[0, 2, 0]}
      />
      <Lightformer
        form="rect"
        intensity={1.45}
        color="#E4EFE8"
        scale={[14, 10, 1]}
        position={[-14, 7, 4]}
        target={[0, 2, 0]}
      />
      <Lightformer
        form="ring"
        intensity={1.7}
        color="#FFFFFF"
        scale={10}
        position={[0, 8, -14]}
        target={[0, 2, 0]}
      />
    </Environment>
  );
};

const StudioLights: React.FC = () => {
  const keySoftboxRef = useRef<THREE.RectAreaLight>(null);
  const fillSoftboxRef = useRef<THREE.RectAreaLight>(null);
  const spotTarget = useMemo(() => new THREE.Object3D(), []);

  useLayoutEffect(() => {
    keySoftboxRef.current?.lookAt(0, 2.4, 0);
    fillSoftboxRef.current?.lookAt(0, 2.4, 0);
  }, []);

  return (
    <>
      <primitive object={spotTarget} position={[0, 2.2, 0]} />
      <ambientLight intensity={0.34} color="#FFFFFF" />
      <hemisphereLight args={["#FFFFFF", SITE_PALETTE.sageMid, 0.58]} />

      <rectAreaLight
        ref={keySoftboxRef}
        color="#FFF3DC"
        intensity={3.2}
        width={11}
        height={9}
        position={[11, 8, 9]}
      />
      <rectAreaLight
        ref={fillSoftboxRef}
        color="#DCECE3"
        intensity={1.9}
        width={13}
        height={8}
        position={[-12, 7, 6]}
      />

      <spotLight
        color="#FFFDF8"
        intensity={180}
        distance={34}
        angle={0.56}
        penumbra={0.78}
        decay={2}
        position={[-3, 14, -10]}
        target={spotTarget}
      />

      <directionalLight
        position={[16, 26, 20]}
        intensity={1.75}
        color="#FFF8EC"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-radius={2.6}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
        shadow-camera-near={4}
        shadow-camera-far={72}
        shadow-bias={-0.00015}
        shadow-normalBias={0.022}
      />
    </>
  );
};

export interface DokWorldStageProps {
  frame: number;
  fps: number;
  timeline: TimelineData;
}

/**
 * Unified 8-Scene High-Detail Daylight Architectural Stage for Dokumentavgift38s
 */
export const DokWorldStage: React.FC<DokWorldStageProps> = ({ frame, fps, timeline }) => {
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
    pos: [2, 8, 28],
    lookAt: [0, 2.2, 0],
    fov: 38,
    focusDist: 28,
    focusRange: 22,
    bokehScale: 0.65,
  };

  if (sceneIdx === 0) {
    // SCENE 1: Split Selveier (125k) vs Borettslag (0 kr) street diorama
    const t = interpolate(localFrame, [0, dur], [0, 1], {
      easing: EASE_IN_OUT,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    pose = {
      pos: lerp3([3.0, 10.4, 30.2], [0.8, 8.6, 28.2], t),
      lookAt: lerp3([-0.2, 2.2, 0.2], [0.2, 2.1, 0.4], t),
      fov: 41 - 3 * t,
      focusDist: 29.0 - t * 1.8,
      focusRange: 24,
      bokehScale: 0.65,
    };
  } else if (sceneIdx === 1) {
    // SCENE 2: Skjøte dossier + brass stamp recoil at frame 56
    const t = interpolate(localFrame, [0, dur], [0, 1], {
      easing: EASE_OUT,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const stampHit = 56;
    const impactShake =
      localFrame >= stampHit && localFrame <= stampHit + 14
        ? Math.sin((localFrame - stampHit) * 2.1) * Math.exp(-(localFrame - stampHit) * 0.26) * 0.24
        : 0;
    const p = lerp3([-1.2, 10.2, 24.0], [0.2, 8.8, 22.0], t);
    p[1] += impactShake;
    pose = {
      pos: p,
      lookAt: lerp3([0.0, 3.1, 0.0], [0.15, 2.95, 0.0], t),
      fov: 37,
      focusDist: 23.0 - t * 1.8,
      focusRange: 18,
      bokehScale: 0.75,
    };
  } else if (sceneIdx === 2) {
    // SCENE 3: Selveier 5M × 2,5 % = 125 000 kr formula elevation
    const t = interpolate(localFrame, [0, dur], [0, 1], {
      easing: EASE_IN_OUT,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    pose = {
      pos: lerp3([-2.2, 8.6, 33.0], [1.2, 7.8, 31.2], t),
      lookAt: [0, 3.1, -0.2],
      fov: 36,
      focusDist: 31.8,
      focusRange: 24,
      bokehScale: 0.65,
    };
  } else if (sceneIdx === 3) {
    // SCENE 4: +125 000 kr terracotta block slamming on top of 5M monolith
    const t = interpolate(localFrame, [0, dur], [0, 1], {
      easing: EASE_IN_OUT,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const impactHit = 82;
    const slamShake =
      localFrame >= impactHit && localFrame <= impactHit + 12
        ? Math.sin((localFrame - impactHit) * 2.2) * Math.exp(-(localFrame - impactHit) * 0.28) * 0.2
        : 0;
    const p = lerp3([1.8, 7.6, 32.0], [-0.8, 8.2, 31.2], t);
    p[1] += slamShake;
    pose = {
      pos: p,
      lookAt: [0, 3.1, 0.1],
      fov: 35,
      focusDist: 31.5,
      focusRange: 24,
      bokehScale: 0.6,
    };
  } else if (sceneIdx === 4) {
    // SCENE 5: 125 000 kr Selveier column vs 0 kr Borettslag wafer
    const t = interpolate(localFrame, [0, dur], [0, 1], {
      easing: EASE_IN_OUT,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    pose = {
      pos: lerp3([-2.0, 7.6, 34.8], [1.5, 7.0, 33.2], t),
      lookAt: [0, 3.25, -0.2],
      fov: 35,
      focusDist: 33.6,
      focusRange: 24,
      bokehScale: 0.6,
    };
  } else if (sceneIdx === 5) {
    // SCENE 6: Buyer max-bid beam sliced by laser
    const t = interpolate(localFrame, [0, dur], [0, 1], {
      easing: EASE_IN_OUT,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    pose = {
      pos: lerp3([-1.4, 8.8, 33.4], [0.6, 7.6, 31.2], t),
      lookAt: [0.15, 2.95, -0.15],
      fov: 36,
      focusDist: 31.5,
      focusRange: 24,
      bokehScale: 0.65,
    };
  } else if (sceneIdx === 6) {
    // SCENE 7: Portrait hero lens (fov 36) + creamy DepthOfField bokeh (4.5) behind 3D smartphone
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
    // SCENE 8: Smooth reverse pullback behind Inverse-Zoom End Card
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

  const phoneTransform = useMemo(() => {
    const cPos = new THREE.Vector3(...pose.pos);
    const cTarget = new THREE.Vector3(...pose.lookAt);
    const forward = cTarget.clone().sub(cPos).normalize();
    const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();
    const up = new THREE.Vector3().crossVectors(right, forward).normalize();

    const dist = 10.6;
    const riseOffsetY = (1 - phoneRise) * -5.4 - 0.34;
    const pPos = cPos
      .clone()
      .addScaledVector(forward, dist)
      .addScaledVector(up, riseOffsetY);

    const baseYaw = Math.atan2(cPos.x - pPos.x, cPos.z - pPos.z);
    const sweep = interpolate(localFrame, [0, Math.max(1, dur)], [0.22, -0.14], {
      easing: EASE_IN_OUT,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    return {
      pos: [pPos.x, pPos.y, pPos.z] as [number, number, number],
      rot: [0.04, baseYaw + sweep, -0.015] as [number, number, number],
    };
  }, [pose.pos, pose.lookAt, phoneRise, localFrame, dur]);

  return (
    <>
      <color attach="background" args={[SITE_PALETTE.sageLight]} />
      <fog attach="fog" args={[SITE_PALETTE.sageLight, 48, 145]} />

      <SyncCamera pose={pose} />
      <StudioIBL />
      <StudioLights />

      <DaylightStudioStage />

      <Scene1TwoHomesContrast3D
        visible={sceneIdx === 0 || sceneIdx === 6 || sceneIdx === 7}
        localFrame={sceneIdx === 0 ? localFrame : 400}
        frame={frame}
      />

      <Scene2StampReveal3D
        visible={sceneIdx === 1}
        localFrame={localFrame}
        durationFrames={dur}
      />

      <Scene3SelveierFormula3D
        visible={sceneIdx === 2}
        localFrame={localFrame}
        frame={frame}
      />

      <Scene4StackedTotal3D
        visible={sceneIdx === 3}
        localFrame={localFrame}
        frame={frame}
      />

      <Scene5BorettslagZero3D
        visible={sceneIdx === 4}
        localFrame={localFrame}
      />

      <Scene6MaxBidErosion3D
        visible={sceneIdx === 5}
        localFrame={localFrame}
        frame={frame}
      />

      <DokPhone3D
        position={phoneTransform.pos}
        rotation={phoneTransform.rot}
        scale={0.78}
        uiProgress={phoneUiProgress}
        visible={phoneVisible}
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
