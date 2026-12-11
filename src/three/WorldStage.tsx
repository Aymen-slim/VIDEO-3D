import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { Easing, interpolate, spring } from "remotion";
import { TimelineData } from "../theme";
import { YardEnvironment } from "./YardEnvironment";
import { RenovationProps } from "./RenovationProps";
import { PerimeterLaser, PlotSubdivisionFX } from "./LaserAndHologram";
import { NorwayMap3D } from "./NorwayMap3D";
import { Smartphone3D } from "./Smartphone3D";
import { PostProcessingRig } from "./PostProcessingRig";

const EASE_OUT = Easing.bezier(0.16, 1, 0.3, 1);
const EASE_IN_OUT = Easing.bezier(0.65, 0, 0.35, 1);

/**
 * Nordic twilight blue-hour gradient sky dome + subtle upper-sky stars.
 */
const TwilightSkyDome: React.FC = () => {
  const skyTexture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 64;
    canvas.height = 512;
    const ctx = canvas.getContext("2d")!;
    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0.0, "#070b10");
    grad.addColorStop(0.32, "#0c131b");
    grad.addColorStop(0.49, "#152330");
    grad.addColorStop(0.55, "#1b2c3a");
    grad.addColorStop(0.66, "#0d141b");
    grad.addColorStop(1.0, "#090e13");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 512);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }, []);

  // Deterministic faint twilight stars in zenith
  const starPositions = useMemo(() => {
    const pts: Array<[number, number, number]> = [];
    let seed = 9001;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    for (let i = 0; i < 110; i++) {
      const theta = rand() * Math.PI * 2;
      const phi = 0.12 + rand() * 0.95;
      const r = 148;
      pts.push([
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.cos(phi) + 18,
        r * Math.sin(phi) * Math.sin(theta),
      ]);
    }
    return pts;
  }, []);

  return (
    <group>
      <mesh>
        <sphereGeometry args={[170, 24, 16]} />
        <meshBasicMaterial map={skyTexture} side={THREE.BackSide} depthWrite={false} />
      </mesh>
      {starPositions.map((p, i) => (
        <mesh key={i} position={p}>
          <sphereGeometry args={[0.24, 4, 4]} />
          <meshBasicMaterial color="#cbd5e1" transparent opacity={0.45} />
        </mesh>
      ))}
    </group>
  );
};

interface CameraState {
  pos: [number, number, number];
  lookAt: [number, number, number];
  fov: number;
  focusDist: number;
  focusRange: number;
  bokehScale: number;
}

/**
 * Deterministic Camera Director (zero useFrame — applies exact pose synchronously).
 */
const DeterministicCamera: React.FC<{ state: CameraState }> = ({ state }) => {
  const { camera } = useThree();
  const cam = camera as THREE.PerspectiveCamera;
  cam.position.set(state.pos[0], state.pos[1], state.pos[2]);
  cam.lookAt(state.lookAt[0], state.lookAt[1], state.lookAt[2]);
  if (Math.abs(cam.fov - state.fov) > 0.01) {
    cam.fov = state.fov;
    cam.updateProjectionMatrix();
  }
  return null;
};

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

export interface WorldStageProps {
  frame: number;
  fps: number;
  timeline: TimelineData;
}

/**
 * Unified 6-Scene 3D World Stage inside a single <ThreeCanvas>.
 * Every camera cut, prop animation, laser draw, map transition, and phone UI frame
 * is 100% deterministic from `frame` and `timeline.json`.
 */
