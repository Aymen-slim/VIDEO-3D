import React, { useMemo } from "react";
import { getTaxEditorialTextures } from "../textures";
import { BRASS_COLOR, SITE_PALETTE } from "../tokens";

export interface BorettslagBuildingProps {
  position?: [number, number, number];
  scale?: number;
  rotationY?: number;
}

/**
 * 3-story Scandinavian Borettslag apartment building volume
 * (stone base, warm stucco + Nordic oak bay, recessed warm-lit windows, brass balconies).
 */
export const BorettslagBuilding: React.FC<BorettslagBuildingProps> = ({
  position = [0, 0, 0],
  scale = 1,
  rotationY = 0,
}) => {
  const taxTex = useMemo(() => getTaxEditorialTextures(), []);

  return (
    <group position={position} scale={scale} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.4, 0.44, 2.7]} />
        <meshStandardMaterial color="#4A5159" roughness={0.82} />
      </mesh>
      <mesh position={[0, 1.85, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.2, 2.86, 2.46]} />
        <meshStandardMaterial color="#F2EFE8" roughness={0.68} />
      </mesh>
      <mesh position={[-0.85, 1.85, 1.245]} castShadow>
        <boxGeometry args={[1.05, 2.72, 0.06]} />
        <meshStandardMaterial
          map={taxTex.nordicOak.map}
          bumpMap={taxTex.nordicOak.bumpMap}
          bumpScale={0.02}
          roughness={0.64}
        />
      </mesh>
      <mesh position={[0, 3.36, 0]} castShadow>
        <boxGeometry args={[3.48, 0.18, 2.74]} />
        <meshStandardMaterial color={SITE_PALETTE.pineDark} roughness={0.44} metalness={0.3} />
      </mesh>
      <mesh position={[0, 3.47, 0]}>
        <boxGeometry args={[3.52, 0.05, 2.78]} />
        <meshStandardMaterial color={BRASS_COLOR} roughness={0.22} metalness={0.9} />
      </mesh>

      {[1.0, 1.85, 2.7].map((wy, rowIdx) => (
        <React.Fragment key={`row-${rowIdx}`}>
          {[-0.85, 0.1, 0.95].map((wx, colIdx) => (
            <group key={`win-${rowIdx}-${colIdx}`} position={[wx, wy, 1.24]}>
              <mesh>
                <boxGeometry args={[0.54, 0.56, 0.05]} />
                <meshStandardMaterial color={SITE_PALETTE.pineDark} roughness={0.4} />
              </mesh>
              <mesh position={[0, 0, 0.028]}>
                <planeGeometry args={[0.42, 0.44]} />
                <meshStandardMaterial
                  color="#FFF7D4"
                  emissive="#FFCB7A"
                  emissiveIntensity={0.45}
                  roughness={0.2}
                />
              </mesh>
            </group>
          ))}
          {rowIdx > 0 && (
            <group position={[0.52, wy - 0.3, 1.44]}>
              <mesh castShadow>
                <boxGeometry args={[1.65, 0.07, 0.42]} />
                <meshStandardMaterial color="#D8D4CB" roughness={0.7} />
              </mesh>
              <mesh position={[0, 0.18, 0.19]}>
                <boxGeometry args={[1.65, 0.04, 0.04]} />
                <meshStandardMaterial color={BRASS_COLOR} roughness={0.24} metalness={0.92} />
              </mesh>
              {[-0.75, -0.25, 0.25, 0.75].map((rx, ri) => (
                <mesh key={ri} position={[rx, 0.09, 0.19]}>
                  <boxGeometry args={[0.03, 0.18, 0.03]} />
                  <meshStandardMaterial color={SITE_PALETTE.pineDark} roughness={0.4} />
                </mesh>
              ))}
            </group>
          )}
        </React.Fragment>
      ))}
    </group>
  );
};
