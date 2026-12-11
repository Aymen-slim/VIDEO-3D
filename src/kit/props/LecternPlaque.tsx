import React from "react";
import * as THREE from "three";
import { PLAQUE_DEFAULT_TILT_X, PLAQUE_DEFAULT_Y, SITE_PALETTE } from "../tokens";

export interface LecternPlaqueProps {
  texture: THREE.Texture;
  position?: [number, number, number];
  rotation?: [number, number, number];
  width?: number;
  height?: number;
  frameColor?: string;
}

/**
 * Matte angled engraved museum lectern plaque (`roughness = 0.96, metalness = 0`).
 * Defaults to `y = 1.24` and `tiltX = -0.36` so it never clips into the terrazzo plinth.
 */
export const LecternPlaque: React.FC<LecternPlaqueProps> = ({
  texture,
  position = [0, PLAQUE_DEFAULT_Y, 2.15],
  rotation = [PLAQUE_DEFAULT_TILT_X, 0, 0],
  width = 3.2,
  height = 1.24,
  frameColor = SITE_PALETTE.pineDeep,
}) => (
  <group position={position} rotation={rotation}>
    <mesh castShadow>
      <boxGeometry args={[width, height, 0.12]} />
      <meshStandardMaterial color={frameColor} roughness={0.55} />
    </mesh>
    <mesh position={[0, 0, 0.072]}>
      <planeGeometry args={[width - 0.15, height - 0.14]} />
      <meshStandardMaterial map={texture} roughness={0.96} metalness={0} />
    </mesh>
  </group>
);
