import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RectAreaLightUniformsLib } from "three/addons/lights/RectAreaLightUniformsLib.js";
import { SITE_PALETTE } from "../tokens";

// Initialize LTC lookup tables once at module scope for physical RectAreaLight softboxes
RectAreaLightUniformsLib.init();

/**
 * Daylight Scandinavian Architectural Studio Lighting Rig:
 * - Warm key & cool fill RectAreaLight softboxes
 * - Candela rim SpotLight (decay=2)
 * - Tightened 2048px directional sunlight shadow frustum
 */
export const StudioLights: React.FC = () => {
  const keySoftboxRef = useRef<THREE.RectAreaLight>(null);
  const fillSoftboxRef = useRef<THREE.RectAreaLight>(null);
  const spotTarget = useMemo(() => new THREE.Object3D(), []);

  useLayoutEffect(() => {
    keySoftboxRef.current?.lookAt(0, 2.4, 0);
    fillSoftboxRef.current?.lookAt(0, 2.4, 0);
  }, []);

  return (
    <>
      <primitive object={spotTarget} position={[0, 2.2, 0]} />
      <ambientLight intensity={0.34} color="#FFFFFF" />
      <hemisphereLight args={["#FFFFFF", SITE_PALETTE.sageMid, 0.58]} />

      <rectAreaLight
        ref={keySoftboxRef}
        color="#FFF3DC"
        intensity={3.2}
        width={11}
        height={9}
        position={[11, 8, 9]}
      />
      <rectAreaLight
        ref={fillSoftboxRef}
        color="#DCECE3"
        intensity={1.9}
        width={13}
        height={8}
        position={[-12, 7, 6]}
      />

      <spotLight
        color="#FFFDF8"
        intensity={180}
        distance={34}
        angle={0.56}
        penumbra={0.78}
        decay={2}
        position={[-3, 14, -10]}
        target={spotTarget}
      />

      <directionalLight
        position={[16, 26, 20]}
        intensity={1.75}
        color="#FFF8EC"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-radius={2.6}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
        shadow-camera-near={4}
        shadow-camera-far={72}
        shadow-bias={-0.00015}
        shadow-normalBias={0.022}
      />
    </>
  );
};
