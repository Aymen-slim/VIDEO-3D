import React, { useMemo } from "react";
import { Easing, interpolate } from "remotion";
import { SITE_PALETTE } from "../tax/taxTheme";
import { getTaxEditorialTextures } from "../tax/taxTextures";
import { getStudioTextures } from "../three/textures";
import { NorwegianHouse } from "../three/NorwegianHouse";
import { ScandinavianPine, StylizedNordicCar } from "../three/YardEnvironment";
import { getDokTextures } from "./dokTextures";
import { POWER4_OUT } from "./dokMotion";

const EASE_OUT = Easing.bezier(0.16, 1, 0.3, 1);

const BRASS_COLOR = "#C8A96E";
const DARK_BRONZE = "#3C3832";

/**
 * Deterministic flying sparks & fracture embers for fee/laser slices.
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

const ContactShadowPlane: React.FC<{
  position: [number, number, number];
  size: [number, number];
  opacity?: number;
}> = ({ position, size, opacity = 0.85 }) => {
  const dokTex = useMemo(() => getDokTextures(), []);
  return (
    <mesh position={position} rotation={[-Math.PI / 2, 0, 0]} renderOrder={1}>
      <planeGeometry args={size} />
      <meshBasicMaterial
        map={dokTex.contactShadowMap}
        transparent
        opacity={opacity}
        depthWrite={false}
      />
    </mesh>
  );
};

/**
 * Tactile Scandinavian Borettslag Apartment Building Volume (timber + warm stone + brass balconies)
 */
const BorettslagBuilding: React.FC<{
  position?: [number, number, number];
  scale?: number;
}> = ({ position = [0, 0, 0], scale = 1 }) => {
  const taxTex = useMemo(() => getTaxEditorialTextures(), []);

  return (
    <group position={position} scale={scale}>
      {/* Stone architectural plinth base */}
      <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.4, 0.44, 2.7]} />
        <meshStandardMaterial color="#4A5159" roughness={0.82} />
      </mesh>
      {/* Main warm Scandinavian stucco/timber apartment volume */}
      <mesh position={[0, 1.85, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.2, 2.86, 2.46]} />
        <meshStandardMaterial color="#F2EFE8" roughness={0.68} />
      </mesh>
      {/* Vertical Nordic oak facade accent bay */}
      <mesh position={[-0.85, 1.85, 1.245]} castShadow>
        <boxGeometry args={[1.05, 2.72, 0.06]} />
        <meshStandardMaterial
          map={taxTex.nordicOak.map}
          bumpMap={taxTex.nordicOak.bumpMap}
          bumpScale={0.02}
          roughness={0.64}
        />
      </mesh>
      {/* Flat architectural pine & brass roof cornice */}
      <mesh position={[0, 3.36, 0]} castShadow>
        <boxGeometry args={[3.48, 0.18, 2.74]} />
        <meshStandardMaterial color={SITE_PALETTE.pineDark} roughness={0.44} metalness={0.3} />
      </mesh>
      <mesh position={[0, 3.47, 0]}>
        <boxGeometry args={[3.52, 0.05, 2.78]} />
        <meshStandardMaterial color={BRASS_COLOR} roughness={0.22} metalness={0.9} />
      </mesh>

      {/* 3 floors × 3 warm-lit recessed windows + cantilevered brass balconies on right bays */}
      {[1.0, 1.85, 2.7].map((wy, rowIdx) => (
        <React.Fragment key={`row-${rowIdx}`}>
          {[-0.85, 0.1, 0.95].map((wx, colIdx) => (
            <group key={`win-${rowIdx}-${colIdx}`} position={[wx, wy, 1.24]}>
              <mesh>
                <boxGeometry args={[0.54, 0.56, 0.05]} />
                <meshStandardMaterial color={SITE_PALETTE.pineDark} roughness={0.4} />
              </mesh>
              <mesh position={[0, 0, 0.028]}>
                <planeGeometry args={[0.42, 0.44]} />
                <meshStandardMaterial
                  color="#FFF7D4"
                  emissive="#FFCB7A"
                  emissiveIntensity={0.45}
                  roughness={0.2}
                />
              </mesh>
            </group>
          ))}
          {rowIdx > 0 && (
            <group position={[0.52, wy - 0.3, 1.44]}>
              <mesh castShadow>
                <boxGeometry args={[1.65, 0.07, 0.42]} />
                <meshStandardMaterial color="#D8D4CB" roughness={0.7} />
              </mesh>
              <mesh position={[0, 0.18, 0.19]}>
                <boxGeometry args={[1.65, 0.04, 0.04]} />
                <meshStandardMaterial color={BRASS_COLOR} roughness={0.24} metalness={0.92} />
              </mesh>
              {[-0.75, -0.25, 0.25, 0.75].map((rx, ri) => (
                <mesh key={ri} position={[rx, 0.09, 0.19]}>
                  <boxGeometry args={[0.03, 0.18, 0.03]} />
                  <meshStandardMaterial color={SITE_PALETTE.pineDark} roughness={0.4} />
                </mesh>
              ))}
            </group>
          )}
        </React.Fragment>
      ))}
    </group>
  );
};

/**
 * SCENE 1 — HOOK:
 * Split street diorama on plinth: Selveier single-family home (125 000 kr terracotta fee block)
 * vs. Neighboring Borettslag apartment building (0 kr emerald medallion).
 */
