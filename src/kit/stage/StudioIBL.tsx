import React, { useLayoutEffect } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";

export interface StudioIBLProps {
  /** Global environment lighting multiplier (default 0.82 per VurderBoligen style guide). */
  environmentIntensity?: number;
  /** Key softbox radiance multiplier for metallic highlight roll-off. */
  keyRadiance?: number;
  /** Fill softbox radiance multiplier controlling cool side bounce. */
  fillRadiance?: number;
}

/**
 * Baked architectural tabletop studio IBL softbox dome (`resolution=256, frames=1`).
 *
 * Uses an offset overhead strip bank (avoiding glare wash on forward-tilted plaques/dossiers),
 * warm asymmetric key window, restrained cool Nordic sky fill, and deliberate dark negative-fill
 * bounce cards so brushed brass, dark bronze, titanium, and crystal glass show crisp tonal turnover.
 */
export const StudioIBL: React.FC<StudioIBLProps> = ({
  environmentIntensity = 0.82,
  keyRadiance = 1.0,
  fillRadiance = 1.0,
}) => {
  const { scene } = useThree();
  useLayoutEffect(() => {
    scene.environmentIntensity = environmentIntensity;
  }, [scene, environmentIntensity]);

  return (
    <Environment resolution={256} frames={1}>
      {/* Soft sage-ivory room enclosure keeping shadow crevices harmonious, never muddy black */}
      <mesh scale={48}>
        <sphereGeometry args={[1, 20, 14]} />
        <meshBasicMaterial color="#CED6C8" side={THREE.BackSide} />
      </mesh>

      {/* Rear-offset overhead diffuser strip: paints sharp top-bevel highlights without washing tilted paper */}
      <Lightformer
        form="rect"
        intensity={2.15 * keyRadiance}
        color="#FFFDF8"
        scale={[22, 7.5, 1]}
        position={[0, 14.5, -2.5]}
        rotation={[Math.PI / 2, 0, 0]}
      />

      {/* Primary warm studio window bank (camera-right raking angle) */}
      <Lightformer
        form="rect"
        intensity={3.15 * keyRadiance}
        color="#FFF2DC"
        scale={[9.5, 13, 1]}
        position={[15, 7.5, 8]}
        target={[0, 2, 0]}
      />

      {/* Crisp thin specular kicker strip alongside key window for double brass chamfer ribbons */}
      <Lightformer
        form="rect"
        intensity={4.2 * keyRadiance}
        color="#FFF9EE"
        scale={[1.8, 12, 1]}
        position={[12, 11, 13]}
        target={[0, 2.2, 0]}
      />

      {/* Restrained cool Scandinavian north-sky fill card */}
      <Lightformer
        form="rect"
        intensity={1.15 * fillRadiance}
        color="#D4E4DC"
        scale={[12, 9, 1]}
        position={[-15.5, 7, 4.5]}
        target={[0, 2, 0]}
      />

      {/* Rear rim halo carving metallic silhouettes from the daylight cyclorama */}
      <Lightformer
        form="ring"
        intensity={1.9 * keyRadiance}
        color="#FFFFFF"
        scale={10}
        position={[-1.5, 9.5, -15]}
        target={[0, 2.2, 0]}
      />

      {/* Negative-fill studio flags giving authentic contrast bands across brass, bronze & titanium */}
      <Lightformer
        form="rect"
        intensity={0.22}
        color="#2A3631"
        scale={[18, 9, 1]}
        position={[0, 2.2, 18]}
        target={[0, 2, 0]}
      />
      <Lightformer
        form="rect"
        intensity={0.14}
        color="#232E29"
        scale={[12, 10, 1]}
        position={[-12, 3.5, -11]}
        target={[0, 2, 0]}
      />
      <Lightformer
        form="rect"
        intensity={0.22}
        color="#3D4640"
        scale={[28, 28, 1]}
        position={[0, -9, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      />
    </Environment>
  );
};
