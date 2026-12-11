import React from "react";
import { SITE_PALETTE } from "../tokens";

export interface LaserSparksBurstProps {
  origin: [number, number, number];
  active: boolean;
  frame: number;
  color?: string;
  spreadX?: number;
}

/**
 * Deterministic flying octahedron embers for laser cuts, fee slices, and heavy slams.
 */
export const LaserSparksBurst: React.FC<LaserSparksBurstProps> = ({
  origin,
  active,
  frame,
  color = SITE_PALETTE.terracotta,
  spreadX = 2.6,
}) => {
  if (!active) return null;
  return (
    <group position={origin}>
      {Array.from({ length: 16 }).map((_, i) => {
        const life = (frame * 0.085 + i * 0.29) % 1.0;
        const side = i % 2 === 0 ? 1 : -1;
        const x = (i / 15 - 0.5) * spreadX + Math.cos(i * 2.1 + frame * 0.05) * life * 0.85;
        const y = 1.35 * life - 1.85 * life * life;
        const z = side * (0.35 + (i % 4) * 0.32) * life;
        const sc = Math.max(0.01, (1 - life) * 0.1);
        return (
          <mesh key={i} position={[x, y, z]} scale={sc} rotation={[life * 4, i, life * 3]}>
            <octahedronGeometry args={[1, 0]} />
            <meshStandardMaterial
              color="#FFF7D4"
              emissive={color}
              emissiveIntensity={3.0 * (1 - life)}
              toneMapped={false}
            />
          </mesh>
        );
      })}
    </group>
  );
};
