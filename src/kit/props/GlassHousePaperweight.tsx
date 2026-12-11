import React from "react";
import { BRASS_COLOR, SITE_PALETTE } from "../tokens";

export interface GlassHousePaperweightProps {
  position?: [number, number, number];
  rotationY?: number;
  roofColor?: string;
  includeDeskInstruments?: boolean;
}

/**
 * Sculptural frosted-glass architectural scale house paperweight on a brass base,
 * optionally paired with a triangular brass architect's scale ruler & fountain pen.
 */
export const GlassHousePaperweight: React.FC<GlassHousePaperweightProps> = ({
  position = [-3.35, 1.62, -0.75],
  rotationY = 0.48,
  roofColor = SITE_PALETTE.pineDeep,
  includeDeskInstruments = true,
}) => (
  <group>
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.06, 0]} castShadow>
        <boxGeometry args={[1.85, 0.12, 1.55]} />
        <meshStandardMaterial color={BRASS_COLOR} roughness={0.22} metalness={0.92} />
      </mesh>
      <mesh position={[0, 0.56, 0]} castShadow>
        <boxGeometry args={[1.38, 0.88, 1.1]} />
        <meshPhysicalMaterial
          color="#EDF5F0"
          transmission={0.55}
          thickness={0.7}
          roughness={0.12}
          ior={1.45}
        />
      </mesh>
      <mesh position={[0, 1.24, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[1.18, 0.58, 4]} />
        <meshStandardMaterial color={roofColor} roughness={0.38} metalness={0.18} />
      </mesh>
    </group>

    {includeDeskInstruments && (
      <>
        <group position={[-3.15, 1.67, 1.55]} rotation={[Math.PI / 2, 0.08, -0.32]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.11, 0.11, 2.75, 3]} />
            <meshStandardMaterial color={BRASS_COLOR} roughness={0.22} metalness={0.92} />
          </mesh>
        </group>
        <group position={[-2.65, 1.65, 1.65]} rotation={[Math.PI / 2, 0, -0.58]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.055, 0.042, 2.05, 14]} />
            <meshStandardMaterial color={SITE_PALETTE.pineDark} roughness={0.35} metalness={0.65} />
          </mesh>
        </group>
      </>
    )}
  </group>
);