export const WorldStage: React.FC<WorldStageProps> = ({ frame, fps, timeline }) => {
  const s2 = timeline.scenes[1];

  // Determine active scene index (0..5) and local frame
  let sceneIdx = 0;
  for (let i = 0; i < timeline.scenes.length; i++) {
    if (frame >= timeline.scenes[i].startFrame) {
      sceneIdx = i;
    }
  }
  const activeScene = timeline.scenes[sceneIdx];
  const localFrame = frame - activeScene.startFrame;
  const localDur = activeScene.durationFrames;

  // --- CAMERA & DEPTH-OF-FIELD CHOREOGRAPHY PER SCENE ---
  let camState: CameraState = {
    pos: [12, 5, 26],
    lookAt: [-3.5, 2.6, -1],
    fov: 46,
    focusDist: 25,
    focusRange: 14,
    bokehScale: 1.8,
  };

  if (sceneIdx === 0) {
    // SCENE 1: Low-angle cinematic dolly-in on twilight Norwegian enebolig + glowing laser yard
    const t = interpolate(localFrame, [0, localDur], [0, 1], {
      easing: EASE_IN_OUT,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const enterWhip = spring({
      frame: localFrame,
      fps,
      config: { damping: 18, stiffness: 110, mass: 1 },
    });
    const basePos = lerp3([13.2, 5.4, 28.5], [4.2, 4.3, 21.0], t);
    // Subtle snappy opening settle
    basePos[2] += (1 - enterWhip) * 3.5;
    camState = {
      pos: basePos,
      lookAt: lerp3([-2.6, 2.3, 0.2], [-3.8, 2.6, -1.2], t),
      fov: 46,
      focusDist: 24.5 - t * 5.2,
      focusRange: 14.5,
      bokehScale: 2.0,
    };
  } else if (sceneIdx === 1) {
    // SCENE 2: Snappy match-cut pan past scaffolding, workers, lumber crates & paint buckets
    const cutSpring = spring({
      frame: localFrame,
      fps,
      config: { damping: 16, stiffness: 120, mass: 1 },
    });
    const panT = interpolate(localFrame, [0, localDur], [0, 1], {
      easing: EASE_IN_OUT,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const pStart: [number, number, number] = [14.5, 4.0, 13.5];
    const pEnd: [number, number, number] = [11.8, 4.6, 4.2];
    const pos = lerp3(pStart, pEnd, panT);
    pos[0] += (1 - cutSpring) * 2.8;
    camState = {
      pos,
      lookAt: lerp3([1.4, 2.0, 1.4], [1.5, 2.4, -0.4], panT),
      fov: 44,
      focusDist: 14.5 - panT * 3.2,
      focusRange: 9.5,
      bokehScale: 2.3,
    };
  } else if (sceneIdx === 2) {
    // SCENE 3: Crane-up aerial tilt-down over 1 450 m² lot (hero left + subdivided plot right)
    const craneT = interpolate(localFrame, [0, localDur], [0, 1], {
      easing: EASE_OUT,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const orbitDrift = interpolate(localFrame, [0, localDur], [0, 1], {
      easing: EASE_IN_OUT,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const pos = lerp3([7.2, 24.5, 34.5], [2.4, 33.5, 26.0], craneT);
    pos[0] += Math.sin(orbitDrift * Math.PI) * 1.8;
    camState = {
      pos,
      lookAt: lerp3([1.8, 0.8, -0.6], [2.4, 1.0, -0.8], craneT),
      fov: 49,
      focusDist: 39.5,
      focusRange: 28,
      bokehScale: 1.3,
    };
  } else if (sceneIdx === 3) {
    // SCENE 4: Seamless scale zoom-out from house -> full neighborhood row -> Real 3D Norway GeoJSON map
    const pullPhase = interpolate(localFrame, [0, 115], [0, 1], {
      easing: EASE_IN_OUT,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const mapTiltPhase = interpolate(localFrame, [78, 175], [0, 1], {
      easing: EASE_IN_OUT,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const mapHoldDrift = interpolate(localFrame, [175, localDur], [0, 1], {
      easing: EASE_IN_OUT,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

    const pNeighborhood = lerp3([1.2, 31.0, 23.5], [0, 56.0, 52.0], pullPhase);
    const pNorwayStart: [number, number, number] = [0.2, 68.2, 30.8];
    const pNorwayEnd: [number, number, number] = [-0.4, 68.8, 28.4];
    const pNorway = lerp3(pNorwayStart, pNorwayEnd, mapHoldDrift);

    const lookNeighborhood: [number, number, number] = [0, 0, -2];
    const lookNorway: [number, number, number] = [0, 68.2, -6];

    camState = {
      pos: lerp3(pNeighborhood, pNorway, mapTiltPhase),
      lookAt: lerp3(lookNeighborhood, lookNorway, mapTiltPhase),
      fov: 48 - mapTiltPhase * 2,
      focusDist: 36,
      focusRange: 34,
      bokehScale: 1.2 * (1 - mapTiltPhase * 0.45),
    };
  } else if (sceneIdx === 4) {
    // SCENE 5: Sleek 3D Titanium Smartphone rises in foreground; twilight enebolig creamy bokeh behind!
    const drift = interpolate(localFrame, [0, localDur], [0, 1], {
      easing: EASE_IN_OUT,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    camState = {
      pos: lerp3([6.2, 3.6, 20.8], [4.6, 3.8, 19.6], drift),
      lookAt: [-3.2, 2.9, -1.2],
      fov: 42,
      focusDist: 9.2, // Tack-sharp on the 3D Smartphone in foreground!
      focusRange: 3.0,
      bokehScale: 4.5, // Rich creamy bokeh blur on background twilight house & trees!
    };
  } else {
    // SCENE 6: Sweeping neighborhood pull-back with glowing emerald neighbor plot boundaries -> End Card
    const pullT = interpolate(localFrame, [0, localDur], [0, 1], {
      easing: EASE_OUT,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    camState = {
      pos: lerp3([5.0, 14.5, 27.0], [0.0, 40.0, 56.0], pullT),
      lookAt: lerp3([-1.0, 1.5, 0.0], [0.0, 0.0, 2.0], pullT),
      fov: 48,
      focusDist: 38 + pullT * 24,
      focusRange: 32,
      bokehScale: 1.3 + pullT * 1.6,
    };
  }

  // --- PER-SCENE VFX PROGRESS VALUES ---
  // Scene 1 Perimeter Laser
  const laserDrawProgress =
    frame < s2.startFrame
      ? interpolate(frame, [16, 175], [0, 1], {
          easing: EASE_IN_OUT,
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1;
  const laserOpacity =
    sceneIdx === 0
      ? 1
      : sceneIdx === 1
      ? interpolate(localFrame, [0, 25], [0.8, 0.25], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : sceneIdx === 2
      ? 0.92
      : sceneIdx === 3
      ? interpolate(localFrame, [0, 95], [0.95, 0.3], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : sceneIdx === 5
      ? 1.0
      : 0.4;

  // Scene 2 Renovation Props (scaffolding, workers, lumber, paint buckets, floodlight)
  const renoProgress =
    sceneIdx === 1
      ? spring({
          frame: localFrame,
          fps,
          config: { damping: 18, stiffness: 130, mass: 0.9 },
        })
      : sceneIdx === 2
      ? interpolate(localFrame, [0, 16], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;

  // Scene 3 Hidden Plot Value (golden split laser + radar rings + 2 rising holographic houses)
  const splitProgress =
    sceneIdx === 2
      ? interpolate(localFrame, [30, 145], [0, 1], {
          easing: EASE_IN_OUT,
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : sceneIdx === 3
      ? 1
      : 0;
  const hologramRise =
    sceneIdx === 2
      ? interpolate(localFrame, [112, 238], [0, 1], {
          easing: EASE_OUT,
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : sceneIdx === 3
      ? interpolate(localFrame, [0, 65], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;
  const plotFxOpacity =
    sceneIdx === 2
      ? 1
      : sceneIdx === 3
      ? interpolate(localFrame, [0, 75], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;

  // Scene 4 Real 3D Norway GeoJSON Map + Glowing Homeowner Dots + 10-Year Bars
  const norwayVisibility =
    sceneIdx === 3
      ? interpolate(localFrame, [65, 138], [0, 1], {
          easing: EASE_OUT,
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;
  const norwayDotsProgress =
    sceneIdx === 3
      ? interpolate(localFrame, [92, 255], [0, 1], {
          easing: EASE_OUT,
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;
  const norwayBarsProgress =
    sceneIdx === 3
      ? interpolate(localFrame, [145, 315], [0, 1], {
          easing: EASE_OUT,
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;

  // Scene 5 3D Titanium Smartphone anchored directly along camera forward vector at dist 9.2m!
  const phoneVisible = sceneIdx === 4;
  const phoneRiseSpring = phoneVisible
    ? spring({
        frame: localFrame,
        fps,
        config: { damping: 16, stiffness: 105, mass: 1.0 },
      })
    : 0;
  const phoneUiProgress = phoneVisible
    ? interpolate(localFrame, [22, localDur - 24], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;

  // Compute exact world position & orientation for 3D Smartphone centered cleanly along sightline
  const phoneTransform = useMemo(() => {
    const cPos = new THREE.Vector3(...camState.pos);
    const cTarget = new THREE.Vector3(...camState.lookAt);
    const forward = cTarget.clone().sub(cPos).normalize();
    const worldUp = new THREE.Vector3(0, 1, 0);
    const right = new THREE.Vector3().crossVectors(forward, worldUp).normalize();
    const up = new THREE.Vector3().crossVectors(right, forward).normalize();

    const dist = 9.2;
    const riseOffsetY = (1 - phoneRiseSpring) * -5.8 - 0.36; // Slightly below center -> clear of upper captions!
    const floatY = Math.sin(frame * 0.045) * 0.08;
    const pPos = cPos
      .clone()
      .addScaledVector(forward, dist)
      .addScaledVector(up, riseOffsetY + floatY);

    // Orient phone toward camera with sleek product-hero 3D yaw & pitch sweep
    const baseYaw = Math.atan2(cPos.x - pPos.x, cPos.z - pPos.z);
    const heroSweep = interpolate(localFrame, [0, Math.max(1, localDur)], [0.28, -0.14], {
      easing: EASE_IN_OUT,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    return {
      pos: [pPos.x, pPos.y, pPos.z] as [number, number, number],
      rot: [0.06, baseYaw + heroSweep, -0.025] as [number, number, number],
    };
  }, [camState.pos, camState.lookAt, phoneRiseSpring, frame, localFrame, localDur]);

  // Scene 6 Neighbor plot glowing emerald boundaries
  const neighborGlow =
    sceneIdx === 5
      ? interpolate(localFrame, [10, 125], [0, 1], {
          easing: EASE_OUT,
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;

  return (
    <>
      <color attach="background" args={["#0c1116"]} />
      <fog attach="fog" args={["#0e151d", 42, 165]} />

      <DeterministicCamera state={camState} />
      <TwilightSkyDome />

      {/* NORDIC TWILIGHT CINEMATIC THREE-POINT LIGHTING */}
      <ambientLight intensity={0.44} color="#8fb0d4" />
      <hemisphereLight args={["#7da2cc", "#223329", 0.96]} />
      <directionalLight
        position={[-24, 34, 22]}
        intensity={1.92}
        color="#cde3fc"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-36}
        shadow-camera-right={36}
        shadow-camera-top={36}
        shadow-camera-bottom={-36}
        shadow-camera-near={4}
        shadow-camera-far={110}
        shadow-bias={-0.0004}
        shadow-normalBias={0.04}
      />
      {/* Soft warm Nordic dusk rim light catching gables, fascia & pine needles */}
      <directionalLight position={[26, 14, -20]} intensity={0.72} color="#f5cf9e" />

      {/* 1. CONTINUOUS NORWEGIAN HOUSE, YARD & NEIGHBORHOOD WORLD */}
      <YardEnvironment
        showNeighborPlots={sceneIdx >= 2}
        neighborBoundariesGlow={neighborGlow}
      />

      {/* 2. SCENE 1 & 3 & 6 HERO EMERALD PERIMETER LASER */}
      <PerimeterLaser
        progress={laserDrawProgress}
        opacity={laserOpacity}
        frame={frame}
      />

      {/* 3. SCENE 2 RENOVATION SCAFFOLDING, WORKERS, LUMBER & FLOODLIGHT */}
      <RenovationProps
        progress={renoProgress}
        sceneFrame={sceneIdx === 1 ? localFrame : 0}
      />

      {/* 4. SCENE 3 GOLDEN PARCEL-SPLIT LASER + RADAR RINGS + 2 WIREFRAME HOUSES */}
      <PlotSubdivisionFX
        splitProgress={splitProgress}
        hologramRise={hologramRise}
        opacity={plotFxOpacity}
        frame={frame}
      />

      {/* 5. SCENE 4 REAL NORWAY GEOJSON 3D RELIEF MAP + 10-YEAR GROWTH BARS */}
      <NorwayMap3D
        position={[0, 68.5, -6]}
        visibility={norwayVisibility}
        dotsProgress={norwayDotsProgress}
        barsProgress={norwayBarsProgress}
        frame={frame}
      />

      {/* 6. SCENE 5 SLEEK 3D TITANIUM SMARTPHONE WITH LIVE VURDERBOLIGEN.NO UI */}
      <Smartphone3D
        position={phoneTransform.pos}
        rotation={phoneTransform.rot}
        scale={0.78}
        uiProgress={phoneUiProgress}
        visible={phoneVisible}
        frame={frame}
      />

      {/* 7. STUDIO POST-PROCESSING (N8AO + DoF + HDR Bloom + Noise + Vignette + ACES) */}
      <PostProcessingRig
        frame={frame}
        focusDistance={camState.focusDist}
        focusRange={camState.focusRange}
        bokehScale={camState.bokehScale}
        bloomIntensity={sceneIdx === 3 ? 1.28 : sceneIdx === 4 ? 0.95 : 1.15}
      />
    </>
  );
};
