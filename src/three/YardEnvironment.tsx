import React, { useMemo } from "react";
import * as THREE from "three";
import { getStudioTextures } from "./textures";
import { NorwegianHouse, HouseVariant } from "./NorwegianHouse";

/**
 * Multi-tiered Scandinavian spruce / pine tree (Gran)
 * Layered irregular foliage tiers with bark trunk — never a raw single cone.
 */
export const ScandinavianPine: React.FC<{
  position: [number, number, number];
  scale?: number;
  rotationY?: number;
  shade?: number;
}> = ({ position, scale = 1, rotationY = 0, shade = 0 }) => {
  const leafColors = useMemo(() => {
    const base = new THREE.Color("#1d3227");
    base.offsetHSL(shade * 0.015, shade * 0.03, shade * 0.03);
    const mid = base.clone().offsetHSL(0, 0.02, 0.035);
    const top = base.clone().offsetHSL(0.005, 0.03, 0.065);
    return [base.getStyle(), mid.getStyle(), top.getStyle()];
  }, [shade]);

  const tiers = [
    { y: 1.55, r: 1.48, h: 1.65, c: leafColors[0], seg: 7 },
    { y: 2.48, r: 1.24, h: 1.55, c: leafColors[0], seg: 7 },
    { y: 3.35, r: 1.0, h: 1.45, c: leafColors[1], seg: 7 },
    { y: 4.18, r: 0.76, h: 1.32, c: leafColors[1], seg: 6 },
    { y: 4.92, r: 0.48, h: 1.12, c: leafColors[2], seg: 6 },
  ];

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      {/* Textured woody trunk */}
      <mesh position={[0, 1.1, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.11, 0.2, 2.2, 7]} />
        <meshStandardMaterial color="#3b2c22" roughness={0.95} />
      </mesh>
      {/* Subtle root flare */}
      <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.18, 0.32, 0.28, 7]} />
        <meshStandardMaterial color="#2f231b" roughness={0.96} />
      </mesh>
      {/* Layered irregular bough tiers rotated slightly per tier */}
      {tiers.map((t, i) => (
        <mesh
          key={i}
          position={[0, t.y, 0]}
          rotation={[0, i * 0.65, 0]}
          castShadow
          receiveShadow
        >
          <coneGeometry args={[t.r, t.h, t.seg]} />
          <meshStandardMaterial
            color={t.c}
            roughness={0.88}
            flatShading={true}
          />
        </mesh>
      ))}
    </group>
  );
};

/**
 * Stylized Modern Nordic EV / Family Estate Car parked in driveway.
 * Multi-part sculpted silhouette, cabin glass, alloy rims, warm headlights & red taillights.
 */
