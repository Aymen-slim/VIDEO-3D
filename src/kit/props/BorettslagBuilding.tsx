import React, { useMemo } from "react";
import * as THREE from "three";
import { getBeveledBoxGeometry, getMiteredFrameGeometry } from "../geometry";
import { getKitPbrLibrary } from "../materials";
import { mulberry32 } from "../textures";
import { BRASS_HIGHLIGHT, SITE_PALETTE } from "../tokens";

export interface BorettslagBuildingProps {
  position?: [number, number, number];
  scale?: number;
  rotationY?: number;
  /** Deterministic seed controlling warm apartment lighting occupancy & micro-variation. */
  seed?: number;
}

export interface BorettslagWindowSlot {
  id: string;
  face: "front" | "left" | "right";
  floor: number;
  position: [number, number, number];
  rotationY: number;
  width: number;
  height: number;
  isDoorPair: boolean;
  warmth: number;
  lit: boolean;
}

export interface BorettslagPlan {
  seed: number;
  bodyW: number;
  bodyH: number;
  bodyD: number;
  plinthH: number;
  floorYs: number[];
  oakBayX: number;
  oakBayW: number;
  windows: BorettslagWindowSlot[];
  balconyFloors: number[];
}

const NS_STUCCO = new THREE.Vector2(0.32, 0.32);
const NS_OAK = new THREE.Vector2(0.38, 0.38);
const NS_BRASS = new THREE.Vector2(0.36, 0.36);

/**
 * Separates architectural massing & façade bay assignment from mesh emission so every
 * window aperture, balcony return, oak batten screen, entry alcove, and parapet element
 * resolves from one inspectable dimensional contract (`3.40 × 3.56 × 2.78` envelope).
 */
export function buildBorettslagPlan(seed = 2026): BorettslagPlan {
  const rng = mulberry32(seed);
  const bodyW = 3.22;
  const bodyH = 2.86;
  const bodyD = 2.48;
  const plinthH = 0.44;
  const floorYs = [0.98, 1.86, 2.74];
  const frontCols = [-0.94, 0.08, 1.0];
  const sideZs = [-0.56, 0.56];
  const windows: BorettslagWindowSlot[] = [];

  for (let row = 0; row < floorYs.length; row++) {
    const wy = floorYs[row];
    for (let col = 0; col < frontCols.length; col++) {
      // Reserve ground-floor left oak bay for the recessed main residential entry portal
      if (row === 0 && col === 0) continue;
      const lit = rng() > 0.22;
      const isDoorPair = row > 0 && col === 1;
      windows.push({
        id: `front-${row}-${col}`,
        face: "front",
        floor: row,
        position: [frontCols[col], wy, bodyD / 2],
        rotationY: 0,
        width: isDoorPair ? 0.66 : 0.56,
        height: isDoorPair ? 0.62 : 0.56,
        isDoorPair,
        warmth: lit ? 0.42 + rng() * 0.46 : 0.08,
        lit,
      });
    }
    // Exposed left & right return elevations (prevents blank cardboard side walls at 3/4 views)
    for (const face of ["left", "right"] as const) {
      const sign = face === "right" ? 1 : -1;
      for (let si = 0; si < sideZs.length; si++) {
        const lit = rng() > 0.34;
        windows.push({
          id: `${face}-${row}-${si}`,
          face,
          floor: row,
          position: [sign * (bodyW / 2), wy, sideZs[si]],
          rotationY: sign * (Math.PI / 2),
          width: 0.5,
          height: 0.54,
          isDoorPair: false,
          warmth: lit ? 0.34 + rng() * 0.44 : 0.07,
          lit,
        });
      }
    }
  }

  return {
    seed,
    bodyW,
    bodyH,
    bodyD,
    plinthH,
    floorYs,
    oakBayX: -0.94,
    oakBayW: 1.06,
    windows,
    balconyFloors: [1, 2],
  };
}

/**
 * 3-story Scandinavian Borettslag apartment building compiled from an explicit façade plan:
 * - Chamfered Nordic granite plinth with basement vent slots
 * - Troweled lime mineral-stucco primary volume + recessed side/front framed window apertures
 *   (mitered outer casing, sloped projecting brass sill, drip lintel flashing, crisp mullions,
 *   reflective glazing over warm interior room glow)
 * - Individual slatted vertical Nordic oak batten screen bay over dark shadow-felt backing
 * - Recessed ground-floor residential entry portal with oak soffit canopy, steps & mailbox brass plate
 * - Return-wrapped cantilevered precast-concrete balconies with dark-pine balustrade pickets,
 *   frosted corner privacy glass screen & mitered brushed-brass continuous handrails
 * - Articulated raised parapet roof with brushed-brass coping, recessed gravel ballast bed,
 *   rooftop skylight stair hatch & cylindrical ventilation cowls
 */
