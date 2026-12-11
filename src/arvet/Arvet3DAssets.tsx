import React, { useMemo } from "react";
import { Easing, interpolate } from "remotion";
import { SITE_PALETTE } from "../tax/taxTheme";
import { getTaxEditorialTextures } from "../tax/taxTextures";
import { getStudioTextures } from "../three/textures";
import { NorwegianHouse } from "../three/NorwegianHouse";
import { ScandinavianPine, StylizedNordicCar } from "../three/YardEnvironment";
import { getArvetTextures } from "./arvetTextures";

const EASE_OUT = Easing.bezier(0.16, 1, 0.3, 1);

const BRASS_COLOR = "#C8A96E";
const DARK_BRONZE = "#3C3832";

/**
 * Deterministic flying sparks & fracture embers for fee-slice transitions.
 */
const LaserSparksBurst: React.FC<{
  origin: [number, number, number];
  active: boolean;
  frame: number;
  color?: string;
  spreadX?: number;
}> = ({ origin, active, frame, color = SITE_PALETTE.terracotta, spreadX = 2.8 }) => {
  if (!active) return null;
  return (
    <group position={origin}>
      {Array.from({ length: 16 }).map((_, i) => {
        const life = (frame * 0.085 + i * 0.29) % 1.0;
        const side = i % 2 === 0 ? 1 : -1;
        const x = (i / 15 - 0.5) * spreadX + Math.cos(i * 2.1 + frame * 0.05) * life * 0.85;
        const y = 1.35 * life - 1.85 * life * life;
        const z = side * (0.35 + (i % 4) * 0.32) * life;
        const sc = Math.max(0.01, (1 - life) * 0.1);
        return (
          <mesh key={i} position={[x, y, z]} scale={sc} rotation={[life * 4, i, life * 3]}>
            <octahedronGeometry args={[1, 0]} />
            <meshStandardMaterial
              color="#FFF7D4"
              emissive={color}
              emissiveIntensity={3.0 * (1 - life)}
              toneMapped={false}
            />
          </mesh>
        );
      })}
    </group>
  );
};

/**
 * Scandinavian Birch Tree (Bjørk) with white bark & sage-olive canopy clusters.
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
    {[0.65, 1.25, 1.8].map((by, i) => (
      <mesh key={i} position={[0, by, 0]}>
        <cylinderGeometry args={[0.095 - i * 0.008, 0.1 - i * 0.008, 0.08, 8]} />
        <meshStandardMaterial color="#3A3834" roughness={0.9} />
      </mesh>
    ))}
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
 * Miniature Architectural White Picket Fence Section.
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

const ContactShadowPlane: React.FC<{
  position: [number, number, number];
  size: [number, number];
  opacity?: number;
}> = ({ position, size, opacity = 0.85 }) => {
  const arvetTex = useMemo(() => getArvetTextures(), []);
  return (
    <mesh position={position} rotation={[-Math.PI / 2, 0, 0]} renderOrder={1}>
      <planeGeometry args={size} />
      <meshBasicMaterial
        map={arvetTex.contactShadowMap}
        transparent
        opacity={opacity}
        depthWrite={false}
      />
    </mesh>
  );
};

/**
 * SCENE 1 — HOOK:
 * Sunlit Norwegian Foreldrehjem (family estate on landscaped sage lawn with birches, spruce, driveway & car)
 * paired with a Sculpted Brushed-Brass Architectural House Key resting on an Oak & Emerald Presentation Tray.
 */