export const StylizedNordicCar: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  bodyColor?: string;
  lightsOn?: boolean;
}> = ({ position, rotationY = 0, bodyColor = "#2d3a46", lightsOn = true }) => {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Lower chassis body */}
      <mesh position={[0, 0.62, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.88, 0.58, 4.32]} />
        <meshStandardMaterial color={bodyColor} roughness={0.28} metalness={0.62} />
      </mesh>
      {/* Sculpted front hood bevel */}
      <mesh position={[0, 0.72, 1.56]} rotation={[0.14, 0, 0]} castShadow>
        <boxGeometry args={[1.82, 0.32, 1.12]} />
        <meshStandardMaterial color={bodyColor} roughness={0.26} metalness={0.64} />
      </mesh>
      {/* Upper greenhouse / cabin */}
      <mesh position={[0, 1.15, -0.22]} castShadow>
        <boxGeometry args={[1.62, 0.56, 2.28]} />
        <meshStandardMaterial color={bodyColor} roughness={0.28} metalness={0.58} />
      </mesh>
      {/* Tinted panoramic windshield & side windows */}
      <mesh position={[0, 1.12, 0.94]} rotation={[-0.48, 0, 0]}>
        <boxGeometry args={[1.54, 0.58, 0.08]} />
        <meshStandardMaterial color="#121a22" roughness={0.08} metalness={0.85} />
      </mesh>
      <mesh position={[0, 1.14, -0.24]}>
        <boxGeometry args={[1.65, 0.44, 2.02]} />
        <meshStandardMaterial color="#131c26" roughness={0.08} metalness={0.82} />
      </mesh>
      {/* Rear hatch glass */}
      <mesh position={[0, 1.12, -1.36]} rotation={[0.42, 0, 0]}>
        <boxGeometry args={[1.5, 0.52, 0.08]} />
        <meshStandardMaterial color="#121a22" roughness={0.08} metalness={0.85} />
      </mesh>
      {/* Dark lower bumper trim */}
      <mesh position={[0, 0.34, 0]}>
        <boxGeometry args={[1.9, 0.16, 4.38]} />
        <meshStandardMaterial color="#14181d" roughness={0.82} />
      </mesh>
      {/* 4 Wheels with dark rubber tires & metallic alloy hubs */}
      {[
        [-0.92, 0.36, 1.32],
        [0.92, 0.36, 1.32],
        [-0.92, 0.36, -1.32],
        [0.92, 0.36, -1.32],
      ].map(([wx, wy, wz], idx) => (
        <group key={idx} position={[wx, wy, wz]} rotation={[0, 0, Math.PI / 2]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.36, 0.36, 0.24, 16]} />
            <meshStandardMaterial color="#141619" roughness={0.92} />
          </mesh>
          <mesh position={[0, Math.sign(wx) * 0.03, 0]}>
            <cylinderGeometry args={[0.22, 0.22, 0.22, 12]} />
            <meshStandardMaterial color="#9aa6b2" roughness={0.3} metalness={0.82} />
          </mesh>
        </group>
      ))}
      {/* LED Headlight strips */}
      {[-0.68, 0.68].map((hx, idx) => (
        <mesh key={`hl-${idx}`} position={[hx, 0.68, 2.17]}>
          <boxGeometry args={[0.36, 0.1, 0.04]} />
          <meshStandardMaterial
            color="#fff6e0"
            emissive="#ffe2a8"
            emissiveIntensity={lightsOn ? 1.8 : 0.1}
            toneMapped={false}
          />
        </mesh>
      ))}
      {/* LED Taillight bar */}
      <mesh position={[0, 0.72, -2.17]}>
        <boxGeometry args={[1.64, 0.08, 0.04]} />
        <meshStandardMaterial
          color="#ff4d4d"
          emissive="#ef4444"
          emissiveIntensity={lightsOn ? 1.55 : 0.1}
          toneMapped={false}
        />
      </mesh>
      {/* Side mirrors */}
      {[-0.98, 0.98].map((mx, idx) => (
        <mesh key={`m-${idx}`} position={[mx, 0.96, 0.56]} castShadow>
          <boxGeometry args={[0.2, 0.12, 0.16]} />
          <meshStandardMaterial color={bodyColor} roughness={0.35} metalness={0.5} />
        </mesh>
      ))}
    </group>
  );
};

/**
 * Classic Norwegian White Wooden Picket / Panel Perimeter Fence (Stakittgjerde).
 */
const FenceSegment: React.FC<{
  from: [number, number];
  to: [number, number];
  height?: number;
}> = ({ from, to, height = 1.05 }) => {
  const dx = to[0] - from[0];
  const dz = to[1] - from[1];
  const length = Math.hypot(dx, dz);
  const angle = Math.atan2(dx, dz);
  const midX = (from[0] + to[0]) / 2;
  const midZ = (from[1] + to[1]) / 2;

  const postCount = Math.max(2, Math.round(length / 2.2) + 1);
  const picketCount = Math.max(4, Math.floor(length / 0.24));

  return (
    <group position={[midX, 0, midZ]} rotation={[0, angle, 0]}>
      {/* Horizontal top & bottom rails */}
      <mesh position={[0, height * 0.78, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.055, 0.075, length]} />
        <meshStandardMaterial color="#e4e0d8" roughness={0.82} />
      </mesh>
      <mesh position={[0, height * 0.28, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.055, 0.075, length]} />
        <meshStandardMaterial color="#e4e0d8" roughness={0.82} />
      </mesh>
      {/* Structural posts with pyramid caps */}
      {Array.from({ length: postCount }).map((_, idx) => {
        const pz = -length / 2 + (idx / (postCount - 1)) * length;
        return (
          <group key={`p-${idx}`} position={[0, 0, pz]}>
            <mesh position={[0, height * 0.54, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.11, height * 1.08, 0.11]} />
              <meshStandardMaterial color="#ebe7df" roughness={0.8} />
            </mesh>
            <mesh position={[0, height * 1.1, 0]}>
              <boxGeometry args={[0.14, 0.04, 0.14]} />
              <meshStandardMaterial color="#dcd7cd" roughness={0.78} />
            </mesh>
          </group>
        );
      })}
      {/* Evenly spaced vertical picket boards */}
      {Array.from({ length: picketCount }).map((_, idx) => {
        const z = -length / 2 + ((idx + 0.5) / picketCount) * length;
        return (
          <mesh key={`k-${idx}`} position={[0.032, height * 0.5, z]} castShadow receiveShadow>
            <boxGeometry args={[0.028, height * 0.96, 0.13]} />
            <meshStandardMaterial color="#e7e3db" roughness={0.84} />
          </mesh>
        );
      })}
    </group>
  );
};

