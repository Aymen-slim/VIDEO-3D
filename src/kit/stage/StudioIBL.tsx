import React, { useLayoutEffect } from "react";
import { useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";

export interface StudioIBLProps {
  environmentIntensity?: number;
}

/**
 * Baked architectural studio IBL softbox rig (resolution=256, frames=1)
 * calibrated to Scandinavian daylight studio intensity (0.82).
 */
export const StudioIBL: React.FC<StudioIBLProps> = ({ environmentIntensity = 0.82 }) => {
  const { scene } = useThree();
  useLayoutEffect(() => {
    scene.environmentIntensity = environmentIntensity;
  }, [scene, environmentIntensity]);

  return (
    <Environment resolution={256} frames={1}>
      <Lightformer
        form="rect"
        intensity={2.0}
        color="#FFFDF8"
        scale={[24, 14, 1]}
        position={[0, 14, 4]}
        rotation={[Math.PI / 2, 0, 0]}
      />
      <Lightformer
        form="rect"
        intensity={2.3}
        color="#FFF3DF"
        scale={[10, 12, 1]}
        position={[14, 6, 10]}
        target={[0, 2, 0]}
      />
      <Lightformer
        form="rect"
        intensity={1.45}
        color="#E4EFE8"
        scale={[14, 10, 1]}
        position={[-14, 7, 4]}
        target={[0, 2, 0]}
      />
      <Lightformer
        form="ring"
        intensity={1.7}
        color="#FFFFFF"
        scale={10}
        position={[0, 8, -14]}
        target={[0, 2, 0]}
      />
    </Environment>
  );
};
