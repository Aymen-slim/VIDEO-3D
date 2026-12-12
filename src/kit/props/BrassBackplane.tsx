import React, { useMemo } from "react";
import * as THREE from "three";
import { getBeveledBoxGeometry, getMiteredFrameGeometry } from "../geometry";
import { getKitPbrLibrary } from "../materials";
import {
  BACKPLANE_DEFAULT_Y,
  BACKPLANE_DEFAULT_Z,
  PLINTH_TOP_Y,
  SITE_PALETTE,
} from "../tokens";

export interface BrassBackplaneProps {
  texture: THREE.Texture;
  position?: [number, number, number];
  width?: number;
  height?: number;
  frameColor?: string;
}

const NS_BRASS = new THREE.Vector2(0.45, 0.45);
const NS_FRAME = new THREE.Vector2(0.28, 0.28);
const NS_PAPER = new THREE.Vector2(0.16, 0.16);

/**
 * Museum-grade brushed-brass & deep-pine framed architectural presentation board.
 * Features a 4-rail mitered outer brass gallery profile (anisotropic grain follows every miter),
 * stepped recessed pine inner mat liner, matte cotton-rag print plane calibrated against glare,
 * subtle crown overhang lip, and datum-grounded dark-bronze pedestal stanchions.
 */
export const BrassBackplane: React.FC<BrassBackplaneProps> = ({
  texture,
  position = [0, BACKPLANE_DEFAULT_Y, BACKPLANE_DEFAULT_Z],
  width = 11.6,
  height = 7.2,
  frameColor = SITE_PALETTE.pineDark,
}) => {
  const pbr = useMemo(() => getKitPbrLibrary(), []);
  const artW = width - 0.4;
  const artH = height - 0.36;

  // Automatically seat mounting feet onto the terrazzo plinth datum when standing at gallery height
  const bottomOuterY = position[1] - (artH / 2 + 0.28);
  const stanchionH = Math.max(0.14, bottomOuterY - PLINTH_TOP_Y);
  const footOffsetX = width * 0.36;

  const geos = useMemo(
    () => ({
      backer: getBeveledBoxGeometry(width + 0.12, height + 0.12, 0.26, 0.025, 2, 0.22, 34),
      pineLiner: getMiteredFrameGeometry(artW, artH, 0.14, 0.13, 0.23, -0.06, "liner", 0.35),
      brassOuter: getMiteredFrameGeometry(
        artW + 0.25,
        artH + 0.23,
        0.165,
        0.165,
        0.31,
        -0.14,
        "gallery",
        0.36
      ),
      crownCap: getBeveledBoxGeometry(width + 0.42, 0.095, 0.56, 0.022, 2, 0.32, 32),
      baseRailLip: getBeveledBoxGeometry(width + 0.36, 0.085, 0.52, 0.02, 2, 0.32, 32),
      footPlate: getBeveledBoxGeometry(0.92, 0.05, 0.96, 0.012, 2, 0.7, 32),
      footCollar: getBeveledBoxGeometry(0.36, 0.06, 0.36, 0.01, 2, 0.8, 32),
    }),
    [width, height, artW, artH]
  );

  return (
    <group name="kit-brass-backplane" position={position}>
      {/* Solid Structural Panel Backer */}
      <mesh
        name="backplane-backer"
        geometry={geos.backer}
        position={[0, 0, -0.05]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial
          color={frameColor}
          normalMap={pbr.matteLacquer.normalMap}
          normalScale={NS_FRAME}
          roughnessMap={pbr.matteLacquer.roughnessMap}
          roughness={1.08}
          metalness={0.2}
        />
      </mesh>

      {/* Recessed Mitered Deep-Pine Architectural Inner Mat Liner */}
      <mesh name="backplane-pine-liner" geometry={geos.pineLiner} castShadow receiveShadow>
        <meshStandardMaterial
          color={frameColor}
          normalMap={pbr.matteLacquer.normalMap}
          normalScale={NS_FRAME}
          roughness={0.54}
          metalness={0.22}
        />
      </mesh>

      {/* Continuous 4-Rail Mitered Sculpted Brushed-Brass Gallery Frame */}
      <mesh name="backplane-brass-frame" geometry={geos.brassOuter} castShadow receiveShadow>
        <meshPhysicalMaterial
          map={pbr.brushedBrass.map}
          normalMap={pbr.brushedBrass.normalMap}
          normalScale={NS_BRASS}
          roughnessMap={pbr.brushedBrass.roughnessMap}
          roughness={1.0}
          metalness={0.93}
          clearcoat={0.24}
          clearcoatRoughness={0.2}
        />
      </mesh>

      {/* Subtle Stepped Museum Top Cornice & Lower Base Lip */}
      <mesh
        name="backplane-crown"
        geometry={geos.crownCap}
        position={[0, artH / 2 + 0.31, 0.08]}
        castShadow
      >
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
      <mesh
        name="backplane-base-lip"
        geometry={geos.baseRailLip}
        position={[0, -(artH / 2 + 0.3), 0.06]}
        castShadow
        receiveShadow
      >
        <meshPhysicalMaterial
          map={pbr.brushedBrass.map}
          normalMap={pbr.brushedBrass.normalMap}
          normalScale={NS_BRASS}
          roughnessMap={pbr.brushedBrass.roughnessMap}
          roughness={1.0}
          metalness={0.92}
          clearcoat={0.22}
          clearcoatRoughness={0.22}
        />
      </mesh>

      {/* Grounded Twin Architectural Stanchion Feet anchored onto Plinth Datum */}
      {[-footOffsetX, footOffsetX].map((fx, fi) => (
        <group key={fi} position={[fx, -(artH / 2 + 0.32), 0.0]}>
          <mesh position={[0, -stanchionH / 2, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.11, 0.125, stanchionH, 20]} />
            <meshStandardMaterial
              map={pbr.darkBronze.map}
              roughnessMap={pbr.darkBronze.roughnessMap}
              roughness={1.0}
              metalness={0.82}
            />
          </mesh>
          <mesh geometry={geos.footCollar} position={[0, -stanchionH + 0.065, 0]} castShadow>
            <meshPhysicalMaterial
              map={pbr.brushedBrass.map}
              roughnessMap={pbr.brushedBrass.roughnessMap}
              roughness={1.0}
              metalness={0.92}
              clearcoat={0.2}
            />
          </mesh>
          <mesh geometry={geos.footPlate} position={[0, -stanchionH + 0.025, 0]} castShadow receiveShadow>
            <meshStandardMaterial
              map={pbr.darkBronze.map}
              roughnessMap={pbr.darkBronze.roughnessMap}
              roughness={1.0}
              metalness={0.78}
            />
          </mesh>
        </group>
      ))}

      {/* Crisp Calibrated Matte Cotton-Rag Archival Board Face */}
      <mesh name="backplane-art-face" position={[0, 0, 0.115]} receiveShadow>
        <planeGeometry args={[artW + 0.02, artH + 0.02]} />
        <meshStandardMaterial
          map={texture}
          color="#E5E8DF"
          normalMap={pbr.paperNormal}
          normalScale={NS_PAPER}
          roughness={0.95}
          metalness={0}
          envMapIntensity={0.22}
        />
      </mesh>
    </group>
  );
};