/**
 * Classic Norwegian Roadside Mailbox (Postkasse) on Wooden Stand.
 */
const NorwegianMailbox: React.FC<{ position: [number, number, number] }> = ({ position }) => (
  <group position={position}>
    <mesh position={[0, 0.65, 0]} castShadow>
      <boxGeometry args={[0.1, 1.3, 0.1]} />
      <meshStandardMaterial color="#3c3228" roughness={0.88} />
    </mesh>
    {/* Little gabled mailbox shelter roof */}
    <mesh position={[0, 1.38, 0]} castShadow>
      <boxGeometry args={[0.52, 0.06, 0.44]} />
      <meshStandardMaterial color="#252d36" roughness={0.7} />
    </mesh>
    {/* Dark green Norwegian metal postkasse */}
    <mesh position={[0, 1.08, 0.08]} castShadow>
      <boxGeometry args={[0.32, 0.42, 0.18]} />
      <meshStandardMaterial color="#1d3a2f" roughness={0.42} metalness={0.45} />
    </mesh>
    {/* Hinged top lid */}
    <mesh position={[0, 1.3, 0.09]} rotation={[0.18, 0, 0]}>
      <boxGeometry args={[0.34, 0.05, 0.21]} />
      <meshStandardMaterial color="#183127" roughness={0.4} metalness={0.5} />
    </mesh>
  </group>
);

/**
 * Twilight Nordic Streetlamp with warm glowing head & soft light cone.
 */
export const NordicStreetlamp: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  withLight?: boolean;
}> = ({ position, rotationY = 0, withLight = false }) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    {/* Base plinth */}
    <mesh position={[0, 0.25, 0]} castShadow>
      <cylinderGeometry args={[0.14, 0.19, 0.5, 10]} />
      <meshStandardMaterial color="#222830" roughness={0.55} metalness={0.65} />
    </mesh>
    {/* Tapered dark steel pole */}
    <mesh position={[0, 3.1, 0]} castShadow>
      <cylinderGeometry args={[0.06, 0.11, 5.7, 10]} />
      <meshStandardMaterial color="#20262e" roughness={0.5} metalness={0.72} />
    </mesh>
    {/* Curved/angled extension arm */}
    <mesh position={[0.45, 5.95, 0]} rotation={[0, 0, -0.35]} castShadow>
      <cylinderGeometry args={[0.045, 0.055, 1.05, 8]} />
      <meshStandardMaterial color="#20262e" roughness={0.5} metalness={0.72} />
    </mesh>
    {/* Luminaire housing */}
    <mesh position={[0.92, 6.1, 0]}>
      <boxGeometry args={[0.52, 0.12, 0.28]} />
      <meshStandardMaterial color="#1b2128" roughness={0.4} metalness={0.75} />
    </mesh>
    {/* Warm glowing LED diffuser */}
    <mesh position={[0.92, 6.02, 0]}>
      <boxGeometry args={[0.42, 0.05, 0.2]} />
      <meshStandardMaterial
        color="#ffe2a8"
        emissive="#ffc978"
        emissiveIntensity={2.8}
        toneMapped={false}
      />
    </mesh>
    {withLight && (
      <pointLight
        position={[0.92, 5.65, 0]}
        color="#ffcf87"
        intensity={4.5}
        distance={14}
        decay={2}
      />
    )}
  </group>
);

export interface YardEnvironmentProps {
  /** 0..1 visibility of the full neighborhood row (for zoom-out scenes 4 & 6) */
  neighborhoodVisibility?: number;
  /** 0..1 glow on neighbor property boundaries (Scene 6) */
  neighborBoundariesGlow?: number;
  /** Keep hero house slightly shifted left on the generous 1 450 m² plot */
  showNeighborPlots?: boolean;
}

