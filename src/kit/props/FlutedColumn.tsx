import React from "react";
import { BRASS_COLOR, DARK_BRONZE, SITE_PALETTE } from "../tokens";

export interface FlutedColumnProps {
  position?: [number, number, number];
  height: number;
  width?: number;
  depth?: number;
  color?: string;
  ribHighlightColor?: string;
  glowColor?: string;
  glowActive?: boolean;
  includeBasePad?: boolean;
}

/**
 * Unit-scaled fluted architectural column with 4 brushed-brass corner mullions,
 * dark-bronze crest cap, and optional glowing top accent strip (zero per-frame geometry churn).
 */
export const FlutedColumn: React.FC<FlutedColumnProps> = ({
  position = [0, 0, 0],
  height,
  width = 2.16,
  depth = 1.76,
  color = SITE_PALETTE.terracotta,
  ribHighlightColor = SITE_PALETTE.terracottaLight,
  glowColor = SITE_PALETTE.terracotta,
  glowActive = true,
  includeBasePad = true,
}) => {
  const h = Math.max(0.12, height);
  const baseZeroY = includeBasePad ? 0.25 : 0;
  const xs = [-0.4, -0.24, -0.08, 0.08, 0.24, 0.4].map((f) => f * width);
  const halfW = width / 2;
  const halfD = depth / 2;

  return (
    <group position={position}>
      {includeBasePad && (
        <mesh position={[0, 0.12, 0]} castShadow receiveShadow>
          <boxGeometry args={[width + 0.98, 0.26, depth + 0.88]} />
          <meshStandardMaterial color={DARK_BRONZE} roughness={0.38} metalness={0.5} />
        </mesh>
      )}

      <group position={[0, baseZeroY, 0]}>
        <mesh position={[0, h / 2, 0]} scale={[width, h, depth]} castShadow receiveShadow>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color={color} roughness={0.34} metalness={0.14} />
        </mesh>

        {xs.map((fx, fi) => (
          <mesh
            key={fi}
            position={[fx, h / 2, halfD + 0.03]}
            scale={[0.105, h, 0.105]}
            castShadow
          >
            <cylinderGeometry args={[1, 1, 1, 14]} />
            <meshStandardMaterial
              color={fi % 2 === 0 ? ribHighlightColor : color}
              roughness={0.28}
            />
          </mesh>
        ))}

        {[
          [-halfW - 0.14, -halfD - 0.1],
          [halfW + 0.14, -halfD - 0.1],
          [-halfW - 0.14, halfD + 0.1],
          [halfW + 0.14, halfD + 0.1],
        ].map(([mx, mz], mi) => (
          <mesh key={mi} position={[mx, h / 2, mz]} scale={[0.1, h, 0.1]} castShadow>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color={BRASS_COLOR} roughness={0.22} metalness={0.92} />
          </mesh>
        ))}

        <mesh position={[0, h + 0.11, 0]} scale={[width + 0.52, 0.22, depth + 0.44]} castShadow>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color={DARK_BRONZE} roughness={0.32} metalness={0.72} />
        </mesh>
        <mesh position={[0, h + 0.24, 0]} scale={[width + 0.3, 0.075, depth + 0.22]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial
            color="#FFD9D2"
            emissive={glowColor}
            emissiveIntensity={glowActive ? 1.55 : 0.45}
            toneMapped={false}
          />
        </mesh>
      </group>
    </group>
  );
};

export interface BrassDeltaBracketProps {
  position: [number, number, number];
  height: number;
  tickDirection?: "left" | "right";
}

/**
 * Vertical brushed-brass elevation caliper rod with top & bottom measurement ticks.
 */
export const BrassDeltaBracket: React.FC<BrassDeltaBracketProps> = ({
  position,
  height,
  tickDirection = "left",
}) => {
  const dir = tickDirection === "left" ? -1 : 1;
  return (
    <group position={position}>
      <mesh position={[0, height / 2, 0]}>
        <cylinderGeometry args={[0.045, 0.045, height, 12]} />
        <meshStandardMaterial color={BRASS_COLOR} roughness={0.22} metalness={0.94} />
      </mesh>
      <mesh position={[dir * 0.18, 0.04, 0]}>
        <boxGeometry args={[0.36, 0.045, 0.045]} />
        <meshStandardMaterial color={BRASS_COLOR} roughness={0.22} metalness={0.94} />
      </mesh>
      <mesh position={[dir * 0.18, height, 0]}>
        <boxGeometry args={[0.36, 0.045, 0.045]} />
        <meshStandardMaterial color={BRASS_COLOR} roughness={0.22} metalness={0.94} />
      </mesh>
    </group>
  );
};
