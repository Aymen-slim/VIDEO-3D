import React, { useMemo } from "react";
import * as THREE from "three";
import { Easing, interpolate } from "remotion";
import { SITE_PALETTE } from "./taxTheme";
import { getTaxEditorialTextures } from "./taxTextures";
import { getStudioTextures } from "../three/textures";
import { NorwegianHouse } from "../three/NorwegianHouse";
import { ScandinavianPine, StylizedNordicCar } from "../three/YardEnvironment";

const EASE_OUT = Easing.bezier(0.16, 1, 0.3, 1);

const BRASS_COLOR = "#C8A96E";
const DARK_BRONZE = "#3C3832";

/**
 * Deterministic flying sparks & geometric fracture embers for terracotta laser slices.
 */
const LaserSparksBurst: React.FC<{
  origin: [number, number, number];
  active: boolean;
  frame: number;
  color?: string;
  spreadX?: number;
}> = ({ origin, active, frame, color = SITE_PALETTE.terracotta, spreadX = 2.6 }) => {
  if (!active) return null;
  return (
    <group position={origin}>
      {Array.from({ length: 16 }).map((_, i) => {
        const life = ((frame * 0.085 + i * 0.29) % 1.0);
        const side = i % 2 === 0 ? 1 : -1;
        const x = ((i / 15) - 0.5) * spreadX + Math.cos(i * 2.1 + frame * 0.05) * life * 0.9;
        const y = 1.45 * life - 1.95 * life * life;
        const z = side * (0.4 + (i % 4) * 0.35) * life;
        const sc = Math.max(0.01, (1 - life) * 0.11);
        return (
          <mesh key={i} position={[x, y, z]} scale={sc} rotation={[life * 4, i, life * 3]}>
            <octahedronGeometry args={[1, 0]} />
            <meshStandardMaterial
              color="#FFF7D4"
              emissive={color}
              emissiveIntensity={3.2 * (1 - life)}
              toneMapped={false}
            />
          </mesh>
        );
      })}
    </group>
  );
};

/**
 * Scandinavian Birch Tree (Bjørk) with white bark & sage-olive layered canopy spheres
 * to complement spruce trees on our sunlit architectural estate diorama.
 */
const NordicBirch: React.FC<{
  position: [number, number, number];
  scale?: number;
}> = ({ position, scale = 1 }) => (
  <group position={position} scale={scale}>
    <mesh position={[0, 1.35, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.07, 0.11, 2.7, 8]} />
      <meshStandardMaterial color="#EFECE6" roughness={0.82} />
    </mesh>
    {/* Subtle dark birch bark bands */}
    {[0.65, 1.25, 1.8].map((by, i) => (
      <mesh key={i} position={[0, by, 0]}>
        <cylinderGeometry args={[0.095 - i * 0.008, 0.1 - i * 0.008, 0.08, 8]} />
        <meshStandardMaterial color="#3A3834" roughness={0.9} />
      </mesh>
    ))}
    {/* Sculpted organic foliage cluster in VurderBoligen olive-sage & deep pine */}
    <mesh position={[0, 2.85, 0]} castShadow receiveShadow>
      <dodecahedronGeometry args={[0.92, 1]} />
      <meshStandardMaterial color="#8A9E7E" roughness={0.86} flatShading />
    </mesh>
    <mesh position={[0.48, 2.45, 0.22]} castShadow>
      <dodecahedronGeometry args={[0.64, 1]} />
      <meshStandardMaterial color="#A3B48D" roughness={0.86} flatShading />
    </mesh>
    <mesh position={[-0.45, 2.55, -0.18]} castShadow>
      <dodecahedronGeometry args={[0.68, 1]} />
      <meshStandardMaterial color="#6D8475" roughness={0.86} flatShading />
    </mesh>
  </group>
);

/**
 * Miniature Architectural White Picket Fence Row for the Daylight Scale-Model Estate
 */
const MiniFenceRow: React.FC<{
  position: [number, number, number];
  length: number;
  rotationY?: number;
}> = ({ position, length, rotationY = 0 }) => {
  const posts = Math.max(2, Math.round(length / 1.4) + 1);
  const pickets = Math.max(4, Math.floor(length / 0.2));
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.42, 0]} castShadow>
        <boxGeometry args={[length, 0.045, 0.045]} />
        <meshStandardMaterial color="#F6F5F0" roughness={0.68} />
      </mesh>
      <mesh position={[0, 0.16, 0]} castShadow>
        <boxGeometry args={[length, 0.045, 0.045]} />
        <meshStandardMaterial color="#F6F5F0" roughness={0.68} />
      </mesh>
      {Array.from({ length: posts }).map((_, i) => (
        <mesh key={`p-${i}`} position={[-length / 2 + (i / (posts - 1)) * length, 0.3, 0]} castShadow>
          <boxGeometry args={[0.075, 0.62, 0.075]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.65} />
        </mesh>
      ))}
      {Array.from({ length: pickets }).map((_, i) => (
        <mesh key={`k-${i}`} position={[-length / 2 + ((i + 0.5) / pickets) * length, 0.28, 0.025]} castShadow>
          <boxGeometry args={[0.09, 0.56, 0.02]} />
          <meshStandardMaterial color="#FAF9F5" roughness={0.72} />
        </mesh>
      ))}
    </group>
  );
};

/**
 * Museum-Grade Scandinavian Architectural Gallery Pedestal:
 * - Warm daylight cyclorama backdrop
 * - Subtle architectural drafting studio floor
 * - Elevated Terrazzo Stone plinth wrapped in brushed Nordic Oak fascia + chamfered brushed Brass gallery rim!
 */
export const DaylightStudioStage: React.FC = () => {
  const taxTex = useMemo(() => getTaxEditorialTextures(), []);

  const backdropTex = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 64;
    canvas.height = 512;
    const ctx = canvas.getContext("2d")!;
    const g = ctx.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0.0, "#E4E9DC");
    g.addColorStop(0.38, "#EFF2EA");
    g.addColorStop(0.56, "#FFFFFF");
    g.addColorStop(0.75, "#EDF0E7");
    g.addColorStop(1.0, "#DFE5D6");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 512);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }, []);

  const floorGridTex = useMemo(() => {
    const size = 512;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#EDF0E7";
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = "#D8DFCE";
    ctx.lineWidth = 2;
    const step = size / 4;
    for (let i = 0; i <= 4; i++) {
      ctx.beginPath();
      ctx.moveTo(i * step, 0);
      ctx.lineTo(i * step, size);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * step);
      ctx.lineTo(size, i * step);
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(20, 20);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    tex.needsUpdate = true;
    return tex;
  }, []);

  return (
    <group>
      {/* Daylight Gallery Cyclorama */}
      <mesh>
        <sphereGeometry args={[145, 24, 16]} />
        <meshBasicMaterial map={backdropTex} side={THREE.BackSide} depthWrite={false} />
      </mesh>

      {/* Infinite Drafting Grid Studio Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <planeGeometry args={[180, 180]} />
        <meshStandardMaterial map={floorGridTex} roughness={0.88} />
      </mesh>

      {/* Elevated Architectural Terrazzo Plinth Top Slab */}
      <mesh position={[0, 0.36, 0]} castShadow receiveShadow>
        <boxGeometry args={[17.2, 0.24, 15.2]} />
        <meshStandardMaterial
          map={taxTex.terrazzo.map}
          bumpMap={taxTex.terrazzo.bumpMap}
          bumpScale={0.025}
          roughnessMap={taxTex.terrazzo.roughnessMap}
          roughness={0.72}
          metalness={0.06}
        />
      </mesh>

      {/* Brushed Warm Nordic Oak Pedestal Skirt */}
      <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
        <boxGeometry args={[16.85, 0.28, 14.85]} />
        <meshStandardMaterial
          map={taxTex.nordicOak.map}
          bumpMap={taxTex.nordicOak.bumpMap}
          bumpScale={0.03}
          roughness={0.68}
        />
      </mesh>

      {/* Precision Chamfered Brushed-Brass Gallery Reveal Trim */}
      <mesh position={[0, 0.245, 0]}>
        <boxGeometry args={[17.34, 0.045, 15.34]} />
        <meshStandardMaterial color={BRASS_COLOR} roughness={0.28} metalness={0.86} />
      </mesh>

      {/* Engraved Front Brass Scale Ticks Along Plinth Lip */}
      {Array.from({ length: 15 }).map((_, i) => (
        <mesh key={i} position={[(i - 7) * 1.1, 0.485, 7.38]}>
          <boxGeometry args={[0.04, 0.015, i % 3 === 0 ? 0.28 : 0.14]} />
          <meshStandardMaterial color={SITE_PALETTE.pineDeep} roughness={0.4} metalness={0.5} />
        </mesh>
      ))}
    </group>
  );
};

