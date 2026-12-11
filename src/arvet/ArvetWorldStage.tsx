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
  Scene1FamilyHomeAndKey3D,
  Scene2LegalRules3D,
  Scene3DocFeeGraph3D,
  Scene4EtakstDossier3D,
  Scene5HeirSplit3D,
} from "./Arvet3DAssets";
import { ArvetPhone3D } from "./ArvetPhone3D";

// Initialize LTC lookup tables once for physical RectAreaLight softboxes (threejs-lighting)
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

/**
 * Baked Architectural Studio IBL Softbox Rig + Calibrated Environment Intensity (threejs-lighting).
 */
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

/**
 * Physical Studio Softboxes (RectAreaLight) + Candela Rim SpotLight + Crisp Tightened Sun Shadows.
 */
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

      {/* Warm Key Softbox (Right-Front) & Cool Scandinavian Fill Softbox (Left) */}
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

      {/* Crisp Physical Rim SpotLight (Candela with inverse-square decay=2) */}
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

      {/* Main Sunlight Key with Tightened Architectural Shadow Frustum */}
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

export interface ArvetWorldStageProps {
  frame: number;
  fps: number;
  timeline: TimelineData;
}

/**
 * Unified 7-Scene High-Detail Daylight Architectural Stage
 * with telephoto architectural framing, physical studio softboxes, and zero idle wobble.
 */
export const ArvetWorldStage: React.FC<ArvetWorldStageProps> = ({ frame, fps, timeline }) => {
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
    // SCENE 1: Foreldrehjem + sculpted brass key with progressive cinema push (fov 41 -> 38)
    const t = interpolate(localFrame, [0, dur], [0, 1], {
      easing: EASE_IN_OUT,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const curFov = 41 - 3 * t;
    pose = {
      pos: lerp3([3.4, 10.6, 29.8], [1.2, 8.2, 27.6], t),
      lookAt: lerp3([-0.15, 2.25, 0.25], [0.15, 2.1, 0.55], t),
      fov: curFov,
      focusDist: 28.5 - t * 2.2,
      focusRange: 24,
      bokehScale: 0.65,
    };
  } else if (sceneIdx === 1) {
    // SCENE 2: Legal lectern + 3 check-monoliths, steady leftward tracking (fov 39)
    const t = interpolate(localFrame, [0, dur], [0, 1], {
      easing: EASE_IN_OUT,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    pose = {
      pos: lerp3([-2.6, 9.2, 28.4], [1.9, 8.2, 27.4], t),
      lookAt: lerp3([0.1, 2.65, 0.3], [0.6, 2.5, 0.3], t),
      fov: 39,
      focusDist: 27.8,
      focusRange: 22,
      bokehScale: 0.65,
    };
  } else if (sceneIdx === 2) {
    // SCENE 3: Architectural elevation telephoto (fov 35 -> zero column perspective distortion!)
    const t = interpolate(localFrame, [0, dur], [0, 1], {
      easing: EASE_IN_OUT,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    pose = {
      pos: lerp3([-2.0, 7.6, 33.4], [1.6, 6.8, 31.6], t),
      lookAt: [0, 3.15, -0.2],
      fov: 35,
      focusDist: 32.0,
      focusRange: 24,
      bokehScale: 0.6,
    };
  } else if (sceneIdx === 3) {
    // SCENE 4: Macro tabletop lens (fov 37) onto E-takst dossier + crisp same-frame stamp recoil
    const t = interpolate(localFrame, [0, dur], [0, 1], {
      easing: EASE_OUT,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const stampHit = Math.round(dur * 0.40);
    const impactShake =
      localFrame >= stampHit && localFrame <= stampHit + 14
        ? Math.sin((localFrame - stampHit) * 2.1) * Math.exp(-(localFrame - stampHit) * 0.26) * 0.24
        : 0;
    const p = lerp3([-1.6, 10.6, 24.4], [0.2, 8.8, 21.8], t);
    p[1] += impactShake;
    pose = {
      pos: p,
      lookAt: lerp3([0.0, 3.15, 0.0], [0.18, 2.95, 0.0], t),
      fov: 37,
      focusDist: 23.0 - t * 2.0,
      focusRange: 18,
      bokehScale: 0.75,
    };
  } else if (sceneIdx === 4) {
    // SCENE 5: Telephoto architectural frame (fov 35) for 3 fluted oak heir pillars
    const t = interpolate(localFrame, [0, dur], [0, 1], {
      easing: EASE_IN_OUT,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    pose = {
      pos: lerp3([0.6, 8.2, 31.6], [0.0, 7.0, 32.6], t),
      lookAt: lerp3([0, 3.3, 0], [0, 2.4, 0], t),
      fov: 35,
      focusDist: 32.0,
      focusRange: 24,
      bokehScale: 0.65,
    };
  } else if (sceneIdx === 5) {
    // SCENE 6: Portrait hero lens (fov 36) + creamy DepthOfField bokeh (4.5) behind 3D smartphone
    const t = interpolate(localFrame, [0, dur], [0, 1], {
      easing: EASE_IN_OUT,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    pose = {
      pos: lerp3([3.6, 6.8, 23.8], [1.4, 6.2, 22.4], t),
      lookAt: [-0.8, 2.6, -0.4],
      fov: 36,
      focusDist: 10.6,
      focusRange: 2.6,
      bokehScale: 4.5,
    };
  } else {
    // SCENE 7: Smooth reverse pullback behind Inverse-Zoom End Card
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

  // Per-scene deterministic motion drivers (zero idle sine wobble)
  const keyDropSpring =
    sceneIdx === 0
      ? spring({
          frame: Math.max(0, localFrame - 8),
          fps,
          config: { damping: 14, stiffness: 160, mass: 0.9 },
        })
      : 1;
  const alertPulse =
    sceneIdx === 0
      ? interpolate(localFrame, [Math.round(dur * 0.56), Math.round(dur * 0.68)], [0, 1], {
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

    const dist = 10.6; // matched to fov 36 so phone fills portrait center cleanly!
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

      <Scene1FamilyHomeAndKey3D
        visible={sceneIdx === 0 || sceneIdx === 5 || sceneIdx === 6}
        keyDropSpring={sceneIdx === 0 ? keyDropSpring : 1}
        alertPulse={alertPulse}
        frame={frame}
      />

      <Scene2LegalRules3D
        visible={sceneIdx === 1}
        localFrame={localFrame}
        durationFrames={dur}
        frame={frame}
      />

      <Scene3DocFeeGraph3D
        visible={sceneIdx === 2}
        localFrame={localFrame}
        durationFrames={dur}
        frame={frame}
      />

      <Scene4EtakstDossier3D
        visible={sceneIdx === 3}
        localFrame={localFrame}
        durationFrames={dur}
        frame={frame}
      />

      <Scene5HeirSplit3D
        visible={sceneIdx === 4}
        localFrame={localFrame}
        durationFrames={dur}
        frame={frame}
      />

      <ArvetPhone3D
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
        bloomIntensity={sceneIdx === 5 ? 0.35 : 0.48}
        multisampling={4}
      />
    </>
  );
};
