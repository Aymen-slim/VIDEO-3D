import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RectAreaLightUniformsLib } from "three/addons/lights/RectAreaLightUniformsLib.js";
import { useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { Easing, interpolate, spring } from "remotion";
import { SITE_PALETTE } from "../tax/taxTheme";
import { DaylightStudioStage } from "../tax/Tax3DAssets";
import { TaxPostProcessing } from "../tax/TaxPostProcessing";
import { AnimatedGlbModel } from "./ColoredGlbModels";
import { ModelingTimeline } from "./modelingTimeline";

RectAreaLightUniformsLib.init();

const EASE_OUT = Easing.bezier(0.16, 1, 0.3, 1);
const EASE_IN_OUT = Easing.bezier(0.65, 0, 0.35, 1);

const PLINTH_TOP_Y = 0.48;
const BRASS_COLOR = "#C8A96E";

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
        intensity={2.05}
        color="#FFFDF8"
        scale={[24, 14, 1]}
        position={[0, 14, 4]}
        rotation={[Math.PI / 2, 0, 0]}
      />
      <Lightformer
        form="rect"
        intensity={2.35}
        color="#FFF3DF"
        scale={[10, 12, 1]}
        position={[14, 6, 10]}
        target={[0, 2.5, 0]}
      />
      <Lightformer
        form="rect"
        intensity={1.5}
        color="#E4EFE8"
        scale={[14, 10, 1]}
        position={[-14, 7, 4]}
        target={[0, 2.5, 0]}
      />
      <Lightformer
        form="ring"
        intensity={1.7}
        color="#FFFFFF"
        scale={10}
        position={[0, 8, -14]}
        target={[0, 2.5, 0]}
      />
    </Environment>
  );
};

