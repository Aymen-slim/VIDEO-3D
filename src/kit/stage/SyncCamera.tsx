import React from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";

export interface CamPose {
  pos: [number, number, number];
  lookAt: [number, number, number];
  fov: number;
  focusDist: number;
  focusRange: number;
  bokehScale: number;
}

/**
 * Deterministic telephoto perspective camera controller driven purely from React props.
 */
export const SyncCamera: React.FC<{ pose: CamPose }> = ({ pose }) => {
  const { camera } = useThree();
  const cam = camera as THREE.PerspectiveCamera;
  cam.position.set(pose.pos[0], pose.pos[1], pose.pos[2]);
  cam.lookAt(pose.lookAt[0], pose.lookAt[1], pose.lookAt[2]);
  if (Math.abs(cam.fov - pose.fov) > 0.01) {
    cam.fov = pose.fov;
    cam.updateProjectionMatrix();
  }
  return null;
};
