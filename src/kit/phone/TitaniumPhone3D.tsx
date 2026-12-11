import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { interpolate } from "remotion";
import { EASE_IN_OUT } from "../motion";
import { PHONE_SCREEN_H, PHONE_SCREEN_W } from "./screenHelpers";

const PHONE_W = 2.68;
const PHONE_H = 5.48;
const PHONE_R = 0.44;
const PHONE_D = 0.2;
const BEVEL = 0.05;
const FRONT_Z = PHONE_D / 2 + BEVEL;

const SCREEN_GW = 2.5;
const SCREEN_GH = SCREEN_GW * (PHONE_SCREEN_H / PHONE_SCREEN_W);
const SCREEN_R = 0.36;

function roundedRectShape(w: number, h: number, r: number): THREE.Shape {
  const s = new THREE.Shape();
  const hw = w / 2;
  const hh = h / 2;
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.absarc(hw - r, -hh + r, r, -Math.PI / 2, 0, false);
  s.lineTo(hw, hh - r);
  s.absarc(hw - r, hh - r, r, 0, Math.PI / 2, false);
  s.lineTo(-hw + r, hh);
  s.absarc(-hw + r, hh - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(-hw, -hh + r);
  s.absarc(-hw + r, -hh + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}

function roundedPlane(w: number, h: number, r: number): THREE.ShapeGeometry {
  const g = new THREE.ShapeGeometry(roundedRectShape(w, h, r), 48);
  const pos = g.attributes.position;
  const uv = g.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, (pos.getX(i) + w / 2) / w, (pos.getY(i) + h / 2) / h);
  }
  uv.needsUpdate = true;
  return g;
}

function makeGlassGlareTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 512;
  const g = c.getContext("2d")!;
  g.clearRect(0, 0, 256, 512);
  const lin = g.createLinearGradient(0, 0, 256, 512);
  lin.addColorStop(0.0, "rgba(255,255,255,0.10)");
  lin.addColorStop(0.18, "rgba(255,255,255,0.03)");
  lin.addColorStop(0.3, "rgba(255,255,255,0.0)");
  lin.addColorStop(0.42, "rgba(255,255,255,0.07)");
  lin.addColorStop(0.47, "rgba(255,255,255,0.0)");
  lin.addColorStop(1.0, "rgba(255,255,255,0.0)");
  g.fillStyle = lin;
  g.fillRect(0, 0, 256, 512);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export interface CameraLockedPhoneArgs {
  camPos: [number, number, number];
  camLookAt: [number, number, number];
  localFrame: number;
  durationFrames: number;
  phoneRise: number;
  distance?: number;
  verticalBias?: number;
  yawRange?: [number, number];
}

/**
 * Computes camera-locked position and deterministic yaw sweep for `TitaniumPhone3D`.
 */