const StudioLights: React.FC = () => {
  const keySoftboxRef = useRef<THREE.RectAreaLight>(null);
  const fillSoftboxRef = useRef<THREE.RectAreaLight>(null);
  const spotTarget = useMemo(() => new THREE.Object3D(), []);

  useLayoutEffect(() => {
    keySoftboxRef.current?.lookAt(0, 2.6, 0);
    fillSoftboxRef.current?.lookAt(0, 2.6, 0);
  }, []);

  return (
    <>
      <primitive object={spotTarget} position={[0, 2.4, 0]} />
      <ambientLight intensity={0.36} color="#FFFFFF" />
      <hemisphereLight args={["#FFFFFF", SITE_PALETTE.sageMid, 0.6]} />

      <rectAreaLight
        ref={keySoftboxRef}
        color="#FFF3DC"
        intensity={3.25}
        width={11}
        height={9}
        position={[11, 8.5, 9.5]}
      />
      <rectAreaLight
        ref={fillSoftboxRef}
        color="#DCECE3"
        intensity={1.95}
        width={13}
        height={8}
        position={[-12, 7.5, 6]}
      />

      <spotLight
        color="#FFFDF8"
        intensity={185}
        distance={36}
        angle={0.56}
        penumbra={0.78}
        decay={2}
        position={[-3, 14.5, -10]}
        target={spotTarget}
      />

      <directionalLight
        position={[16, 26, 20]}
        intensity={1.8}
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

/**
 * Architectural 3D Modeling Turntable Ring + Degree Ticks resting flush on the Terrazzo plinth.
 */
const CadTurntableRing: React.FC<{
  radius: number;
  rotationY: number;
  opacity?: number;
}> = ({ radius, rotationY }) => {
  const ticks = useMemo(() => Array.from({ length: 24 }, (_, i) => (i / 24) * Math.PI * 2), []);

  return (
    <group position={[0, PLINTH_TOP_Y + 0.025, 0]} rotation={[0, rotationY, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <ringGeometry args={[radius - 0.075, radius, 96]} />
        <meshStandardMaterial color={BRASS_COLOR} roughness={0.3} metalness={0.85} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]}>
        <ringGeometry args={[radius + 0.14, radius + 0.175, 96]} />
        <meshStandardMaterial color={SITE_PALETTE.pineDeep} roughness={0.55} metalness={0.35} />
      </mesh>
      {ticks.map((ang, i) => {
        const major = i % 6 === 0;
        const len = major ? 0.34 : 0.16;
        const r = radius + 0.18 + len * 0.5;
        return (
          <mesh
            key={i}
            position={[Math.cos(ang) * r, 0.012, Math.sin(ang) * r]}
            rotation={[0, -ang, 0]}
          >
            <boxGeometry args={[len, 0.016, major ? 0.055 : 0.028]} />
            <meshStandardMaterial
              color={major ? SITE_PALETTE.logoEmerald : SITE_PALETTE.pineDeep}
              roughness={0.38}
              metalness={0.55}
            />
          </mesh>
        );
      })}
    </group>
  );
};

/**
 * 3D Modeling Transform Axis Gizmo (X terracotta, Y emerald, Z deep pine + rotating brushed-brass gimbal).
 */
const ModelingAxisGizmo: React.FC<{
  position: [number, number, number];
  scale: number;
  spinAngle: number;
}> = ({ position, scale, spinAngle }) => {
  if (scale <= 0.01) return null;
  return (
    <group position={position} scale={scale}>
      {/* Central origin pivot sphere */}
      <mesh castShadow>
        <sphereGeometry args={[0.14, 20, 20]} />
        <meshStandardMaterial color={BRASS_COLOR} roughness={0.22} metalness={0.9} />
      </mesh>

      {/* Orbiting brass CAD gimbal ring */}
      <mesh rotation={[Math.PI * 0.35, spinAngle, Math.PI * 0.15]}>
        <torusGeometry args={[0.78, 0.022, 12, 64]} />
        <meshStandardMaterial color={BRASS_COLOR} roughness={0.25} metalness={0.88} />
      </mesh>

      {/* X Axis — Terracotta */}
      <group rotation={[0, 0, -Math.PI / 2]}>
        <mesh position={[0, 0.55, 0]}>
          <cylinderGeometry args={[0.032, 0.032, 1.1, 14]} />
          <meshStandardMaterial color={SITE_PALETTE.terracotta} roughness={0.38} metalness={0.2} />
        </mesh>
        <mesh position={[0, 1.18, 0]}>
          <coneGeometry args={[0.095, 0.24, 16]} />
          <meshStandardMaterial color={SITE_PALETTE.terracotta} roughness={0.35} metalness={0.25} />
        </mesh>
      </group>

      {/* Y Axis — Emerald */}
      <group>
        <mesh position={[0, 0.55, 0]}>
          <cylinderGeometry args={[0.032, 0.032, 1.1, 14]} />
          <meshStandardMaterial color={SITE_PALETTE.logoEmerald} roughness={0.35} metalness={0.2} />
        </mesh>
        <mesh position={[0, 1.18, 0]}>
          <coneGeometry args={[0.095, 0.24, 16]} />
          <meshStandardMaterial color={SITE_PALETTE.logoEmerald} roughness={0.32} metalness={0.25} />
        </mesh>
      </group>

      {/* Z Axis — Deep Pine */}
      <group rotation={[Math.PI / 2, 0, 0]}>
        <mesh position={[0, 0.55, 0]}>
          <cylinderGeometry args={[0.032, 0.032, 1.1, 14]} />
          <meshStandardMaterial color={SITE_PALETTE.pineDark} roughness={0.38} metalness={0.25} />
        </mesh>
        <mesh position={[0, 1.18, 0]}>
          <coneGeometry args={[0.095, 0.24, 16]} />
          <meshStandardMaterial color={SITE_PALETTE.pineDark} roughness={0.35} metalness={0.25} />
        </mesh>
      </group>
    </group>
  );
};

/**
 * Physical Glowing 3D Scanner Laser Ring rising synchronously with the PBR materialization sweep.
 */
const LaserScanRing: React.FC<{
  y: number;
  radius: number;
  intensity: number;
  color?: string;
}> = ({ y, radius, intensity, color = SITE_PALETTE.logoEmerald }) => {
  if (intensity <= 0.02) return null;
  return (
    <group position={[0, y, 0]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius, 0.028, 12, 72]} />
        <meshStandardMaterial
          color="#FFFFFF"
          emissive={color}
          emissiveIntensity={2.6 * intensity}
          toneMapped={false}
          transparent
          opacity={Math.min(1, intensity)}
        />
      </mesh>
    </group>
  );
};

export interface ModelingWorldStageProps {
  frame: number;
  fps: number;
  timeline: ModelingTimeline;
}

export const ModelingWorldStage: React.FC<ModelingWorldStageProps> = ({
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
  const timeSec = frame / fps;

  // Telephoto architectural camera choreography per act
  let pose: CamPose = {
    pos: [4.2, 8.2, 22.8],
    lookAt: [0, 2.5, 0],
    fov: 38,
    focusDist: 23,
    focusRange: 22,
    bokehScale: 0.6,
  };

  if (sceneIdx === 0) {
    // Act 1: Norwegian House hero telephoto orbit & push-in (fov 40 -> 36.5)
    const t = interpolate(localFrame, [0, dur], [0, 1], {
      easing: EASE_IN_OUT,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    pose = {
      pos: lerp3([4.6, 8.8, 22.6], [-2.2, 7.2, 19.8], t),
      lookAt: lerp3([0, 2.6, 0], [0, 2.55, 0], t),
      fov: 40 - 3.5 * t,
      focusDist: 21.8 - t * 1.8,
      focusRange: 20,
      bokehScale: 0.65,
    };
  } else if (sceneIdx === 1) {
    // Act 2: Borettslag + Swaying Birch Trees tracking hero lens (fov 38.5 -> 36)
    const t = interpolate(localFrame, [0, dur], [0, 1], {
      easing: EASE_IN_OUT,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    pose = {
      pos: lerp3([-4.8, 8.2, 24.4], [3.6, 7.6, 22.6], t),
      lookAt: lerp3([0, 2.75, 0], [0, 2.85, 0], t),
      fov: 38.5 - 2.5 * t,
      focusDist: 24.0 - t * 1.2,
      focusRange: 22,
      bokehScale: 0.65,
    };
  } else {
    // Act 3: Full 3D Living Diorama Ensemble sweeping hero orbit (fov 40 -> 35.5)
    const t = interpolate(localFrame, [0, dur], [0, 1], {
      easing: EASE_OUT,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const orbitAngle = interpolate(t, [0, 1], [-0.28, 0.34]);
    const radius = interpolate(t, [0, 1], [28.5, 25.8]);
    const camY = interpolate(t, [0, 1], [10.6, 8.4]);
    pose = {
      pos: [Math.sin(orbitAngle) * radius, camY, Math.cos(orbitAngle) * radius],
      lookAt: [0, 2.6, 0],
      fov: 40 - 4.5 * t,
      focusDist: radius - 0.5,
      focusRange: 24,
      bokehScale: 0.7,
    };
  }

  // ==================== ACT 1 MOTION DRIVERS (Norwegian House) ====================
  const act1Drop =
    sceneIdx === 0
      ? spring({
          frame: Math.max(0, localFrame - 2),
          fps,
          config: { damping: 14, stiffness: 135, mass: 0.9 },
        })
      : 1;
  const act1ColorSweep =
    sceneIdx === 0
      ? interpolate(localFrame, [36, 126], [-0.05, 1.22], {
          easing: EASE_IN_OUT,
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1.25;
  const act1ScanGlow =
    sceneIdx === 0
      ? interpolate(localFrame, [32, 46, 114, 134], [0, 1, 1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;
  const act1WireOpacity =
    sceneIdx === 0
      ? interpolate(localFrame, [0, 12, 48, 122], [0.15, 0.42, 0.36, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;
  const act1TurnY =
    sceneIdx === 0
      ? interpolate(localFrame, [0, dur], [-0.62, 1.48], {
          easing: EASE_IN_OUT,
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;
  const act1HouseScale = 7.9;
  const act1SquashY =
    sceneIdx === 0
      ? 1 - Math.sin(Math.min(1, localFrame / 28) * Math.PI) * 0.08 * (1 - act1Drop * 0.65)
      : 1;

  // ==================== ACT 2 MOTION DRIVERS (Borettslag + 2 Birch Trees) ====================
  const act2Drop =
    sceneIdx === 1
      ? spring({
          frame: Math.max(0, localFrame - 4),
          fps,
          config: { damping: 14, stiffness: 130, mass: 0.95 },
        })
      : 1;
  const act2ColorSweep =
    sceneIdx === 1
      ? interpolate(localFrame, [24, 108], [-0.05, 1.22], {
          easing: EASE_IN_OUT,
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1.25;
  const act2ScanGlow =
    sceneIdx === 1
      ? interpolate(localFrame, [20, 34, 98, 116], [0, 1, 1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;
  const act2WireOpacity =
    sceneIdx === 1
      ? interpolate(localFrame, [0, 12, 40, 102], [0.1, 0.36, 0.32, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;
  const act2TurnY =
    sceneIdx === 1
      ? interpolate(localFrame, [0, dur], [0.58, -0.92], {
          easing: EASE_IN_OUT,
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;
  const birchLeftGrow =
    sceneIdx === 1
      ? spring({
          frame: Math.max(0, localFrame - 76),
          fps,
          config: { damping: 12, stiffness: 155, mass: 0.85 },
        })
      : 0;
  const birchRightGrow =
    sceneIdx === 1
      ? spring({
          frame: Math.max(0, localFrame - 92),
          fps,
          config: { damping: 12, stiffness: 155, mass: 0.85 },
        })
      : 0;

  // ==================== ACT 3 MOTION DRIVERS (Full Living Ensemble) ====================
  const act3HouseDrop =
    sceneIdx === 2
      ? spring({
          frame: Math.max(0, localFrame - 6),
          fps,
          config: { damping: 14, stiffness: 140, mass: 0.9 },
        })
      : 0;
  const act3BoretDrop =
    sceneIdx === 2
      ? spring({
          frame: Math.max(0, localFrame - 16),
          fps,
          config: { damping: 14, stiffness: 135, mass: 0.95 },
        })
      : 0;
  const act3TreeGrow = (delay: number) =>
    sceneIdx === 2
      ? spring({
          frame: Math.max(0, localFrame - delay),
          fps,
          config: { damping: 12, stiffness: 150, mass: 0.85 },
        })
      : 0;
  const act3Sweep =
    sceneIdx === 2
      ? interpolate(localFrame, [32, 118], [0.0, 1.25], {
          easing: EASE_IN_OUT,
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1.25;
  const act3Glow =
    sceneIdx === 2
      ? interpolate(localFrame, [28, 42, 104, 124], [0, 0.85, 0.85, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;
  const act3EnsembleRot =
    sceneIdx === 2
      ? interpolate(localFrame, [0, dur], [-0.14, 0.26], {
          easing: EASE_IN_OUT,
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;

  const ensembleTrees = useMemo(
    () => [
      { pos: [-5.6, PLINTH_TOP_Y, -1.5] as [number, number, number], scale: 4.9, phase: 0.2, delay: 22 },
      { pos: [5.65, PLINTH_TOP_Y, 1.35] as [number, number, number], scale: 4.6, phase: 1.8, delay: 28 },
      { pos: [-0.45, PLINTH_TOP_Y, -4.35] as [number, number, number], scale: 4.3, phase: 3.1, delay: 34 },
      { pos: [0.95, PLINTH_TOP_Y, 3.85] as [number, number, number], scale: 3.7, phase: 4.5, delay: 40 },
    ],
    []
  );

  return (
    <>
      <color attach="background" args={[SITE_PALETTE.sageLight]} />
      <fog attach="fog" args={[SITE_PALETTE.sageLight, 48, 145]} />

      <SyncCamera pose={pose} />
      <StudioIBL />
      <StudioLights />
      <DaylightStudioStage />

      {/* ==================== ACT 1: NORWEGIAN HOUSE (WIREFRAME -> CLAY -> PBR COLOR) ==================== */}
      {sceneIdx === 0 && (
        <group>
          <CadTurntableRing radius={4.55} rotationY={act1TurnY} />
          <AnimatedGlbModel
            kind="house"
            position={[0, PLINTH_TOP_Y + (1 - act1Drop) * 3.6, 0]}
            rotation={[0, act1TurnY, 0]}
            scale={[act1HouseScale, act1HouseScale * act1SquashY, act1HouseScale]}
            colorReveal={act1ColorSweep}
            scanGlow={act1ScanGlow}
            wireframeOpacity={act1WireOpacity}
            timeSec={timeSec}
            sculptWave={act1ScanGlow * 0.9}
            scanColor={SITE_PALETTE.logoEmerald}
            roughness={0.72}
          />
          <LaserScanRing
            y={PLINTH_TOP_Y + Math.max(0, Math.min(1, act1ColorSweep)) * (act1HouseScale * 0.63)}
            radius={4.35}
            intensity={act1ScanGlow}
            color={SITE_PALETTE.logoEmerald}
          />
          <ModelingAxisGizmo
            position={[4.25, PLINTH_TOP_Y + 3.7, 1.1]}
            scale={0.92 * act1Drop}
            spinAngle={timeSec * 1.4}
          />
        </group>
      )}

      {/* ==================== ACT 2: BORETTSLAG + SWAYING NORDIC BIRCH TREES ==================== */}
      {sceneIdx === 1 && (
        <group>
          <CadTurntableRing radius={4.35} rotationY={act2TurnY} />
          <AnimatedGlbModel
            kind="borettslag"
            position={[0, PLINTH_TOP_Y + (1 - act2Drop) * 3.8, 0]}
            rotation={[0, act2TurnY, 0]}
            scale={7.35}
            colorReveal={act2ColorSweep}
            scanGlow={act2ScanGlow}
            wireframeOpacity={act2WireOpacity}
            timeSec={timeSec}
            sculptWave={act2ScanGlow * 0.85}
            scanColor={SITE_PALETTE.terracotta}
            roughness={0.68}
          />
          <LaserScanRing
            y={PLINTH_TOP_Y + Math.max(0, Math.min(1, act2ColorSweep)) * (7.35 * 0.62)}
            radius={4.15}
            intensity={act2ScanGlow}
            color={SITE_PALETTE.terracotta}
          />
          <ModelingAxisGizmo
            position={[-4.5, PLINTH_TOP_Y + 4.2, 0.9]}
            scale={0.85 * act2Drop}
            spinAngle={-timeSec * 1.6}
          />

          {/* Left Swaying Nordic Birch */}
          {birchLeftGrow > 0.01 && (
            <AnimatedGlbModel
              kind="birch"
              position={[-4.55, PLINTH_TOP_Y, 1.45]}
              rotation={[0, 0.5, 0]}
              scale={4.75 * birchLeftGrow}
              colorReveal={1.25}
              timeSec={timeSec}
              windAmp={0.115}
              windPhase={0.3}
              roughness={0.82}
            />
          )}

          {/* Right Swaying Nordic Birch */}
          {birchRightGrow > 0.01 && (
            <AnimatedGlbModel
              kind="birch"
              position={[4.65, PLINTH_TOP_Y, -0.75]}
              rotation={[0, -1.1, 0]}
              scale={5.15 * birchRightGrow}
              colorReveal={1.25}
              timeSec={timeSec}
              windAmp={0.125}
              windPhase={2.4}
              roughness={0.82}
            />
          )}
        </group>
      )}

      {/* ==================== ACT 3: LIVING 3D ARCHITECTURAL DIORAMA ENSEMBLE ==================== */}
      {sceneIdx === 2 && (
        <group rotation={[0, act3EnsembleRot, 0]}>
          <CadTurntableRing radius={6.55} rotationY={-act3EnsembleRot * 1.4} />

          {/* Front-Left: Colored Norwegian House with smooth presentation swivel */}
          <AnimatedGlbModel
            kind="house"
            position={[-2.95, PLINTH_TOP_Y + (1 - act3HouseDrop) * 4.2, 1.35]}
            rotation={[0, 0.36 + act3EnsembleRot * 0.55, 0]}
            scale={5.55 * Math.max(0.01, act3HouseDrop)}
            colorReveal={act3Sweep}
            scanGlow={act3Glow}
            timeSec={timeSec}
            sculptWave={act3Glow * 0.4}
            scanColor={SITE_PALETTE.logoEmerald}
            roughness={0.72}
          />

          {/* Back-Right: Colored Borettslag Building */}
          <AnimatedGlbModel
            kind="borettslag"
            position={[2.8, PLINTH_TOP_Y + (1 - act3BoretDrop) * 4.6, -1.15]}
            rotation={[0, -0.44 - act3EnsembleRot * 0.45, 0]}
            scale={5.95 * Math.max(0.01, act3BoretDrop)}
            colorReveal={act3Sweep}
            scanGlow={act3Glow}
            timeSec={timeSec}
            sculptWave={act3Glow * 0.4}
            scanColor={SITE_PALETTE.logoEmerald}
            roughness={0.68}
          />

          {/* 4 Swaying Nordic Birch Trees framing the living diorama */}
          {ensembleTrees.map((tr, i) => {
            const g = act3TreeGrow(tr.delay);
            if (g <= 0.01) return null;
            return (
              <AnimatedGlbModel
                key={i}
                kind="birch"
                position={tr.pos}
                rotation={[0, i * 1.57 + 0.4, 0]}
                scale={tr.scale * g}
                colorReveal={1.25}
                timeSec={timeSec}
                windAmp={0.12}
                windPhase={tr.phase}
                roughness={0.82}
              />
            );
          })}

          <LaserScanRing
            y={PLINTH_TOP_Y + Math.max(0, Math.min(1, act3Sweep)) * 4.2}
            radius={6.55}
            intensity={act3Glow}
            color={SITE_PALETTE.logoEmerald}
          />
        </group>
      )}

      <TaxPostProcessing
        frame={frame}
        focusDistance={pose.focusDist}
        focusRange={pose.focusRange}
        bokehScale={pose.bokehScale}
        bloomIntensity={0.48}
        multisampling={4}
      />
    </>
  );
};
