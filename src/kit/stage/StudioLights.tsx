import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RectAreaLightUniformsLib } from "three/addons/lights/RectAreaLightUniformsLib.js";

// Initialize LTC lookup tables once at module scope for physical RectAreaLight softboxes.
RectAreaLightUniformsLib.init();

export interface StudioLightsProps {
  /** Low residual ambient lift (kept restrained so shadows sculpt forms crisply). */
  ambientIntensity?: number;
  /** Sky-to-sage hemisphere fill multiplier. */
  hemiIntensity?: number;
  /** Warm camera-right RectAreaLight softbox luminance (nits). */
  keyIntensity?: number;
  /** Cool camera-left RectAreaLight softbox luminance (nits). */
  fillIntensity?: number;
  /** Rear overhead rim SpotLight output (candela, decay=2). */
  rimIntensity?: number;
  /** Primary shadow-casting architectural raking sunlight multiplier. */
  sunIntensity?: number;
  /** Shadow darkness multiplier (0..1). */
  shadowIntensity?: number;
  /** PCF shadow filter softness radius. */
  shadowRadius?: number;
  /** Disable shadow casting for diagnostic lighting checks. */
  castShadow?: boolean;
}

/**
 * Daylight Scandinavian Architectural Studio Lighting Rig (~2.8:1 editorial key-to-fill):
 * - Restrained ambient + warm-ivory/deep-sage hemisphere bounce (prevents bleached paper/plaques)
 * - Warm key & subtle cool fill RectAreaLight physical softboxes
 * - Sculptural candela rear rim SpotLight (decay=2)
 * - Tightened 2048px raking directional sunlight shadow frustum (`[-11.5, 11.5]`)
 */
export const StudioLights: React.FC<StudioLightsProps> = ({
  ambientIntensity = 0.08,
  hemiIntensity = 0.42,
  keyIntensity = 2.65,
  fillIntensity = 0.9,
  rimIntensity = 235,
  sunIntensity = 1.78,
  shadowIntensity = 0.84,
  shadowRadius = 2.1,
  castShadow = true,
}) => {
  const keySoftboxRef = useRef<THREE.RectAreaLight>(null);
  const fillSoftboxRef = useRef<THREE.RectAreaLight>(null);
  const spotTarget = useMemo(() => new THREE.Object3D(), []);
  const sunRef = useRef<THREE.DirectionalLight>(null);

  useLayoutEffect(() => {
    keySoftboxRef.current?.lookAt(0, 2.2, 0);
    fillSoftboxRef.current?.lookAt(0, 2.2, 0);
    if (sunRef.current) {
      sunRef.current.shadow.intensity = shadowIntensity;
    }
  }, [shadowIntensity]);

  return (
    <>
      <primitive object={spotTarget} position={[0, 2.2, 0]} />
      <ambientLight intensity={ambientIntensity} color="#F7F9F4" />
      <hemisphereLight args={["#F8FAF5", "#768579", hemiIntensity]} />

      <rectAreaLight
        ref={keySoftboxRef}
        color="#FFF2DA"
        intensity={keyIntensity}
        width={10}
        height={8.5}
        position={[13.5, 8.2, 7.5]}
      />
      <rectAreaLight
        ref={fillSoftboxRef}
        color="#D5E7DD"
        intensity={fillIntensity}
        width={12}
        height={8}
        position={[-14.2, 6.8, 4.8]}
      />

      <spotLight
        color="#FFFDF7"
        intensity={rimIntensity}
        distance={38}
        angle={0.52}
        penumbra={0.72}
        decay={2}
        position={[-5.2, 14.5, -10.8]}
        target={spotTarget}
      />

      <directionalLight
        ref={sunRef}
        position={[19, 21, 14]}
        intensity={sunIntensity}
        color="#FFF6E8"
        castShadow={castShadow}
        shadow-mapSize={[2048, 2048]}
        shadow-radius={shadowRadius}
        shadow-camera-left={-11.5}
        shadow-camera-right={11.5}
        shadow-camera-top={11.5}
        shadow-camera-bottom={-11.5}
        shadow-camera-near={6}
        shadow-camera-far={68}
        shadow-bias={-0.00018}
        shadow-normalBias={0.024}
      />
    </>
  );
};