export const Scene1FamilyHomeAndKey3D: React.FC<{
  visible: boolean;
  keyDropSpring: number;
  alertPulse: number;
  frame: number;
}> = ({ visible, keyDropSpring, alertPulse }) => {
  const taxTex = useMemo(() => getTaxEditorialTextures(), []);
  const studioTex = useMemo(() => getStudioTextures(), []);
  const arvetTex = useMemo(() => getArvetTextures(), []);

  if (!visible) return null;

  // Deterministic architectural settle — zero idle sine wobble (motion-doctrine)
  const keyHoverY = 0.68 + (1 - keyDropSpring) * 4.8;
  const keyRotZ = (1 - keyDropSpring) * 0.22;

  return (
    <group>
      {/* Grounded Gallery Contact Shadows */}
      <ContactShadowPlane position={[-1.4, 0.488, -0.8]} size={[11.6, 10.2]} opacity={0.72} />
      <ContactShadowPlane position={[2.15, 0.492, 3.95]} size={[5.4, 3.1]} opacity={0.82} />
      {/* Brushed-Brass Property Boundary Inlay Around Foreldrehjem */}
      <mesh position={[-1.4, 0.495, -0.8]}>
        <boxGeometry args={[10.8, 0.025, 9.4]} />
        <meshStandardMaterial color={BRASS_COLOR} roughness={0.3} metalness={0.85} />
      </mesh>

      {/* Landscaped Daylight Sage-Lawn Estate Pad */}
      <mesh position={[-1.4, 0.56, -0.8]} receiveShadow>
        <boxGeometry args={[10.2, 0.14, 8.8]} />
        <meshStandardMaterial
          map={taxTex.daylightLawn.map}
          bumpMap={taxTex.daylightLawn.bumpMap}
          bumpScale={0.035}
          roughness={0.92}
        />
      </mesh>

      {/* Stepped Granite Driveway + Parked Nordic Car (framed completely inside left margin) */}
      <mesh position={[-3.35, 0.64, 1.45]} receiveShadow>
        <boxGeometry args={[2.45, 0.04, 4.9]} />
        <meshStandardMaterial
          map={studioTex.gravel.map}
          bumpMap={studioTex.gravel.bumpMap}
          bumpScale={0.04}
          roughness={0.94}
        />
      </mesh>
      <ContactShadowPlane position={[-3.35, 0.665, 1.55]} size={[2.1, 3.3]} opacity={0.78} />
      <StylizedNordicCar
        position={[-3.35, 0.68, 1.55]}
        rotationY={0.14}
        bodyColor={SITE_PALETTE.pineDeep}
        lightsOn={false}
      />

      {/* Limestone Flagstone Walkway Pavers leading to Front Porch Stairs */}
      {[0, 1, 2, 3].map((pi) => (
        <mesh key={`fp-${pi}`} position={[-0.75, 0.642, 1.75 + pi * 0.45]} receiveShadow>
          <boxGeometry args={[0.92, 0.025, 0.32]} />
          <meshStandardMaterial color="#D4D8CC" roughness={0.82} />
        </mesh>
      ))}

      {/* Architectural White Picket Fence Perimeter (clear gap before foreground key tray & car bumper) */}
      <MiniFenceRow position={[-1.72, 0.62, 3.48]} length={1.15} />
      <MiniFenceRow position={[3.55, 0.62, -1.55]} length={6.6} rotationY={Math.PI / 2} />

      {/* Hero Norwegian Foreldrehjem */}
      <NorwegianHouse
        variant="hero"
        position={[-0.75, 0.63, -1.15]}
        rotation={[0, 0.24, 0]}
        scale={0.7}
        isHero={true}
        windowGlow={0.42}
      />

      {/* Birches & Scandinavian Spruces */}
      <NordicBirch position={[-4.85, 0.62, -3.3]} scale={0.94} />
      <NordicBirch position={[2.75, 0.62, -3.55]} scale={0.86} />
      <ScandinavianPine position={[2.85, 0.62, 0.45]} scale={0.72} />
      <ScandinavianPine position={[-5.05, 0.62, -1.1]} scale={0.76} />

      {/* HERO FOREGROUND SCULPTURE: Turned Nordic Oak Pedestal + Gleaming Brushed-Brass House Key */}
      <group position={[2.15, 0.56, 3.95]} rotation={[0, -0.28, 0]}>
        {/* Stepped Nordic Oak & Pine Display Tray */}
        <mesh position={[0, 0.18, 0]} castShadow receiveShadow>
          <boxGeometry args={[4.75, 0.36, 2.45]} />
          <meshStandardMaterial
            map={taxTex.nordicOak.map}
            bumpMap={taxTex.nordicOak.bumpMap}
            bumpScale={0.025}
            roughness={0.62}
          />
        </mesh>
        {/* Inner Pine Velvet-Felt Cushion Inlay */}
        <mesh position={[0, 0.37, 0]} receiveShadow>
          <boxGeometry args={[4.35, 0.04, 2.05]} />
          <meshStandardMaterial
            color={alertPulse > 0.5 ? SITE_PALETTE.terracotta : SITE_PALETTE.pineDark}
            roughness={0.85}
          />
        </mesh>
        {/* Precision Brass Rim Frame */}
        <mesh position={[0, 0.365, 0]}>
          <boxGeometry args={[4.82, 0.03, 2.52]} />
          <meshStandardMaterial color={BRASS_COLOR} roughness={0.24} metalness={0.9} />
        </mesh>

        {/* Sculpted Oversized Brushed-Brass House Key */}
        <group position={[-0.25, keyHoverY, 0.04]} rotation={[0.38, 0, keyRotZ]}>
          {/* Ornate Brushed-Brass Bow Ring */}
          <mesh position={[-1.08, 0, 0]} castShadow>
            <torusGeometry args={[0.56, 0.11, 18, 42]} />
            <meshStandardMaterial color={BRASS_COLOR} roughness={0.18} metalness={0.94} />
          </mesh>
          {/* Inner Emerald Architectural Tag Inlay inside Bow */}
          <mesh position={[-1.08, 0, 0]} castShadow>
            <cylinderGeometry args={[0.38, 0.38, 0.08, 28]} />
            <meshStandardMaterial color={SITE_PALETTE.logoEmerald} roughness={0.28} metalness={0.32} />
          </mesh>
          {/* Chamfered Brass Collar */}
          <mesh position={[-0.45, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.17, 0.19, 0.18, 20]} />
            <meshStandardMaterial color="#DFC388" roughness={0.2} metalness={0.95} />
          </mesh>
          {/* Fluted Cylindrical Brass Key Shank */}
          <mesh position={[0.45, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.105, 0.105, 1.72, 20]} />
            <meshStandardMaterial color={BRASS_COLOR} roughness={0.18} metalness={0.94} />
          </mesh>
          {/* Milled Brass Key Teeth (3 precision cuts) */}
          <mesh position={[0.88, -0.22, 0]} castShadow>
            <boxGeometry args={[0.15, 0.34, 0.09]} />
            <meshStandardMaterial color="#DFC388" roughness={0.2} metalness={0.95} />
          </mesh>
          <mesh position={[1.08, -0.17, 0]} castShadow>
            <boxGeometry args={[0.12, 0.24, 0.09]} />
            <meshStandardMaterial color="#DFC388" roughness={0.2} metalness={0.95} />
          </mesh>
          <mesh position={[1.26, -0.25, 0]} castShadow>
            <boxGeometry args={[0.14, 0.4, 0.09]} />
            <meshStandardMaterial color="#DFC388" roughness={0.2} metalness={0.95} />
          </mesh>
        </group>

        {/* Brushed-Brass Split Ring + Printed Foreldrehjem Key Tag (nested cleanly on oak tray) */}
        <group position={[-1.58, keyHoverY - 0.12, 0.66]} rotation={[-0.25, 0.2, 0.12]}>
          <mesh position={[0.42, 0.22, -0.04]} rotation={[Math.PI / 2, 0.4, 0]}>
            <torusGeometry args={[0.16, 0.032, 12, 24]} />
            <meshStandardMaterial color={BRASS_COLOR} roughness={0.18} metalness={0.95} />
          </mesh>
          <mesh castShadow>
            <boxGeometry args={[1.08, 0.56, 0.075]} />
            <meshStandardMaterial color={BRASS_COLOR} roughness={0.22} metalness={0.92} />
          </mesh>
          <mesh position={[0, 0, 0.046]}>
            <planeGeometry args={[0.98, 0.48]} />
            <meshStandardMaterial map={arvetTex.keyTagFace} roughness={0.86} />
          </mesh>
        </group>
      </group>
    </group>
  );
};

/**
 * SCENE 2 — GRUNNREGLENE:
 * Tilted Nordic Oak & Brass Legal Lectern displaying Tingretten's 2026 Fee Overview + Brass Medallion
 * alongside 3 Stepped Pine & Brass Check-Monoliths ("0 KR" / "0 KR" / "545 KR") popping sequentially.
 */
