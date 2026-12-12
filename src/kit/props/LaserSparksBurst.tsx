import React from "react";
import * as THREE from "three";
import { getCachedGeometry } from "../geometry";
import { SITE_PALETTE } from "../tokens";

export interface LaserSparksBurstProps {
  origin: [number, number, number];
  active: boolean;
  frame: number;
  color?: string;
  spreadX?: number;
}

const UP_AXIS = new THREE.Vector3(0, 1, 0);

/**
 * Deterministic ballistic velocity-aligned spark streaks for laser cuts, fee slices, and heavy slams.
 * Each ember elongates proportionally to speed and orients along its analytic trajectory tangent.
 */
export const LaserSparksBurst: React.FC<LaserSparksBurstProps> = ({
  origin,
  active,
  frame,
  color = SITE_PALETTE.terracotta,
  spreadX = 2.6,
}) => {
  if (!active) return null;

  const sparkGeo = getCachedGeometry("vfx:sparkOcta:v2", () => new THREE.OctahedronGeometry(1, 0));
  const coreColor = new THREE.Color("#FFE4CC");
  const tailColor = new THREE.Color(color);
  const vel = new THREE.Vector3();
  const quat = new THREE.Quaternion();

  return (
    <group name="kit-laser-sparks-burst" position={origin}>
      {Array.from({ length: 20 }).map((_, i) => {
        const life = (frame * 0.082 + i * 0.237) % 1.0;
        const side = i % 2 === 0 ? 1 : -1;
        const seedX = (i / 19 - 0.5) * spreadX;
        const vx = Math.cos(i * 2.37) * 0.92;
        const vy0 = 1.25 + (i % 5) * 0.16;
        const gravity = 3.9;
        const vz = side * (0.42 + (i % 4) * 0.34);

        const x = seedX + vx * life;
        const y = vy0 * life - 0.5 * gravity * life * life;
        const z = vz * life;

        const vy = vy0 - gravity * life;
        vel.set(vx, vy, vz);
        const speed = Math.max(0.15, vel.length());
        vel.divideScalar(speed);
        quat.setFromUnitVectors(UP_AXIS, vel);

        const fade = Math.pow(Math.max(0, 1 - life), 1.15);
        const radius = Math.max(0.014, fade * 0.068);
        const streakLen = Math.max(0.045, fade * speed * 0.22);
        const tint = coreColor.clone().lerp(tailColor, Math.min(1, life * 0.95));

        return (
          <mesh
            key={i}
            geometry={sparkGeo}
            position={[x, y, z]}
            quaternion={[quat.x, quat.y, quat.z, quat.w]}
            scale={[radius, streakLen, radius]}
          >
            <meshBasicMaterial
              color={tint.multiplyScalar(1.1 + fade * 0.72)}
              toneMapped={false}
              transparent
              opacity={Math.min(1, fade * 1.4)}
              depthWrite={false}
            />
          </mesh>
        );
      })}
    </group>
  );
};