/**
 * SCENE 1 — HOOK:
 * Museum-Grade Landscaped Daylight Architectural Estate (house, lawn, gravel driveway, EV car,
 * white picket fence, birch + spruce trees, patio deck) + High-Res Printed "MAI 2026" 3D Calendar
 * Plaque + Brushed-Brass Framed 10-Slab Equity Tower with Sparking Terracotta 22% Laser Slice!
 */
export const HookTaxScene3D: React.FC<{
  visible: boolean;
  slamSpring: number;
  sliceProgress: number;
  frame: number;
}> = ({ visible, slamSpring, sliceProgress, frame }) => {
  const taxTex = useMemo(() => getTaxEditorialTextures(), []);
  const studioTex = useMemo(() => getStudioTextures(), []);

  if (!visible) return null;

  const calY = 2.65 + (1 - slamSpring) * 11.5;
  const calRotZ = (1 - slamSpring) * 0.26 - 0.05;

  // 10 beveled architectural equity bullion bars (each = 200 000 kr; top 2.2 = 440 000 kr!)
  const slabs = Array.from({ length: 10 }).map((_, idx) => {
    const isTaxed = idx >= 8;
    const baseY = 0.78 + idx * 0.56;
    const liftT = isTaxed
      ? interpolate(sliceProgress, [0.14, 0.92], [0, 1], {
          easing: EASE_OUT,
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;
    return {
      idx,
      isTaxed,
      y: baseY + liftT * (1.28 + (idx - 8) * 0.42),
      xOffset: liftT * (0.85 + (idx - 8) * 0.34),
      rotZ: -liftT * (0.15 + (idx - 8) * 0.08),
    };
  });

  const laserActive = sliceProgress > 0.03 && sliceProgress < 0.86;
  const laserScaleX = interpolate(sliceProgress, [0.02, 0.3], [0.02, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <group>
      {/* 1. LANDSCAPED ARCHITECTURAL ESTATE PAD ON LEFT HALF OF TERRAZZO PLINTH */}
      <group position={[-2.6, 0.48, -0.6]}>
        {/* Manicured Sunlit Architectural Lawn Pad */}
        <mesh position={[0, 0.04, 0]} receiveShadow>
          <boxGeometry args={[10.4, 0.08, 11.4]} />
          <meshStandardMaterial
            map={taxTex.daylightLawn.map}
            bumpMap={taxTex.daylightLawn.bumpMap}
            bumpScale={0.03}
            roughness={0.88}
          />
        </mesh>
        {/* Crisp Granite Retaining Border around Lawn */}
        <mesh position={[0, 0.03, 0]}>
          <boxGeometry args={[10.58, 0.06, 11.58]} />
          <meshStandardMaterial color="#C8CEC0" roughness={0.75} />
        </mesh>

        {/* Crushed Gravel Driveway Strip + Modern Nordic EV Car */}
        <mesh position={[-3.3, 0.09, 2.35]} receiveShadow>
          <boxGeometry args={[2.75, 0.03, 6.2]} />
          <meshStandardMaterial
            color="#B8BBAE"
            map={studioTex.gravel.map}
            bumpMap={studioTex.gravel.bumpMap}
            bumpScale={0.035}
            roughness={0.9}
          />
        </mesh>
        <StylizedNordicCar
          position={[-3.3, 0.11, 2.55]}
          rotationY={0.04}
          bodyColor={SITE_PALETTE.pineDeep}
          lightsOn={false}
        />

        {/* Flagstone Pavers leading to Front Porch */}
        {[0, 1, 2, 3, 4].map((pi) => (
          <mesh key={pi} position={[0.25, 0.092, 2.55 + pi * 0.62]} receiveShadow>
            <boxGeometry args={[0.92, 0.025, 0.42]} />
            <meshStandardMaterial color="#D4D8CC" roughness={0.8} />
          </mesh>
        ))}

        {/* Front & Left White Architectural Picket Fence */}
        <MiniFenceRow position={[2.25, 0.08, 5.45]} length={4.6} />
        <MiniFenceRow position={[-1.4, 0.08, 5.45]} length={1.2} />
        <MiniFenceRow position={[-5.05, 0.08, 0.0]} length={10.8} rotationY={Math.PI / 2} />

        {/* Detailed Daylight Norwegian Enebolig */}
        <NorwegianHouse
          position={[0.25, 0.08, -0.75]}
          rotation={[0, 0.14, 0]}
          scale={0.68}
          variant="hero"
          isHero={true}
          windowGlow={0.38}
        />

        {/* Rich Multi-Species Nordic Trees (Birch + Layered Spruce) */}
        <ScandinavianPine position={[-3.9, 0.08, -3.8]} scale={0.92} rotationY={0.4} shade={0.35} />
        <ScandinavianPine position={[-1.8, 0.08, -4.5]} scale={1.12} rotationY={1.5} shade={0.18} />
        <NordicBirch position={[3.6, 0.08, -3.8]} scale={1.08} />
        <ScandinavianPine position={[4.1, 0.08, -1.6]} scale={0.78} rotationY={2.2} shade={0.28} />
      </group>

      {/* 2. HIGH-RES PRINTED 3D BEVELED "MAI 2026" CALENDAR PLAQUE WITH BRUSHED BRASS HARDWARE */}
      <group position={[3.95, calY, 2.65]} rotation={[0.07, -0.34, calRotZ]}>
        {/* Matte Slate-Pine Metallic Backing Frame */}
        <mesh position={[0, 0, -0.05]} castShadow receiveShadow>
          <boxGeometry args={[3.1, 3.16, 0.34]} />
          <meshStandardMaterial color={SITE_PALETTE.pineDark} roughness={0.35} metalness={0.55} />
        </mesh>
        {/* Brushed Brass Perimeter Trim */}
        <mesh position={[0, 0, 0.08]}>
          <boxGeometry args={[3.14, 3.2, 0.12]} />
          <meshStandardMaterial color={BRASS_COLOR} roughness={0.28} metalness={0.85} />
        </mesh>
        {/* Crisp Printed High-Res "MAI 2026" Front Calendar Plate */}
        <mesh position={[0, 0, 0.165]}>
          <planeGeometry args={[2.94, 3.0]} />
          <meshStandardMaterial map={taxTex.calendarFace} roughness={0.42} />
        </mesh>
        {/* Sculpted Brushed-Brass Twin Calendar Binding Rings */}
        {[-0.95, 0, 0.95].map((rx, ri) => (
          <mesh key={ri} position={[rx, 1.62, 0.04]} rotation={[0, Math.PI / 2, 0]} castShadow>
            <torusGeometry args={[0.24, 0.065, 10, 20]} />
            <meshStandardMaterial color={BRASS_COLOR} roughness={0.22} metalness={0.92} />
          </mesh>
        ))}
      </group>

      {/* 3. ARCHITECTURAL BRASS-FRAMED 10-SLAB EQUITY TOWER WITH SPARKING 22% LASER SLICE */}
      <group position={[4.35, 0, -2.05]}>
        {/* Sculpted Stepped Brass & Pine Pedestal Base */}
        <mesh position={[0, 0.56, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.5, 0.16, 2.8]} />
          <meshStandardMaterial color={SITE_PALETTE.pineDark} roughness={0.42} metalness={0.4} />
        </mesh>
        {/* 4 Brushed-Brass Caliper Corner Rails framing the 78% Base */}
        {[
          [-1.56, -1.2],
          [1.56, -1.2],
          [-1.56, 1.2],
          [1.56, 1.2],
        ].map(([cx, cz], ci) => (
          <mesh key={ci} position={[cx, 2.85, cz]} castShadow>
            <cylinderGeometry args={[0.045, 0.045, 4.45, 10]} />
            <meshStandardMaterial color={BRASS_COLOR} roughness={0.24} metalness={0.9} />
          </mesh>
        ))}

        {/* 10 Beveled NOK Equity Ingot Slabs with Thin Brass Dividers */}
        {slabs.map((sl) => (
          <group
            key={sl.idx}
            position={[sl.xOffset, sl.y, 0]}
            rotation={[0, 0, sl.rotZ]}
          >
            <mesh castShadow receiveShadow>
              <boxGeometry args={[2.86, 0.42, 2.2]} />
              <meshStandardMaterial
                color={
                  sl.isTaxed
                    ? SITE_PALETTE.terracotta
                    : sl.idx % 2 === 0
                    ? SITE_PALETTE.pineDeep
                    : SITE_PALETTE.sageAction
                }
                roughness={sl.isTaxed ? 0.36 : 0.45}
                metalness={sl.isTaxed ? 0.18 : 0.12}
              />
            </mesh>
            {/* Precision Brushed-Brass Trim Collar on Top of Every Equity Ingot */}
            <mesh position={[0, 0.225, 0]}>
              <boxGeometry args={[2.92, 0.04, 2.26]} />
              <meshStandardMaterial color={BRASS_COLOR} roughness={0.25} metalness={0.88} />
            </mesh>
          </group>
        ))}

        {/* Glowing Terracotta 22% Laser Cutter Plane + Flying Sparks */}
        {laserActive && (
          <>
            <mesh position={[0, 5.02, 0]} scale={[laserScaleX * 4.8, 0.065, 3.2]}>
              <boxGeometry args={[1, 1, 1]} />
              <meshStandardMaterial
                color="#FFF1F0"
                emissive={SITE_PALETTE.terracotta}
                emissiveIntensity={2.8}
                transparent
                opacity={0.95}
                toneMapped={false}
              />
            </mesh>
            <LaserSparksBurst
              origin={[0, 5.02, 0.4]}
              active={true}
              frame={frame}
              spreadX={3.4}
            />
          </>
        )}
      </group>
    </group>
  );
};

/**
 * SCENES 2 & 3 — MUSEUM-GRADE 3D ARCHITECTURAL 24-MONTH TIMELINE BRIDGE:
 * - Brushed oak & brass architectural rail housing 24 beveled month columns with printed "MND 1..24" caps!
 * - Miniature landscaped Norwegian neighborhood behind for contextual depth.
 * - Scene 2: Months 13..24 rise in Deep Pine + Emerald with a glowing brass/pine span beam.
 * - Scene 3: Frosted architectural glass "OVERTAKELSE" arch stands at MND 24, then the heavy engraved
 *   brushed-terracotta "BUDAKSEPT" monolith slams down at MND 22 with impact shockwave ring & sparks!
 */
export const TimelineBridge24M: React.FC<{
  visible: boolean;
  rulePopProgress: number;
  isTrapScene: boolean;
  budakseptDrop: number;
  frame: number;
}> = ({ visible, rulePopProgress, isTrapScene, budakseptDrop, frame }) => {
  const taxTex = useMemo(() => getTaxEditorialTextures(), []);

  const blocks = useMemo(() => {
    const out: Array<{ idx: number; row: number; col: number; x: number; z: number }> = [];
    for (let i = 0; i < 24; i++) {
      const row = i < 12 ? 0 : 1;
      const col = i % 12;
      const x = (col - 5.5) * 1.18;
      const z = row === 0 ? -1.45 : 1.15;
      out.push({ idx: i, row, col, x, z });
    }
    return out;
  }, []);

  if (!visible) return null;

  const monoY = 2.45 + (1 - budakseptDrop) * 11.5;
  const trapHit = isTrapScene && budakseptDrop > 0.65;
  const ringWave = ((frame * 0.032) % 1.0);

  return (
    <group position={[0, 0.48, 0.55]}>
      {/* Background Architectural Norwegian Neighborhood Context */}
      <group position={[0, 0, -4.7]}>
        <NorwegianHouse position={[-4.5, 0, 0]} rotation={[0, 0.16, 0]} scale={0.44} variant="hero" windowGlow={0.35} />
        <NorwegianHouse position={[4.2, 0, -0.3]} rotation={[0, -0.14, 0]} scale={0.42} variant="slateBlue" windowGlow={0.3} />
        <ScandinavianPine position={[-7.2, 0, -1.2]} scale={0.85} shade={0.25} />
        <NordicBirch position={[-0.6, 0, -0.8]} scale={0.9} />
        <ScandinavianPine position={[1.4, 0, -1.4]} scale={0.95} shade={0.3} />
        <ScandinavianPine position={[7.0, 0, -1.0]} scale={0.85} shade={0.18} />
      </group>

      {/* Brushed-Oak & Brass Architectural Drafting Rail Under All 24 Months */}
      <mesh position={[0, 0.08, -0.15]} castShadow receiveShadow>
        <boxGeometry args={[14.8, 0.16, 4.65]} />
        <meshStandardMaterial
          map={taxTex.nordicOak.map}
          bumpMap={taxTex.nordicOak.bumpMap}
          bumpScale={0.025}
          roughness={0.62}
        />
      </mesh>
      {/* Front & Back Precision Brass Guide Rails */}
      {[-2.42, 2.12].map((rz, ri) => (
        <mesh key={ri} position={[0, 0.17, rz]}>
          <boxGeometry args={[14.9, 0.05, 0.08]} />
          <meshStandardMaterial color={BRASS_COLOR} roughness={0.25} metalness={0.9} />
        </mesh>
      ))}

      {/* 24 Beveled Architectural Month Plinths with Printed "MND 1..24" Top Tiles */}
      {blocks.map((b) => {
        const isRequired12 = b.row === 1;
        const staggerT = isRequired12
          ? Math.max(0, Math.min(1, (rulePopProgress * 1.35 - b.col * 0.065) * 3.0))
          : 1;
        const isCutShort = trapHit && isRequired12 && b.col >= 10;
        const height = isRequired12
          ? isCutShort
            ? 0.56
            : 0.48 + staggerT * 1.62
          : 0.46;

        const bodyColor = isCutShort
          ? SITE_PALETTE.terracotta
          : isRequired12 && staggerT > 0.1
          ? b.col % 2 === 0
            ? SITE_PALETTE.pineDeep
            : SITE_PALETTE.logoEmerald
          : "#F7F8F4";

        return (
          <group key={b.idx} position={[b.x, 0.16, b.z]}>
            {/* Brushed-Brass Architectural Base Shoe */}
            <mesh position={[0, 0.04, 0]} scale={[1.0, 0.08, 1.42]}>
              <boxGeometry args={[1, 1, 1]} />
              <meshStandardMaterial color={BRASS_COLOR} roughness={0.28} metalness={0.86} />
            </mesh>
            {/* Main Column Body (unit scaled -> zero BufferGeometry churn) */}
            <mesh position={[0, height / 2 + 0.04, 0]} scale={[0.92, height, 1.34]} castShadow receiveShadow>
              <boxGeometry args={[1, 1, 1]} />
              <meshStandardMaterial
                color={bodyColor}
                roughness={0.42}
                metalness={0.14}
                emissive={isCutShort ? SITE_PALETTE.terracotta : "#000000"}
                emissiveIntensity={isCutShort ? 0.35 + 0.15 * Math.sin(frame * 0.18) : 0}
              />
            </mesh>
            {/* Printed Crisp Editorial Cap Tile ("MND 1" .. "MND 24") */}
            <mesh
              position={[0, height + 0.055, 0]}
              rotation={[-Math.PI / 2, 0, 0]}
            >
              <planeGeometry args={[0.88, 1.24]} />
              <meshStandardMaterial
                map={taxTex.monthCaps[b.idx]}
                color={isCutShort ? "#FFD5CE" : "#FFFFFF"}
                roughness={0.48}
              />
            </mesh>
          </group>
        );
      })}

      {/* Frosted Architectural Glass & Dark-Pine Framed "OVERTAKELSE" Gate at MND 24 (x = +6.55) */}
      <group position={[6.58, 0.16, 1.15]}>
        {/* Structural Metal Frame */}
        <mesh position={[0, 2.15, 0]} castShadow>
          <boxGeometry args={[0.22, 4.3, 2.1]} />
          <meshPhysicalMaterial
            color="#EDF0E7"
            roughness={0.18}
            metalness={0.05}
            transmission={0.55}
            transparent
            opacity={trapHit ? 0.45 : 0.85}
          />
        </mesh>
        {/* Printed Vertical "OVERTAKELSE" Sign Plate on Front Face */}
        <mesh position={[-0.125, 2.15, 0]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[1.9, 4.0]} />
          <meshStandardMaterial
            map={taxTex.overtakelseSign}
            transparent
            opacity={trapHit ? 0.48 : 0.96}
            roughness={0.4}
          />
        </mesh>
      </group>

      {/* SCENE 3: HEAVY ENGRAVED TERRACOTTA + BRASS "BUDAKSEPT" MONOLITH CLEANLY BETWEEN MND 22 & MND 23 (x = +4.72) */}
      {isTrapScene && budakseptDrop > 0.01 && (
        <group position={[4.72, monoY, 1.15]}>
          {/* Solid Architectural Terracotta Slab */}
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.26, 4.6, 2.65]} />
            <meshStandardMaterial
              color={SITE_PALETTE.terracotta}
              roughness={0.34}
              metalness={0.18}
            />
          </mesh>
          {/* Brushed-Brass Edge Railings Top & Bottom */}
          {[-2.32, 2.32].map((my, mi) => (
            <mesh key={mi} position={[0, my, 0]}>
              <boxGeometry args={[0.34, 0.1, 2.75]} />
              <meshStandardMaterial color={BRASS_COLOR} roughness={0.22} metalness={0.92} />
            </mesh>
          ))}
          {/* Crisp Printed "BUDAKSEPT — SKATTEETATENS DATO" Face cleanly proud of left face */}
          <mesh position={[-0.145, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
            <planeGeometry args={[2.35, 4.25]} />
            <meshStandardMaterial map={taxTex.budakseptSign} roughness={0.38} />
          </mesh>
          <mesh position={[0, 0, 1.34]}>
            <planeGeometry args={[0.24, 4.25]} />
            <meshStandardMaterial color={SITE_PALETTE.terracotta} roughness={0.38} />
          </mesh>

          {/* Expanding Terracotta Shockwave Ring + Laser Line + Sparks on Impact! */}
          {trapHit && (
            <>
              <mesh position={[0, -2.2, 0]} scale={[0.14, 0.09, 5.4]}>
                <boxGeometry args={[1, 1, 1]} />
                <meshStandardMaterial
                  color="#FFF1F0"
                  emissive={SITE_PALETTE.terracotta}
                  emissiveIntensity={2.8}
                  toneMapped={false}
                />
              </mesh>
              <mesh
                position={[0, -2.24, 0]}
                rotation={[-Math.PI / 2, 0, 0]}
                scale={1.4 + ringWave * 3.8}
              >
                <ringGeometry args={[0.92, 1.0, 36]} />
                <meshBasicMaterial
                  color={SITE_PALETTE.terracotta}
                  transparent
                  opacity={(1 - ringWave) * 0.72}
                  side={THREE.DoubleSide}
                  depthWrite={false}
                />
              </mesh>
              <LaserSparksBurst
                origin={[0, -1.9, 0.8]}
                active={budakseptDrop > 0.65 && budakseptDrop < 0.995}
                frame={frame}
                spreadX={1.6}
              />
            </>
          )}
        </group>
      )}
    </group>
  );
};

/**
 * SCENE 4 — CINEMA4D-GRADE 3D ARCHITECTURAL FINANCIAL DATA GRAPH:
 * - Graduated NOK Engineering Drafting Backplane (0 kr .. 2 000 000 kr) with 3D brass benchmark rails!
 * - Left Tower: Fluted Alabaster & Brushed-Steel 10-Module Financial Tower with top 22% sculpted
 *   terracotta bullion slabs laser-sliced & drifting upward with sparks!
 * - Right Tower: Full 100% Fluted Deep-Pine & Brushed-Brass Monument with luminous emerald glass core,
 *   gold-olive architectural crown, rising celebration particles & concentric floor rings!
 * - Angled 3D Engraved Pedestal Plaques ("−440 000 kr" vs "0 kr SKATT") at foot of each tower!
 */
export const TaxMathComparison3D: React.FC<{
  visible: boolean;
  riseProgress: number;
  sliceProgress: number;
  frame: number;
}> = ({ visible, riseProgress, sliceProgress, frame }) => {
  const taxTex = useMemo(() => getTaxEditorialTextures(), []);
  if (!visible) return null;

  const fullH = 6.4 * Math.max(0.02, riseProgress);
  const base78H = fullH * 0.78;
  const tax22H = fullH * 0.22;

  const liftT = interpolate(sliceProgress, [0.1, 0.9], [0, 1], {
    easing: EASE_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const laserOn = sliceProgress > 0.02 && sliceProgress < 0.78;

  return (
    <group position={[0, 0.48, 0.2]}>
      {/* 1. MUSEUM-GRADE GRADUATED NOK ARCHITECTURAL GRAPH BACKPLANE */}
      <group position={[0, 4.15, -2.25]}>
        {/* Dark Pine Structural Backing Frame */}
        <mesh position={[0, 0, -0.14]} castShadow receiveShadow>
          <boxGeometry args={[10.4, 8.2, 0.14]} />
          <meshStandardMaterial color={SITE_PALETTE.pineDark} roughness={0.42} metalness={0.48} />
        </mesh>
        {/* Brushed Brass Perimeter Frame (cleanly behind printed front face -> ZERO z-fighting!) */}
        <mesh position={[0, 0, -0.05]}>
          <boxGeometry args={[10.56, 8.36, 0.08]} />
          <meshStandardMaterial color={BRASS_COLOR} roughness={0.25} metalness={0.88} />
        </mesh>
        {/* Crisp Printed Graduated NOK Grid Graphic cleanly proud at z = +0.03 */}
        <mesh position={[0, 0, 0.03]}>
          <planeGeometry args={[10.16, 7.96]} />
          <meshStandardMaterial map={taxTex.graphBackplane} roughness={0.55} />
        </mesh>
        {/* 3D Protruding Horizontal Brass Scale Rods at 2M and 1.56M (78% slice height!) */}
        <mesh position={[0, 2.38, 0.14]}>
          <boxGeometry args={[9.4, 0.045, 0.14]} />
          <meshStandardMaterial color={BRASS_COLOR} roughness={0.24} metalness={0.9} />
        </mesh>
        <mesh position={[-2.2, 0.98, 0.14]}>
          <boxGeometry args={[4.6, 0.05, 0.16]} />
          <meshStandardMaterial
            color={SITE_PALETTE.terracotta}
            emissive={SITE_PALETTE.terracotta}
            emissiveIntensity={0.6}
          />
        </mesh>
      </group>

      {/* 2. LEFT ARCHITECTURAL FINANCIAL TOWER — 2 UKER FOR TIDLIG (22 % SLICED OFF!) */}
      <group position={[-2.4, 0, 0.55]}>
        {/* Stepped Brushed-Steel & Granite Pedestal Shoe */}
        <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.25, 0.28, 2.75]} />
          <meshStandardMaterial color={DARK_BRONZE} roughness={0.4} metalness={0.6} />
        </mesh>

        {/* 78% Multi-Segmented Fluted Alabaster Tower (8 stacked beveled slabs + 4 steel mullions) */}
        <group position={[0, 0.28, 0]}>
          {Array.from({ length: 8 }).map((_, si) => {
            const segH = base78H / 8;
            return (
              <group key={si} position={[0, segH * (si + 0.5), 0]}>
                <mesh scale={[2.68, Math.max(0.02, segH * 0.88), 2.18]} castShadow receiveShadow>
                  <boxGeometry args={[1, 1, 1]} />
                  <meshStandardMaterial
                    color={si % 2 === 0 ? "#FFFFFF" : "#EFF2EA"}
                    roughness={0.34}
                    metalness={0.08}
                  />
                </mesh>
                {/* Thin recessed shadow reveal groove between each 200k NOK layer */}
                <mesh position={[0, segH * 0.46, 0]} scale={[2.56, Math.max(0.01, segH * 0.12), 2.06]}>
                  <boxGeometry args={[1, 1, 1]} />
                  <meshStandardMaterial color="#B5BCB0" roughness={0.5} metalness={0.35} />
                </mesh>
              </group>
            );
          })}
          {/* 4 Vertical Architectural Steel Corner Mullions */}
          {[
            [-1.36, -1.1],
            [1.36, -1.1],
            [-1.36, 1.1],
            [1.36, 1.1],
          ].map(([mx, mz], mi) => (
            <mesh key={mi} position={[mx, base78H / 2, mz]} scale={[0.09, Math.max(0.05, base78H), 0.09]} castShadow>
              <boxGeometry args={[1, 1, 1]} />
              <meshStandardMaterial color={SITE_PALETTE.pineDark} roughness={0.3} metalness={0.78} />
            </mesh>
          ))}
        </group>

        {/* SLICED TOP 22 % SCULPTED TERRACOTTA + BRASS BULLION CAP (−440 000 kr!) */}
        <group
          position={[-liftT * 0.58, 0.28 + base78H + tax22H / 2 + liftT * 1.45, 0]}
          rotation={[0.04 * liftT, -0.06 * liftT, liftT * 0.2]}
        >
          <mesh scale={[2.76, Math.max(0.05, tax22H), 2.26]} castShadow>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial
              color={SITE_PALETTE.terracotta}
              roughness={0.3}
              metalness={0.22}
            />
          </mesh>
          {/* Brushed Brass Band wrapping the Sliced 22% Tax Block */}
          <mesh position={[0, 0, 0]} scale={[2.84, Math.max(0.04, tax22H * 0.16), 2.34]}>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color={BRASS_COLOR} roughness={0.22} metalness={0.92} />
          </mesh>
        </group>

        {/* Glowing Terracotta Laser Cutter + Sparks Burst */}
        {laserOn && (
          <>
            <mesh position={[0, 0.28 + base78H, 0]} scale={[4.2, 0.065, 3.1]}>
              <boxGeometry args={[1, 1, 1]} />
              <meshStandardMaterial
                color="#FFF1F0"
                emissive={SITE_PALETTE.terracotta}
                emissiveIntensity={2.8}
                toneMapped={false}
              />
            </mesh>
            <LaserSparksBurst origin={[0, 0.28 + base78H, 0.8]} active={true} frame={frame} spreadX={3.2} />
          </>
        )}

        {/* Angled 3D Engraved Terracotta Pedestal Plaque ("−440 000 kr") */}
        <group position={[0, 0.55, 1.92]} rotation={[-0.58, 0, 0]}>
          <mesh castShadow>
            <boxGeometry args={[2.65, 1.32, 0.1]} />
            <meshStandardMaterial color={SITE_PALETTE.terracotta} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0, 0.06]}>
            <planeGeometry args={[2.52, 1.2]} />
            <meshStandardMaterial map={taxTex.plaqueTaxed} roughness={0.4} />
          </mesh>
        </group>
      </group>

      {/* 3. RIGHT ARCHITECTURAL FINANCIAL MONUMENT — RIktig Budaksept (100% INTACT · 0 KR SKATT!) */}
      <group position={[2.4, 0, 0.55]}>
        {/* Stepped Brushed-Brass & Pine Pedestal Shoe */}
        <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.25, 0.28, 2.75]} />
          <meshStandardMaterial color={SITE_PALETTE.pineDark} roughness={0.36} metalness={0.55} />
        </mesh>

        {/* 100% Full 10-Module Fluted Deep-Pine & Brushed-Brass Tower */}
        <group position={[0, 0.28, 0]}>
          {Array.from({ length: 10 }).map((_, si) => {
            const segH = fullH / 10;
            const isTop = si >= 8;
            return (
              <group key={si} position={[0, segH * (si + 0.5), 0]}>
                <mesh scale={[2.68, Math.max(0.02, segH * 0.88), 2.18]} castShadow receiveShadow>
                  <boxGeometry args={[1, 1, 1]} />
                  <meshStandardMaterial
                    color={
                      isTop
                        ? SITE_PALETTE.logoEmerald
                        : si % 2 === 0
                        ? SITE_PALETTE.pineDeep
                        : "#4E635B"
                    }
                    roughness={0.34}
                    metalness={0.22}
                  />
                </mesh>
                {/* Brushed-Brass Precision Divider between Every 200k NOK Tier */}
                <mesh position={[0, segH * 0.46, 0]} scale={[2.74, Math.max(0.015, segH * 0.1), 2.24]}>
                  <boxGeometry args={[1, 1, 1]} />
                  <meshStandardMaterial color={BRASS_COLOR} roughness={0.22} metalness={0.9} />
                </mesh>
              </group>
            );
          })}
          {/* 4 Vertical Brushed-Brass Corner Columns */}
          {[
            [-1.37, -1.12],
            [1.37, -1.12],
            [-1.37, 1.12],
            [1.37, 1.12],
          ].map(([mx, mz], mi) => (
            <mesh key={mi} position={[mx, fullH / 2, mz]} scale={[0.095, Math.max(0.05, fullH), 0.095]} castShadow>
              <boxGeometry args={[1, 1, 1]} />
              <meshStandardMaterial color={BRASS_COLOR} roughness={0.22} metalness={0.92} />
            </mesh>
          ))}
        </group>

        {/* Gleaming Olive-Sage & Gold Architectural Crown Cap */}
        <mesh position={[0, 0.28 + fullH + 0.16, 0]} scale={[2.94, 0.28, 2.44]} castShadow>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial
            color={SITE_PALETTE.sageAction}
            emissive={SITE_PALETTE.logoEmerald}
            emissiveIntensity={0.25 + 0.12 * Math.sin(frame * 0.12)}
            roughness={0.32}
            metalness={0.28}
          />
        </mesh>

        {/* Rising Emerald & Gold Celebration Particles around the 0 kr Monument */}
        {riseProgress > 0.65 &&
          Array.from({ length: 12 }).map((_, pi) => {
            const u = ((frame * 0.015 + pi * 0.19) % 1.0);
            const ang = pi * 1.15 + frame * 0.02;
            const px = Math.cos(ang) * 1.85;
            const pz = Math.sin(ang) * 1.55;
            const py = 0.6 + u * (fullH + 1.2);
            const sc = Math.sin(u * Math.PI) * 0.095;
            return (
              <mesh key={`cel-${pi}`} position={[px, py, pz]} scale={Math.max(0.005, sc)}>
                <octahedronGeometry args={[1, 0]} />
                <meshStandardMaterial
                  color={pi % 2 === 0 ? BRASS_COLOR : SITE_PALETTE.logoEmerald}
                  emissive={pi % 2 === 0 ? BRASS_COLOR : SITE_PALETTE.logoEmerald}
                  emissiveIntensity={1.6}
                  toneMapped={false}
                />
              </mesh>
            );
          })}

        {/* Expanding Floor Success Ring */}
        {riseProgress > 0.6 && (
          <mesh
            position={[0, 0.04, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
            scale={1.85 + ((frame * 0.02) % 1.0) * 2.1}
          >
            <ringGeometry args={[0.93, 1.0, 36]} />
            <meshBasicMaterial
              color={SITE_PALETTE.logoEmerald}
              transparent
              opacity={(1 - ((frame * 0.02) % 1.0)) * 0.55}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
        )}

        {/* Angled 3D Engraved Pine Pedestal Plaque ("0 kr SKATT") */}
        <group position={[0, 0.55, 1.92]} rotation={[-0.58, 0, 0]}>
          <mesh castShadow>
            <boxGeometry args={[2.65, 1.32, 0.1]} />
            <meshStandardMaterial color={SITE_PALETTE.logoEmerald} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0, 0.06]}>
            <planeGeometry args={[2.52, 1.2]} />
            <meshStandardMaterial map={taxTex.plaqueFree} roughness={0.4} />
          </mesh>
        </group>
      </group>
    </group>
  );
};

