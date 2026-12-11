import React, { useMemo } from "react";
import { getContactShadowMap } from "../textures";
import { CONTACT_SHADOW_Y } from "../tokens";

export interface ContactShadowPlaneProps {
  position?: [number, number, number];
  size: [number, number];
  opacity?: number;
}

/**
 * Soft radial ambient occlusion quad grounding props on the terrazzo/oak plinth.
 */
export const ContactShadowPlane: React.FC<ContactShadowPlaneProps> = ({
  position = [0, CONTACT_SHADOW_Y, 0],
  size,
  opacity = 0.85,
}) => {
  const shadowMap = useMemo(() => getContactShadowMap(), []);
  return (
    <mesh position={position} rotation={[-Math.PI / 2, 0, 0]} renderOrder={1}>
      <planeGeometry args={size} />
      <meshBasicMaterial map={shadowMap} transparent opacity={opacity} depthWrite={false} />
    </mesh>
  );
};
