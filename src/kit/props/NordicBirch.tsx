import React from "react";

export interface NordicBirchProps {
  position: [number, number, number];
  scale?: number;
}

/**
 * Scandinavian Birch Tree (Bjørk) with white bark, dark rings, and sage-olive canopy clusters.
 */
export const NordicBirch: React.FC<NordicBirchProps> = ({ position, scale = 1 }) => (
  <group position={position} scale={scale}>
    <mesh position={[0, 1.35, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.07, 0.11, 2.7, 8]} />
      <meshStandardMaterial color="#EFECE6" roughness={0.82} />
    </mesh>
    {[0.65, 1.25, 1.8].map((by, i) => (
      <mesh key={i} position={[0, by, 0]}>
        <cylinderGeometry args={[0.095 - i * 0.008, 0.1 - i * 0.008, 0.08, 8]} />
        <meshStandardMaterial color="#3A3834" roughness={0.9} />
      </mesh>
    ))}
    <mesh position={[0, 2.85, 0]} castShadow receiveShadow>
      <dodecahedronGeometry args={[0.92, 1]} />
      <meshStandardMaterial color="#8A9E7E" roughness={0.86} flatShading />
    </mesh>
    <mesh position={[0.48, 2.45, 0.22]} castShadow>
      <dodecahedronGeometry args={[0.64, 1]} />
      <meshStandardMaterial color="#A3B48D" roughness={0.86} flatShading />
    </mesh>
    <mesh position={[-0.45, 2.55, -0.18]} castShadow>
      <dodecahedronGeometry args={[0.68, 1]} />
      <meshStandardMaterial color="#6D8475" roughness={0.86} flatShading />
    </mesh>
  </group>
);
