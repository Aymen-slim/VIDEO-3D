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
  MellomHookScene3D,
  MellomMonthsScene3D,
  MellomMonthlyScene3D,
  MellomStressScene3D,
  MellomStructureScene3D,
} from "./Mellom3DAssets";
import { Mellom66Phone3D } from "./Mellom66Phone3D";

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
      <ambientLight intensity={0.26} color="#FFFFFF" />
      <hemisphereLight args={["#FFFFFF", SITE_PALETTE.sageMid, 0.48]} />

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
        intensity={1.9}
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

export interface MellomWorldStageProps {
  frame: number;
  fps: number;
  timeline: TimelineData;
}

/**
 * Unified 7-Scene Daylight Architectural Stage for Mellomfinansiering66s
 * (telephoto framing fov 35–41°, physical softboxes, zero idle wobble).
 */
export const MellomWorldStage: React.FC<MellomWorldStageProps> = ({ frame, fps, timeline }) => {
  let sceneIdx = 0;
  for (let i = 0; i < timeline.scenes.length; i++) {
    if (frame >= timeline.scenes[i].startFrame) {
      sceneIdx = i;
    }
  }
  const activeScene = timeline.scenes[sceneIdx];
  const localFrame = frame - activeScene.startFrame;
  const dur = activeScene.durationFrames;

  // Camera moves only during each screen's action window, then locks off for
  // the settled hold. Phase-"a" screens play a choreography slice spread over
  // the whole screen (0.9); the phone dive (idx 9) is one continuous move (1).
  const CAMERA_ACTION_END = [0.55, 0.9, 0.75, 0.9, 0.75, 0.9, 0.75, 0.95, 0.5, 1, 0.5];

  let pose: CamPose = {
    pos: [2, 8, 28],
    lookAt: [0, 2.2, 0],
    fov: 38,
    focusDist: 28,
    focusRange: 22,
    bokehScale: 0.65,
  };

  if (sceneIdx === 0) {
    // SCREEN 1: Twin homes + bridge, gentle cinema push (fov 41 -> 38)
    const t = interpolate(localFrame, [0, Math.max(8, dur * CAMERA_ACTION_END[Math.min(sceneIdx, CAMERA_ACTION_END.length - 1)])], [0, 1], {
      easing: EASE_IN_OUT,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    pose = {
      pos: lerp3([3.4, 10.6, 32.5], [1.4, 8.6, 30.4], t),
      lookAt: lerp3([-0.1, 2.2, 0.2], [0.1, 2.05, 0.4], t),
      fov: 41 - 3 * t,
      focusDist: 28.5 - t * 2.2,
      focusRange: 34,
      bokehScale: 0.32,
    };
  } else if (sceneIdx === 1) {
    // SCREEN 2: Boligverdi — wide establishing frame on the 6,2 mill. home (fov 40 -> 38)
    const t = interpolate(localFrame, [0, Math.max(8, dur * CAMERA_ACTION_END[Math.min(sceneIdx, CAMERA_ACTION_END.length - 1)])], [0, 1], {
      easing: EASE_IN_OUT,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    pose = {
      pos: lerp3([-2.4, 9.4, 29.6], [-1.2, 8.4, 26.4], t),
      lookAt: [0, 2.8, 0],
      fov: 40 - 2 * t,
      focusDist: 27.5 - t * 1.4,
      focusRange: 34,
      bokehScale: 0.3,
    };
  } else if (sceneIdx === 2) {
    // SCREEN 3: Slice into restlån / bundet egenkapital (fov 39 -> 36)
    const t = interpolate(localFrame, [0, Math.max(8, dur * CAMERA_ACTION_END[Math.min(sceneIdx, CAMERA_ACTION_END.length - 1)])], [0, 1], {
      easing: EASE_IN_OUT,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    pose = {
      pos: lerp3([-1.8, 8.6, 26.5], [-0.4, 7.4, 23.5], t),
      lookAt: [0, 2.8, 0],
      fov: 39 - 3 * t,
      focusDist: 25.5 - t * 2.0,
      focusRange: 32,
      bokehScale: 0.28,
    };
  } else if (sceneIdx === 3) {
    // SCREEN 4: Stacked NOK column builds (fov 36)
    const t = interpolate(localFrame, [0, Math.max(8, dur * CAMERA_ACTION_END[Math.min(sceneIdx, CAMERA_ACTION_END.length - 1)])], [0, 1], {
      easing: EASE_IN_OUT,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    pose = {
      pos: lerp3([-2.2, 7.4, 31.0], [1.2, 6.6, 29.5], t),
      lookAt: [-0.6, 2.9, 0],
      fov: 36,
      focusDist: 30.0,
      focusRange: 36,
      bokehScale: 0.25,
    };
  } else if (sceneIdx === 4) {
    // SCREEN 5: Lift to the 28 369 kr net plaque (fov 37 -> 36)
    const t = interpolate(localFrame, [0, Math.max(8, dur * CAMERA_ACTION_END[Math.min(sceneIdx, CAMERA_ACTION_END.length - 1)])], [0, 1], {
      easing: EASE_IN_OUT,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    pose = {
      pos: lerp3([-2.0, 7.6, 31.0], [0.8, 7.0, 28.6], t),
      lookAt: [-0.6, 3.0, 0],
      fov: 37 - t,
      focusDist: 30.0,
      focusRange: 36,
      bokehScale: 0.26,
    };
  } else if (sceneIdx === 5) {
    // SCREEN 6: 3-month monoliths (fov 37 -> 35.8)
    const t = interpolate(localFrame, [0, Math.max(8, dur * CAMERA_ACTION_END[Math.min(sceneIdx, CAMERA_ACTION_END.length - 1)])], [0, 1], {
      easing: EASE_IN_OUT,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    pose = {
      pos: lerp3([-0.4, 8.4, 30.5], [-0.2, 7.4, 28.2], t),
      lookAt: [0, 2.2, 0],
      fov: 37 - 1.2 * t,
      focusDist: 29.5,
      focusRange: 34,
      bokehScale: 0.28,
    };
  } else if (sceneIdx === 6) {
    // SCREEN 7: Drift to the 6-month surge side (fov 37 -> 35.5)
    const t = interpolate(localFrame, [0, Math.max(8, dur * CAMERA_ACTION_END[Math.min(sceneIdx, CAMERA_ACTION_END.length - 1)])], [0, 1], {
      easing: EASE_IN_OUT,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    pose = {
      pos: lerp3([1.8, 8.2, 29.2], [1.2, 7.0, 26.6], t),
      lookAt: [0.4, 2.4, 0],
      fov: 37 - 1.5 * t,
      focusDist: 28.6 - t * 1.4,
      focusRange: 34,
      bokehScale: 0.28,
    };
  } else if (sceneIdx === 7) {
    // SCREEN 8: Caliper stresstest push (fov 38 -> 36)
    const t = interpolate(localFrame, [0, Math.max(8, dur * CAMERA_ACTION_END[Math.min(sceneIdx, CAMERA_ACTION_END.length - 1)])], [0, 1], {
      easing: EASE_IN_OUT,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    pose = {
      pos: lerp3([2.6, 8.8, 27.0], [0.8, 7.4, 24.5], t),
      lookAt: [0, 2.6, 0],
      fov: 38 - 2 * t,
      focusDist: 26.0 - t * 1.8,
      focusRange: 32,
      bokehScale: 0.3,
    };
  } else if (sceneIdx === 8) {
    // SCREEN 9: E-takst stamp landing, tighter and lower (fov 38 -> 36)
    const t = interpolate(localFrame, [0, Math.max(8, dur * CAMERA_ACTION_END[Math.min(sceneIdx, CAMERA_ACTION_END.length - 1)])], [0, 1], {
      easing: EASE_IN_OUT,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    pose = {
      pos: lerp3([2.4, 8.6, 26.0], [0.9, 7.2, 23.2], t),
      lookAt: [0, 2.8, 0],
      fov: 38 - 2 * t,
      focusDist: 25.0 - t * 1.4,
      focusRange: 30,
      bokehScale: 0.3,
    };
  } else if (sceneIdx === 9) {
    // SCREEN 10: Portrait hero lens (fov 36) + creamy bokeh 4.5 behind smartphone
    const t = interpolate(localFrame, [0, Math.max(8, dur * CAMERA_ACTION_END[Math.min(sceneIdx, CAMERA_ACTION_END.length - 1)])], [0, 1], {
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
    // SCREEN 11: Smooth reverse pullback behind inverse-zoom End Card
    const t = interpolate(localFrame, [0, Math.max(8, dur * CAMERA_ACTION_END[Math.min(sceneIdx, CAMERA_ACTION_END.length - 1)])], [0, 1], {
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

  const phoneVisible = sceneIdx === 9;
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

      <MellomHookScene3D
        visible={sceneIdx === 0 || sceneIdx === 9 || sceneIdx === 10}
        localFrame={sceneIdx === 0 ? localFrame : 10_000}
        durationFrames={dur}
      />
      <MellomStructureScene3D
        visible={sceneIdx === 1 || sceneIdx === 2}
        localFrame={localFrame}
        durationFrames={dur}
        phase={sceneIdx === 1 ? [0, 0.3] : [0.28, 1]}
      />
      <MellomMonthlyScene3D
        visible={sceneIdx === 3 || sceneIdx === 4}
        localFrame={localFrame}
        durationFrames={dur}
        phase={sceneIdx === 3 ? [0, 0.58] : [0.55, 1]}
      />
      <MellomMonthsScene3D
        visible={sceneIdx === 5 || sceneIdx === 6}
        localFrame={localFrame}
        durationFrames={dur}
        fps={fps}
        phase={sceneIdx === 5 ? [0, 0.3] : [0.28, 1]}
      />
      <MellomStressScene3D
        visible={sceneIdx === 7 || sceneIdx === 8}
        localFrame={localFrame}
        durationFrames={dur}
        fps={fps}
        phase={sceneIdx === 7 ? [0, 0.6] : [0.55, 1]}
        part={sceneIdx === 7 ? "a" : "b"}
      />

      <Mellom66Phone3D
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
        bloomIntensity={sceneIdx === 9 ? 0.35 : 0.4}
        multisampling={4}
      />
    </>
  );
};