export const BorettslagBuilding: React.FC<BorettslagBuildingProps> = ({
  position = [0, 0, 0],
  scale = 1,
  rotationY = 0,
  seed = 2026,
}) => {
  const pbr = useMemo(() => getKitPbrLibrary(), []);
  const plan = useMemo(() => buildBorettslagPlan(seed), [seed]);
  const { bodyW, bodyH, bodyD, plinthH, oakBayX, oakBayW } = plan;

  const geos = useMemo(
    () => ({
      plinth: getBeveledBoxGeometry(bodyW + 0.22, plinthH, bodyD + 0.24, 0.025, 2, 0.65, 32),
      plinthDrip: getBeveledBoxGeometry(bodyW + 0.28, 0.04, bodyD + 0.3, 0.01, 2, 0.8, 30),
      body: getBeveledBoxGeometry(bodyW, bodyH, bodyD, 0.024, 2, 0.52, 34),
      stringCourse: getBeveledBoxGeometry(bodyW + 0.08, 0.042, bodyD + 0.08, 0.01, 2, 0.6, 30),
      oakBacking: getBeveledBoxGeometry(oakBayW, bodyH - 0.1, 0.055, 0.008, 1, 0.9, 30),
      oakBatten: getBeveledBoxGeometry(0.052, bodyH - 0.14, 0.046, 0.008, 1, 1.1, 30),
      parapetWall: getMiteredFrameGeometry(
        bodyW - 0.08,
        bodyD - 0.08,
        0.18,
        0.18,
        0.24,
        0.0,
        "tray",
        0.65
      ),
      brassCoping: getMiteredFrameGeometry(
        bodyW - 0.1,
        bodyD - 0.1,
        0.21,
        0.21,
        0.058,
        0.0,
        "liner",
        0.72
      ),
      balconySlab: getBeveledBoxGeometry(1.78, 0.082, 0.48, 0.016, 2, 0.85, 32),
      balconyRailFront: getBeveledBoxGeometry(1.78, 0.036, 0.042, 0.009, 2, 1.2, 32),
      balconyRailSide: getBeveledBoxGeometry(0.042, 0.036, 0.46, 0.009, 2, 1.2, 32),
      canopy: getBeveledBoxGeometry(0.96, 0.068, 0.44, 0.012, 2, 0.95, 32),
      canopyBrassLip: getBeveledBoxGeometry(0.99, 0.024, 0.47, 0.006, 2, 1.2, 30),
      entryStep: getBeveledBoxGeometry(0.88, 0.09, 0.28, 0.012, 2, 1.0, 32),
      penthouse: getBeveledBoxGeometry(0.98, 0.34, 0.78, 0.02, 2, 0.8, 32),
      penthouseCap: getBeveledBoxGeometry(1.06, 0.042, 0.86, 0.01, 2, 1.0, 30),
      winFrameStd: getMiteredFrameGeometry(0.46, 0.46, 0.055, 0.055, 0.095, -0.01, "liner", 1.8),
      winFrameWide: getMiteredFrameGeometry(0.56, 0.52, 0.055, 0.055, 0.095, -0.01, "liner", 1.8),
      winFrameSide: getMiteredFrameGeometry(0.4, 0.44, 0.052, 0.052, 0.085, -0.01, "liner", 1.8),
    }),
    [bodyW, bodyH, bodyD, plinthH, oakBayW]
  );

  const battenOffsets = useMemo(() => {
    const count = 11;
    const span = oakBayW - 0.1;
    return Array.from({ length: count }, (_, i) => -span / 2 + (i / (count - 1)) * span);
  }, [oakBayW]);

  const frontPickets = useMemo(
    () => Array.from({ length: 13 }, (_, i) => -0.82 + (i / 12) * 1.64),
    []
  );
  const sidePickets = [-0.14, 0.04, 0.2];
  const bodyCenterY = plinthH + bodyH / 2;
  const roofBaseY = plinthH + bodyH;

  return (
    <group name="kit-borettslag-building" position={position} scale={scale} rotation={[0, rotationY, 0]}>
      {/* Chamfered Nordic Granite Base Plinth + Drip Flashing */}
      <mesh geometry={geos.plinth} position={[0, plinthH / 2, 0]} castShadow receiveShadow>
        <meshStandardMaterial
          color="#555C60"
          normalMap={pbr.mineralStucco.normalMap}
          normalScale={NS_STUCCO}
          roughness={0.86}
          metalness={0.04}
        />
      </mesh>
      <mesh geometry={geos.plinthDrip} position={[0, plinthH + 0.005, 0]} castShadow>
        <meshStandardMaterial color="#3A4246" roughness={0.56} metalness={0.35} />
      </mesh>
      {/* Recessed Basement Ventilation Grilles */}
      {[0.08, 1.0].map((vx, vi) => (
        <mesh key={vi} position={[vx, 0.22, bodyD / 2 + 0.115]}>
          <boxGeometry args={[0.38, 0.11, 0.018]} />
          <meshStandardMaterial color="#252B2E" roughness={0.62} metalness={0.5} />
        </mesh>
      ))}

      {/* Primary Warm Troweled Nordic Mineral-Stucco Mass */}
      <mesh geometry={geos.body} position={[0, bodyCenterY, 0]} castShadow receiveShadow>
        <meshStandardMaterial
          color="#EAE5DC"
          map={pbr.mineralStucco.map}
          normalMap={pbr.mineralStucco.normalMap}
          normalScale={NS_STUCCO}
          roughnessMap={pbr.mineralStucco.roughnessMap}
          roughness={1.0}
          metalness={0.0}
          envMapIntensity={0.58}
        />
      </mesh>

      {/* Subtle Architectural Horizontal Floor-Slab String Courses */}
      {[1.42, 2.3].map((sy, si) => (
        <mesh key={si} geometry={geos.stringCourse} position={[0, sy, 0]} receiveShadow>
          <meshStandardMaterial color="#D5CFC3" roughness={0.78} metalness={0.04} />
        </mesh>
      ))}

      {/* Projecting Slatted Vertical Nordic Oak Architectural Bay over Shadow Felt */}
      <group position={[oakBayX, bodyCenterY, bodyD / 2 + 0.018]}>
        <mesh geometry={geos.oakBacking} castShadow receiveShadow>
          <meshStandardMaterial color="#2D312D" roughness={0.92} />
        </mesh>
        {battenOffsets.map((bx, bi) => (
          <mesh
            key={bi}
            geometry={geos.oakBatten}
            position={[bx, 0, 0.036]}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial
              map={pbr.nordicOak.map}
              normalMap={pbr.nordicOak.normalMap}
              normalScale={NS_OAK}
              roughnessMap={pbr.nordicOak.roughnessMap}
              roughness={1.0}
              metalness={0.02}
            />
          </mesh>
        ))}
      </group>

      {/* Recessed Ground-Floor Main Entrance Portal with Oak Canopy & Brass Trim */}
      <group position={[oakBayX, plinthH, bodyD / 2 + 0.045]}>
        <mesh position={[0, 0.44, 0.018]}>
          <boxGeometry args={[0.68, 0.84, 0.075]} />
          <meshStandardMaterial color={SITE_PALETTE.pineDark} roughness={0.44} metalness={0.28} />
        </mesh>
        <mesh position={[-0.1, 0.42, 0.06]}>
          <planeGeometry args={[0.32, 0.68]} />
          <meshPhysicalMaterial
            color="#FCECC6"
            emissive="#F4BA63"
            emissiveIntensity={0.58}
            roughness={0.14}
            clearcoat={0.9}
          />
        </mesh>
        {/* Brass Door Pull & Mailbox Panel */}
        <mesh position={[0.02, 0.4, 0.078]}>
          <cylinderGeometry args={[0.012, 0.012, 0.24, 12]} />
          <meshPhysicalMaterial color={BRASS_HIGHLIGHT} roughness={0.2} metalness={0.95} />
        </mesh>
        <mesh position={[0.19, 0.46, 0.062]}>
          <boxGeometry args={[0.16, 0.22, 0.022]} />
          <meshPhysicalMaterial
            map={pbr.brushedBrass.map}
            roughness={0.28}
            metalness={0.92}
          />
        </mesh>
        {/* Cantilevered Entry Canopy with Brushed-Brass Drip Fascia */}
        <mesh geometry={geos.canopy} position={[0, 0.92, 0.21]} castShadow receiveShadow>
          <meshStandardMaterial color={SITE_PALETTE.pineDark} roughness={0.46} metalness={0.28} />
        </mesh>
        <mesh geometry={geos.canopyBrassLip} position={[0, 0.955, 0.21]} castShadow>
          <meshPhysicalMaterial
            map={pbr.brushedBrass.map}
            roughness={0.24}
            metalness={0.94}
            clearcoat={0.28}
          />
        </mesh>
        {/* Precast Concrete Entry Steps */}
        <mesh geometry={geos.entryStep} position={[0, -0.18, 0.22]} castShadow receiveShadow>
          <meshStandardMaterial color="#C8C4BA" roughness={0.82} />
        </mesh>
        <mesh geometry={geos.entryStep} position={[0, -0.32, 0.36]} castShadow receiveShadow>
          <meshStandardMaterial color="#BEBAB0" roughness={0.84} />
        </mesh>
      </group>

      {/* Recessed Framed Window Apertures (front + side return façades) */}
      {plan.windows.map((slot) => {
        const onOakBay = slot.face === "front" && Math.abs(slot.position[0] - oakBayX) < 0.2;
        const zOut = onOakBay ? 0.068 : 0.0;
        const frameGeo =
          slot.face !== "front"
            ? geos.winFrameSide
            : slot.isDoorPair
              ? geos.winFrameWide
              : geos.winFrameStd;
        const paneW = slot.width - 0.1;
        const paneH = slot.height - 0.1;

        return (
          <group
            key={slot.id}
            position={[
              slot.position[0],
              slot.position[1],
              slot.face === "front" ? slot.position[2] + zOut : slot.position[2],
            ]}
            rotation={[0, slot.rotationY, 0]}
          >
            {/* Outer Mitered Dark-Pine Architectural Window Jamb Surround */}
            <mesh geometry={frameGeo} castShadow receiveShadow>
              <meshStandardMaterial
                color={SITE_PALETTE.pineDark}
                roughness={0.42}
                metalness={0.26}
              />
            </mesh>
            {/* Dark Recessed Interior Reveal Box Backplane */}
            <mesh position={[0, 0, 0.022]}>
              <planeGeometry args={[paneW + 0.01, paneH + 0.01]} />
              <meshPhysicalMaterial
                color={slot.lit ? "#FBF0D1" : "#6D7C78"}
                emissive={slot.lit ? "#F5BC68" : "#222E2A"}
                emissiveIntensity={slot.warmth}
                roughness={0.12}
                metalness={0.08}
                clearcoat={1.0}
                clearcoatRoughness={0.06}
                envMapIntensity={1.2}
              />
            </mesh>
            {/* Subtle Crisp Window Mullion Bars (vertical center + high transom) */}
            <mesh position={[0, 0, 0.048]} castShadow>
              <boxGeometry args={[0.026, paneH, 0.036]} />
              <meshStandardMaterial color={SITE_PALETTE.pineDark} roughness={0.44} />
            </mesh>
            {!slot.isDoorPair && (
              <mesh position={[0, paneH * 0.16, 0.048]}>
                <boxGeometry args={[paneW, 0.022, 0.032]} />
                <meshStandardMaterial color={SITE_PALETTE.pineDark} roughness={0.44} />
              </mesh>
            )}
            {/* Upper Drip Lintel Flashing */}
            <mesh position={[0, slot.height / 2 + 0.012, 0.058]} castShadow>
              <boxGeometry args={[slot.width + 0.06, 0.026, 0.12]} />
              <meshStandardMaterial color="#34403B" roughness={0.4} metalness={0.48} />
            </mesh>
            {/* Projecting Brushed-Brass Sloped Window Sill */}
            <mesh position={[0, -slot.height / 2 - 0.012, 0.072]} rotation={[0.1, 0, 0]} castShadow>
              <boxGeometry args={[slot.width + 0.08, 0.028, 0.14]} />
              <meshPhysicalMaterial
                map={pbr.brushedBrass.map}
                roughness={0.26}
                metalness={0.92}
                clearcoat={0.22}
              />
            </mesh>
          </group>
        );
      })}

      {/* Return-Wrapped Cantilevered Precast Balconies with Brass Handrails & Privacy Glass */}
      {plan.balconyFloors.map((floorIdx) => {
        const by = plan.floorYs[floorIdx] - 0.31;
        return (
          <group key={floorIdx} position={[0.56, by, bodyD / 2 + 0.23]}>
            <mesh geometry={geos.balconySlab} castShadow receiveShadow>
              <meshStandardMaterial color="#D5D1C7" roughness={0.78} metalness={0.02} />
            </mesh>
            {/* Slim Brushed-Brass Slab Edge Fascia Drip Strip */}
            <mesh position={[0, 0.032, 0.242]}>
              <boxGeometry args={[1.78, 0.018, 0.012]} />
              <meshPhysicalMaterial map={pbr.brushedBrass.map} roughness={0.26} metalness={0.92} />
            </mesh>
            {/* Continuous 3-Sided Brushed-Brass Handrail */}
            <mesh geometry={geos.balconyRailFront} position={[0, 0.27, 0.215]} castShadow>
              <meshPhysicalMaterial
                map={pbr.brushedBrass.map}
                normalMap={pbr.brushedBrass.normalMap}
                normalScale={NS_BRASS}
                roughness={0.24}
                metalness={0.94}
                clearcoat={0.3}
              />
            </mesh>
            {([-0.87, 0.87] as const).map((sx, si) => (
              <mesh key={si} geometry={geos.balconyRailSide} position={[sx, 0.27, 0.0]} castShadow>
                <meshPhysicalMaterial
                  map={pbr.brushedBrass.map}
                  roughness={0.24}
                  metalness={0.94}
                  clearcoat={0.3}
                />
              </mesh>
            ))}
            {/* Vertical Dark-Pine Balustrade Pickets (front + both side returns) */}
            {frontPickets.map((rx, ri) => (
              <mesh key={`fp-${ri}`} position={[rx, 0.145, 0.215]} castShadow>
                <boxGeometry args={[0.022, 0.23, 0.022]} />
                <meshStandardMaterial color={SITE_PALETTE.pineDark} roughness={0.42} metalness={0.34} />
              </mesh>
            ))}
            {([-0.87, 0.87] as const).map((sx, si) =>
              sidePickets.map((rz, ri) => (
                <mesh key={`sp-${si}-${ri}`} position={[sx, 0.145, rz]}>
                  <boxGeometry args={[0.022, 0.23, 0.022]} />
                  <meshStandardMaterial color={SITE_PALETTE.pineDark} roughness={0.42} metalness={0.34} />
                </mesh>
              ))
            )}
            {/* Frosted Architectural Side Privacy Glass Partition */}
            <mesh position={[-0.865, 0.3, 0.0]}>
              <boxGeometry args={[0.02, 0.44, 0.42]} />
              <meshPhysicalMaterial
                color="#E5EDE7"
                transmission={0.55}
                thickness={0.08}
                roughness={0.28}
                ior={1.48}
              />
            </mesh>
          </group>
        );
      })}

      {/* Raised Mitered Roof Parapet, Brushed-Brass Coping, Ballast Roof Bed & Penthouse */}
      <group position={[0, roofBaseY - 0.01, 0]}>
        <mesh geometry={geos.parapetWall} rotation={[-Math.PI / 2, 0, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={SITE_PALETTE.pineDark} roughness={0.46} metalness={0.28} />
        </mesh>
        <mesh
          geometry={geos.brassCoping}
          position={[0, 0.228, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          castShadow
        >
          <meshPhysicalMaterial
            map={pbr.brushedBrass.map}
            normalMap={pbr.brushedBrass.normalMap}
            normalScale={NS_BRASS}
            roughnessMap={pbr.brushedBrass.roughnessMap}
            roughness={0.92}
            metalness={0.94}
            clearcoat={0.28}
          />
        </mesh>
        {/* Recessed Scandinavian Sedum-Gravel Ballast Roof Deck */}
        <mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[bodyW - 0.1, bodyD - 0.1]} />
          <meshStandardMaterial
            color="#8D968A"
            normalMap={pbr.mineralStucco.normalMap}
            normalScale={NS_STUCCO}
            roughness={0.94}
          />
        </mesh>
        {/* Minimalist Stairwell Skylight Penthouse Hatch */}
        <group position={[-0.78, 0.23, -0.36]}>
          <mesh geometry={geos.penthouse} castShadow receiveShadow>
            <meshStandardMaterial color={SITE_PALETTE.pineDeep} roughness={0.5} metalness={0.2} />
          </mesh>
          <mesh geometry={geos.penthouseCap} position={[0, 0.185, 0]} castShadow>
            <meshPhysicalMaterial map={pbr.brushedBrass.map} roughness={0.26} metalness={0.92} />
          </mesh>
          <mesh position={[0, 0.21, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.74, 0.54]} />
            <meshPhysicalMaterial
              color="#DDE8E4"
              roughness={0.08}
              metalness={0.12}
              clearcoat={1.0}
            />
          </mesh>
        </group>
        {/* Cylindrical Brushed-Metal Roof Ventilation Cowls */}
        {[
          [0.72, -0.45],
          [1.04, -0.45],
        ].map(([vx, vz], vi) => (
          <group key={vi} position={[vx, 0.17, vz]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.065, 0.072, 0.22, 16]} />
              <meshStandardMaterial color="#4D5753" roughness={0.42} metalness={0.62} />
            </mesh>
            <mesh position={[0, 0.125, 0]}>
              <cylinderGeometry args={[0.095, 0.095, 0.025, 16]} />
              <meshPhysicalMaterial map={pbr.brushedBrass.map} roughness={0.26} metalness={0.92} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
};
