import React, { useMemo } from "react";
import * as THREE from "three";
import { getTaxEditorialTextures } from "../textures";
import { BRASS_COLOR, BRASS_HIGHLIGHT, SITE_PALETTE } from "../tokens";

export interface BrassKeyOnTrayProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  /** Spring progress 0..1 controlling vertical settle of the key and fob onto the tray. */
  dropSpring?: number;
  /** Turns the velvet inlay terracotta when highlighting a warning/cost. */
  alert?: boolean;
  /** Optional 512x256 engraved fob tag texture (e.g. from createKeyTagTexture). */
  tagTexture?: THREE.Texture;
}

/**
 * Stepped Nordic oak & brushed-brass presentation tray holding a sculpted brass house key
 * with emerald bow inlay and optional split-ring architectural key tag.
 */
export const BrassKeyOnTray: React.FC<BrassKeyOnTrayProps> = ({
  position = [2.15, 0.56, 3.95],
  rotation = [0, -0.28, 0],
  dropSpring = 1,
  alert = false,
  tagTexture,
}) => {
  const taxTex = useMemo(() => getTaxEditorialTextures(), []);
  const keyHoverY = 0.68 + (1 - dropSpring) * 4.8;
  const keyRotZ = (1 - dropSpring) * 0.22;

  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, 0.18, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.75, 0.36, 2.45]} />
        <meshStandardMaterial
          map={taxTex.nordicOak.map}
          bumpMap={taxTex.nordicOak.bumpMap}
          bumpScale={0.025}
          roughness={0.62}
        />
      </mesh>
      <mesh position={[0, 0.37, 0]} receiveShadow>
        <boxGeometry args={[4.35, 0.04, 2.05]} />
        <meshStandardMaterial
          color={alert ? SITE_PALETTE.terracotta : SITE_PALETTE.pineDark}
          roughness={0.85}
        />
      </mesh>
      <mesh position={[0, 0.365, 0]}>
        <boxGeometry args={[4.82, 0.03, 2.52]} />
        <meshStandardMaterial color={BRASS_COLOR} roughness={0.24} metalness={0.9} />
      </mesh>

      <group position={[-0.25, keyHoverY, 0.04]} rotation={[0.38, 0, keyRotZ]}>
        <mesh position={[-1.08, 0, 0]} castShadow>
          <torusGeometry args={[0.56, 0.11, 18, 42]} />
          <meshStandardMaterial color={BRASS_COLOR} roughness={0.18} metalness={0.94} />
        </mesh>
        <mesh position={[-1.08, 0, 0]} castShadow>
          <cylinderGeometry args={[0.38, 0.38, 0.08, 28]} />
          <meshStandardMaterial color={SITE_PALETTE.logoEmerald} roughness={0.28} metalness={0.32} />
        </mesh>
        <mesh position={[-0.45, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.17, 0.19, 0.18, 20]} />
          <meshStandardMaterial color={BRASS_HIGHLIGHT} roughness={0.2} metalness={0.95} />
        </mesh>
        <mesh position={[0.45, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.105, 0.105, 1.72, 20]} />
          <meshStandardMaterial color={BRASS_COLOR} roughness={0.18} metalness={0.94} />
        </mesh>
        <mesh position={[0.88, -0.22, 0]} castShadow>
          <boxGeometry args={[0.15, 0.34, 0.09]} />
          <meshStandardMaterial color={BRASS_HIGHLIGHT} roughness={0.2} metalness={0.95} />
        </mesh>
        <mesh position={[1.08, -0.17, 0]} castShadow>
          <boxGeometry args={[0.12, 0.24, 0.09]} />
          <meshStandardMaterial color={BRASS_HIGHLIGHT} roughness={0.2} metalness={0.95} />
        </mesh>
        <mesh position={[1.26, -0.25, 0]} castShadow>
          <boxGeometry args={[0.14, 0.4, 0.09]} />
          <meshStandardMaterial color={BRASS_HIGHLIGHT} roughness={0.2} metalness={0.95} />
        </mesh>
      </group>

      {tagTexture && (
        <group position={[-1.58, keyHoverY - 0.12, 0.66]} rotation={[-0.25, 0.2, 0.12]}>
          <mesh position={[0.42, 0.22, -0.04]} rotation={[Math.PI / 2, 0.4, 0]}>
            <torusGeometry args={[0.16, 0.032, 12, 24]} />
            <meshStandardMaterial color={BRASS_COLOR} roughness={0.18} metalness={0.95} />
          </mesh>
          <mesh castShadow>
            <boxGeometry args={[1.08, 0.56, 0.075]} />
            <meshStandardMaterial color={BRASS_COLOR} roughness={0.22} metalness={0.92} />
          </mesh>
          <mesh position={[0, 0, 0.046]}>
            <planeGeometry args={[0.98, 0.48]} />
            <meshStandardMaterial map={tagTexture} roughness={0.92} metalness={0} />
          </mesh>
        </group>
      )}
    </group>
  );
};