/**
 * Full 1 450 m² Norwegian residential plot + twilight neighborhood row + pine woods + street.
 * Hero plot spans X: [-14, +14], Z: [-12, +11] (hero house centered at X = -4.2, Z = -1.8,
 * leaving a generous ~14m x 22m side garden on X: [+1..+14] that splits cleanly in Scene 3!).
 */
export const YardEnvironment: React.FC<YardEnvironmentProps> = ({
  neighborBoundariesGlow = 0,
  showNeighborPlots = true,
}) => {
  const textures = useMemo(() => getStudioTextures(), []);

  // Neighbor houses along the twilight Norwegian street (for Scenes 4 & 6 zoom-out!)
  const neighbors: Array<{
    x: number;
    z: number;
    rotY: number;
    variant: HouseVariant;
    carColor: string;
  }> = useMemo(
    () => [
      { x: -32, z: -2.2, rotY: 0.03, variant: "red", carColor: "#46515c" },
      { x: -58, z: -1.6, rotY: -0.02, variant: "slateBlue", carColor: "#28313a" },
      { x: 28, z: -2.0, rotY: -0.04, variant: "pine", carColor: "#3e4c56" },
      { x: 54, z: -2.5, rotY: 0.02, variant: "hero", carColor: "#2e3944" },
      // Opposite side of the street (farther back/across road, visible on aerial pull-back)
      { x: -24, z: 28, rotY: Math.PI, variant: "slateBlue", carColor: "#36414d" },
      { x: 4, z: 28.5, rotY: Math.PI + 0.03, variant: "red", carColor: "#252f38" },
      { x: 32, z: 28, rotY: Math.PI - 0.02, variant: "pine", carColor: "#3f4a54" },
      // Second parallel row behind the hero plot
      { x: -18, z: -32, rotY: 0.04, variant: "hero", carColor: "#303a45" },
      { x: 14, z: -31.5, rotY: -0.03, variant: "red", carColor: "#384450" },
      { x: 42, z: -32, rotY: 0.02, variant: "slateBlue", carColor: "#2a333c" },
    ],
    []
  );

  // Deterministic Scandinavian pine trees framing the hero yard & twilight skyline
  const heroTrees: Array<{ pos: [number, number, number]; scale: number; rot: number; shade: number }> =
    useMemo(
      () => [
        // Hero plot perimeter trees (rich silhouette behind & beside house)
        { pos: [-12.2, 0, -9.8], scale: 1.45, rot: 0.3, shade: -0.4 },
        { pos: [-9.2, 0, -10.8], scale: 1.72, rot: 1.2, shade: 0.2 },
        { pos: [-5.1, 0, -11.2], scale: 1.35, rot: 2.1, shade: -0.2 },
        { pos: [1.5, 0, -10.6], scale: 1.62, rot: 0.8, shade: 0.3 },
        { pos: [6.4, 0, -10.9], scale: 1.42, rot: 1.7, shade: -0.3 },
        { pos: [11.6, 0, -9.6], scale: 1.68, rot: 2.6, shade: 0.1 },
        { pos: [12.8, 0, -4.5], scale: 1.32, rot: 0.5, shade: -0.2 },
        { pos: [12.4, 0, 5.2], scale: 1.15, rot: 1.9, shade: 0.25 },
        { pos: [-13.2, 0, -2.5], scale: 1.28, rot: 1.1, shade: -0.1 },
        { pos: [-12.8, 0, 6.4], scale: 1.12, rot: 2.4, shade: 0.15 },
        // Deep forest ridge backdrop for bokeh & twilight depth
        { pos: [-22, 0, -17], scale: 2.1, rot: 0.4, shade: -0.5 },
        { pos: [-15, 0, -19], scale: 2.35, rot: 1.5, shade: -0.2 },
        { pos: [-6, 0, -21], scale: 2.2, rot: 2.2, shade: 0.1 },
        { pos: [4, 0, -19], scale: 2.45, rot: 0.9, shade: -0.3 },
        { pos: [15, 0, -18], scale: 2.05, rot: 1.8, shade: 0.2 },
        { pos: [23, 0, -16], scale: 2.25, rot: 2.7, shade: -0.4 },
        { pos: [-38, 0, -14], scale: 1.9, rot: 0.6, shade: -0.2 },
        { pos: [-46, 0, -13], scale: 2.1, rot: 1.4, shade: 0.1 },
        { pos: [38, 0, -14], scale: 1.95, rot: 2.0, shade: -0.3 },
        { pos: [46, 0, -12], scale: 2.15, rot: 0.2, shade: 0.2 },
      ],
      []
    );

  return (
    <group>
      {/* 1. CONTINUOUS NORDIC TERRAIN & MUTED OLIVE-PINE LAWN (#233329) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <planeGeometry args={[260, 220]} />
        <meshStandardMaterial
          map={textures.lawn.map}
          bumpMap={textures.lawn.bumpMap}
          bumpScale={0.04}
          roughnessMap={textures.lawn.roughnessMap}
          roughness={0.94}
        />
      </mesh>

      {/* Hero Lot slightly raised manicured lawn pad (1 450 m² feel: 28m x 23m) */}
      <mesh position={[0, 0.015, -0.5]} receiveShadow>
        <boxGeometry args={[28, 0.05, 23]} />
        <meshStandardMaterial
          color="#26382d"
          map={textures.lawn.map}
          bumpMap={textures.lawn.bumpMap}
          bumpScale={0.03}
          roughness={0.92}
        />
      </mesh>

      {/* 2. CRUSHED GRAVEL DRIVEWAY (Singel) + STONE WALKWAY PAVERS */}
      <mesh position={[-10.4, 0.045, 5.1]} receiveShadow>
        <boxGeometry args={[4.8, 0.04, 12.2]} />
        <meshStandardMaterial
          map={textures.gravel.map}
          bumpMap={textures.gravel.bumpMap}
          bumpScale={0.05}
          roughnessMap={textures.gravel.roughnessMap}
          roughness={0.92}
        />
      </mesh>
      {/* Granite curb edging along driveway */}
      {[-12.84, -7.96].map((cx, i) => (
        <mesh key={`curb-${i}`} position={[cx, 0.075, 5.1]} receiveShadow>
          <boxGeometry args={[0.14, 0.1, 12.2]} />
          <meshStandardMaterial color="#4f565e" roughness={0.88} />
        </mesh>
      ))}
      {/* Flagstone walkway pavers from street to hero porch steps */}
      {Array.from({ length: 8 }).map((_, idx) => (
        <mesh
          key={`paver-${idx}`}
          position={[-4.2, 0.048, 5.45 + idx * 0.74]}
          receiveShadow
        >
          <boxGeometry args={[1.28, 0.04, 0.56]} />
          <meshStandardMaterial
            color="#4a525b"
            map={textures.stoneFoundation.map}
            roughness={0.86}
          />
        </mesh>
      ))}

      {/* 3. ASPHALT NEIGHBORHOOD STREET + SIDEWALK */}
      <mesh position={[0, 0.02, 15.2]} receiveShadow>
        <boxGeometry args={[240, 0.05, 7.6]} />
        <meshStandardMaterial
          map={textures.asphalt.map}
          bumpMap={textures.asphalt.bumpMap}
          bumpScale={0.03}
          roughnessMap={textures.asphalt.roughnessMap}
          roughness={0.82}
        />
      </mesh>
      {/* Subtle dashed center road stripe */}
      {Array.from({ length: 24 }).map((_, i) => (
        <mesh key={`dash-${i}`} position={[-92 + i * 8, 0.052, 15.2]}>
          <boxGeometry args={[3.4, 0.01, 0.14]} />
          <meshStandardMaterial color="#6e7782" roughness={0.8} />
        </mesh>
      ))}
      {/* Concrete sidewalk strip */}
      <mesh position={[0, 0.06, 11.15]} receiveShadow>
        <boxGeometry args={[240, 0.08, 1.3]} />
        <meshStandardMaterial color="#3c434b" roughness={0.88} />
      </mesh>

      {/* 4. HERO NORWEGIAN ENEBOLIG (Positioned slightly left on generous 1 450 m² lot) */}
      <NorwegianHouse
        position={[-4.2, 0.03, -1.8]}
        variant="hero"
        isHero={true}
        showPorchLight={true}
        windowGlow={1.08}
      />

      {/* 5. STYLIZED NORDIC EV CAR IN HERO DRIVEWAY */}
      <StylizedNordicCar
        position={[-10.4, 0.06, 4.3]}
        rotationY={0.05}
        bodyColor="#2b3a47"
        lightsOn={true}
      />

      {/* 6. WHITE PICKET / PANEL PERIMETER FENCE AROUND HERO LOT */}
      {/* Front fence left of driveway */}
      <FenceSegment from={[-14, 10.6]} to={[-12.9, 10.6]} />
      {/* Front fence between driveway & porch walkway */}
      <FenceSegment from={[-7.8, 10.6]} to={[-5.2, 10.6]} />
      {/* Front fence right of walkway across spacious side lawn */}
      <FenceSegment from={[-3.2, 10.6]} to={[14, 10.6]} />
      {/* Right side boundary fence */}
      <FenceSegment from={[14, 10.6]} to={[14, -11.8]} />
      {/* Rear boundary fence */}
      <FenceSegment from={[14, -11.8]} to={[-14, -11.8]} />
      {/* Left side boundary fence */}
      <FenceSegment from={[-14, -11.8]} to={[-14, 10.6]} />

      {/* 7. ROADSIDE NORWEGIAN MAILBOX + HOUSE NUMBER */}
      <NorwegianMailbox position={[-7.2, 0.04, 10.95]} />

      {/* 8. NORDIC TWILIGHT STREETLAMPS */}
      <NordicStreetlamp position={[-15.5, 0.04, 11.35]} rotationY={-Math.PI / 2} withLight={true} />
      <NordicStreetlamp position={[15.5, 0.04, 11.35]} rotationY={-Math.PI / 2} withLight={true} />
      <NordicStreetlamp position={[-44, 0.04, 11.35]} rotationY={-Math.PI / 2} />
      <NordicStreetlamp position={[44, 0.04, 11.35]} rotationY={-Math.PI / 2} />

      {/* 9. LAYERED SCANDINAVIAN PINE TREES */}
      {heroTrees.map((tree, idx) => (
        <ScandinavianPine
          key={`tree-${idx}`}
          position={tree.pos}
          scale={tree.scale}
          rotationY={tree.rot}
          shade={tree.shade}
        />
      ))}

      {/* 10. FULL NEIGHBORHOOD ROW (Visible during zoom-outs in Scenes 4 & 6) */}
      {showNeighborPlots &&
        neighbors.map((nb, idx) => (
          <group key={`nb-${idx}`} position={[nb.x, 0, nb.z]}>
            <NorwegianHouse
              position={[0, 0.02, 0]}
              rotation={[0, nb.rotY, 0]}
              variant={nb.variant}
              windowGlow={0.86}
            />
            <StylizedNordicCar
              position={[-6.4, 0.05, nb.rotY > 1 ? -4.8 : 4.8]}
              rotationY={nb.rotY}
              bodyColor={nb.carColor}
              lightsOn={false}
            />
            {/* Glowing emerald neighbor plot boundary loops in Scene 6 pull-back */}
            {neighborBoundariesGlow > 0.01 && (
              <NeighborPlotBoundary glow={neighborBoundariesGlow} idx={idx} />
            )}
          </group>
        ))}
    </group>
  );
};

