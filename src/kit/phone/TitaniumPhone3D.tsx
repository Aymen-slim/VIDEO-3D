import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { interpolate } from "remotion";
import { createRoundedRectShape } from "../geometry";
import { getKitPbrLibrary } from "../materials";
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

const NS_TITANIUM = new THREE.Vector2(0.32, 0.32);

function roundedPlane(w: number, h: number, r: number): THREE.ShapeGeometry {
  const g = new THREE.ShapeGeometry(createRoundedRectShape(w, h, r), 48);
  const pos = g.attributes.position;
  const uv = g.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, (pos.getX(i) + w / 2) / w, (pos.getY(i) + h / 2) / h);
  }
  uv.needsUpdate = true;
  return g;
}

/** Thin machined titanium hairline lip framing the flush front cover glass bezel. */
function roundedRingGeometry(
  outerW: number,
  outerH: number,
  outerR: number,
  thickness: number
): THREE.ShapeGeometry {
  const shape = createRoundedRectShape(outerW, outerH, outerR);
  const hole = new THREE.Path();
  const iw = outerW - thickness * 2;
  const ih = outerH - thickness * 2;
  const ir = Math.max(0.01, outerR - thickness);
  const hw = iw / 2;
  const hh = ih / 2;
  hole.moveTo(-hw + ir, -hh);
  hole.lineTo(hw - ir, -hh);
  hole.absarc(hw - ir, -hh + ir, ir, -Math.PI / 2, 0, false);
  hole.lineTo(hw, hh - ir);
  hole.absarc(hw - ir, hh - ir, ir, 0, Math.PI / 2, false);
  hole.lineTo(-hw + ir, hh);
  hole.absarc(-hw + ir, hh - ir, ir, Math.PI / 2, Math.PI, false);
  hole.lineTo(-hw, -hh + ir);
  hole.absarc(-hw + ir, -hh + ir, ir, Math.PI, Math.PI * 1.5, false);
  shape.holes.push(hole);
  return new THREE.ShapeGeometry(shape, 48);
}

function makeGlassGlareTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 512;
  const g = c.getContext("2d")!;
  g.clearRect(0, 0, 256, 512);
  const lin = g.createLinearGradient(0, 0, 256, 512);
  lin.addColorStop(0.0, "rgba(255,255,255,0.095)");
  lin.addColorStop(0.16, "rgba(255,255,255,0.025)");
  lin.addColorStop(0.28, "rgba(255,255,255,0.0)");
  lin.addColorStop(0.41, "rgba(255,255,255,0.065)");
  lin.addColorStop(0.46, "rgba(255,255,255,0.0)");
  lin.addColorStop(0.84, "rgba(255,255,255,0.0)");
  lin.addColorStop(0.95, "rgba(235,244,239,0.04)");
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
 * Realistic brushed-titanium smartphone chassis (`2.68 × 5.48`, `bevel = 0.05`, 12 bevel segments)
 * with directional micro-brushed Grade-5 titanium finish, perimeter front catch-light rim,
 * detailed sapphire tri-lens rear plateau (plus LiDAR & TrueTone flash), and a rounded `720×1520`
 * OLED screen calibrated to ACES Filmic (`color = 1.17`, `toneMapped = false`, below bloom `1.2`).
 */
