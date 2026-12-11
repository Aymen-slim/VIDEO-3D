import React, { useMemo } from "react";
import { getTaxEditorialTextures } from "../textures";
import { BRASS_COLOR, PLINTH_TOP_Y, SITE_PALETTE } from "../tokens";
import { ContactShadowPlane } from "./ContactShadowPlane";

export interface OakGalleryTableProps {
  position?: [number, number, number];
  showContactShadow?: boolean;
}

/**
 * Elevated Nordic Oak Architectural Gallery Table (tabletop surface sits at y = 1.60).
 */
export const OakGalleryTable: React.FC<OakGalleryTableProps> = ({
  position = [0, PLINTH_TOP_Y, 0],
  showContactShadow = true,
}) => {
  const taxTex = useMemo(() => getTaxEditorialTextures(), []);

  return (
    <group>
      {showContactShadow && <ContactShadowPlane size={[11.8, 8.8]} opacity={0.78} />}
      <group position={position}>
        <mesh position={[0, 0.98, 0]} castShadow receiveShadow>
          <boxGeometry args={[10.4, 0.28, 7.6]} />
          <meshStandardMaterial
            map={taxTex.nordicOak.map}
            bumpMap={taxTex.nordicOak.bumpMap}
            bumpScale={0.03}
            roughness={0.62}
          />
        </mesh>
        <mesh position={[0, 0.98, 0]}>
          <boxGeometry args={[10.48, 0.08, 7.68]} />
          <meshStandardMaterial color={BRASS_COLOR} roughness={0.24} metalness={0.9} />
        </mesh>
        {[
          [-4.6, -3.2],
          [4.6, -3.2],
          [-4.6, 3.2],
          [4.6, 3.2],
        ].map(([lx, lz], i) => (
          <group key={i} position={[lx, 0.44, lz]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.16, 0.11, 0.88, 16]} />
              <meshStandardMaterial color={SITE_PALETTE.pineDark} roughness={0.45} metalness={0.35} />
            </mesh>
            <mesh position={[0, -0.38, 0]}>
              <cylinderGeometry args={[0.12, 0.12, 0.14, 16]} />
              <meshStandardMaterial color={BRASS_COLOR} roughness={0.24} metalness={0.9} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
};