/**
 * Glowing emerald plot boundary rectangle for neighbor parcels in Scene 6 pull-back.
 */
const NeighborPlotBoundary: React.FC<{ glow: number; idx: number }> = ({ glow, idx }) => {
  const w = 22;
  const d = 20;
  const h = 0.12;
  const thickness = 0.14;
  // Staggered activation across plots
  const localGlow = Math.max(0, Math.min(1, glow * 1.6 - idx * 0.08));
  if (localGlow <= 0.01) return null;

  const intensity = 2.8 * localGlow;
  return (
    <group position={[0, h, 0]}>
      {[
        { pos: [0, 0, d / 2] as [number, number, number], size: [w, thickness, thickness] as [number, number, number] },
        { pos: [0, 0, -d / 2] as [number, number, number], size: [w, thickness, thickness] as [number, number, number] },
        { pos: [w / 2, 0, 0] as [number, number, number], size: [thickness, thickness, d] as [number, number, number] },
        { pos: [-w / 2, 0, 0] as [number, number, number], size: [thickness, thickness, d] as [number, number, number] },
      ].map((bar, bi) => (
        <mesh key={bi} position={bar.pos}>
          <boxGeometry args={bar.size} />
          <meshStandardMaterial
            color="#34d399"
            emissive="#34d399"
            emissiveIntensity={intensity}
            transparent
            opacity={localGlow}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  );
};
