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
  OppussingCeilingScene3D,
  OppussingHookScene3D,
  OppussingStackScene3D,
  OppussingValueScene3D,
} from "./Oppussing3DAssets";
import { OppussingPhone3D } from "./OppussingPhone3D";

// Initialize LTC lookup tables once for physical RectAreaLight softboxes
RectAreaLightUniformsLib.init();

const EASE_IN_OUT = Easing.bezier(0.65, 0, 0.35, 1);

// Fraction of each screen where something big is happening (props building,
// plaques/stamps landing). The camera push/pull lives only inside this
// window, then locks off for the rest of the hold — no drift while settled.
const CAMERA_ACTION_END = [0.45, 0.42, 0.44, 0.36, 0.52, 0.38, 0.48, 0.7, 0.35];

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

export interface OppussingWorldStageProps {
  frame: number;
  fps: number;
  timeline: TimelineData;
}

/**
 * Nine-scene daylight stage for Oppussing35s. Telephoto fov 36–41°,
 * physical softboxes, deterministic push/pull, zero idle wobble.
 */
export const OppussingWorldStage: React.FC<OppussingWorldStageProps> = ({
  frame,
  fps,
  timeline,
}) => {
  let sceneIdx = 0;
  for (let i = 0; i < timeline.scenes.length; i++) {
    if (frame >= timeline.scenes[i].startFrame) {
      sceneIdx = i;
    }
  }
  const activeScene = timeline.scenes[sceneIdx];
  const localFrame = frame - activeScene.startFrame;
  const dur = activeScene.durationFrames;

  const actionEnd =
    CAMERA_ACTION_END[Math.min(sceneIdx, CAMERA_ACTION_END.length - 1)];
  const t = interpolate(localFrame, [0, Math.max(8, dur * actionEnd)], [0, 1], {
    easing: EASE_IN_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const phoneVisible = sceneIdx === 8;
  const phoneRise = phoneVisible
    ? spring({
        frame: localFrame,
        fps,
        config: { damping: 16, stiffness: 115, mass: 0.95 },
      })
    : 0;

  let pose: CamPose = {
    pos: [1.9, 7.4, 27.0],
    lookAt: [0.4, 3.0, 0.4],
    fov: 38,
    focusDist: 26,
    focusRange: 26,
    bokehScale: 0.5,
  };

  if (sceneIdx === 0) {
    // S1 — hero home, gentle cinema push
    pose = {
      pos: lerp3([3.4, 10.6, 32.5], [1.9, 8.8, 30.6], t),
      lookAt: lerp3([-0.1, 2.6, 0.2], [0.1, 2.4, 0.4], t),
      fov: 41 - 2.6 * t,
      focusDist: 28.5 - t * 2.2,
      focusRange: 34,
      bokehScale: 0.3,
    };
  } else if (sceneIdx === 1) {
    // S2 — kitchen slab rises (continuous into S3)
    pose = {
      pos: lerp3([0.0, 7.6, 27.6], [0.2, 7.0, 26.2], t),
      lookAt: [-0.5, 2.85, 0.4],
      fov: 38.0 - 1.4 * t,
      focusDist: 26.8 - 1.4 * t,
      focusRange: 32,
      bokehScale: 0.28,
    };
  } else if (sceneIdx === 2) {
    // S3 — bathroom slab stacks on top (continuous from S2 into S4)
    pose = {
      pos: lerp3([0.2, 7.0, 26.2], [0.4, 6.85, 25.7], t),
      lookAt: lerp3([-0.5, 2.85, 0.4], [-0.5, 3.15, 0.4], t),
      fov: 36.6 - 0.3 * t,
      focusDist: 25.4 - 0.1 * t,
      focusRange: 32,
      bokehScale: 0.28,
    };
  } else if (sceneIdx === 3) {
    // S4 — 630 000 kr total plaque lock (continuous from S3)
    pose = {
      pos: lerp3([0.4, 6.85, 25.7], [0.55, 6.8, 25.2], t),
      lookAt: lerp3([-0.5, 3.15, 0.4], [-0.5, 3.45, 0.4], t),
      fov: 36.3 - 0.1 * t,
      focusDist: 25.3 + 0.1 * t,
      focusRange: 32,
      bokehScale: 0.28,
    };
  } else if (sceneIdx === 4) {
    // S5 — cost vs value, wide editorial (continuous into S6)
    pose = {
      pos: lerp3([1.5, 8.3, 28.6], [1.1, 7.6, 26.6], t),
      lookAt: [0.1, 2.8, 0.3],
      fov: 39.0 - 2.0 * t,
      focusDist: 27.4 - 1.4 * t,
      focusRange: 34,
      bokehScale: 0.29,
    };
  } else if (sceneIdx === 5) {
    // S6 — the stamp lands, tight two-shot (continuous from S5)
    pose = {
      pos: lerp3([1.1, 7.6, 26.6], [1.7, 7.0, 24.8], t),
      lookAt: lerp3([0.1, 2.8, 0.3], [0.5, 3.0, 0.4], t),
      fov: 37.0 - 0.4 * t,
      focusDist: 26.0 - 1.6 * t,
      focusRange: 34,
      bokehScale: 0.29,
    };
  } else if (sceneIdx === 6) {
    // S7 — neighbourhood ceiling beam descends (continuous into S8)
    pose = {
      pos: lerp3([-0.8, 9.2, 32.8], [-0.4, 8.5, 30.8], t),
      lookAt: [-0.15, 3.15, 0],
      fov: 40.0 - 1.5 * t,
      focusDist: 30.2 - 1.2 * t,
      focusRange: 34,
      bokehScale: 0.3,
    };
  } else if (sceneIdx === 7) {
    // S8 — renovated monolith breaks the ceiling (continuous from S7)
    pose = {
      pos: lerp3([-0.4, 8.5, 30.8], [0.9, 8.0, 31.4], t),
      lookAt: lerp3([-0.15, 3.15, 0], [0.0, 3.4, 0], t),
      fov: 38.5,
      focusDist: 29.0,
      focusRange: 34,
      bokehScale: 0.3,
    };
  } else {
    // S9 — portrait hero lens (fov 36) + creamy bokeh 4.5 behind foreground phone
    pose = {
      pos: lerp3([2.6, 6.8, 24.4], [1.0, 6.2, 23.0], t),
      lookAt: [-0.4, 2.5, -0.4],
      fov: 36,
      focusDist: 10.6,
      focusRange: 2.8,
      bokehScale: interpolate(phoneRise, [0, 1], [1.2, 4.5], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      }),
    };
  }

  const uiProgress = phoneVisible
    ? interpolate(localFrame, [12, Math.max(24, dur - 36)], [0, 1], {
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
    const riseOffsetY = (1 - phoneRise) * -5.4 + 0.08;
    const pPos = cPos
      .clone()
      .addScaledVector(forward, dist)
      .addScaledVector(up, riseOffsetY);

    const baseYaw = Math.atan2(cPos.x - pPos.x, cPos.z - pPos.z);
    const sweep = interpolate(localFrame, [0, Math.max(1, dur)], [0.18, -0.1], {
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

      <OppussingHookScene3D
        visible={sceneIdx === 0 || sceneIdx === 8}
        localFrame={localFrame}
        durationFrames={dur}
        showPriceTag={sceneIdx === 0}
        endcard={sceneIdx === 8}
      />
      <OppussingStackScene3D
        visible={sceneIdx === 1 || sceneIdx === 2 || sceneIdx === 3}
        localFrame={localFrame}
        durationFrames={dur}
        stage={sceneIdx === 1 ? "kitchen" : sceneIdx === 2 ? "bath" : "total"}
      />
      <OppussingValueScene3D
        visible={sceneIdx === 4 || sceneIdx === 5}
        localFrame={localFrame}
        durationFrames={dur}
        stage={sceneIdx === 4 ? "value" : "loss"}
      />
      <OppussingCeilingScene3D
        visible={sceneIdx === 6 || sceneIdx === 7}
        localFrame={localFrame}
        durationFrames={dur}
        stage={sceneIdx === 6 ? "ceiling" : "over"}
      />
      <OppussingPhone3D
        visible={phoneVisible}
        position={phoneTransform.pos}
        rotation={phoneTransform.rot}
        scale={0.68}
        uiProgress={uiProgress}
      />

      <TaxPostProcessing
        frame={frame}
        focusDistance={pose.focusDist}
        focusRange={pose.focusRange}
        bokehScale={pose.bokehScale}
        bloomIntensity={sceneIdx === 8 ? 0.35 : 0.4}
        multisampling={4}
      />
    </>
  );
};