export const Scene2LegalRules3D: React.FC<{
  visible: boolean;
  localFrame: number;
  durationFrames: number;
  frame: number;
}> = ({ visible, localFrame, durationFrames }) => {
  const arvetTex = useMemo(() => getArvetTextures(), []);
  const taxTex = useMemo(() => getTaxEditorialTextures(), []);

  if (!visible) return null;

  // Monolith pop triggers timed cleanly to spoken clauses
  const triggerFrames = [26, Math.round(durationFrames * 0.38), Math.round(durationFrames * 0.68)];
  const monolithHeights = [3.6, 3.6, 2.75];
  const monolithPositions: [number, number, number][] = [
    [1.65, 0.48, 1.55],
    [3.25, 0.48, 0.55],
    [4.85, 0.48, -0.45],
  ];

  return (
    <group>
      <ContactShadowPlane position={[-1.78, 0.488, 0.45]} size={[4.9, 3.6]} opacity={0.82} />
      {monolithPositions.map(([mx, , mz], ci) => (
        <ContactShadowPlane key={`cs-${ci}`} position={[mx, 0.488, mz]} size={[2.1, 2.0]} opacity={0.78} />
      ))}
      {/* Left Hero: Nordic Oak & Brushed-Brass Legal Ledger Lectern (centered inside left third, binder completely clear above pedestal!) */}
      <group position={[-1.78, 0.48, 0.45]} rotation={[0, 0.24, 0]}>
        {/* Compact Oak Lectern Base Pedestal */}
        <mesh position={[0, 0.46, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.9, 0.92, 2.75]} />
          <meshStandardMaterial
            map={taxTex.nordicOak.map}
            bumpMap={taxTex.nordicOak.bumpMap}
            bumpScale={0.025}
            roughness={0.65}
          />
        </mesh>
        {/* Chamfered Brass Base Shoe */}
        <mesh position={[0, 0.08, 0]}>
          <boxGeometry args={[4.1, 0.16, 2.95]} />
          <meshStandardMaterial color={BRASS_COLOR} roughness={0.24} metalness={0.9} />
        </mesh>

        {/* Angled Archival Legal Binder resting clearly above oak lectern (bottom edge clears y=0.95!) */}
        <group position={[0, 3.15, 0.05]} rotation={[-0.36, 0, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[4.15, 4.95, 0.22]} />
            <meshStandardMaterial color={SITE_PALETTE.pineDark} roughness={0.5} />
          </mesh>
          {/* Brass Side Spine Trim */}
          <mesh position={[-2.04, 0, 0.02]}>
            <boxGeometry args={[0.14, 5.02, 0.25]} />
            <meshStandardMaterial color={BRASS_COLOR} roughness={0.24} metalness={0.92} />
          </mesh>
          {/* Printed Legal Ledger Page Face */}
          <mesh position={[0, 0, 0.135]}>
            <planeGeometry args={[3.88, 4.7]} />
            <meshStandardMaterial map={arvetTex.estateLedgerFace} roughness={0.82} />
          </mesh>

          {/* Heavy Engraved Brushed-Brass Tingretten Seal */}
          <group position={[1.32, -1.68, 0.22]} rotation={[Math.PI / 2, 0, 0]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.52, 0.54, 0.14, 32]} />
              <meshStandardMaterial color={BRASS_COLOR} roughness={0.2} metalness={0.94} />
            </mesh>
            <mesh position={[0, 0.078, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[0.48, 32]} />
              <meshStandardMaterial map={arvetTex.brassSealFace} roughness={0.35} metalness={0.75} />
            </mesh>
          </group>
        </group>
      </group>

      {/* Right Trio: 3 Stepped Architectural Pine & Brass Check-Monoliths */}
      {monolithPositions.map(([mx, my, mz], idx) => {
        const rise = interpolate(
          localFrame,
          [triggerFrames[idx], triggerFrames[idx] + 28],
          [0.08, 1],
          { easing: EASE_OUT, extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        );
        const h = monolithHeights[idx] * rise;
        const activeEmissive = rise > 0.7 ? 0.65 : 0.1;

        return (
          <group key={idx} position={[mx, my, mz]} rotation={[0, -0.2, 0]}>
            {/* Stepped Dark-Pine Base Shoe */}
            <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.62, 0.28, 1.55]} />
              <meshStandardMaterial color={SITE_PALETTE.pineDark} roughness={0.42} metalness={0.45} />
            </mesh>
            {/* Fluted Sage-Marble Shaft (unit scaled to avoid geometry churn) */}
            <mesh position={[0, 0.28 + h / 2, 0]} scale={[1.38, Math.max(0.05, h), 1.32]} castShadow receiveShadow>
              <boxGeometry args={[1, 1, 1]} />
              <meshStandardMaterial color="#FFFFFF" roughness={0.34} metalness={0.08} />
            </mesh>
            {/* Brushed-Brass Crown Cap */}
            <mesh position={[0, 0.28 + h + 0.08, 0]} castShadow>
              <boxGeometry args={[1.52, 0.16, 1.46]} />
              <meshStandardMaterial color={BRASS_COLOR} roughness={0.22} metalness={0.92} />
            </mesh>
            {/* Emerald LED Confirmation Strip */}
            <mesh position={[0, 0.28 + h + 0.18, 0]}>
              <boxGeometry args={[1.32, 0.055, 1.26]} />
              <meshStandardMaterial
                color={SITE_PALETTE.logoEmerald}
                emissive={SITE_PALETTE.logoEmerald}
                emissiveIntensity={activeEmissive}
                toneMapped={false}
              />
            </mesh>
            {/* Proud Printed Rule Tablet on Front Face */}
            <group position={[0, 0.28 + h * 0.55, 0.71]} scale={0.75 + 0.25 * rise}>
              <mesh castShadow>
                <boxGeometry args={[1.28, 0.92, 0.08]} />
                <meshStandardMaterial color={SITE_PALETTE.pineDeep} roughness={0.4} />
              </mesh>
              <mesh position={[0, 0, 0.048]}>
                <planeGeometry args={[1.22, 0.86]} />
                <meshStandardMaterial map={arvetTex.ruleTablets[idx]} roughness={0.4} />
              </mesh>
            </group>
          </group>
        );
      })}
    </group>
  );
};

