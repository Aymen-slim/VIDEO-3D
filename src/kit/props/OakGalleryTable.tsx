import React, { useMemo } from "react";
import * as THREE from "three";
import {
  computeCreaseNormals,
  getBeveledBoxGeometry,
  getCachedGeometry,
} from "../geometry";
import { getKitPbrLibrary } from "../materials";
import { BRASS_HIGHLIGHT, PLINTH_TOP_Y, SITE_PALETTE } from "../tokens";
import { ContactShadowPlane } from "./ContactShadowPlane";

export interface OakGalleryTableProps {
  position?: [number, number, number];
  showContactShadow?: boolean;
}

const NS_OAK = new THREE.Vector2(0.36, 0.36);
const NS_BRASS = new THREE.Vector2(0.38, 0.38);

function getTableLegGeometries() {
  const shaft = getCachedGeometry("table:legShaft:v2", () => {
    // Tapered turned Scandinavian architectural leg from y = 0.16 (sabot seam) to y = 0.86
    const pts = [
      new THREE.Vector2(0.106, 0.16),
      new THREE.Vector2(0.118, 0.36),
      new THREE.Vector2(0.142, 0.64),
      new THREE.Vector2(0.162, 0.8),
      new THREE.Vector2(0.168, 0.86),
    ];
    return computeCreaseNormals(new THREE.LatheGeometry(pts, 24), 48);
  });

  const sabot = getCachedGeometry("table:legSabot:v2", () => {
    // Machined brushed-brass tapered ankle ferrule & floor glide spanning y = 0 .. 0.185
    const pts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.095, 0.0),
      new THREE.Vector2(0.102, 0.022),
      new THREE.Vector2(0.109, 0.155),
      new THREE.Vector2(0.118, 0.168),
      new THREE.Vector2(0.116, 0.184),
      new THREE.Vector2(0.104, 0.188),
    ];
    return computeCreaseNormals(new THREE.LatheGeometry(pts, 24), 38);
  });

  const topCollar = getCachedGeometry("table:legCollar:v2", () => {
    const pts = [
      new THREE.Vector2(0.162, 0.79),
      new THREE.Vector2(0.184, 0.805),
      new THREE.Vector2(0.188, 0.855),
      new THREE.Vector2(0.205, 0.875),
      new THREE.Vector2(0.205, 0.905),
    ];
    return computeCreaseNormals(new THREE.LatheGeometry(pts, 24), 36);
  });

  return { shaft, sabot, topCollar };
}

/**
 * Elevated pale quartersawn Nordic oak architectural gallery table.
 * Tabletop datum sits strictly at `position[1] + 1.12` (world `y = 1.60` at default position).
 */
export const OakGalleryTable: React.FC<OakGalleryTableProps> = ({
  position = [0, PLINTH_TOP_Y, 0],
  showContactShadow = true,
}) => {
  const pbr = useMemo(() => getKitPbrLibrary(), []);
  const legGeos = useMemo(() => getTableLegGeometries(), []);

  const geos = useMemo(
    () => ({
      tableTop: getBeveledBoxGeometry(10.4, 0.22, 7.6, 0.032, 3, 0.16, 36),
      brassBelt: getBeveledBoxGeometry(10.46, 0.044, 7.66, 0.012, 2, 0.34, 30),
      underTrim: getBeveledBoxGeometry(10.12, 0.045, 7.32, 0.012, 2, 0.32, 32),
      apronRailX: getBeveledBoxGeometry(9.2, 0.16, 0.22, 0.016, 2, 0.3, 32),
      apronRailZ: getBeveledBoxGeometry(0.22, 0.16, 6.4, 0.016, 2, 0.3, 32),
    }),
    []
  );

  const legCoords: [number, number][] = [
    [-4.55, -3.15],
    [4.55, -3.15],
    [-4.55, 3.15],
    [4.55, 3.15],
  ];

  return (
    <group name="kit-oak-gallery-table">
      {showContactShadow && (
        <ContactShadowPlane
          position={[position[0], position[1] + 0.008, position[2]]}
          size={[11.8, 8.8]}
          opacity={0.78}
        />
      )}
      <group position={position}>
        {/* Beveled Soap-Washed Quartersawn White Oak Tabletop (top === 1.01 + 0.11 = 1.12) */}
        <mesh
          name="table-oak-top"
          geometry={geos.tableTop}
          position={[0, 1.01, 0]}
          castShadow
          receiveShadow
        >
          <meshPhysicalMaterial
            map={pbr.nordicOak.map}
            normalMap={pbr.nordicOak.normalMap}
            normalScale={NS_OAK}
            roughnessMap={pbr.nordicOak.roughnessMap}
            roughness={1.04}
            metalness={0.01}
            clearcoat={0.1}
            clearcoatRoughness={0.58}
            envMapIntensity={0.62}
          />
        </mesh>

        {/* Precision Brushed-Brass Perimeter Edge Inlay Belt */}
        <mesh geometry={geos.brassBelt} position={[0, 0.995, 0]} castShadow>
          <meshPhysicalMaterial
            map={pbr.brushedBrass.map}
            normalMap={pbr.brushedBrass.normalMap}
            normalScale={NS_BRASS}
            roughnessMap={pbr.brushedBrass.roughnessMap}
            roughness={0.94}
            metalness={0.93}
            clearcoat={0.28}
            clearcoatRoughness={0.18}
          />
        </mesh>

        {/* Recessed Dark-Bronze Underside Chamfer Reveal */}
        <mesh geometry={geos.underTrim} position={[0, 0.892, 0]} receiveShadow>
          <meshStandardMaterial
            map={pbr.darkBronze.map}
            roughnessMap={pbr.darkBronze.roughnessMap}
            roughness={1.0}
            metalness={0.76}
          />
        </mesh>

        {/* Structural Perimeter Subframe Apron Rails joining all 4 legs */}
        {[-3.15, 3.15].map((az, i) => (
          <mesh key={`ax-${i}`} geometry={geos.apronRailX} position={[0, 0.82, az]} castShadow>
            <meshStandardMaterial color={SITE_PALETTE.pineDark} roughness={0.48} metalness={0.28} />
          </mesh>
        ))}
        {[-4.55, 4.55].map((ax, i) => (
          <mesh key={`az-${i}`} geometry={geos.apronRailZ} position={[ax, 0.82, 0]} castShadow>
            <meshStandardMaterial color={SITE_PALETTE.pineDark} roughness={0.48} metalness={0.28} />
          </mesh>
        ))}

        {/* 4 Turned Tapered Legs with Brass Socket Collars & Brushed-Brass Sabots */}
        {legCoords.map(([lx, lz], i) => (
          <group key={i} position={[lx, 0, lz]}>
            <mesh geometry={legGeos.shaft} castShadow receiveShadow>
              <meshPhysicalMaterial
                color={SITE_PALETTE.pineDark}
                roughness={0.44}
                metalness={0.24}
                clearcoat={0.22}
                clearcoatRoughness={0.34}
              />
            </mesh>
            <mesh geometry={legGeos.topCollar}>
              <meshPhysicalMaterial
                color={BRASS_HIGHLIGHT}
                roughness={0.24}
                metalness={0.94}
                clearcoat={0.26}
              />
            </mesh>
            <mesh geometry={legGeos.sabot} castShadow>
              <meshPhysicalMaterial
                map={pbr.brushedBrass.map}
                roughnessMap={pbr.brushedBrass.roughnessMap}
                roughness={0.92}
                metalness={0.94}
                clearcoat={0.28}
              />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
};