/**
 * SCENE 5 — ARCHITECTURAL MAGAZINE-QUALITY DAYLIGHT NORWEGIAN MOUNTAIN CABIN (HYTTE):
 * - Sculpted Norwegian Granite Bedrock Outcrop (Svaberg) + boulders + soft alpine backdrop peaks
 * - Rich Warm Oiled Timber Hytte with exposed roof rafters (sperrer), sunlit sage-slate shingled roof
 *   (NEVER crushes to black!), mullioned recessed windows with warm curtains, wide Nordic oak veranda,
 *   stacked split firewood rack (vedstabel), outdoor bench, stone chimney with gentle smoke puffs!
 * - Foreground curved brass architectural rail holding 8 engraved "ÅR 1..ÅR 8" year monoliths!
 */
export const NorwegianCabinScene3D: React.FC<{
  visible: boolean;
  spinSpring: number;
  yearsProgress: number;
  frame: number;
}> = ({ visible, spinSpring, yearsProgress, frame }) => {
  const taxTex = useMemo(() => getTaxEditorialTextures(), []);
  const studioTex = useMemo(() => getStudioTextures(), []);

  const W = 6.4;
  const D = 5.2;
  const wallH = 2.55;
  const ridgeH = 2.15;
  const roofAng = Math.atan2(ridgeH, D / 2);
  const roofSlope = Math.hypot(D / 2, ridgeH) + 0.85;

  const cabinGableGeo = useMemo(() => {
    const sh = new THREE.Shape();
    sh.moveTo(-D / 2, 0);
    sh.lineTo(D / 2, 0);
    sh.lineTo(0, ridgeH);
    sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, { depth: W, bevelEnabled: false });
    g.rotateY(Math.PI / 2);
    g.translate(-W / 2, 0, 0);
    const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) {
      uv.setXY(i, uv.getX(i) * 0.3, uv.getY(i) * 0.3);
    }
    g.computeVertexNormals();
    return g;
  }, [W, D, ridgeH]);

  if (!visible) return null;

  return (
    <group
      position={[0, 0.48, 0]}
      rotation={[0, (1 - spinSpring) * 0.9, 0]}
      scale={0.86 + spinSpring * 0.14}
    >
      {/* 1. SUBTLE LAYERED SCANDINAVIAN MOUNTAIN PEAKS SILHOUETTE IN MISTY BACKGROUND */}
      <group position={[0, 0, -6.4]}>
        <mesh position={[-5.2, 2.4, -0.8]} rotation={[0, 0.3, 0]}>
          <coneGeometry args={[4.4, 5.2, 5]} />
          <meshStandardMaterial color="#D5DDD2" roughness={0.95} flatShading />
        </mesh>
        <mesh position={[0.4, 3.2, -1.6]} rotation={[0, 0.8, 0]}>
          <coneGeometry args={[5.4, 6.8, 5]} />
          <meshStandardMaterial color="#C8D3C6" roughness={0.95} flatShading />
        </mesh>
        <mesh position={[5.6, 2.5, -0.9]} rotation={[0, 1.4, 0]}>
          <coneGeometry args={[4.6, 5.4, 5]} />
          <meshStandardMaterial color="#D2DBD0" roughness={0.95} flatShading />
        </mesh>
      </group>

      {/* 2. SCULPTED NORWEGIAN GRANITE BEDROCK OUTCROP (SVABERG) + BOULDERS */}
      <group position={[0, 0, -1.65]}>
        <mesh position={[0, 0.24, 0.2]} scale={[1.15, 0.36, 0.95]} castShadow receiveShadow>
          <cylinderGeometry args={[4.8, 5.6, 1.35, 10]} />
          <meshStandardMaterial
            map={taxTex.graniteRock.map}
            bumpMap={taxTex.graniteRock.bumpMap}
            bumpScale={0.05}
            roughness={0.9}
            flatShading
          />
        </mesh>
        {/* Scattered Alpine Granite Boulders */}
        {[
          { p: [-4.6, 0.28, 1.2] as [number, number, number], s: 0.62 },
          { p: [4.7, 0.25, 0.9] as [number, number, number], s: 0.55 },
          { p: [-3.9, 0.22, -2.5] as [number, number, number], s: 0.48 },
        ].map((b, bi) => (
          <mesh key={bi} position={b.p} scale={[b.s * 1.2, b.s * 0.72, b.s]} castShadow receiveShadow>
            <dodecahedronGeometry args={[1, 0]} />
            <meshStandardMaterial map={taxTex.graniteRock.map} roughness={0.92} flatShading />
          </mesh>
        ))}

        {/* 3. ARCHITECTURAL NORWEGIAN TIMBER CABIN (HYTTE) */}
        <group position={[0, 0.44, 0]}>
          {/* Natural Stone Cabin Foundation */}
          <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
            <boxGeometry args={[W + 0.22, 0.56, D + 0.22]} />
            <meshStandardMaterial map={studioTex.stoneFoundation.map} roughness={0.9} />
          </mesh>

          {/* Warm Oiled Nordic Timber Cladding Body */}
          <mesh position={[0, 0.56 + wallH / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[W, wallH, D]} />
            <meshStandardMaterial
              map={taxTex.cabinTimber.map}
              bumpMap={taxTex.cabinTimber.bumpMap}
              bumpScale={0.05}
              roughness={0.82}
            />
          </mesh>

          {/* Extruded Gable Walls */}
          <mesh geometry={cabinGableGeo} position={[0, 0.56 + wallH - 0.01, 0]} castShadow>
            <meshStandardMaterial
              map={taxTex.cabinTimber.map}
              bumpMap={taxTex.cabinTimber.bumpMap}
              bumpScale={0.05}
              roughness={0.82}
            />
          </mesh>

          {/* Crisp Pale Oak Architectural Corner Trim Boards */}
          {[
            [-W / 2, -D / 2],
            [W / 2, -D / 2],
            [-W / 2, D / 2],
            [W / 2, D / 2],
          ].map(([cx, cz], ci) => (
            <mesh key={ci} position={[cx, 0.56 + wallH / 2, cz]} castShadow>
              <boxGeometry args={[0.16, wallH + 0.06, 0.16]} />
              <meshStandardMaterial color="#DFD5C5" roughness={0.76} />
            </mesh>
          ))}

          {/* SUNLIT SCANDINAVIAN SLATE-MOSS SHINGLED ROOF (Bright, textured — NEVER crushed black!) */}
          <mesh
            position={[0, 0.56 + wallH + ridgeH / 2 - 0.06, D / 4 + 0.12]}
            rotation={[roofAng, 0, 0]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[W + 1.55, 0.24, roofSlope]} />
            <meshStandardMaterial
              map={taxTex.cabinRoof.map}
              bumpMap={taxTex.cabinRoof.bumpMap}
              bumpScale={0.06}
              roughnessMap={taxTex.cabinRoof.roughnessMap}
              roughness={0.72}
            />
          </mesh>
          <mesh
            position={[0, 0.56 + wallH + ridgeH / 2 - 0.06, -(D / 4 + 0.12)]}
            rotation={[-roofAng, 0, 0]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[W + 1.55, 0.24, roofSlope]} />
            <meshStandardMaterial
              map={taxTex.cabinRoof.map}
              bumpMap={taxTex.cabinRoof.bumpMap}
              bumpScale={0.06}
              roughnessMap={taxTex.cabinRoof.roughnessMap}
              roughness={0.72}
            />
          </mesh>
          {/* Pale Oak Fascia Bargeboards + Ridge Beam */}
          <mesh position={[0, 0.56 + wallH + ridgeH + 0.08, 0]} castShadow>
            <boxGeometry args={[W + 1.65, 0.18, 0.28]} />
            <meshStandardMaterial color="#38443F" roughness={0.62} />
          </mesh>
          {/* Exposed Nordic Eave Rafter Tails (Sperrer) */}
          {[-3.2, -2.1, -1.0, 0, 1.0, 2.1, 3.2].map((rx, ri) => (
            <mesh key={ri} position={[rx, 0.56 + wallH - 0.14, D / 2 + 0.42]} rotation={[roofAng, 0, 0]}>
              <boxGeometry args={[0.1, 0.14, 0.92]} />
              <meshStandardMaterial color="#8E6F4E" roughness={0.8} />
            </mesh>
          ))}

          {/* Granite Stone Chimney + Gentle Animated Stylized Smoke Puffs */}
          <group position={[1.95, 0.56 + wallH + ridgeH - 0.2, -0.65]}>
            <mesh castShadow>
              <boxGeometry args={[0.88, 2.35, 0.88]} />
              <meshStandardMaterial map={taxTex.graniteRock.map} roughness={0.88} />
            </mesh>
            <mesh position={[0, 1.24, 0]}>
              <boxGeometry args={[1.02, 0.12, 1.02]} />
              <meshStandardMaterial color="#3A423E" roughness={0.55} metalness={0.4} />
            </mesh>
            {[0, 1, 2, 3].map((si) => {
              const u = ((frame * 0.012 + si * 0.25) % 1.0);
              const sc = 0.22 + u * 0.48;
              return (
                <mesh
                  key={`sm-${si}`}
                  position={[u * 0.65, 1.48 + u * 2.1, Math.sin(u * 4 + si) * 0.18]}
                  scale={sc}
                >
                  <dodecahedronGeometry args={[1, 1]} />
                  <meshStandardMaterial
                    color="#FFFFFF"
                    transparent
                    opacity={(1 - u) * 0.42}
                    roughness={1}
                  />
                </mesh>
              );
            })}
          </group>

          {/* Wide Pale Nordic Oak Terrace Veranda + Railings + Steps */}
          <mesh position={[0, 0.46, D / 2 + 1.1]} castShadow receiveShadow>
            <boxGeometry args={[W + 0.5, 0.16, 2.25]} />
            <meshStandardMaterial map={taxTex.nordicOak.map} roughness={0.76} />
          </mesh>
          {[0, 1].map((st) => (
            <mesh key={st} position={[0, 0.32 - st * 0.18, D / 2 + 2.34 + st * 0.34]} castShadow>
              <boxGeometry args={[1.7, 0.12, 0.36]} />
              <meshStandardMaterial map={taxTex.nordicOak.map} roughness={0.78} />
            </mesh>
          ))}
          {/* Porch Columns supporting Front Overhang */}
          {[-2.9, 2.9].map((px, pi) => (
            <mesh key={pi} position={[px, 1.62, D / 2 + 1.95]} castShadow>
              <boxGeometry args={[0.14, 2.3, 0.14]} />
              <meshStandardMaterial color="#DFD5C5" roughness={0.76} />
            </mesh>
          ))}

          {/* Stacked Split Firewood Rack (Vedstabel) on Left Terrace */}
          <group position={[-2.15, 0.56, D / 2 + 0.32]}>
            {[0, 1, 2].map((row) =>
              [-0.42, -0.21, 0, 0.21, 0.42].map((lx, li) => (
                <mesh
                  key={`log-${row}-${li}`}
                  position={[lx, 0.11 + row * 0.19, 0]}
                  rotation={[Math.PI / 2, 0, 0]}
                  castShadow
                >
                  <cylinderGeometry args={[0.09, 0.09, 0.42, 7]} />
                  <meshStandardMaterial color={li % 2 === 0 ? "#D8BC94" : "#C4A173"} roughness={0.88} />
                </mesh>
              ))
            )}
          </group>

          {/* Detailed Recessed Mullioned Cabin Windows with Warm Inhabited Glow */}
          {[-1.92, 1.92].map((wx, wi) => (
            <group key={wi} position={[wx, 1.92, D / 2 + 0.04]}>
              {/* Outer cream-oak casing */}
              <mesh castShadow>
                <boxGeometry args={[1.54, 1.38, 0.08]} />
                <meshStandardMaterial color="#EFEAE0" roughness={0.72} />
              </mesh>
              {/* Dark sash + warm inhabited living-room glass */}
              <mesh position={[0, 0, 0.032]}>
                <boxGeometry args={[1.34, 1.18, 0.04]} />
                <meshStandardMaterial color="#2A312D" roughness={0.55} />
              </mesh>
              <mesh position={[0, 0, 0.056]}>
                <planeGeometry args={[1.2, 1.04]} />
                <meshStandardMaterial
                  map={studioTex.windowWarmMap}
                  emissive="#FFD18A"
                  emissiveMap={studioTex.windowWarmMap}
                  emissiveIntensity={0.9}
                  roughness={0.18}
                />
              </mesh>
              {/* Cross Mullions (Sprosser) */}
              <mesh position={[0, 0, 0.068]}>
                <boxGeometry args={[0.045, 1.14, 0.025]} />
                <meshStandardMaterial color="#EFEAE0" roughness={0.68} />
              </mesh>
              <mesh position={[0, 0, 0.068]}>
                <boxGeometry args={[1.28, 0.045, 0.025]} />
                <meshStandardMaterial color="#EFEAE0" roughness={0.68} />
              </mesh>
            </group>
          ))}

          {/* Deep Pine Paneled Cabin Door + Brass Handle + Warm Porch Lantern */}
          <group position={[0, 1.62, D / 2 + 0.04]}>
            <mesh castShadow>
              <boxGeometry args={[1.24, 2.08, 0.09]} />
              <meshStandardMaterial color="#EFEAE0" roughness={0.72} />
            </mesh>
            <mesh position={[0, -0.02, 0.03]}>
              <boxGeometry args={[1.0, 1.94, 0.06]} />
              <meshStandardMaterial color={SITE_PALETTE.pineDark} roughness={0.58} />
            </mesh>
            <mesh position={[0.3, -0.04, 0.085]}>
              <boxGeometry args={[0.14, 0.035, 0.05]} />
              <meshStandardMaterial color={BRASS_COLOR} roughness={0.22} metalness={0.92} />
            </mesh>
          </group>
        </group>
      </group>

      {/* Lush Nordic Spruce & Birch Forest Ring */}
      <ScandinavianPine position={[-5.7, 0, -2.8]} scale={1.08} rotationY={0.4} shade={0.28} />
      <ScandinavianPine position={[5.6, 0, -2.6]} scale={1.04} rotationY={1.6} shade={0.35} />
      <NordicBirch position={[-4.8, 0, -4.6]} scale={1.15} />
      <ScandinavianPine position={[4.4, 0, -4.8]} scale={1.25} rotationY={0.9} shade={0.22} />
      <NordicBirch position={[6.1, 0, -0.4]} scale={0.9} />

      {/* 4. FOREGROUND BRUSHED-OAK & BRASS RAIL HOLDING 8 ENGRAVED "ÅR 1..8" MONOLITHS */}
      <group position={[0, 0, 3.35]}>
        <mesh position={[0, 0.08, 0]} castShadow receiveShadow>
          <boxGeometry args={[11.6, 0.16, 1.9]} />
          <meshStandardMaterial map={taxTex.nordicOak.map} roughness={0.62} />
        </mesh>
        <mesh position={[0, 0.17, 0.92]}>
          <boxGeometry args={[11.68, 0.045, 0.07]} />
          <meshStandardMaterial color={BRASS_COLOR} roughness={0.24} metalness={0.9} />
        </mesh>

        {Array.from({ length: 8 }).map((_, yi) => {
          const isRequired5 = yi < 5;
          const pop = isRequired5
            ? Math.max(0, Math.min(1, (yearsProgress * 1.4 - yi * 0.12) * 3.0))
            : 0.2;
          const h = isRequired5 ? 0.5 + pop * 1.45 : 0.5;
          const x = (yi - 3.5) * 1.38;
          return (
            <group key={yi} position={[x, 0.16, 0]}>
              <mesh position={[0, 0.04, 0]} scale={[1.14, 0.08, 1.32]}>
                <boxGeometry args={[1, 1, 1]} />
                <meshStandardMaterial color={BRASS_COLOR} roughness={0.26} metalness={0.88} />
              </mesh>
              <mesh position={[0, h / 2 + 0.04, 0]} scale={[1.05, h, 1.24]} castShadow receiveShadow>
                <boxGeometry args={[1, 1, 1]} />
                <meshStandardMaterial
                  color={
                    isRequired5
                      ? yi % 2 === 0
                        ? SITE_PALETTE.pineDeep
                        : SITE_PALETTE.logoEmerald
                      : "#F8F9F5"
                  }
                  roughness={0.42}
                  metalness={0.14}
                />
              </mesh>
              {/* Crisp Printed "ÅR 1" .. "ÅR 8" Cap Tile */}
              <mesh position={[0, h + 0.055, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[0.98, 1.16]} />
                <meshStandardMaterial map={taxTex.yearCaps[yi]} roughness={0.45} />
              </mesh>
            </group>
          );
        })}
      </group>
    </group>
  );
};
