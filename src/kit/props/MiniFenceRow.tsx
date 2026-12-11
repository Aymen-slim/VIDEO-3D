import React from "react";

export interface MiniFenceRowProps {
  position: [number, number, number];
  length: number;
  rotationY?: number;
}

/**
 * Miniature architectural white Nordic picket fence section.
 */
export const MiniFenceRow: React.FC<MiniFenceRowProps> = ({
  position,
  length,
  rotationY = 0,
}) => {
  const posts = Math.max(2, Math.round(length / 1.4) + 1);
  const pickets = Math.max(4, Math.floor(length / 0.2));
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.42, 0]} castShadow>
        <boxGeometry args={[length, 0.045, 0.045]} />
        <meshStandardMaterial color="#F6F5F0" roughness={0.68} />
      </mesh>
      <mesh position={[0, 0.16, 0]} castShadow>
        <boxGeometry args={[length, 0.045, 0.045]} />
        <meshStandardMaterial color="#F6F5F0" roughness={0.68} />
      </mesh>
      {Array.from({ length: posts }).map((_, i) => (
        <mesh key={`p-${i}`} position={[-length / 2 + (i / (posts - 1)) * length, 0.3, 0]} castShadow>
          <boxGeometry args={[0.075, 0.62, 0.075]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.65} />
        </mesh>
      ))}
      {Array.from({ length: pickets }).map((_, i) => (
        <mesh
          key={`k-${i}`}
          position={[-length / 2 + ((i + 0.5) / pickets) * length, 0.28, 0.025]}
          castShadow
        >
          <boxGeometry args={[0.09, 0.56, 0.02]} />
          <meshStandardMaterial color="#FAF9F5" roughness={0.72} />
        </mesh>
      ))}
    </group>
  );
};