export const TitaniumPhone3D: React.FC<TitaniumPhone3DProps> = ({
  position,
  rotation,
  scale = 1,
  uiProgress,
  visible,
  drawScreen,
}) => {
  const pbr = useMemo(() => getKitPbrLibrary(), []);

  const assets = useMemo(() => {
    const frameGeo = new THREE.ExtrudeGeometry(createRoundedRectShape(PHONE_W, PHONE_H, PHONE_R), {
      depth: PHONE_D,
      bevelEnabled: true,
      bevelThickness: BEVEL,
      bevelSize: BEVEL,
      bevelSegments: 12,
      curveSegments: 48,
    });
    frameGeo.translate(0, 0, -PHONE_D / 2);

    const frontGlassGeo = roundedPlane(PHONE_W - 0.04, PHONE_H - 0.04, PHONE_R - 0.02);
    const frontRimLipGeo = roundedRingGeometry(PHONE_W + 0.008, PHONE_H + 0.008, PHONE_R + 0.004, 0.032);
    const screenGeo = roundedPlane(SCREEN_GW, SCREEN_GH, SCREEN_R);
    const backGlassGeo = roundedPlane(PHONE_W - 0.04, PHONE_H - 0.04, PHONE_R - 0.02);
    const plateauGeo = new THREE.ExtrudeGeometry(createRoundedRectShape(1.12, 1.12, 0.3), {
      depth: 0.028,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.012,
      bevelSegments: 4,
      curveSegments: 24,
    });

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
      frontRimLipGeo,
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
      assets.frontRimLipGeo.dispose();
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
      color="#78807B"
      normalMap={pbr.brushedTitanium.normalMap}
      normalScale={NS_TITANIUM}
      roughnessMap={pbr.brushedTitanium.roughnessMap}
      metalness={1}
      roughness={0.96}
      clearcoat={0.62}
      clearcoatRoughness={0.16}
      envMapIntensity={1.32}
    />
  );
  const buttonMat = (
    <meshPhysicalMaterial
      color="#838B86"
      normalMap={pbr.brushedTitanium.normalMap}
      normalScale={NS_TITANIUM}
      metalness={1}
      roughness={0.26}
      clearcoat={0.55}
      envMapIntensity={1.35}
    />
  );
  const sideX = PHONE_W / 2 + BEVEL - 0.005;

  return (
    <group name="kit-titanium-phone-3d" position={position} rotation={rotation} scale={scale}>
      {/* Extruded Brushed Natural-Titanium Chassis */}
      <mesh geometry={assets.frameGeo} castShadow receiveShadow>
        {titanium}
      </mesh>

      {/* Subtle Machined Perimeter Titanium Chamfer Rim around Flush Cover Glass */}
      <mesh geometry={assets.frontRimLipGeo} position={[0, 0, FRONT_Z + 0.0028]}>
        <meshPhysicalMaterial
          color="#9CA49E"
          metalness={0.96}
          roughness={0.22}
          clearcoat={0.7}
          envMapIntensity={1.45}
        />
      </mesh>

      {/* Flush Obsidian Ceramic Shield Cover Glass Bezel */}
      <mesh geometry={assets.frontGlassGeo} position={[0, 0, FRONT_Z + 0.002]}>
        <meshPhysicalMaterial
          color="#060808"
          metalness={0}
          roughness={0.05}
          clearcoat={1}
          clearcoatRoughness={0.02}
          envMapIntensity={1.4}
        />
      </mesh>

      {/* Rounded 720×1520 OLED Display (calibrated at 1.17 below bloom 1.2) */}
      <mesh geometry={assets.screenGeo} position={[0, 0, FRONT_Z + 0.0042]}>
        <meshBasicMaterial map={assets.screenTexture} color={assets.screenColor} toneMapped={false} />
      </mesh>

      {/* Subtle Earpiece Micro-Slit tucked along upper bezel lip */}
      <mesh position={[0, PHONE_H / 2 - 0.072, FRONT_Z + 0.005]}>
        <planeGeometry args={[0.38, 0.018]} />
        <meshStandardMaterial color="#181C1A" roughness={0.85} />
      </mesh>

      {/* Dual-Band Diagonal Cover Glass Specular Sheen */}
      <mesh geometry={assets.frontGlassGeo} position={[0, 0, FRONT_Z + 0.007]}>
        <meshBasicMaterial
          map={assets.glare}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>

      {/* Action, Volume Up, Volume Down & Side Power Capsule Buttons */}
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

      {/* Dielectric Antenna Separation Bands */}
      {[
        [-sideX - 0.002, 2.25],
        [sideX + 0.002, 2.25],
        [-sideX - 0.002, -2.25],
        [sideX + 0.002, -2.25],
      ].map(([x, y], i) => (
        <mesh key={i} position={[x, y, 0]}>
          <boxGeometry args={[0.012, 0.04, PHONE_D * 0.9]} />
          <meshStandardMaterial color="#3D4340" roughness={0.58} />
        </mesh>
      ))}

      {/* Bottom Chamfered USB-C Port Collar + Recessed Speaker Grilles */}
      <mesh position={[0, -PHONE_H / 2 - BEVEL + 0.006, 0]} rotation={[0, 0, Math.PI / 2]}>
        <capsuleGeometry args={[0.046, 0.22, 6, 16]} />
        {buttonMat}
      </mesh>
      <mesh position={[0, -PHONE_H / 2 - BEVEL + 0.003, 0]} rotation={[0, 0, Math.PI / 2]}>
        <capsuleGeometry args={[0.033, 0.195, 6, 16]} />
        <meshStandardMaterial color="#0c0e0d" roughness={0.8} />
      </mesh>
      {[-0.62, -0.5, -0.38, 0.38, 0.5, 0.62].map((x) => (
        <mesh key={x} position={[x, -PHONE_H / 2 - BEVEL + 0.004, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.022, 0.022, 0.02, 16]} />
          <meshStandardMaterial color="#0c0e0d" roughness={0.8} />
        </mesh>
      ))}

      {/* Matte Textured Back Glass & Sculpted Tri-Lens Camera Plateau */}
      <mesh geometry={assets.backGlassGeo} position={[0, 0, -FRONT_Z - 0.002]} rotation={[0, Math.PI, 0]}>
        <meshPhysicalMaterial
          color="#5B645F"
          normalMap={pbr.matteLacquer.normalMap}
          normalScale={NS_TITANIUM}
          roughness={0.58}
          metalness={0.08}
          clearcoat={0.28}
        />
      </mesh>
      <group position={[0.62, 1.98, -FRONT_Z - 0.003]} rotation={[0, Math.PI, 0]}>
        <mesh geometry={assets.plateauGeo} castShadow>
          <meshPhysicalMaterial color="#656E69" roughness={0.14} metalness={0.16} clearcoat={1} />
        </mesh>
        {[
          [-0.24, 0.24],
          [-0.24, -0.24],
          [0.24, 0],
        ].map(([x, y], i) => (
          <group key={i} position={[x, y, 0.062]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.205, 0.215, 0.075, 40]} />
              <meshPhysicalMaterial color="#838B86" metalness={1} roughness={0.2} clearcoat={0.5} />
            </mesh>
            <mesh position={[0, 0, 0.032]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.165, 0.165, 0.022, 36]} />
              <meshPhysicalMaterial color="#13171A" metalness={0.7} roughness={0.25} />
            </mesh>
            <mesh position={[0, 0, 0.044]}>
              <circleGeometry args={[0.132, 36]} />
              <meshPhysicalMaterial color="#09131C" roughness={0.02} metalness={0.15} clearcoat={1} />
            </mesh>
            <mesh position={[0.036, 0.036, 0.046]}>
              <circleGeometry args={[0.026, 16]} />
              <meshBasicMaterial color="#4D708A" transparent opacity={0.45} />
            </mesh>
          </group>
        ))}
        {/* TrueTone LED Flash & LiDAR Scanner Port */}
        <mesh position={[0.24, 0.3, 0.042]}>
          <circleGeometry args={[0.088, 28]} />
          <meshPhysicalMaterial color="#EFE7D1" roughness={0.22} clearcoat={0.9} />
        </mesh>
        <mesh position={[0.24, -0.3, 0.042]}>
          <circleGeometry args={[0.082, 28]} />
          <meshPhysicalMaterial color="#16191B" roughness={0.16} clearcoat={0.8} />
        </mesh>
      </group>
    </group>
  );
};
