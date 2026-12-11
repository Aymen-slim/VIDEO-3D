import React from "react";
import * as THREE from "three";
import { BACKPLANE_DEFAULT_Y, BACKPLANE_DEFAULT_Z, BRASS_COLOR, SITE_PALETTE } from "../tokens";

export interface BrassBackplaneProps {
  texture: THREE.Texture;
  position?: [number, number, number];
  width?: number;
  height?: number;
  frameColor?: string;
}

/**
 * Museum-grade brushed-brass & deep-pine framed architectural presentation board.
 */
export const BrassBackplane: React.FC<BrassBackplaneProps> = ({
  texture,
  position = [0, BACKPLANE_DEFAULT_Y, BACKPLANE_DEFAULT_Z],
  width = 11.6,
  height = 7.2,
  frameColor = SITE_PALETTE.pineDark,
}) => (
  <group position={position}>
    <mesh castShadow receiveShadow>
      <boxGeometry args={[width, height, 0.32]} />
      <meshStandardMaterial color={frameColor} roughness={0.5} metalness={0.3} />
    </mesh>
    <mesh position={[0, height / 2 + 0.02, 0.05]}>
      <boxGeometry args={[width + 0.28, 0.24, 0.5]} />
      <meshStandardMaterial color={BRASS_COLOR} roughness={0.24} metalness={0.9} />
    </mesh>
    <mesh position={[0, -height / 2 + 0.05, 0.05]}>
      <boxGeometry args={[width + 0.28, 0.24, 0.5]} />
      <meshStandardMaterial color={BRASS_COLOR} roughness={0.24} metalness={0.9} />
    </mesh>
    <mesh position={[0, 0, 0.195]}>
      <planeGeometry args={[width - 0.4, height - 0.36]} />
      <meshStandardMaterial map={texture} roughness={0.84} metalness={0} />
    </mesh>
  </group>
);
