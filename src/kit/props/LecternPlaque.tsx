import React, { useMemo } from "react";
import * as THREE from "three";
import { getBeveledBoxGeometry, getMiteredFrameGeometry } from "../geometry";
import { getKitPbrLibrary } from "../materials";
import { PLAQUE_DEFAULT_TILT_X, PLAQUE_DEFAULT_Y, SITE_PALETTE } from "../tokens";

export interface LecternPlaqueProps {
  texture: THREE.Texture;
  position?: [number, number, number];
  rotation?: [number, number, number];
  width?: number;
  height?: number;
  frameColor?: string;
}

const NS_BRASS = new THREE.Vector2(0.4, 0.4);
const NS_FRAME = new THREE.Vector2(0.24, 0.24);
const NS_PAPER = new THREE.Vector2(0.14, 0.14);

/**
 * Museum-framed angled engraved lectern plaque with mitered chamfered outer surround,
 * recessed brushed-brass inner fillet liner, subtle rear dark-bronze weighted easel block,
 * and glare-calibrated cotton-rag print surface (`roughness = 0.96`, muted `envMapIntensity`).
 *
 * Defaults to `y = 1.24` and `tiltX = -0.36` so it clears the terrazzo plinth cleanly.
 */
export const LecternPlaque: React.FC<LecternPlaqueProps> = ({
  texture,
  position = [0, PLAQUE_DEFAULT_Y, 2.15],
  rotation = [PLAQUE_DEFAULT_TILT_X, 0, 0],
  width = 3.2,
  height = 1.24,
  frameColor = SITE_PALETTE.pineDeep,
}) => {
  const pbr = useMemo(() => getKitPbrLibrary(), []);
  const artW = Math.max(0.4, width - 0.22);
  const artH = Math.max(0.26, height - 0.2);

  const geos = useMemo(
    () => ({
      body: getBeveledBoxGeometry(width, height, 0.11, 0.016, 2, 0.48, 34),
      outerFrame: getMiteredFrameGeometry(artW + 0.045, artH + 0.045, 0.095, 0.085, 0.1, -0.05, "gallery", 0.72),
      brassFillet: getMiteredFrameGeometry(artW, artH, 0.03, 0.03, 0.082, 0.0, "liner", 0.9),
      rearBlock: getBeveledBoxGeometry(width * 0.56, height * 0.46, 0.18, 0.018, 2, 0.6, 32),
      rearFootPin: getBeveledBoxGeometry(width * 0.62, 0.045, 0.075, 0.008, 2, 0.8, 30),
    }),
    [width, height, artW, artH]
  );

  return (
    <group name="kit-lectern-plaque" position={position} rotation={rotation}>
      {/* Solid Beveled Plaque Core */}
      <mesh geometry={geos.body} position={[0, 0, -0.012]} castShadow receiveShadow>
        <meshStandardMaterial
          color={frameColor}
          normalMap={pbr.matteLacquer.normalMap}
          normalScale={NS_FRAME}
          roughnessMap={pbr.matteLacquer.roughnessMap}
          roughness={1.06}
          metalness={0.18}
        />
      </mesh>

      {/* Mitered Sculpted Outer Border Molding */}
      <mesh geometry={geos.outerFrame} castShadow receiveShadow>
        <meshPhysicalMaterial
          color={frameColor}
          normalMap={pbr.matteLacquer.normalMap}
          normalScale={NS_FRAME}
          roughnessMap={pbr.matteLacquer.roughnessMap}
          roughness={1.0}
          metalness={0.22}
          clearcoat={0.22}
          clearcoatRoughness={0.34}
        />
      </mesh>

      {/* Jewel-Thin Recessed Brushed-Brass Inner Fillet Liner */}
      <mesh geometry={geos.brassFillet}>
        <meshPhysicalMaterial
          map={pbr.brushedBrass.map}
          normalMap={pbr.brushedBrass.normalMap}
          normalScale={NS_BRASS}
          roughnessMap={pbr.brushedBrass.roughnessMap}
          roughness={0.96}
          metalness={0.93}
          clearcoat={0.28}
          clearcoatRoughness={0.18}
        />
      </mesh>

      {/* Compact Rear Dark-Bronze Weighted Stand Block (stays well clear of bottom plane) */}
      <mesh
        geometry={geos.rearBlock}
        position={[0, -height * 0.14, -0.14]}
        rotation={[0.24, 0, 0]}
        castShadow
      >
        <meshStandardMaterial
          map={pbr.darkBronze.map}
          roughnessMap={pbr.darkBronze.roughnessMap}
          roughness={1.0}
          metalness={0.8}
        />
      </mesh>
      <mesh geometry={geos.rearFootPin} position={[0, -height * 0.44, 0.045]}>
        <meshStandardMaterial
          map={pbr.brushedBrass.map}
          roughness={0.28}
          metalness={0.9}
        />
      </mesh>

      {/* Glare-Calibrated Matte Archival Engraved Plaque Print Face */}
      <mesh position={[0, 0, 0.056]} receiveShadow>
        <planeGeometry args={[artW + 0.015, artH + 0.015]} />
        <meshStandardMaterial
          map={texture}
          color="#D5D9CE"
          normalMap={pbr.paperNormal}
          normalScale={NS_PAPER}
          roughness={0.97}
          metalness={0}
          envMapIntensity={0.14}
        />
      </mesh>
    </group>
  );
};