export function computeCameraLockedPhoneTransform({
  camPos,
  camLookAt,
  localFrame,
  durationFrames,
  phoneRise,
  distance = 10.6,
  verticalBias = -0.34,
  yawRange = [0.22, -0.14],
}: CameraLockedPhoneArgs): {
  pos: [number, number, number];
  rot: [number, number, number];
} {
  const cPos = new THREE.Vector3(...camPos);
  const cTarget = new THREE.Vector3(...camLookAt);
  const forward = cTarget.clone().sub(cPos).normalize();
  const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();
  const up = new THREE.Vector3().crossVectors(right, forward).normalize();

  const riseOffsetY = (1 - phoneRise) * -5.4 + verticalBias;
  const pPos = cPos
    .clone()
    .addScaledVector(forward, distance)
    .addScaledVector(up, riseOffsetY);

  const baseYaw = Math.atan2(cPos.x - pPos.x, cPos.z - pPos.z);
  const sweep = interpolate(localFrame, [0, Math.max(1, durationFrames)], yawRange, {
    easing: EASE_IN_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return {
    pos: [pPos.x, pPos.y, pPos.z],
    rot: [0.04, baseYaw + sweep, -0.015],
  };
}

export interface TitaniumPhone3DProps {
  position: [number, number, number];
  rotation: [number, number, number];
  scale?: number;
  uiProgress: number;
  visible: boolean;
  /** Custom 720×1520 2D canvas renderer driven deterministically by `uiProgress` (0..1). */
  drawScreen: (ctx: CanvasRenderingContext2D, progress: number) => void;
}

/**
 * Realistic brushed-titanium smartphone chassis with rounded 720×1520 OLED screen
 * calibrated to ACES Filmic (`color = 1.17`, `toneMapped = false`, below bloom threshold 1.2).
 */
export const TitaniumPhone3D: React.FC<TitaniumPhone3DProps> = ({
  position,
  rotation,
  scale = 1,
  uiProgress,
  visible,
  drawScreen,
}) => {
  const assets = useMemo(() => {
    const frameGeo = new THREE.ExtrudeGeometry(roundedRectShape(PHONE_W, PHONE_H, PHONE_R), {
      depth: PHONE_D,
      bevelEnabled: true,
      bevelThickness: BEVEL,
      bevelSize: BEVEL,
      bevelSegments: 12,
      curveSegments: 48,
    });
    frameGeo.translate(0, 0, -PHONE_D / 2);

    const frontGlassGeo = roundedPlane(PHONE_W - 0.04, PHONE_H - 0.04, PHONE_R - 0.02);
    const screenGeo = roundedPlane(SCREEN_GW, SCREEN_GH, SCREEN_R);
    const backGlassGeo = roundedPlane(PHONE_W - 0.04, PHONE_H - 0.04, PHONE_R - 0.02);
    const plateauGeo = roundedPlane(1.12, 1.12, 0.3);

    const canvas = document.createElement("canvas");
    canvas.width = PHONE_SCREEN_W;
    canvas.height = PHONE_SCREEN_H;
    const ctx = canvas.getContext("2d")!;
    drawScreen(ctx, 0);

    const screenTexture = new THREE.CanvasTexture(canvas);
    screenTexture.colorSpace = THREE.SRGBColorSpace;
    screenTexture.anisotropy = 16;
    screenTexture.generateMipmaps = true;
    screenTexture.minFilter = THREE.LinearMipmapLinearFilter;
    screenTexture.magFilter = THREE.LinearFilter;

    const screenColor = new THREE.Color(1.17, 1.17, 1.17);

    return {
      frameGeo,
      frontGlassGeo,
      screenGeo,
      backGlassGeo,
      plateauGeo,
      screenTexture,
      canvasCtx: ctx,
      screenColor,
      glare: makeGlassGlareTexture(),
    };
  }, [drawScreen]);

  useEffect(() => {
    return () => {
      assets.frameGeo.dispose();
      assets.frontGlassGeo.dispose();
      assets.screenGeo.dispose();
      assets.backGlassGeo.dispose();
      assets.plateauGeo.dispose();
      assets.screenTexture.dispose();
      assets.glare.dispose();
    };
  }, [assets]);

  useMemo(() => {
    if (!visible) return;
    drawScreen(assets.canvasCtx, uiProgress);
    assets.screenTexture.needsUpdate = true;
  }, [visible, uiProgress, assets, drawScreen]);

  if (!visible) return null;

  const titanium = (
    <meshPhysicalMaterial
      color="#5b625e"
      metalness={1}
      roughness={0.3}
      clearcoat={0.6}
      clearcoatRoughness={0.18}
      envMapIntensity={1.15}
    />
  );
  const buttonMat = (
    <meshPhysicalMaterial color="#666d69" metalness={1} roughness={0.26} clearcoat={0.5} />
  );
  const sideX = PHONE_W / 2 + BEVEL - 0.005;

  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh geometry={assets.frameGeo} castShadow receiveShadow>
        {titanium}
      </mesh>

      <mesh geometry={assets.frontGlassGeo} position={[0, 0, FRONT_Z + 0.002]}>
        <meshPhysicalMaterial
          color="#030404"
          metalness={0}
          roughness={0.05}
          clearcoat={1}
          clearcoatRoughness={0.02}
          envMapIntensity={1.4}
        />
      </mesh>

      <mesh geometry={assets.screenGeo} position={[0, 0, FRONT_Z + 0.004]}>
        <meshBasicMaterial map={assets.screenTexture} color={assets.screenColor} toneMapped={false} />
      </mesh>

      <mesh geometry={assets.frontGlassGeo} position={[0, 0, FRONT_Z + 0.007]}>
        <meshBasicMaterial
          map={assets.glare}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>

      <mesh position={[-sideX, 1.62, 0]} scale={[1, 1, 1.5]}>
        <capsuleGeometry args={[0.03, 0.16, 6, 16]} />
        {buttonMat}
      </mesh>
      <mesh position={[-sideX, 1.08, 0]} scale={[1, 1, 1.5]}>
        <capsuleGeometry args={[0.03, 0.38, 6, 16]} />
        {buttonMat}
      </mesh>
      <mesh position={[-sideX, 0.52, 0]} scale={[1, 1, 1.5]}>
        <capsuleGeometry args={[0.03, 0.38, 6, 16]} />
        {buttonMat}
      </mesh>
      <mesh position={[sideX, 0.9, 0]} scale={[1, 1, 1.5]}>
        <capsuleGeometry args={[0.03, 0.6, 6, 16]} />
        {buttonMat}
      </mesh>

      {[
        [-sideX - 0.002, 2.25],
        [sideX + 0.002, 2.25],
        [-sideX - 0.002, -2.25],
        [sideX + 0.002, -2.25],
      ].map(([x, y], i) => (
        <mesh key={i} position={[x, y, 0]}>
          <boxGeometry args={[0.012, 0.04, PHONE_D * 0.9]} />
          <meshStandardMaterial color="#2c312e" roughness={0.6} />
        </mesh>
      ))}

      <mesh position={[0, -PHONE_H / 2 - BEVEL + 0.004, 0]} rotation={[0, 0, Math.PI / 2]}>
        <capsuleGeometry args={[0.035, 0.2, 6, 16]} />
        <meshStandardMaterial color="#0c0e0d" roughness={0.8} />
      </mesh>
      {[-0.62, -0.5, -0.38, 0.38, 0.5, 0.62].map((x) => (
        <mesh key={x} position={[x, -PHONE_H / 2 - BEVEL + 0.004, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.022, 0.022, 0.02, 16]} />
          <meshStandardMaterial color="#0c0e0d" roughness={0.8} />
        </mesh>
      ))}

      <mesh geometry={assets.backGlassGeo} position={[0, 0, -FRONT_Z - 0.002]} rotation={[0, Math.PI, 0]}>
        <meshPhysicalMaterial color="#4f5753" roughness={0.55} metalness={0.1} clearcoat={0.3} />
      </mesh>
      <group position={[0.62, 1.98, -FRONT_Z - 0.004]} rotation={[0, Math.PI, 0]}>
        <mesh geometry={assets.plateauGeo}>
          <meshPhysicalMaterial color="#545c58" roughness={0.12} clearcoat={1} />
        </mesh>
        {[
          [-0.24, 0.24],
          [-0.24, -0.24],
          [0.24, 0],
        ].map(([x, y], i) => (
          <group key={i} position={[x, y, 0.04]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.2, 0.2, 0.08, 40]} />
              <meshPhysicalMaterial color="#5f6662" metalness={1} roughness={0.22} />
            </mesh>
            <mesh position={[0, 0, 0.042]}>
              <circleGeometry args={[0.14, 40]} />
              <meshPhysicalMaterial color="#05070a" roughness={0.02} clearcoat={1} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
};
