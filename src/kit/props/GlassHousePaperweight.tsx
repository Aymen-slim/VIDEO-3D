import React, { useMemo } from "react";
import * as THREE from "three";
import {
  applyWorldBoxUVs,
  computeCreaseNormals,
  getBeveledBoxGeometry,
  getCachedGeometry,
  getGabledBlockGeometry,
} from "../geometry";
import { getKitPbrLibrary } from "../materials";
import { BRASS_HIGHLIGHT, SITE_PALETTE } from "../tokens";

export interface GlassHousePaperweightProps {
  position?: [number, number, number];
  rotationY?: number;
  roofColor?: string;
  includeDeskInstruments?: boolean;
}

const NS_BRASS = new THREE.Vector2(0.36, 0.36);

function getInstrumentGeometries() {
  // Concave 3-fluted solid-brass triangular architect's scale ruler cross-section
  const triRuler = getCachedGeometry("desk:triRuler:v2", () => {
    const rOuter = 0.118;
    const rValley = 0.044;
    const s = new THREE.Shape();
    for (let i = 0; i < 3; i++) {
      const a0 = (i / 3) * Math.PI * 2 + Math.PI / 2;
      const aMid = a0 + Math.PI / 3;
      const a1 = ((i + 1) / 3) * Math.PI * 2 + Math.PI / 2;
      const p0x = Math.cos(a0 - 0.11) * rOuter;
      const p0y = Math.sin(a0 - 0.11) * rOuter;
      const pTipX = Math.cos(a0) * (rOuter + 0.008);
      const pTipY = Math.sin(a0) * (rOuter + 0.008);
      const p1x = Math.cos(a0 + 0.11) * rOuter;
      const p1y = Math.sin(a0 + 0.11) * rOuter;
      const vx = Math.cos(aMid) * rValley;
      const vy = Math.sin(aMid) * rValley;
      const n0x = Math.cos(a1 - 0.11) * rOuter;
      const n0y = Math.sin(a1 - 0.11) * rOuter;
      if (i === 0) s.moveTo(p0x, p0y);
      s.quadraticCurveTo(pTipX, pTipY, p1x, p1y);
      s.quadraticCurveTo(vx, vy, n0x, n0y);
    }
    s.closePath();

    const len = 2.7;
    const raw = new THREE.ExtrudeGeometry(s, {
      depth: len,
      bevelEnabled: true,
      bevelThickness: 0.018,
      bevelSize: 0.01,
      bevelSegments: 2,
      curveSegments: 8,
    });
    raw.translate(0, 0, -len / 2);
    const uv = applyWorldBoxUVs(raw, 0.9, 0.9);
    raw.dispose();
    return computeCreaseNormals(uv, 36);
  });

  // Streamlined LatheGeometry editorial fountain pen barrel + cap profile
  const penBody = getCachedGeometry("desk:penBody:v2", () => {
    const pts = [
      new THREE.Vector2(0.0, -0.96),
      new THREE.Vector2(0.022, -0.952),
      new THREE.Vector2(0.038, -0.88),
      new THREE.Vector2(0.052, -0.58),
      new THREE.Vector2(0.064, -0.1),
      new THREE.Vector2(0.068, 0.14),
      new THREE.Vector2(0.064, 0.42),
      new THREE.Vector2(0.051, 0.6),
      new THREE.Vector2(0.032, 0.72),
      new THREE.Vector2(0.028, 0.76),
    ];
    return computeCreaseNormals(new THREE.LatheGeometry(pts, 24), 48);
  });

  const penNib = getCachedGeometry("desk:penNib:v2", () => {
    const s = new THREE.Shape();
    s.moveTo(-0.026, 0);
    s.lineTo(0.026, 0);
    s.lineTo(0.032, 0.09);
    s.lineTo(0.0, 0.27);
    s.lineTo(-0.032, 0.09);
    s.closePath();
    const raw = new THREE.ExtrudeGeometry(s, {
      depth: 0.012,
      bevelEnabled: true,
      bevelThickness: 0.004,
      bevelSize: 0.003,
      bevelSegments: 2,
    });
    raw.translate(0, 0, -0.006);
    return computeCreaseNormals(raw, 34);
  });

  const penRing = getCachedGeometry("desk:penRing:v2", () => {
    return new THREE.CylinderGeometry(0.071, 0.071, 0.055, 24);
  });

  const penEndButton = getCachedGeometry("desk:penEndButton:v2", () => {
    return new THREE.CylinderGeometry(0.032, 0.038, 0.048, 20);
  });

  return { triRuler, penBody, penNib, penRing, penEndButton };
}

