import React, { useMemo } from "react";
import * as THREE from "three";
import {
  getBeveledBoxGeometry,
  getCachedGeometry,
  getFlutedShaftGeometry,
  getMiteredFrameGeometry,
} from "../geometry";
import { getKitPbrLibrary } from "../materials";
import { BRASS_HIGHLIGHT, SITE_PALETTE } from "../tokens";

export interface FlutedColumnProps {
  position?: [number, number, number];
  height: number;
  width?: number;
  depth?: number;
  color?: string;
  ribHighlightColor?: string;
  glowColor?: string;
  glowActive?: boolean;
  includeBasePad?: boolean;
}

const NS_BRASS = new THREE.Vector2(0.4, 0.4);
const NS_BRONZE = new THREE.Vector2(0.38, 0.38);
const NS_SHAFT = new THREE.Vector2(0.26, 0.26);

/**
 * Unit-scaled machined fluted architectural column with concave cove flutes wrapped cleanly
 * across all four faces, subtle stepped dark-bronze + brushed-brass plinth base (`height = 0.25`),
 * bracket-anchored cylindrical brass corner tension rods, and a mitered entablature capital
 * whose crown sits strictly at `baseZeroY + height + 0.2775` (zero per-frame geometry churn).
 */
export const FlutedColumn: React.FC<FlutedColumnProps> = ({
  position = [0, 0, 0],
  height,
  width = 2.16,
  depth = 1.76,
  color = SITE_PALETTE.terracotta,
  ribHighlightColor = SITE_PALETTE.terracottaLight,
  glowColor = SITE_PALETTE.terracotta,
  glowActive = true,
  includeBasePad = true,
}) => {
  const pbr = useMemo(() => getKitPbrLibrary(), []);
  const h = Math.max(0.12, height);
  const baseZeroY = includeBasePad ? 0.25 : 0;
  const flutesX = width >= 1.9 ? 5 : 4;
  const flutesZ = depth >= 1.65 ? 4 : 3;

  const rodOffsetX = width / 2 + 0.115;
  const rodOffsetZ = depth / 2 + 0.085;
  const corners: [number, number][] = [
    [-rodOffsetX, -rodOffsetZ],
    [rodOffsetX, -rodOffsetZ],
    [-rodOffsetX, rodOffsetZ],
    [rodOffsetX, rodOffsetZ],
  ];

  // Front vertical fillet highlight bead coordinates aligned directly onto shaft arris lands
  const filletXs = useMemo(() => {
    const marginX = Math.min(width * 0.11, 0.22);
    const usable = Math.max(0.05, width - marginX * 2);
    const pitch = usable / flutesX;
    return Array.from({ length: flutesX + 1 }, (_, i) => -width / 2 + marginX + i * pitch);
  }, [width, flutesX]);

  const geos = useMemo(
    () => ({
      baseLower: getBeveledBoxGeometry(width + 0.94, 0.115, depth + 0.84, 0.02, 2, 0.42, 32),
      baseReveal: getBeveledBoxGeometry(width + 0.66, 0.048, depth + 0.56, 0.012, 2, 0.5, 30),
      baseUpper: getBeveledBoxGeometry(width + 0.54, 0.095, depth + 0.46, 0.018, 2, 0.45, 32),
      shaft: getFlutedShaftGeometry(width, depth, flutesX, flutesZ),
      astragal: getBeveledBoxGeometry(width + 0.34, 0.05, depth + 0.28, 0.014, 2, 0.55, 30),
      echinus: getBeveledBoxGeometry(width + 0.42, 0.075, depth + 0.36, 0.018, 2, 0.46, 32),
      abacus: getBeveledBoxGeometry(width + 0.54, 0.1, depth + 0.46, 0.02, 2, 0.42, 32),
      crownBezel: getMiteredFrameGeometry(
        width + 0.16,
        depth + 0.1,
        0.1,
        0.09,
        0.062,
        0.0,
        "liner",
        0.65
      ),
      glowCore: getBeveledBoxGeometry(width + 0.2, 0.05, depth + 0.14, 0.012, 2, 0.5, 34),
      bracketArm: getBeveledBoxGeometry(0.18, 0.046, 0.052, 0.008, 1, 1.4, 30),
      rodCollar: getCachedGeometry(
        "col:rodCollar:v2",
        () => new THREE.CylinderGeometry(0.066, 0.066, 0.068, 18)
      ),
      rodShaft: getCachedGeometry(
        "col:rodShaft:v2",
        () => new THREE.CylinderGeometry(0.042, 0.042, 1, 18)
      ),
    }),
    [width, depth, flutesX, flutesZ]
  );

  const showBrackets = h > 0.36;
  const bracketYs = showBrackets ? [0.1, h - 0.1] : [h * 0.5];

  return (
    <group name="kit-fluted-column" position={position}>
      {/* Multi-Tiered Chamfered Dark-Bronze & Brushed-Brass Plinth Shoe (height = 0.25 exact) */}
      {includeBasePad && (
        <group name="column-base-pad">
          <mesh geometry={geos.baseLower} position={[0, 0.0575, 0]} castShadow receiveShadow>
            <meshPhysicalMaterial
              color="#4D4841"
              map={pbr.darkBronze.map}
              normalMap={pbr.darkBronze.normalMap}
              normalScale={NS_BRONZE}
              roughnessMap={pbr.darkBronze.roughnessMap}
              roughness={1.0}
              metalness={0.68}
              clearcoat={0.18}
              clearcoatRoughness={0.32}
            />
          </mesh>
          <mesh geometry={geos.baseReveal} position={[0, 0.136, 0]} castShadow receiveShadow>
            <meshPhysicalMaterial
              map={pbr.brushedBrass.map}
              normalMap={pbr.brushedBrass.normalMap}
              normalScale={NS_BRASS}
              roughnessMap={pbr.brushedBrass.roughnessMap}
              roughness={0.95}
              metalness={0.93}
              clearcoat={0.28}
              clearcoatRoughness={0.16}
            />
          </mesh>
          <mesh geometry={geos.baseUpper} position={[0, 0.203, 0]} castShadow receiveShadow>
            <meshPhysicalMaterial
              color="#555048"
              map={pbr.darkBronze.map}
              normalMap={pbr.darkBronze.normalMap}
              normalScale={NS_BRONZE}
              roughnessMap={pbr.darkBronze.roughnessMap}
              roughness={1.0}
              metalness={0.74}
              clearcoat={0.2}
              clearcoatRoughness={0.3}
            />
          </mesh>
        </group>
      )}

      <group position={[0, baseZeroY, 0]}>
        {/* All-Around Concave Cove-Fluted Architectural Shaft */}
        <mesh
          name="column-fluted-shaft"
          geometry={geos.shaft}
          position={[0, h / 2, 0]}
          scale={[1, h, 1]}
          castShadow
          receiveShadow
        >
          <meshPhysicalMaterial
            color={color}
            normalMap={pbr.matteLacquer.normalMap}
            normalScale={NS_SHAFT}
            roughnessMap={pbr.matteLacquer.roughnessMap}
            roughness={1.02}
            metalness={0.12}
            clearcoat={0.16}
            clearcoatRoughness={0.42}
          />
        </mesh>

        {/* Crisp Front Arris Fillet Lands catching asymmetric raking highlights */}
        {filletXs.map((fx, fi) => (
          <mesh
            key={fi}
            position={[fx, h / 2, depth / 2 + 0.008]}
            scale={[0.044, h, 0.018]}
          >
            <boxGeometry args={[1, 1, 1]} />
            <meshPhysicalMaterial
              color={ribHighlightColor}
              roughness={0.36}
              metalness={0.16}
              clearcoat={0.24}
              clearcoatRoughness={0.32}
            />
          </mesh>
        ))}

        {/* 4 Turned Cylindrical Brushed-Brass Corner Tension Rods + Anchor Collars */}
        {corners.map(([mx, mz], mi) => {
          const sx = mx < 0 ? 1 : -1;
          const sz = mz < 0 ? 1 : -1;
          return (
            <group key={mi}>
              <mesh
                geometry={geos.rodShaft}
                position={[mx, h / 2, mz]}
                scale={[1, h, 1]}
                castShadow
              >
                <meshPhysicalMaterial
                  map={pbr.brushedBrass.map}
                  normalMap={pbr.brushedBrass.normalMap}
                  normalScale={NS_BRASS}
                  roughnessMap={pbr.brushedBrass.roughnessMap}
                  roughness={0.9}
                  metalness={0.94}
                  clearcoat={0.3}
                  clearcoatRoughness={0.16}
                />
              </mesh>
              {bracketYs.map((by, bi) => (
                <group key={bi} position={[mx, by, mz]}>
                  <mesh geometry={geos.rodCollar}>
                    <meshPhysicalMaterial
                      color={BRASS_HIGHLIGHT}
                      roughness={0.22}
                      metalness={0.95}
                      clearcoat={0.3}
                    />
                  </mesh>
                  <mesh
                    geometry={geos.bracketArm}
                    position={[sx * 0.075, 0, sz * 0.055]}
                    rotation={[0, -sx * sz * 0.62, 0]}
                  >
                    <meshStandardMaterial
                      color="#4F4A42"
                      roughness={0.34}
                      metalness={0.82}
                    />
                  </mesh>
                </group>
              ))}
            </group>
          );
        })}

        {/* Stepped Architectural Entablature Capital (top datum === h + 0.2775 exact) */}
        <mesh geometry={geos.astragal} position={[0, h + 0.025, 0]} castShadow receiveShadow>
          <meshPhysicalMaterial
            map={pbr.brushedBrass.map}
            normalMap={pbr.brushedBrass.normalMap}
            normalScale={NS_BRASS}
            roughnessMap={pbr.brushedBrass.roughnessMap}
            roughness={0.92}
            metalness={0.94}
            clearcoat={0.28}
            clearcoatRoughness={0.16}
          />
        </mesh>
        <mesh geometry={geos.echinus} position={[0, h + 0.084, 0]} castShadow receiveShadow>
          <meshPhysicalMaterial
            color="#544F47"
            map={pbr.darkBronze.map}
            normalMap={pbr.darkBronze.normalMap}
            normalScale={NS_BRONZE}
            roughnessMap={pbr.darkBronze.roughnessMap}
            roughness={1.0}
            metalness={0.76}
            clearcoat={0.2}
            clearcoatRoughness={0.3}
          />
        </mesh>
        <mesh geometry={geos.abacus} position={[0, h + 0.168, 0]} castShadow receiveShadow>
          <meshPhysicalMaterial
            color="#4B463F"
            map={pbr.darkBronze.map}
            normalMap={pbr.darkBronze.normalMap}
            normalScale={NS_BRONZE}
            roughnessMap={pbr.darkBronze.roughnessMap}
            roughness={1.0}
            metalness={0.78}
            clearcoat={0.24}
            clearcoatRoughness={0.28}
          />
        </mesh>

        {/* Mitered Dark-Bronze Crown Frame cradling Controlled Satin-Opal Glow Diffuser */}
        <mesh
          geometry={geos.crownBezel}
          position={[0, h + 0.2155, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <meshPhysicalMaterial
            map={pbr.brushedBrass.map}
            roughnessMap={pbr.brushedBrass.roughnessMap}
            roughness={0.94}
            metalness={0.93}
            clearcoat={0.26}
          />
        </mesh>
        <mesh geometry={geos.glowCore} position={[0, h + 0.24, 0]}>
          <meshStandardMaterial
            color={glowActive ? glowColor : "#CFCBC2"}
            emissive={glowColor}
            emissiveIntensity={glowActive ? 1.05 : 0.28}
            roughness={0.32}
          />
        </mesh>
      </group>
    </group>
  );
};

export interface BrassDeltaBracketProps {
  position: [number, number, number];
  height: number;
  tickDirection?: "left" | "right";
}

/**
 * Precision vertical brushed-brass architectural elevation caliper gauge with machined
 * boss collars, tapered terminal finials, and quarter-span graduation rings.
 */
export const BrassDeltaBracket: React.FC<BrassDeltaBracketProps> = ({
  position,
  height,
  tickDirection = "left",
}) => {
  const pbr = useMemo(() => getKitPbrLibrary(), []);
  const h = Math.max(0.18, height);
  const dir = tickDirection === "left" ? -1 : 1;
  const grads = [0.25, 0.5, 0.75];

  const geos = useMemo(
    () => ({
      arm: getBeveledBoxGeometry(0.4, 0.044, 0.044, 0.008, 2, 1.5, 30),
      midTick: getBeveledBoxGeometry(0.17, 0.024, 0.024, 0.005, 1, 1.8, 30),
    }),
    []
  );

  return (
    <group name="kit-brass-delta-bracket" position={position}>
      {/* Main Turned Caliper Rod */}
      <mesh position={[0, h / 2, 0]} castShadow>
        <cylinderGeometry args={[0.036, 0.036, h, 18]} />
        <meshPhysicalMaterial
          map={pbr.brushedBrass.map}
          roughnessMap={pbr.brushedBrass.roughnessMap}
          roughness={0.88}
          metalness={0.95}
          clearcoat={0.3}
        />
      </mesh>

      {/* Bottom & Top Caliper Sleeves, Finial Cones, and Beveled Jaw Arms */}
      {[0.03, h].map((ty, ti) => (
        <group key={ti} position={[0, ty, 0]}>
          <mesh>
            <cylinderGeometry args={[0.064, 0.064, 0.085, 20]} />
            <meshPhysicalMaterial
              color={BRASS_HIGHLIGHT}
              roughness={0.2}
              metalness={0.96}
              clearcoat={0.32}
            />
          </mesh>
          <mesh
            position={[0, ti === 0 ? -0.078 : 0.078, 0]}
            rotation={[0, 0, ti === 0 ? Math.PI : 0]}
          >
            <coneGeometry args={[0.056, 0.078, 18]} />
            <meshPhysicalMaterial
              color={BRASS_HIGHLIGHT}
              roughness={0.2}
              metalness={0.96}
            />
          </mesh>
          <mesh geometry={geos.arm} position={[dir * 0.2, 0, 0]}>
            <meshPhysicalMaterial
              map={pbr.brushedBrass.map}
              roughnessMap={pbr.brushedBrass.roughnessMap}
              roughness={0.88}
              metalness={0.95}
              clearcoat={0.28}
            />
          </mesh>
          <mesh position={[dir * 0.43, 0, 0]} rotation={[0, 0, dir * -Math.PI / 2]}>
            <coneGeometry args={[0.032, 0.075, 12]} />
            <meshPhysicalMaterial
              color={BRASS_HIGHLIGHT}
              roughness={0.18}
              metalness={0.96}
            />
          </mesh>
        </group>
      ))}

      {/* Quarter-Span Graduation Rings & Sub-Ticks */}
      {h > 1.2 &&
        grads.map((f, gi) => {
          const isHalf = gi === 1;
          return (
            <group key={gi} position={[0, h * f, 0]}>
              <mesh>
                <cylinderGeometry args={[0.05, 0.05, 0.032, 16]} />
                <meshStandardMaterial color="#4D4840" roughness={0.34} metalness={0.84} />
              </mesh>
              <mesh
                geometry={geos.midTick}
                position={[dir * (isHalf ? 0.11 : 0.08), 0, 0]}
                scale={[isHalf ? 1.15 : 0.72, 1, 1]}
              >
                <meshPhysicalMaterial color={BRASS_HIGHLIGHT} roughness={0.22} metalness={0.95} />
              </mesh>
            </group>
          );
        })}
    </group>
  );
};