/**
 * SCENE 3 — DOKUMENTAVGIFT GRAPH:
 * Architectural NOK Backplane + Fluted Columns comparing
 * Direct Estate Sale (545 kr, emerald pine) vs. Sibling 2/3 Buyout (125 000 kr, 12-rib fluted terracotta!).
 */
export const Scene3DocFeeGraph3D: React.FC<{
  visible: boolean;
  localFrame: number;
  durationFrames: number;
  frame: number;
}> = ({ visible, localFrame, durationFrames, frame }) => {
  const arvetTex = useMemo(() => getArvetTextures(), []);

  if (!visible) return null;

  // Backplane dimensions matched mathematically to 3D bars:
  // wall height = 7.2 centered at y = 3.85 (bottom 0.25 -> top 7.45)
  // canvas 0 kr line at y=840/900 -> world y = 0.73; 125k line at y=270/900 -> world y = 5.29
  // Exact 125 000 kr column height = 4.56 world units (bar base sits cleanly on plinth at y = 0.73)
  const baseZeroY = 0.73;
  const full125kH = 4.56;

  const leftRise = interpolate(localFrame, [16, 48], [0.05, 1], {
    easing: EASE_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const rightClimb = interpolate(
    localFrame,
    [Math.round(durationFrames * 0.44), Math.round(durationFrames * 0.85)],
    [0.03, 1],
    { easing: EASE_OUT, extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const curRightH = Math.max(0.12, full125kH * rightClimb);
  const climbingActive = rightClimb > 0.08 && rightClimb < 0.96;

  return (
    <group>
      <ContactShadowPlane position={[-2.65, 0.488, 0.25]} size={[3.9, 3.4]} opacity={0.82} />
      <ContactShadowPlane position={[2.65, 0.488, 0.25]} size={[3.9, 3.4]} opacity={0.86} />
      {/* 1. MUSEUM-GRADE ARCHITECTURAL GRADUATED BACKPLANE WALL */}
      <group position={[0, 3.85, -2.9]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[11.6, 7.2, 0.34]} />
          <meshStandardMaterial color={SITE_PALETTE.pineDark} roughness={0.44} metalness={0.28} />
        </mesh>
        <mesh position={[-5.78, 0, 0.04]}>
          <boxGeometry args={[0.14, 7.36, 0.42]} />
          <meshStandardMaterial color={BRASS_COLOR} roughness={0.24} metalness={0.9} />
        </mesh>
        <mesh position={[5.78, 0, 0.04]}>
          <boxGeometry args={[0.14, 7.36, 0.42]} />
          <meshStandardMaterial color={BRASS_COLOR} roughness={0.24} metalness={0.9} />
        </mesh>
        <mesh position={[0, -3.55, 0.05]}>
          <boxGeometry args={[11.88, 0.24, 0.5]} />
          <meshStandardMaterial color={BRASS_COLOR} roughness={0.24} metalness={0.9} />
        </mesh>
        {/* Proud Printed Graduated NOK Backplane Face */}
        <mesh position={[0, 0, 0.195]}>
          <planeGeometry args={[11.2, 6.84]} />
          <meshStandardMaterial map={arvetTex.docFeeBackplane} roughness={0.5} />
        </mesh>
      </group>

      {/* 2. LEFT COLUMN — DIREKTE DØDSBOSALG (545 KR!) */}
      <group position={[-2.65, 0, 0.25]}>
        <mesh position={[0, 0.60, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.15, 0.26, 2.65]} />
          <meshStandardMaterial color={SITE_PALETTE.pineDark} roughness={0.36} metalness={0.5} />
        </mesh>
        {/* Thin Brushed-Brass 545 kr Wafer at y = 0.73 */}
        <mesh position={[0, baseZeroY + 0.10 * leftRise, 0]} scale={[2.55, 0.20 * leftRise, 2.05]} castShadow>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color={SITE_PALETTE.logoEmerald} roughness={0.26} metalness={0.35} />
        </mesh>
        <mesh position={[0, baseZeroY + 0.21 * leftRise, 0]} scale={[2.62, 0.05, 2.12]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color={BRASS_COLOR} roughness={0.2} metalness={0.92} />
        </mesh>

        {/* Minimalist Architectural House Icon resting gracefully above the 545 kr wafer */}
        <group position={[0, baseZeroY + 0.26, 0]} scale={0.78 * leftRise}>
          <mesh position={[0, 0.35, 0]} castShadow>
            <boxGeometry args={[1.05, 0.7, 0.85]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.38} />
          </mesh>
          <mesh position={[0, 0.92, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[0.88, 0.56, 4]} />
            <meshStandardMaterial color={SITE_PALETTE.pineDeep} roughness={0.42} />
          </mesh>
        </group>

        {/* Angled Engraved Lectern Plaque ("545 KR") — matte archival ink, zero softbox glare */}
        <group position={[0, 1.05, 2.15]} rotation={[-0.26, 0, 0]}>
          <mesh castShadow>
            <boxGeometry args={[2.85, 1.18, 0.12]} />
            <meshStandardMaterial color={SITE_PALETTE.logoEmerald} roughness={0.55} />
          </mesh>
          <mesh position={[0, 0, 0.072]}>
            <planeGeometry args={[2.72, 1.06]} />
            <meshStandardMaterial map={arvetTex.plaqueDirectSale} roughness={0.96} metalness={0} />
          </mesh>
        </group>
      </group>

      {/* 3. RIGHT COLUMN — UTKJØP 2/3 ANDEL (2,5 % DOKUMENTAVGIFT = 125 000 KR!) */}
      <group position={[2.65, 0, 0.25]}>
        <mesh position={[0, 0.60, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.15, 0.26, 2.65]} />
          <meshStandardMaterial color={DARK_BRONZE} roughness={0.38} metalness={0.5} />
        </mesh>

        {/* 12-Rib Fluted Terracotta Architectural Column (unit scaled in Y -> zero BufferGeometry churn!) */}
        <group position={[0, baseZeroY, 0]}>
          {/* Core structural shaft */}
          <mesh position={[0, curRightH / 2, 0]} scale={[2.16, curRightH, 1.76]} castShadow receiveShadow>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color={SITE_PALETTE.terracotta} roughness={0.34} metalness={0.14} />
          </mesh>

          {/* 16-Rib Fluted Terracotta Architectural Column (6 front + 6 back + 2 left + 2 right half-rounds) */}
          {[-0.86, -0.52, -0.17, 0.17, 0.52, 0.86].map((fx, fi) => (
            <React.Fragment key={`fl-${fi}`}>
              <mesh
                position={[fx, curRightH / 2, 0.91]}
                scale={[0.105, curRightH, 0.105]}
                castShadow
              >
                <cylinderGeometry args={[1, 1, 1, 14]} />
                <meshStandardMaterial
                  color={fi % 2 === 0 ? SITE_PALETTE.terracottaLight : SITE_PALETTE.terracotta}
                  roughness={0.28}
                  metalness={0.18}
                />
              </mesh>
              <mesh
                position={[fx, curRightH / 2, -0.91]}
                scale={[0.105, curRightH, 0.105]}
                castShadow
              >
                <cylinderGeometry args={[1, 1, 1, 14]} />
                <meshStandardMaterial color={SITE_PALETTE.terracotta} roughness={0.34} />
              </mesh>
            </React.Fragment>
          ))}
          {[-0.36, 0.36].map((fz, si) => (
            <React.Fragment key={`sfl-${si}`}>
              <mesh position={[-1.1, curRightH / 2, fz]} scale={[0.105, curRightH, 0.105]} castShadow>
                <cylinderGeometry args={[1, 1, 1, 14]} />
                <meshStandardMaterial color={SITE_PALETTE.terracottaLight} roughness={0.3} />
              </mesh>
              <mesh position={[1.1, curRightH / 2, fz]} scale={[0.105, curRightH, 0.105]} castShadow>
                <cylinderGeometry args={[1, 1, 1, 14]} />
                <meshStandardMaterial color={SITE_PALETTE.terracottaLight} roughness={0.3} />
              </mesh>
            </React.Fragment>
          ))}

          {/* Brushed-Brass Elevation Delta Bracket spanning 545 kr baseline up to current 125 000 kr height */}
          <mesh position={[-1.48, curRightH / 2, 0.45]} scale={[0.045, curRightH, 0.045]}>
            <cylinderGeometry args={[1, 1, 1, 12]} />
            <meshStandardMaterial color={BRASS_COLOR} roughness={0.22} metalness={0.94} />
          </mesh>
          <mesh position={[-1.36, 0.04, 0.45]}>
            <boxGeometry args={[0.26, 0.045, 0.045]} />
            <meshStandardMaterial color={BRASS_COLOR} roughness={0.22} metalness={0.94} />
          </mesh>
          <mesh position={[-1.36, curRightH, 0.45]}>
            <boxGeometry args={[0.26, 0.045, 0.045]} />
            <meshStandardMaterial color={BRASS_COLOR} roughness={0.22} metalness={0.94} />
          </mesh>

          {/* 4 Dark-Bronze Architectural Corner Mullions */}
          {[
            [-1.22, -0.98],
            [1.22, -0.98],
            [-1.22, 0.98],
            [1.22, 0.98],
          ].map(([mx, mz], mi) => (
            <mesh key={`cm-${mi}`} position={[mx, curRightH / 2, mz]} scale={[0.1, curRightH, 0.1]} castShadow>
              <boxGeometry args={[1, 1, 1]} />
              <meshStandardMaterial color={BRASS_COLOR} roughness={0.22} metalness={0.92} />
            </mesh>
          ))}

          {/* Dark Bronze + Glowing Terracotta Crest Cap */}
          <mesh position={[0, curRightH + 0.11, 0]} scale={[2.68, 0.22, 2.2]} castShadow>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color={DARK_BRONZE} roughness={0.32} metalness={0.72} />
          </mesh>
          <mesh position={[0, curRightH + 0.24, 0]} scale={[2.46, 0.075, 1.98]}>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial
              color="#FFD9D2"
              emissive={SITE_PALETTE.terracotta}
              emissiveIntensity={rightClimb > 0.8 ? 1.85 : 0.75}
              toneMapped={false}
            />
          </mesh>

          {/* Vertical Brushed-Brass Ruler Rod beside column */}
          <mesh position={[1.55, full125kH / 2, 0]} scale={[0.05, full125kH, 0.05]}>
            <cylinderGeometry args={[1, 1, 1, 12]} />
            <meshStandardMaterial color={BRASS_COLOR} roughness={0.24} metalness={0.92} />
          </mesh>
          {[0.2, 0.4, 0.6, 0.8, 1.0].map((frac, ti) => (
            <mesh key={`tk-${ti}`} position={[1.45, full125kH * frac, 0]}>
              <boxGeometry args={[0.22, 0.04, 0.04]} />
              <meshStandardMaterial color={BRASS_COLOR} roughness={0.24} metalness={0.9} />
            </mesh>
          ))}
        </group>

        {climbingActive && (
          <LaserSparksBurst
            origin={[0, baseZeroY + curRightH + 0.1, 0.7]}
            active={true}
            frame={frame}
            color={SITE_PALETTE.terracotta}
            spreadX={2.4}
          />
        )}

        {/* Angled Engraved Terracotta Lectern Plaque ("125 000 KR") */}
        <group position={[0, 1.05, 2.15]} rotation={[-0.26, 0, 0]}>
          <mesh castShadow>
            <boxGeometry args={[2.85, 1.18, 0.12]} />
            <meshStandardMaterial color={SITE_PALETTE.terracotta} roughness={0.55} />
          </mesh>
          <mesh position={[0, 0, 0.072]}>
            <planeGeometry args={[2.72, 1.06]} />
            <meshStandardMaterial map={arvetTex.plaqueBuyout} roughness={0.96} metalness={0} />
          </mesh>
        </group>
      </group>
    </group>
  );
};

/**
 * SCENE 4 — SKRIFTLIG E-TAKST & BRASS STAMP:
 * Elevated Nordic Oak Architectural Table holding the heavy deep-pine E-takst Portfolio
 * + architectural scale glass house paperweight + Animated Turned-Oak & Brass Stamp slamming down cleanly!
 */
export const Scene4EtakstDossier3D: React.FC<{
  visible: boolean;
  localFrame: number;
  durationFrames: number;
  frame: number;
}> = ({ visible, localFrame, durationFrames }) => {
  const arvetTex = useMemo(() => getArvetTextures(), []);
  const taxTex = useMemo(() => getTaxEditorialTextures(), []);

  if (!visible) return null;

  const stampHitFrame = Math.round(durationFrames * 0.40);
  // motion-doctrine: stillness-before-climax! Stamp hovers completely still for ~22 frames,
  // then plunges briskly over 7 frames (power3.in) onto the seal target box!
  const plungeT = interpolate(localFrame, [stampHitFrame - 7, stampHitFrame], [0, 1], {
    easing: Easing.bezier(0.55, 0.055, 0.675, 0.19),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const liftOutT = interpolate(localFrame, [stampHitFrame + 16, stampHitFrame + 38], [0, 1], {
    easing: EASE_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const stamped = localFrame >= stampHitFrame;

  const hoverY = 5.65 - plungeT * 2.8;
  const stampPos: [number, number, number] = [
    1.32 + liftOutT * 2.45,
    hoverY + liftOutT * 0.2,
    0.72 - liftOutT * 0.25,
  ];
  const stampRotX = 0.42 * (1 - liftOutT);

  const sealScale = stamped
    ? interpolate(localFrame, [stampHitFrame, stampHitFrame + 10], [0.58, 1], {
        easing: EASE_OUT,
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;

  return (
    <group>
      {/* Table floor contact shadow */}
      <ContactShadowPlane position={[0, 0.488, 0]} size={[11.8, 8.8]} opacity={0.78} />
      {/* 1. ARCHITECTURAL NORDIC OAK GALLERY TABLE */}
      <group position={[0, 0.48, 0]}>
        <mesh position={[0, 0.98, 0]} castShadow receiveShadow>
          <boxGeometry args={[10.4, 0.28, 7.6]} />
          <meshStandardMaterial
            map={taxTex.nordicOak.map}
            bumpMap={taxTex.nordicOak.bumpMap}
            bumpScale={0.03}
            roughness={0.62}
          />
        </mesh>
        {/* Chamfered Brass Table Lip Trim */}
        <mesh position={[0, 0.98, 0]}>
          <boxGeometry args={[10.48, 0.08, 7.68]} />
          <meshStandardMaterial color={BRASS_COLOR} roughness={0.24} metalness={0.9} />
        </mesh>
        {/* 4 Tapered Pine & Brass Table Legs */}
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

      {/* 2. SCULPTURAL MINIATURE ARCHITECTURAL SCALE HOUSE PAPERWEIGHT + BRASS SCALE RULER */}
      <ContactShadowPlane position={[-3.35, 1.608, -0.75]} size={[2.3, 1.9]} opacity={0.75} />
      <group position={[-3.35, 1.62, -0.75]} rotation={[0, 0.48, 0]}>
        <mesh position={[0, 0.06, 0]} castShadow>
          <boxGeometry args={[1.85, 0.12, 1.55]} />
          <meshStandardMaterial color={BRASS_COLOR} roughness={0.22} metalness={0.92} />
        </mesh>
        <mesh position={[0, 0.56, 0]} castShadow>
          <boxGeometry args={[1.38, 0.88, 1.1]} />
          <meshPhysicalMaterial
            color="#EDF5F0"
            transmission={0.55}
            thickness={0.7}
            roughness={0.12}
            ior={1.45}
          />
        </mesh>
        <mesh position={[0, 1.24, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[1.18, 0.58, 4]} />
          <meshStandardMaterial color={SITE_PALETTE.pineDeep} roughness={0.34} metalness={0.2} />
        </mesh>
      </group>

      {/* Triangular Architect's Brass Scale Ruler + Fountain Pen laying flat on Oak Desk */}
      <group position={[-3.15, 1.67, 1.55]} rotation={[Math.PI / 2, 0.08, -0.32]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.11, 0.11, 2.75, 3]} />
          <meshStandardMaterial color={BRASS_COLOR} roughness={0.22} metalness={0.92} />
        </mesh>
      </group>
      <group position={[-2.65, 1.65, 1.65]} rotation={[Math.PI / 2, 0, -0.58]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.055, 0.042, 2.05, 14]} />
          <meshStandardMaterial color={SITE_PALETTE.pineDark} roughness={0.35} metalness={0.65} />
        </mesh>
      </group>

      {/* Sculpted Brushed-Brass A-Frame Easel Stand supporting Dossier */}
      <group position={[0.15, 1.60, -1.05]}>
        <mesh position={[-1.4, 1.1, 0]} rotation={[-0.36, 0, 0]} castShadow>
          <boxGeometry args={[0.12, 2.5, 0.12]} />
          <meshStandardMaterial color={BRASS_COLOR} roughness={0.22} metalness={0.92} />
        </mesh>
        <mesh position={[1.4, 1.1, 0]} rotation={[-0.36, 0, 0]} castShadow>
          <boxGeometry args={[0.12, 2.5, 0.12]} />
          <meshStandardMaterial color={BRASS_COLOR} roughness={0.22} metalness={0.92} />
        </mesh>
        <mesh position={[0, 1.8, -0.32]} castShadow>
          <boxGeometry args={[3.1, 0.11, 0.11]} />
          <meshStandardMaterial color={BRASS_COLOR} roughness={0.22} metalness={0.92} />
        </mesh>
      </group>

      {/* 3. TACTILE E-TAKST PORTFOLIO DOSSIER (Mounted cleanly ABOVE oak table on angled brass easel — zero clipping!) */}
      <group position={[0.15, 3.62, 0.05]} rotation={[-0.72, 0, 0]}>
        {/* Deep Pine Archival Portfolio Cover (glows subtle emerald edge once stamped) */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[5.15, 6.25, 0.24]} />
          <meshStandardMaterial color={stamped ? SITE_PALETTE.pineDeep : "#3A4440"} roughness={0.45} />
        </mesh>
        {/* 4 Precision Brushed-Brass Corner Clasps */}
        {[
          [-2.48, 3.03],
          [2.48, 3.03],
          [-2.48, -3.03],
          [2.48, -3.03],
        ].map(([cx, cy], ci) => (
          <mesh key={ci} position={[cx, cy, 0.03]}>
            <boxGeometry args={[0.32, 0.32, 0.28]} />
            <meshStandardMaterial color={BRASS_COLOR} roughness={0.22} metalness={0.92} />
          </mesh>
        ))}

        {/* Printed Archival Valuation Certificate */}
        <mesh position={[0, 0, 0.145]}>
          <planeGeometry args={[4.75, 5.88]} />
          <meshStandardMaterial map={arvetTex.etakstDossierFace} roughness={0.82} />
        </mesh>

        {/* Emerald Perimeter Confirmation Accent Band once stamped */}
        {stamped && (
          <mesh position={[0, 0, 0.132]}>
            <boxGeometry args={[4.92, 6.04, 0.02]} />
            <meshStandardMaterial
              color={SITE_PALETTE.logoEmerald}
              emissive={SITE_PALETTE.logoEmerald}
              emissiveIntensity={1.1}
              toneMapped={false}
            />
          </mesh>
        )}

        {/* Revealed Engraved Brushed-Brass Notary Seal inside bottom-right box */}
        {stamped && (
          <group position={[1.18, -1.78, 0.22]} scale={sealScale}>
            <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.78, 0.82, 0.14, 36]} />
              <meshStandardMaterial color={BRASS_COLOR} roughness={0.18} metalness={0.95} />
            </mesh>
            <mesh position={[0, 0, 0.078]}>
              <circleGeometry args={[0.72, 36]} />
              <meshStandardMaterial map={arvetTex.brassSealFace} roughness={0.22} metalness={0.85} />
            </mesh>
          </group>
        )}
      </group>

      {/* 4. ANIMATED TURNED-OAK & BRUSHED-BRASS OFFICIAL STAMP */}
      <group position={stampPos} rotation={[stampRotX, 0, 0]}>
        {/* Brass Base Die Plate */}
        <mesh position={[0, 0, 0]} castShadow>
          <cylinderGeometry args={[0.74, 0.78, 0.24, 32]} />
          <meshStandardMaterial color={BRASS_COLOR} roughness={0.2} metalness={0.95} />
        </mesh>
        {/* Neck Ring */}
        <mesh position={[0, 0.22, 0]} castShadow>
          <cylinderGeometry args={[0.32, 0.48, 0.22, 24]} />
          <meshStandardMaterial color={BRASS_COLOR} roughness={0.22} metalness={0.94} />
        </mesh>
        {/* Turned Nordic Oak Grip Shaft */}
        <mesh position={[0, 0.72, 0]} castShadow>
          <cylinderGeometry args={[0.26, 0.22, 0.85, 24]} />
          <meshStandardMaterial map={taxTex.nordicOak.map} roughness={0.55} />
        </mesh>
        {/* Spherical Ergonomic Oak Crown Pommel */}
        <mesh position={[0, 1.32, 0]} castShadow>
          <sphereGeometry args={[0.42, 24, 20]} />
          <meshStandardMaterial map={taxTex.nordicOak.map} roughness={0.5} />
        </mesh>
      </group>
    </group>
  );
};

/**
 * SCENE 5 — 3-ARVINGER SPLITT:
 * Unified 7,5 mill. Estate Pillar -> Terracotta Laser trims −143 050 kr (megler/oppgjør) ->
 * Splits cleanly into 3 identical fluted Nordic Oak & Emerald-Pine Heir Pillars (2 452 317 kr each).
 */
export const Scene5HeirSplit3D: React.FC<{
  visible: boolean;
  localFrame: number;
  durationFrames: number;
  frame: number;
}> = ({ visible, localFrame, durationFrames, frame }) => {
  const arvetTex = useMemo(() => getArvetTextures(), []);
  const taxTex = useMemo(() => getTaxEditorialTextures(), []);

  if (!visible) return null;

  // Backplane dimensions: height = 7.2 at y=3.85 (bottom=0.25 -> top=7.45)
  // canvas 0 kr at 840/900 -> world y = 0.73
  // canvas 7,5M at 205/900 -> world y = 5.81 (height = 5.08)
  // canvas 2,45M at 632/900 -> world y = 2.39 (height = 1.66)
  const baseZeroY = 0.73;
  const full75H = 5.08;
  const trimFeeH = 0.46;
  const netH = full75H - trimFeeH;
  const splitBarH = 2.28; // matches 2,45 mill. backplane tick cleanly with strong architectural presence

  const introRise = interpolate(localFrame, [4, 48], [0.06, 1], {
    easing: EASE_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const trimT = interpolate(
    localFrame,
    [Math.round(durationFrames * 0.24), Math.round(durationFrames * 0.42)],
    [0, 1],
    { easing: EASE_OUT, extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const splitT = interpolate(
    localFrame,
    [Math.round(durationFrames * 0.42), Math.round(durationFrames * 0.76)],
    [0, 1],
    { easing: EASE_OUT, extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const showUnified = splitT < 0.08;
  const showThree = splitT >= 0.05;
  const activeHeight = (showUnified ? netH : netH + (splitBarH - netH) * splitT) * introRise;
  const laserActive = trimT > 0.05 && trimT < 0.72;
  const pillarOffsetsX = [-3.35 * splitT, 0, 3.35 * splitT];

  return (
    <group>
      {/* 1. ARCHITECTURAL SPLIT BACKPLANE */}
      <group position={[0, 3.85, -3.0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[11.8, 7.2, 0.34]} />
          <meshStandardMaterial color={SITE_PALETTE.pineDark} roughness={0.44} metalness={0.28} />
        </mesh>
        <mesh position={[-5.88, 0, 0.04]}>
          <boxGeometry args={[0.14, 7.36, 0.42]} />
          <meshStandardMaterial color={BRASS_COLOR} roughness={0.24} metalness={0.9} />
        </mesh>
        <mesh position={[5.88, 0, 0.04]}>
          <boxGeometry args={[0.14, 7.36, 0.42]} />
          <meshStandardMaterial color={BRASS_COLOR} roughness={0.24} metalness={0.9} />
        </mesh>
        <mesh position={[0, 0, 0.195]}>
          <planeGeometry args={[11.4, 6.84]} />
          <meshStandardMaterial map={arvetTex.splitBackplane} roughness={0.5} />
        </mesh>
      </group>

      {/* Brushed-Brass Distribution Track Rail Along Plinth */}
      <mesh position={[0, 0.58, 0.15]} castShadow receiveShadow>
        <boxGeometry args={[9.8, 0.24, 2.35]} />
        <meshStandardMaterial color={SITE_PALETTE.pineDark} roughness={0.4} metalness={0.45} />
      </mesh>
      <mesh position={[0, 0.71, 0.15]}>
        <boxGeometry args={[9.92, 0.04, 2.45]} />
        <meshStandardMaterial color={BRASS_COLOR} roughness={0.22} metalness={0.92} />
      </mesh>

      {/* STAGE A: UNIFIED MONOLITH + SLICED MEGLER/OPPGJØR WAFER */}
      {showUnified && (
        <group position={[0, baseZeroY, 0.15]}>
          <mesh position={[0, (netH * introRise) / 2, 0]} scale={[3.35, Math.max(0.06, netH * introRise), 1.95]} castShadow>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial map={taxTex.nordicOak.map} roughness={0.55} />
          </mesh>
          {/* Sliced Top −143 050 kr Wafer */}
          <group position={[trimT * 1.15, netH * introRise + (trimFeeH * introRise) / 2 + trimT * 1.1, 0]} rotation={[0, 0, -trimT * 0.16]}>
            <mesh scale={[3.42, Math.max(0.05, trimFeeH * introRise), 2.02]} castShadow>
              <boxGeometry args={[1, 1, 1]} />
              <meshStandardMaterial color={SITE_PALETTE.terracotta} roughness={0.32} metalness={0.18} />
            </mesh>
            <group position={[0, 0, 1.06]}>
              <mesh position={[0, 0, 0.03]}>
                <planeGeometry args={[2.35, 0.72]} />
                <meshStandardMaterial map={arvetTex.costSlicePlaque} roughness={0.4} />
              </mesh>
            </group>
          </group>
          {laserActive && (
            <>
              <mesh position={[0, netH * introRise, 0]} scale={[4.4, 0.06, 2.5]}>
                <boxGeometry args={[1, 1, 1]} />
                <meshStandardMaterial
                  color="#FFF1F0"
                  emissive={SITE_PALETTE.terracotta}
                  emissiveIntensity={2.8}
                  toneMapped={false}
                />
              </mesh>
              <LaserSparksBurst origin={[0, netH * introRise, 0.9]} active={true} frame={frame} />
            </>
          )}
        </group>
      )}

      {/* STAGE B: THREE IDENTICAL FLUTED NORDIC OAK & EMERALD HEIR PILLARS (2 452 317 KR EACH) */}
      {showThree &&
        pillarOffsetsX.map((px, pi) => {
          const curH = Math.max(0.1, activeHeight);
          const colW = 2.38;
          return (
            <group key={pi} position={[px, baseZeroY, 0.15]}>
              {/* Core Fluted Nordic Oak Body */}
              <mesh position={[0, curH / 2, 0]} scale={[colW, curH, 1.82]} castShadow receiveShadow>
                <boxGeometry args={[1, 1, 1]} />
                <meshStandardMaterial map={taxTex.nordicOak.map} roughness={0.54} />
              </mesh>
              {/* 6 Vertical Nordic Oak Fluting Ribs catching RectAreaLight Softbox Speculars */}
              {[-0.86, -0.52, -0.17, 0.17, 0.52, 0.86].map((fx, fi) => (
                <mesh key={`ofr-${fi}`} position={[fx, curH / 2, 0.93]} scale={[0.095, curH * 0.96, 0.095]} castShadow>
                  <cylinderGeometry args={[1, 1, 1, 12]} />
                  <meshStandardMaterial map={taxTex.nordicOak.map} roughness={0.44} metalness={0.08} />
                </mesh>
              ))}
              {/* Emerald-Pine Precision Center Core Band */}
              <mesh position={[0, curH * 0.5, 0]} scale={[colW + 0.05, Math.max(0.04, curH * 0.16), 1.88]}>
                <boxGeometry args={[1, 1, 1]} />
                <meshStandardMaterial color={SITE_PALETTE.logoEmerald} roughness={0.3} metalness={0.25} />
              </mesh>
              {/* 4 Vertical Brushed-Brass Corner Ribs */}
              {[
                [-colW / 2, -0.92],
                [colW / 2, -0.92],
                [-colW / 2, 0.92],
                [colW / 2, 0.92],
              ].map(([rx, rz], ri) => (
                <mesh key={ri} position={[rx, curH / 2, rz]} scale={[0.085, curH, 0.085]} castShadow>
                  <boxGeometry args={[1, 1, 1]} />
                  <meshStandardMaterial color={BRASS_COLOR} roughness={0.22} metalness={0.92} />
                </mesh>
              ))}
              {/* Beveled Brushed-Brass Capital Cap */}
              <mesh position={[0, curH + 0.09, 0]} scale={[colW + 0.2, 0.18, 2.02]} castShadow>
                <boxGeometry args={[1, 1, 1]} />
                <meshStandardMaterial color={BRASS_COLOR} roughness={0.22} metalness={0.92} />
              </mesh>
              {/* Emerald Top Beacon Ring */}
              {splitT > 0.55 && (
                <mesh position={[0, curH + 0.21, 0]} scale={[colW * 0.86, 0.05, 1.72]}>
                  <boxGeometry args={[1, 1, 1]} />
                  <meshStandardMaterial
                    color={SITE_PALETTE.logoEmerald}
                    emissive={SITE_PALETTE.logoEmerald}
                    emissiveIntensity={1.2}
                    toneMapped={false}
                  />
                </mesh>
              )}

              {/* Proud Angled Front Heir Plaque ("ARVING 1..3 · 2 452 317 KR") — matte archival finish, raised cleanly */}
              {splitT > 0.32 && (
                <group position={[0, 0.54, 1.88]} rotation={[-0.32, 0, 0]} scale={Math.min(1, (splitT - 0.32) / 0.4)}>
                  <mesh castShadow>
                    <boxGeometry args={[2.52, 1.08, 0.12]} />
                    <meshStandardMaterial color={SITE_PALETTE.pineDeep} roughness={0.42} />
                  </mesh>
                  <mesh position={[0, 0, 0.072]}>
                    <planeGeometry args={[2.4, 0.96]} />
                    <meshStandardMaterial map={arvetTex.heirPlaques[pi]} roughness={0.88} />
                  </mesh>
                </group>
              )}
            </group>
          );
        })}
    </group>
  );
};