/**
 * Sculptural frosted-optical-crystal architectural gabled house paperweight seated on a
 * double-stepped brushed-brass plinth with standing-seam gabled roof and refracted interior
 * brass hearth core, optionally paired with a concave-fluted engraved triangular brass scale
 * ruler and turned fountain pen.
 */
export const GlassHousePaperweight: React.FC<GlassHousePaperweightProps> = ({
  position = [-3.35, 1.62, -0.75],
  rotationY = 0.48,
  roofColor = SITE_PALETTE.pineDeep,
  includeDeskInstruments = true,
}) => {
  const pbr = useMemo(() => getKitPbrLibrary(), []);
  const instr = useMemo(() => getInstrumentGeometries(), []);

  const geos = useMemo(
    () => ({
      feltPad: getBeveledBoxGeometry(1.78, 0.024, 1.48, 0.006, 1, 1.0, 30),
      baseLower: getBeveledBoxGeometry(1.88, 0.095, 1.58, 0.018, 2, 0.6, 32),
      baseUpper: getBeveledBoxGeometry(1.62, 0.052, 1.32, 0.014, 2, 0.65, 32),
      crystalCore: getGabledBlockGeometry(1.36, 0.78, 1.28, 1.08, 0.042),
      innerHearth: getGabledBlockGeometry(0.42, 0.28, 0.44, 0.34, 0.02),
      roofSlope: getBeveledBoxGeometry(0.96, 0.078, 1.24, 0.014, 2, 0.8, 32),
      roofSeam: getBeveledBoxGeometry(0.92, 0.022, 0.022, 0.005, 1, 1.4, 30),
      roofRidge: getBeveledBoxGeometry(0.09, 0.09, 1.28, 0.02, 2, 1.0, 34),
      penClip: getBeveledBoxGeometry(0.018, 0.56, 0.026, 0.005, 2, 2.0, 34),
    }),
    []
  );

  // Slope matches gable angle atan2(1.28 - 0.78, 1.36 / 2) = atan2(0.50, 0.68) ≈ 0.634 rad
  const slopeAngle = Math.atan2(0.5, 0.68);
  const seamOffsets = [-0.46, -0.23, 0, 0.23, 0.46];

  return (
    <group name="kit-glass-house-paperweight">
      <group position={position} rotation={[0, rotationY, 0]}>
        {/* Protective Dark-Pine Felt Base Pad seating flush onto tabletop (y = 1.60) */}
        <mesh geometry={geos.feltPad} position={[0, -0.008, 0]} receiveShadow>
          <meshStandardMaterial color="#2A3530" roughness={0.95} metalness={0} />
        </mesh>

        {/* Double-Stepped Chamfered Solid Brushed-Brass Plinth */}
        <mesh geometry={geos.baseLower} position={[0, 0.048, 0]} castShadow receiveShadow>
          <meshPhysicalMaterial
            map={pbr.brushedBrass.map}
            normalMap={pbr.brushedBrass.normalMap}
            normalScale={NS_BRASS}
            roughnessMap={pbr.brushedBrass.roughnessMap}
            roughness={0.9}
            metalness={0.94}
            clearcoat={0.32}
            clearcoatRoughness={0.14}
          />
        </mesh>
        <mesh geometry={geos.baseUpper} position={[0, 0.118, 0]} castShadow receiveShadow>
          <meshPhysicalMaterial
            color={BRASS_HIGHLIGHT}
            map={pbr.brushedBrass.map}
            roughnessMap={pbr.brushedBrass.roughnessMap}
            roughness={0.86}
            metalness={0.95}
            clearcoat={0.36}
            clearcoatRoughness={0.12}
          />
        </mesh>

        {/* Sculptural Miniature Brass Hearth Core Refracted Softly Inside Crystal */}
        <mesh geometry={geos.innerHearth} position={[0, 0.16, 0]}>
          <meshPhysicalMaterial
            color={BRASS_HIGHLIGHT}
            roughness={0.22}
            metalness={0.95}
            emissive="#8F733E"
            emissiveIntensity={0.22}
          />
        </mesh>

        {/* Monolithic Beveled Frosted Optical-Crystal Gabled House Body */}
        <mesh geometry={geos.crystalCore} position={[0, 0.14, 0]} castShadow>
          <meshPhysicalMaterial
            color="#E4EFE8"
            transmission={0.68}
            thickness={1.2}
            ior={1.52}
            attenuationColor="#B6CFC0"
            attenuationDistance={2.1}
            roughness={0.13}
            metalness={0.02}
            clearcoat={1.0}
            clearcoatRoughness={0.04}
            envMapIntensity={1.25}
          />
        </mesh>

        {/* Overhanging Standing-Seam Beveled Architectural Gabled Roof + Brass Ridge */}
        <group position={[0, 1.43, 0]}>
          {([-1, 1] as const).map((side) => (
            <group
              key={side}
              position={[side * 0.37, -0.255, 0]}
              rotation={[0, 0, -side * slopeAngle]}
            >
              <mesh geometry={geos.roofSlope} castShadow receiveShadow>
                <meshPhysicalMaterial
                  color={roofColor}
                  roughness={0.38}
                  metalness={0.24}
                  clearcoat={0.28}
                  clearcoatRoughness={0.28}
                />
              </mesh>
              {seamOffsets.map((sz, si) => (
                <mesh key={si} geometry={geos.roofSeam} position={[0, 0.046, sz]}>
                  <meshStandardMaterial color="#31413B" roughness={0.34} metalness={0.42} />
                </mesh>
              ))}
            </group>
          ))}
          <mesh geometry={geos.roofRidge} position={[0, 0.042, 0]} castShadow>
            <meshPhysicalMaterial
              color={BRASS_HIGHLIGHT}
              map={pbr.brushedBrass.map}
              roughness={0.2}
              metalness={0.96}
              clearcoat={0.34}
            />
          </mesh>
        </group>
      </group>

      {/* Architect's Concave-Fluted Engraved Brass Tri-Scale Ruler & Editorial Fountain Pen */}
      {includeDeskInstruments && (
        <group name="desk-architect-instruments">
          <group position={[-3.12, 1.665, 1.54]} rotation={[0.0, -0.34, 0.0]}>
            <mesh geometry={instr.triRuler} castShadow receiveShadow>
              <meshPhysicalMaterial
                map={pbr.brushedBrass.map}
                normalMap={pbr.brushedBrass.normalMap}
                normalScale={NS_BRASS}
                roughnessMap={pbr.brushedBrass.roughnessMap}
                roughness={0.88}
                metalness={0.94}
                clearcoat={0.3}
                clearcoatRoughness={0.14}
              />
            </mesh>
            {/* Engraved millimeter graduation strips inset along visible upper slopes */}
            <mesh position={[0.045, 0.036, 0]} rotation={[0, Math.PI / 2, 0]}>
              <planeGeometry args={[2.54, 0.072]} />
              <meshStandardMaterial
                map={pbr.scaleRulerMap}
                roughness={0.36}
                metalness={0.82}
              />
            </mesh>
          </group>

          <group position={[-2.58, 1.662, 1.62]} rotation={[Math.PI / 2, 0.0, -0.58]}>
            <mesh geometry={instr.penBody} castShadow receiveShadow>
              <meshPhysicalMaterial
                color={SITE_PALETTE.pineDark}
                roughness={0.22}
                metalness={0.18}
                clearcoat={0.92}
                clearcoatRoughness={0.1}
              />
            </mesh>
            <mesh geometry={instr.penRing} position={[0, 0.14, 0]}>
              <meshPhysicalMaterial
                color={BRASS_HIGHLIGHT}
                roughness={0.18}
                metalness={0.96}
                clearcoat={0.35}
              />
            </mesh>
            <mesh geometry={instr.penRing} position={[0, 0.22, 0]} scale={[0.98, 0.42, 0.98]}>
              <meshPhysicalMaterial
                color={BRASS_HIGHLIGHT}
                roughness={0.18}
                metalness={0.96}
              />
            </mesh>
            <mesh geometry={instr.penEndButton} position={[0, -0.92, 0]}>
              <meshPhysicalMaterial color={BRASS_HIGHLIGHT} roughness={0.2} metalness={0.96} />
            </mesh>
            <mesh geometry={geos.penClip} position={[0, -0.24, -0.075]} rotation={[0.04, 0, 0]}>
              <meshPhysicalMaterial
                color={BRASS_HIGHLIGHT}
                roughness={0.18}
                metalness={0.96}
                clearcoat={0.35}
              />
            </mesh>
            <mesh geometry={instr.penNib} position={[0, 0.74, 0]} rotation={[0.05, 0, 0]} castShadow>
              <meshPhysicalMaterial
                color={BRASS_HIGHLIGHT}
                roughness={0.14}
                metalness={0.98}
                clearcoat={0.4}
              />
            </mesh>
          </group>
        </group>
      )}
    </group>
  );
};