export const Scene1TwoHomesContrast3D: React.FC<{
  visible: boolean;
  localFrame: number;
  frame: number;
}> = ({ visible, localFrame }) => {
  const studioTex = useMemo(() => getStudioTextures(), []);
  const dokTex = useMemo(() => getDokTextures(), []);

  if (!visible) return null;

  // 125 000 kr terracotta block drops onto Selveier side at frame 72..92 (right on "125 000 kroner")
  const blockT = interpolate(localFrame, [66, 86], [0, 1], {
    easing: POWER4_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const blockY = 0.68 + (1 - blockT) * 5.2;

  // 0 kr emerald medallion drops onto Borettslag side at frame 302..322 (right on "0 kroner på naboleiligheten")
  const medalT = interpolate(localFrame, [298, 318], [0, 1], {
    easing: POWER4_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const medalY = 0.78 + (1 - medalT) * 4.5;

  return (
    <group>
      {/* Central brushed-brass architectural street divider */}
      <mesh position={[0, 0.56, 0.2]} castShadow receiveShadow>
        <boxGeometry args={[0.16, 0.18, 11.4]} />
        <meshStandardMaterial color={BRASS_COLOR} roughness={0.24} metalness={0.92} />
      </mesh>

      {/* LEFT ESTATE — SELVEIERBOLIG (125 000 KR) */}
      <group position={[-2.95, 0, -0.35]}>
        <ContactShadowPlane position={[0, 0.488, 0.2]} size={[5.6, 7.6]} opacity={0.78} />
        <mesh position={[0, 0.54, 0.1]} receiveShadow castShadow>
          <boxGeometry args={[5.2, 0.14, 7.2]} />
          <meshStandardMaterial map={studioTex.lawn.map} roughness={0.94} />
        </mesh>
        <group position={[-0.35, 0.61, -0.65]} scale={0.41}>
          <NorwegianHouse />
        </group>
        <ScandinavianPine position={[-2.05, 0.61, -2.0]} scale={0.62} />
        <NordicBirch position={[1.95, 0.61, -2.1]} scale={0.56} />
        <group position={[1.35, 0.63, 1.35]} rotation={[0, -0.45, 0]} scale={0.44}>
          <StylizedNordicCar position={[0, 0, 0]} />
        </group>

        {/* Sculpted Terracotta 125 000 kr Fee Monolith landing beside house */}
        <group position={[-1.45, blockY, 1.45]}>
          <mesh position={[0, 0.9, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.35, 1.8, 1.15]} />
            <meshStandardMaterial color={SITE_PALETTE.terracotta} roughness={0.34} metalness={0.14} />
          </mesh>
          <mesh position={[0, 1.84, 0]}>
            <boxGeometry args={[1.45, 0.1, 1.25]} />
            <meshStandardMaterial color={DARK_BRONZE} roughness={0.32} metalness={0.72} />
          </mesh>
          <mesh position={[0, 1.91, 0]}>
            <boxGeometry args={[1.3, 0.05, 1.1]} />
            <meshStandardMaterial
              color="#FFD9D2"
              emissive={SITE_PALETTE.terracotta}
              emissiveIntensity={blockT > 0.8 ? 1.5 : 0.4}
              toneMapped={false}
            />
          </mesh>
        </group>

        {/* Angled Terracotta Lectern Plaque — raised cleanly above lawn */}
        <group position={[0.15, 1.24, 3.25]} rotation={[-0.36, 0, 0]}>
          <mesh castShadow>
            <boxGeometry args={[3.3, 1.32, 0.12]} />
            <meshStandardMaterial color={SITE_PALETTE.terracotta} roughness={0.55} />
          </mesh>
          <mesh position={[0, 0, 0.072]}>
            <planeGeometry args={[3.14, 1.18]} />
            <meshStandardMaterial map={dokTex.plaqueSelveier125k} roughness={0.96} metalness={0} />
          </mesh>
        </group>
      </group>

      {/* RIGHT ESTATE — BORETTSLAG NABOLEILIGHET (0 KR) */}
      <group position={[2.95, 0, -0.35]}>
        <ContactShadowPlane position={[0, 0.488, 0.2]} size={[5.6, 7.6]} opacity={0.78} />
        <mesh position={[0, 0.54, 0.1]} receiveShadow castShadow>
          <boxGeometry args={[5.2, 0.14, 7.2]} />
          <meshStandardMaterial color={SITE_PALETTE.sageMid} roughness={0.86} />
        </mesh>

        <BorettslagBuilding position={[-0.15, 0.61, -0.85]} scale={0.88} />
        <NordicBirch position={[-1.95, 0.61, -2.2]} scale={0.54} />
        <ScandinavianPine position={[2.0, 0.61, -1.9]} scale={0.58} />

        {/* Crisp Emerald & Brushed-Brass 0 KR Pedestal Medallion beside building (clear of front plaque) */}
        <group position={[1.55, medalY + 0.35, 1.35]}>
          <mesh position={[0, -0.25, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.72, 0.82, 0.65, 24]} />
            <meshStandardMaterial color={SITE_PALETTE.pineDark} roughness={0.44} metalness={0.3} />
          </mesh>
          <group position={[0, 0.38, 0]} rotation={[Math.PI / 2 - 0.3, 0, 0]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.82, 0.82, 0.22, 36]} />
              <meshStandardMaterial color={BRASS_COLOR} roughness={0.2} metalness={0.92} />
            </mesh>
            <mesh position={[0, 0.12, 0]}>
              <cylinderGeometry args={[0.68, 0.68, 0.04, 36]} />
              <meshStandardMaterial
                color={SITE_PALETTE.logoEmerald}
                emissive={SITE_PALETTE.logoEmerald}
                emissiveIntensity={medalT > 0.8 ? 0.85 : 0.2}
                toneMapped={false}
              />
            </mesh>
          </group>
        </group>

        {/* Angled Emerald Lectern Plaque — raised cleanly above sage base */}
        <group position={[-0.15, 1.24, 3.25]} rotation={[-0.36, 0, 0]}>
          <mesh castShadow>
            <boxGeometry args={[3.3, 1.32, 0.12]} />
            <meshStandardMaterial color={SITE_PALETTE.logoEmerald} roughness={0.55} />
          </mesh>
          <mesh position={[0, 0, 0.072]}>
            <planeGeometry args={[3.14, 1.18]} />
            <meshStandardMaterial map={dokTex.plaqueBorettslag0k} roughness={0.96} metalness={0} />
          </mesh>
        </group>
      </group>
    </group>
  );
};

/**
 * SCENE 2 — SVARET ER DOKUMENTAVGIFTEN:
 * Nordic Oak Architectural Table + Brass Easel holding SKJØTE Dossier
 * + Turned-Oak & Brushed-Brass Stamp slamming down cleanly on frame 56!
 */
export const Scene2StampReveal3D: React.FC<{
  visible: boolean;
  localFrame: number;
  durationFrames: number;
}> = ({ visible, localFrame }) => {
  const dokTex = useMemo(() => getDokTextures(), []);
  const taxTex = useMemo(() => getTaxEditorialTextures(), []);

  if (!visible) return null;

  const stampHitFrame = 56;
  const plungeT = interpolate(localFrame, [stampHitFrame - 7, stampHitFrame], [0, 1], {
    easing: Easing.bezier(0.55, 0.055, 0.675, 0.19),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const liftOutT = interpolate(localFrame, [stampHitFrame + 14, stampHitFrame + 34], [0, 1], {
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
      <ContactShadowPlane position={[0, 0.488, 0]} size={[11.8, 8.8]} opacity={0.78} />
      {/* Nordic Oak Gallery Table */}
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

      {/* Glass House Paperweight + Brass Scale Ruler */}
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
          <meshStandardMaterial color={SITE_PALETTE.terracotta} roughness={0.38} metalness={0.18} />
        </mesh>
      </group>

      <group position={[-3.15, 1.67, 1.55]} rotation={[Math.PI / 2, 0.08, -0.32]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.11, 0.11, 2.75, 3]} />
          <meshStandardMaterial color={BRASS_COLOR} roughness={0.22} metalness={0.92} />
        </mesh>
      </group>

      {/* Brass A-Frame Easel */}
      <group position={[0.15, 1.6, -1.05]}>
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

      {/* SKJØTE Portfolio Dossier */}
      <group position={[0.15, 3.62, 0.05]} rotation={[-0.72, 0, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[5.15, 6.25, 0.24]} />
          <meshStandardMaterial color={stamped ? SITE_PALETTE.pineDeep : "#3A4440"} roughness={0.45} />
        </mesh>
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

        <mesh position={[0, 0, 0.145]}>
          <planeGeometry args={[4.75, 5.88]} />
          <meshStandardMaterial map={dokTex.skjoteDossierFace} roughness={0.96} metalness={0} />
        </mesh>

        {stamped && (
          <mesh position={[0, 0, 0.132]}>
            <boxGeometry args={[4.92, 6.04, 0.02]} />
            <meshStandardMaterial
              color={SITE_PALETTE.terracotta}
              emissive={SITE_PALETTE.terracotta}
              emissiveIntensity={1.1}
              toneMapped={false}
            />
          </mesh>
        )}

        {stamped && (
          <group position={[1.18, -1.78, 0.22]} scale={sealScale}>
            <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.78, 0.82, 0.14, 36]} />
              <meshStandardMaterial color={BRASS_COLOR} roughness={0.18} metalness={0.95} />
            </mesh>
            <mesh position={[0, 0, 0.078]}>
              <circleGeometry args={[0.72, 36]} />
              <meshStandardMaterial map={dokTex.brassSealFace} roughness={0.45} metalness={0.4} />
            </mesh>
          </group>
        )}
      </group>

      {/* Turned-Oak & Brushed-Brass Official Stamp */}
      <group position={stampPos} rotation={[stampRotX, 0, 0]}>
        <mesh position={[0, 0, 0]} castShadow>
          <cylinderGeometry args={[0.74, 0.78, 0.24, 32]} />
          <meshStandardMaterial color={BRASS_COLOR} roughness={0.2} metalness={0.95} />
        </mesh>
        <mesh position={[0, 0.22, 0]} castShadow>
          <cylinderGeometry args={[0.32, 0.48, 0.22, 24]} />
          <meshStandardMaterial color={BRASS_COLOR} roughness={0.22} metalness={0.94} />
        </mesh>
        <mesh position={[0, 0.72, 0]} castShadow>
          <cylinderGeometry args={[0.26, 0.22, 0.85, 24]} />
          <meshStandardMaterial map={taxTex.nordicOak.map} roughness={0.55} />
        </mesh>
        <mesh position={[0, 1.32, 0]} castShadow>
          <sphereGeometry args={[0.38, 24, 20]} />
          <meshStandardMaterial map={taxTex.nordicOak.map} roughness={0.5} />
        </mesh>
      </group>
    </group>
  );
};

/**
 * SCENE 3 — SELVEIERBOLIG 5 MILL. KR × 2,5 %:
 * Graduated formula backplane + 5M Selveier plinth supporting NorwegianHouse
 * + Brushed-Brass 2,5 % caliper & terracotta fee column locking on frame 228.
 */
export const Scene3SelveierFormula3D: React.FC<{
  visible: boolean;
  localFrame: number;
  frame: number;
}> = ({ visible, localFrame, frame }) => {
  const dokTex = useMemo(() => getDokTextures(), []);
  const taxTex = useMemo(() => getTaxEditorialTextures(), []);

  if (!visible) return null;

  const houseRise = interpolate(localFrame, [24, 62], [0, 1], {
    easing: POWER4_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const feeLock = interpolate(localFrame, [216, 250], [0, 1], {
    easing: POWER4_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const sparksActive = localFrame >= 225 && localFrame <= 258;

  const plinthH = 1.65 * Math.max(0.05, houseRise);
  const feeH = 1.95 * Math.max(0.04, feeLock);

  return (
    <group>
      {/* Museum-grade graduated formula backplane (raised slightly so "= 125 000 kr" sits clear above column) */}
      <group position={[0, 4.55, -2.35]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[11.6, 7.2, 0.32]} />
          <meshStandardMaterial color={SITE_PALETTE.pineDark} roughness={0.5} metalness={0.3} />
        </mesh>
        <mesh position={[0, 3.62, 0.05]}>
          <boxGeometry args={[11.88, 0.24, 0.5]} />
          <meshStandardMaterial color={BRASS_COLOR} roughness={0.24} metalness={0.9} />
        </mesh>
        <mesh position={[0, -3.55, 0.05]}>
          <boxGeometry args={[11.88, 0.24, 0.5]} />
          <meshStandardMaterial color={BRASS_COLOR} roughness={0.24} metalness={0.9} />
        </mesh>
        <mesh position={[0, 0, 0.195]}>
          <planeGeometry args={[11.2, 6.84]} />
          <meshStandardMaterial map={dokTex.formulaBackplane} roughness={0.82} />
        </mesh>
      </group>

      {/* Left: 5 000 000 kr Selveier Monolith + NorwegianHouse */}
      <group position={[-2.35, 0, 0.35]}>
        <ContactShadowPlane position={[0, 0.488, 0]} size={[4.8, 4.2]} opacity={0.78} />
        <mesh position={[0, 0.48 + plinthH / 2, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.6, plinthH, 2.8]} />
          <meshStandardMaterial color={SITE_PALETTE.pineDeep} roughness={0.42} metalness={0.18} />
        </mesh>
        <mesh position={[0, 0.48 + plinthH + 0.07, 0]} castShadow>
          <boxGeometry args={[3.76, 0.14, 2.96]} />
          <meshStandardMaterial
            map={taxTex.nordicOak.map}
            bumpMap={taxTex.nordicOak.bumpMap}
            bumpScale={0.02}
            roughness={0.62}
          />
        </mesh>
        <group position={[0, 0.62 + plinthH, -0.05]} scale={0.46 * houseRise}>
          <NorwegianHouse />
        </group>

        {/* Angled 5 000 000 kr plaque */}
        <group position={[0, 1.05, 2.05]} rotation={[-0.26, 0, 0]}>
          <mesh castShadow>
            <boxGeometry args={[3.2, 1.24, 0.12]} />
            <meshStandardMaterial color={SITE_PALETTE.pineDeep} roughness={0.55} />
          </mesh>
          <mesh position={[0, 0, 0.072]}>
            <planeGeometry args={[3.04, 1.1]} />
            <meshStandardMaterial map={dokTex.plaqueKjopesum5M} roughness={0.96} metalness={0} />
          </mesh>
        </group>
      </group>

      {/* Right: 2,5 % Dokumentavgift Caliper & Terracotta Fee Block */}
      <group position={[2.45, 0, 0.35]}>
        <ContactShadowPlane position={[0, 0.488, 0]} size={[3.6, 3.6]} opacity={0.78} />
        <mesh position={[0, 0.6, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.8, 0.24, 2.3]} />
          <meshStandardMaterial color={DARK_BRONZE} roughness={0.36} metalness={0.55} />
        </mesh>
        <mesh position={[0, 0.72 + feeH / 2, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.2, feeH, 1.75]} />
          <meshStandardMaterial color={SITE_PALETTE.terracotta} roughness={0.34} metalness={0.14} />
        </mesh>
        <mesh position={[0, 0.72 + feeH + 0.1, 0]} castShadow>
          <boxGeometry args={[2.42, 0.18, 1.95]} />
          <meshStandardMaterial color={BRASS_COLOR} roughness={0.22} metalness={0.92} />
        </mesh>
        <mesh position={[0, 0.72 + feeH + 0.22, 0]}>
          <boxGeometry args={[2.25, 0.06, 1.8]} />
          <meshStandardMaterial
            color="#FFD9D2"
            emissive={SITE_PALETTE.terracotta}
            emissiveIntensity={feeLock > 0.75 ? 1.8 : 0.4}
            toneMapped={false}
          />
        </mesh>

        <LaserSparksBurst
          origin={[0, 0.72 + feeH + 0.15, 0.4]}
          active={sparksActive}
          frame={frame}
          color={SITE_PALETTE.terracotta}
        />

        <group position={[0, 1.05, 2.05]} rotation={[-0.26, 0, 0]}>
          <mesh castShadow>
            <boxGeometry args={[3.2, 1.24, 0.12]} />
            <meshStandardMaterial color={SITE_PALETTE.terracotta} roughness={0.55} />
          </mesh>
          <mesh position={[0, 0, 0.072]}>
            <planeGeometry args={[3.04, 1.1]} />
            <meshStandardMaterial map={dokTex.plaqueSelveier125k} roughness={0.96} metalness={0} />
          </mesh>
        </group>
      </group>
    </group>
  );
};

/**
 * SCENE 4 — 125 000 KR RETT OPPÅ KJØPESUMMEN:
 * Broad fluted deep-pine 5M monolith crowned by heavy 16-rib fluted terracotta +125 000 kr block
 * dropping cleanly onto the top at localFrame 64..86!
 */
export const Scene4StackedTotal3D: React.FC<{
  visible: boolean;
  localFrame: number;
  frame: number;
}> = ({ visible, localFrame, frame }) => {
  const dokTex = useMemo(() => getDokTextures(), []);
  const taxTex = useMemo(() => getTaxEditorialTextures(), []);

  if (!visible) return null;

  const baseH = 3.2;
  const topH = 1.35;
  const baseTopY = 0.72 + baseH;

  const dropT = interpolate(localFrame, [62, 84], [0, 1], {
    easing: POWER4_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const topBaseY = baseTopY + 0.14 + (1 - dropT) * 4.2;
  const landed = localFrame >= 80;
  const sparksActive = localFrame >= 80 && localFrame <= 108;

  return (
    <group>
      <ContactShadowPlane position={[0, 0.488, 0.15]} size={[7.6, 5.4]} opacity={0.8} />

      {/* Podium base plate */}
      <mesh position={[0, 0.6, 0.15]} castShadow receiveShadow>
        <boxGeometry args={[6.2, 0.24, 4.1]} />
        <meshStandardMaterial color={DARK_BRONZE} roughness={0.38} metalness={0.52} />
      </mesh>

      {/* Base 5 000 000 kr Deep Pine & Oak Monolith */}
      <group position={[0, 0.72, 0.15]}>
        <mesh position={[0, baseH / 2, 0]} castShadow receiveShadow>
          <boxGeometry args={[5.1, baseH, 3.2]} />
          <meshStandardMaterial color={SITE_PALETTE.pineDeep} roughness={0.44} metalness={0.14} />
        </mesh>
        {/* Nordic oak architectural collar */}
        <mesh position={[0, baseH + 0.07, 0]} castShadow>
          <boxGeometry args={[5.28, 0.14, 3.36]} />
          <meshStandardMaterial
            map={taxTex.nordicOak.map}
            bumpMap={taxTex.nordicOak.bumpMap}
            bumpScale={0.02}
            roughness={0.62}
          />
        </mesh>
        {/* Front mounted 5 000 000 kr plaque */}
        <mesh position={[0, baseH * 0.52, 1.62]}>
          <boxGeometry args={[3.5, 1.36, 0.08]} />
          <meshStandardMaterial color={SITE_PALETTE.pineDark} roughness={0.55} />
        </mesh>
        <mesh position={[0, baseH * 0.52, 1.67]}>
          <planeGeometry args={[3.34, 1.22]} />
          <meshStandardMaterial map={dokTex.plaqueKjopesum5M} roughness={0.96} metalness={0} />
        </mesh>
      </group>

      {/* Crown +125 000 kr Fluted Terracotta Block slamming onto top */}
      <group position={[0, topBaseY, 0.15]}>
        <mesh position={[0, topH / 2, 0]} castShadow receiveShadow>
          <boxGeometry args={[4.6, topH, 2.8]} />
          <meshStandardMaterial color={SITE_PALETTE.terracotta} roughness={0.34} metalness={0.14} />
        </mesh>
        {[-1.8, -1.2, -0.6, 0, 0.6, 1.2, 1.8].map((fx, fi) => (
          <mesh key={fi} position={[fx, topH / 2, 1.42]} castShadow>
            <cylinderGeometry args={[0.11, 0.11, topH, 12]} />
            <meshStandardMaterial
              color={fi % 2 === 0 ? SITE_PALETTE.terracottaLight : SITE_PALETTE.terracotta}
              roughness={0.28}
            />
          </mesh>
        ))}
        {/* Brass & glowing terracotta cap */}
        <mesh position={[0, topH + 0.09, 0]} castShadow>
          <boxGeometry args={[4.85, 0.18, 3.05]} />
          <meshStandardMaterial color={DARK_BRONZE} roughness={0.32} metalness={0.72} />
        </mesh>
        <mesh position={[0, topH + 0.21, 0]}>
          <boxGeometry args={[4.65, 0.06, 2.85]} />
          <meshStandardMaterial
            color="#FFD9D2"
            emissive={SITE_PALETTE.terracotta}
            emissiveIntensity={landed ? 1.85 : 0.6}
            toneMapped={false}
          />
        </mesh>

        {/* Front mounted +125 000 kr plaque */}
        <mesh position={[0, topH * 0.5, 1.54]}>
          <boxGeometry args={[3.1, 1.18, 0.08]} />
          <meshStandardMaterial color={SITE_PALETTE.terracotta} roughness={0.55} />
        </mesh>
        <mesh position={[0, topH * 0.5, 1.59]}>
          <planeGeometry args={[2.95, 1.05]} />
          <meshStandardMaterial map={dokTex.plaqueAvgiftTop} roughness={0.96} metalness={0} />
        </mesh>
      </group>

      {/* Vertical brushed-brass total height caliper on right */}
      <group position={[3.15, 0.72, 0.15]}>
        <mesh position={[0, (baseH + topH) / 2, 0]}>
          <cylinderGeometry args={[0.05, 0.05, baseH + topH + 0.4, 12]} />
          <meshStandardMaterial color={BRASS_COLOR} roughness={0.22} metalness={0.94} />
        </mesh>
        <mesh position={[-0.22, baseH, 0]}>
          <boxGeometry args={[0.44, 0.05, 0.05]} />
          <meshStandardMaterial color={BRASS_COLOR} roughness={0.22} metalness={0.94} />
        </mesh>
        <mesh position={[-0.22, baseH + topH + 0.14, 0]}>
          <boxGeometry args={[0.44, 0.05, 0.05]} />
          <meshStandardMaterial color={BRASS_COLOR} roughness={0.22} metalness={0.94} />
        </mesh>
      </group>

      <LaserSparksBurst
        origin={[0, baseTopY + 0.15, 1.2]}
        active={sparksActive}
        frame={frame}
        color={SITE_PALETTE.terracotta}
        spreadX={4.4}
      />
    </group>
  );
};

/**
 * SCENE 5 — BORETTSLAG = 0 KR:
 * Graduated NOK bar graph comparing tall 16-rib Fluted Terracotta Column (Selveier 125 000 kr)
 * against razor-thin Emerald & Brass Wafer (Borettslag 0 kr) topped with miniature apartment icon.
 */
export const Scene5BorettslagZero3D: React.FC<{
  visible: boolean;
  localFrame: number;
}> = ({ visible, localFrame }) => {
  const dokTex = useMemo(() => getDokTextures(), []);

  if (!visible) return null;

  const full125kH = 4.45;
  const baseZeroY = 0.73;

  const leftRise = interpolate(localFrame, [6, 36], [0, 1], {
    easing: POWER4_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const rightRise = interpolate(localFrame, [48, 78], [0, 1], {
    easing: POWER4_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const curLeftH = Math.max(0.2, full125kH * leftRise);

  return (
    <group>
      <ContactShadowPlane position={[-2.65, 0.488, 0.25]} size={[4.2, 3.8]} opacity={0.78} />
      <ContactShadowPlane position={[2.65, 0.488, 0.25]} size={[4.2, 3.8]} opacity={0.78} />

      {/* Backplane (raised slightly for clear bottom margin behind plaques) */}
      <group position={[0, 4.45, -2.35]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[11.6, 7.2, 0.32]} />
          <meshStandardMaterial color={SITE_PALETTE.pineDark} roughness={0.5} metalness={0.3} />
        </mesh>
        <mesh position={[0, 3.62, 0.05]}>
          <boxGeometry args={[11.88, 0.24, 0.5]} />
          <meshStandardMaterial color={BRASS_COLOR} roughness={0.24} metalness={0.9} />
        </mesh>
        <mesh position={[0, -3.55, 0.05]}>
          <boxGeometry args={[11.88, 0.24, 0.5]} />
          <meshStandardMaterial color={BRASS_COLOR} roughness={0.24} metalness={0.9} />
        </mesh>
        <mesh position={[0, 0, 0.195]}>
          <planeGeometry args={[11.2, 6.84]} />
          <meshStandardMaterial map={dokTex.comparisonBackplane} roughness={0.82} />
        </mesh>
      </group>

      {/* LEFT: SELVEIER 125 000 KR FLUTED TERRACOTTA COLUMN */}
      <group position={[-2.65, 0, 0.25]}>
        <mesh position={[0, 0.6, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.15, 0.26, 2.65]} />
          <meshStandardMaterial color={DARK_BRONZE} roughness={0.38} metalness={0.5} />
        </mesh>

        <group position={[0, baseZeroY, 0]}>
          <mesh position={[0, curLeftH / 2, 0]} scale={[2.16, curLeftH, 1.76]} castShadow receiveShadow>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color={SITE_PALETTE.terracotta} roughness={0.34} metalness={0.14} />
          </mesh>
          {[-0.86, -0.52, -0.17, 0.17, 0.52, 0.86].map((fx, fi) => (
            <mesh key={fi} position={[fx, curLeftH / 2, 0.91]} scale={[0.105, curLeftH, 0.105]} castShadow>
              <cylinderGeometry args={[1, 1, 1, 14]} />
              <meshStandardMaterial
                color={fi % 2 === 0 ? SITE_PALETTE.terracottaLight : SITE_PALETTE.terracotta}
                roughness={0.28}
              />
            </mesh>
          ))}
          {[
            [-1.22, -0.98],
            [1.22, -0.98],
            [-1.22, 0.98],
            [1.22, 0.98],
          ].map(([mx, mz], mi) => (
            <mesh key={mi} position={[mx, curLeftH / 2, mz]} scale={[0.1, curLeftH, 0.1]} castShadow>
              <boxGeometry args={[1, 1, 1]} />
              <meshStandardMaterial color={BRASS_COLOR} roughness={0.22} metalness={0.92} />
            </mesh>
          ))}
          <mesh position={[0, curLeftH + 0.11, 0]} scale={[2.68, 0.22, 2.2]} castShadow>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color={DARK_BRONZE} roughness={0.32} metalness={0.72} />
          </mesh>
          <mesh position={[0, curLeftH + 0.24, 0]} scale={[2.46, 0.075, 1.98]}>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial
              color="#FFD9D2"
              emissive={SITE_PALETTE.terracotta}
              emissiveIntensity={1.4}
              toneMapped={false}
            />
          </mesh>
        </group>

        <group position={[0, 1.05, 2.15]} rotation={[-0.26, 0, 0]}>
          <mesh castShadow>
            <boxGeometry args={[2.85, 1.18, 0.12]} />
            <meshStandardMaterial color={SITE_PALETTE.terracotta} roughness={0.55} />
          </mesh>
          <mesh position={[0, 0, 0.072]}>
            <planeGeometry args={[2.72, 1.06]} />
            <meshStandardMaterial map={dokTex.plaqueSelveier125k} roughness={0.96} metalness={0} />
          </mesh>
        </group>
      </group>

      {/* RIGHT: BORETTSLAG 0 KR WAFER + APARTMENT ICON + SAVED BRASS DELTA BRACKET */}
      <group position={[2.65, 0, 0.25]}>
        <mesh position={[0, 0.6, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.15, 0.26, 2.65]} />
          <meshStandardMaterial color={SITE_PALETTE.pineDark} roughness={0.36} metalness={0.5} />
        </mesh>
        <mesh position={[0, baseZeroY + 0.1 * rightRise, 0]} scale={[2.55, 0.2 * rightRise, 2.05]} castShadow>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color={SITE_PALETTE.logoEmerald} roughness={0.26} metalness={0.35} />
        </mesh>
        <mesh position={[0, baseZeroY + 0.21 * rightRise, 0]} scale={[2.62, 0.05, 2.12]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color={BRASS_COLOR} roughness={0.2} metalness={0.92} />
        </mesh>

        {/* Minimalist Borettslag Apartment Icon above 0 kr wafer */}
        <group position={[0, baseZeroY + 0.26, 0]} scale={0.42 * rightRise}>
          <BorettslagBuilding />
        </group>

        {/* Brushed-brass delta caliper spanning 0 kr up to 125 000 kr height saved */}
        <group position={[1.52, baseZeroY, 0]}>
          <mesh position={[0, full125kH / 2, 0]}>
            <cylinderGeometry args={[0.045, 0.045, full125kH, 12]} />
            <meshStandardMaterial color={BRASS_COLOR} roughness={0.22} metalness={0.94} />
          </mesh>
          <mesh position={[-0.18, 0.04, 0]}>
            <boxGeometry args={[0.36, 0.045, 0.045]} />
            <meshStandardMaterial color={BRASS_COLOR} roughness={0.22} metalness={0.94} />
          </mesh>
          <mesh position={[-0.18, full125kH, 0]}>
            <boxGeometry args={[0.36, 0.045, 0.045]} />
            <meshStandardMaterial color={BRASS_COLOR} roughness={0.22} metalness={0.94} />
          </mesh>
        </group>

        <group position={[0, 1.05, 2.15]} rotation={[-0.26, 0, 0]}>
          <mesh castShadow>
            <boxGeometry args={[2.85, 1.18, 0.12]} />
            <meshStandardMaterial color={SITE_PALETTE.logoEmerald} roughness={0.55} />
          </mesh>
          <mesh position={[0, 0, 0.072]}>
            <planeGeometry args={[2.72, 1.06]} />
            <meshStandardMaterial map={dokTex.plaqueBorettslag0k} roughness={0.96} metalness={0} />
          </mesh>
        </group>
      </group>
    </group>
  );
};

/**
 * SCENE 6 — SELGERINNSIKT (SPISER AV KJØPERENS MAKSBUD):
 * Horizontal architectural max-budget beam split by glowing terracotta laser at frame 145..178;
 * the 125 000 kr state slice physically detaches rightwards, leaving reduced net max-bid for seller.
 */
export const Scene6MaxBidErosion3D: React.FC<{
  visible: boolean;
  localFrame: number;
  frame: number;
}> = ({ visible, localFrame, frame }) => {
  const dokTex = useMemo(() => getDokTextures(), []);
  const taxTex = useMemo(() => getTaxEditorialTextures(), []);

  if (!visible) return null;

  const laserT = interpolate(localFrame, [145, 178], [0, 1], {
    easing: POWER4_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const detachT = interpolate(localFrame, [172, 240], [0, 1], {
    easing: POWER4_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const laserActive = localFrame >= 145 && localFrame <= 205;

  const sliceOffsetX = detachT * 0.92;
  const sliceTiltZ = -detachT * 0.12;

  return (
    <group>
      <ContactShadowPlane position={[0, 0.488, 0.3]} size={[11.2, 4.6]} opacity={0.8} />

      {/* Backplane */}
      <group position={[0, 4.3, -2.35]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[11.6, 7.2, 0.32]} />
          <meshStandardMaterial color={SITE_PALETTE.pineDark} roughness={0.5} metalness={0.3} />
        </mesh>
        <mesh position={[0, 3.62, 0.05]}>
          <boxGeometry args={[11.88, 0.24, 0.5]} />
          <meshStandardMaterial color={BRASS_COLOR} roughness={0.24} metalness={0.9} />
        </mesh>
        <mesh position={[0, -3.55, 0.05]}>
          <boxGeometry args={[11.88, 0.24, 0.5]} />
          <meshStandardMaterial color={BRASS_COLOR} roughness={0.24} metalness={0.9} />
        </mesh>
        <mesh position={[0, 0, 0.195]}>
          <planeGeometry args={[11.2, 6.84]} />
          <meshStandardMaterial map={dokTex.budgetBackplane} roughness={0.82} />
        </mesh>
      </group>

      {/* Twin Nordic Oak & Brass Architectural Trestles */}
      {[-3.1, 1.4].map((tx, ti) => (
        <group key={ti} position={[tx, 0.48, 0.35]}>
          <mesh position={[0, 0.58, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.95, 1.16, 2.3]} />
            <meshStandardMaterial
              map={taxTex.nordicOak.map}
              bumpMap={taxTex.nordicOak.bumpMap}
              bumpScale={0.02}
              roughness={0.62}
            />
          </mesh>
          <mesh position={[0, 1.18, 0]}>
            <boxGeometry args={[1.05, 0.08, 2.38]} />
            <meshStandardMaterial color={BRASS_COLOR} roughness={0.22} metalness={0.92} />
          </mesh>
        </group>
      ))}

      {/* LEFT SECTION — REDUCED MAX BID TO SELLER */}
      <group position={[-1.0, 2.48, 0.35]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[6.1, 1.68, 1.85]} />
          <meshStandardMaterial color={SITE_PALETTE.pineDeep} roughness={0.4} metalness={0.18} />
        </mesh>
        <mesh position={[0, 0.88, 0]} castShadow>
          <boxGeometry args={[6.14, 0.1, 1.9]} />
          <meshStandardMaterial color={BRASS_COLOR} roughness={0.22} metalness={0.92} />
        </mesh>
        {/* Front Seller Plaque */}
        <mesh position={[0, 0, 0.96]}>
          <boxGeometry args={[3.5, 1.32, 0.08]} />
          <meshStandardMaterial color={SITE_PALETTE.pineDark} roughness={0.55} />
        </mesh>
        <mesh position={[0, 0, 1.01]}>
          <planeGeometry args={[3.34, 1.18]} />
          <meshStandardMaterial map={dokTex.plaqueSelgerNet} roughness={0.96} metalness={0} />
        </mesh>
      </group>

      {/* RIGHT DETACHING SECTION — 125 000 KR EATEN BY STATE */}
      <group position={[2.8 + sliceOffsetX, 2.48 - detachT * 0.15, 0.35]} rotation={[0, 0, sliceTiltZ]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.45, 1.68, 1.85]} />
          <meshStandardMaterial color={SITE_PALETTE.terracotta} roughness={0.34} metalness={0.14} />
        </mesh>
        {[-0.45, 0, 0.45].map((fx, fi) => (
          <mesh key={fi} position={[fx, 0, 0.94]} castShadow>
            <cylinderGeometry args={[0.1, 0.1, 1.68, 12]} />
            <meshStandardMaterial color={SITE_PALETTE.terracottaLight} roughness={0.28} />
          </mesh>
        ))}
        <mesh position={[0, 0.88, 0]}>
          <boxGeometry args={[1.52, 0.1, 1.92]} />
          <meshStandardMaterial color={DARK_BRONZE} roughness={0.32} metalness={0.72} />
        </mesh>

        {/* Angled front plaque for −125 000 kr (raised cleanly above plinth) */}
        <group position={[-0.18, -1.18, 1.18]} rotation={[-0.32, 0, 0]}>
          <mesh castShadow>
            <boxGeometry args={[2.85, 1.18, 0.12]} />
            <meshStandardMaterial color={SITE_PALETTE.terracotta} roughness={0.55} />
          </mesh>
          <mesh position={[0, 0, 0.072]}>
            <planeGeometry args={[2.72, 1.06]} />
            <meshStandardMaterial map={dokTex.plaqueStatenCut} roughness={0.96} metalness={0} />
          </mesh>
        </group>
      </group>

      {/* Terracotta Laser Cut Beam at x = 2.06 */}
      {laserActive && (
        <group position={[2.06, 2.48, 0.35]}>
          <mesh scale={[1, Math.max(0.05, laserT), 1]}>
            <boxGeometry args={[0.06, 3.4, 2.5]} />
            <meshStandardMaterial
              color="#FFE2DC"
              emissive={SITE_PALETTE.terracotta}
              emissiveIntensity={2.8}
              toneMapped={false}
            />
          </mesh>
          <LaserSparksBurst
            origin={[0, 0.8, 0.9]}
            active={true}
            frame={frame}
            color={SITE_PALETTE.terracotta}
            spreadX={1.6}
          />
        </group>
      )}
    </group>
  );
};
