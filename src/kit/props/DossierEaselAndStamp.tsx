import React, { useMemo } from "react";
import * as THREE from "three";
import { interpolate } from "remotion";
import { EASE_OUT, POWER3_IN } from "../motion";
import { getTaxEditorialTextures } from "../textures";
import { BRASS_COLOR, SITE_PALETTE } from "../tokens";

export interface DossierEaselAndStampProps {
  localFrame: number;
  stampHitFrame: number;
  dossierTexture: THREE.Texture;
  sealTexture: THREE.Texture;
  perimeterAccentColor?: string;
}

/**
 * Brushed-brass A-frame easel holding an angled archival dossier portfolio +
 * turned-oak & brass official stamp executing stillness-before-climax plunge onto the seal box.
 */
export const DossierEaselAndStamp: React.FC<DossierEaselAndStampProps> = ({
  localFrame,
  stampHitFrame,
  dossierTexture,
  sealTexture,
  perimeterAccentColor = SITE_PALETTE.logoEmerald,
}) => {
  const taxTex = useMemo(() => getTaxEditorialTextures(), []);

  const plungeT = interpolate(localFrame, [stampHitFrame - 7, stampHitFrame], [0, 1], {
    easing: POWER3_IN,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const liftOutT = interpolate(localFrame, [stampHitFrame + 14, stampHitFrame + 34], [0, 1], {
    easing: EASE_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const stamped = localFrame >= stampHitFrame;

  const hoverY = 5.65 - plungeT * 2.8;
  const stampPos: [number, number, number] = [
    1.32 + liftOutT * 2.45,
    hoverY + liftOutT * 0.2,
    0.72 - liftOutT * 0.25,
  ];
  const stampRotX = 0.42 * (1 - liftOutT);

  const sealScale = stamped
    ? interpolate(localFrame, [stampHitFrame, stampHitFrame + 10], [0.58, 1], {
        easing: EASE_OUT,
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;

  return (
    <group>
      {/* Brushed-Brass A-Frame Easel */}
      <group position={[0.15, 1.6, -1.05]}>
        <mesh position={[-1.4, 1.1, 0]} rotation={[-0.36, 0, 0]} castShadow>
          <boxGeometry args={[0.12, 2.5, 0.12]} />
          <meshStandardMaterial color={BRASS_COLOR} roughness={0.22} metalness={0.92} />
        </mesh>
        <mesh position={[1.4, 1.1, 0]} rotation={[-0.36, 0, 0]} castShadow>
          <boxGeometry args={[0.12, 2.5, 0.12]} />
          <meshStandardMaterial color={BRASS_COLOR} roughness={0.22} metalness={0.92} />
        </mesh>
        <mesh position={[0, 1.8, -0.32]} castShadow>
          <boxGeometry args={[3.1, 0.11, 0.11]} />
          <meshStandardMaterial color={BRASS_COLOR} roughness={0.22} metalness={0.92} />
        </mesh>
      </group>

      {/* Portfolio Dossier */}
      <group position={[0.15, 3.62, 0.05]} rotation={[-0.72, 0, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[5.15, 6.25, 0.24]} />
          <meshStandardMaterial color={stamped ? SITE_PALETTE.pineDeep : "#3A4440"} roughness={0.45} />
        </mesh>
        {[
          [-2.48, 3.03],
          [2.48, 3.03],
          [-2.48, -3.03],
          [2.48, -3.03],
        ].map(([cx, cy], ci) => (
          <mesh key={ci} position={[cx, cy, 0.03]}>
            <boxGeometry args={[0.32, 0.32, 0.28]} />
            <meshStandardMaterial color={BRASS_COLOR} roughness={0.22} metalness={0.92} />
          </mesh>
        ))}

        <mesh position={[0, 0, 0.145]}>
          <planeGeometry args={[4.75, 5.88]} />
          <meshStandardMaterial map={dossierTexture} roughness={0.96} metalness={0} />
        </mesh>

        {stamped && (
          <mesh position={[0, 0, 0.132]}>
            <boxGeometry args={[4.92, 6.04, 0.02]} />
            <meshStandardMaterial
              color={perimeterAccentColor}
              emissive={perimeterAccentColor}
              emissiveIntensity={1.1}
              toneMapped={false}
            />
          </mesh>
        )}

        {stamped && (
          <group position={[1.18, -1.78, 0.22]} scale={sealScale}>
            <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.78, 0.82, 0.14, 36]} />
              <meshStandardMaterial color={BRASS_COLOR} roughness={0.18} metalness={0.95} />
            </mesh>
            <mesh position={[0, 0, 0.078]}>
              <circleGeometry args={[0.72, 36]} />
              <meshStandardMaterial map={sealTexture} roughness={0.45} metalness={0.4} />
            </mesh>
          </group>
        )}
      </group>

      {/* Turned-Oak & Brushed-Brass Official Stamp */}
      <group position={stampPos} rotation={[stampRotX, 0, 0]}>
        <mesh position={[0, 0, 0]} castShadow>
          <cylinderGeometry args={[0.74, 0.78, 0.24, 32]} />
          <meshStandardMaterial color={BRASS_COLOR} roughness={0.2} metalness={0.95} />
        </mesh>
        <mesh position={[0, 0.22, 0]} castShadow>
          <cylinderGeometry args={[0.32, 0.48, 0.22, 24]} />
          <meshStandardMaterial color={BRASS_COLOR} roughness={0.22} metalness={0.94} />
        </mesh>
        <mesh position={[0, 0.72, 0]} castShadow>
          <cylinderGeometry args={[0.26, 0.22, 0.85, 24]} />
          <meshStandardMaterial map={taxTex.nordicOak.map} roughness={0.55} />
        </mesh>
        <mesh position={[0, 1.32, 0]} castShadow>
          <sphereGeometry args={[0.38, 24, 20]} />
          <meshStandardMaterial map={taxTex.nordicOak.map} roughness={0.5} />
        </mesh>
      </group>
    </group>
  );
};
