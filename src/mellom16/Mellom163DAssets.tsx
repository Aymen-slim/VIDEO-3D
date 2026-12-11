import React, { useMemo } from "react";
import { Easing, interpolate } from "remotion";
import { SITE_PALETTE } from "../tax/taxTheme";
import { getTaxEditorialTextures } from "../tax/taxTextures";
import { getStudioTextures } from "../three/textures";
import { NorwegianHouse } from "../three/NorwegianHouse";
import { ScandinavianPine, StylizedNordicCar } from "../three/YardEnvironment";
import { getMellom16Textures } from "./mellom16Textures";
import { nudgeCurve, POWER4_OUT } from "./mellom16Motion";

const EASE_OUT = Easing.bezier(0.16, 1, 0.3, 1);

const BRASS_COLOR = "#C8A96E";
const DARK_BRONZE = "#3C3832";

/**
 * Deterministic flying sparks & fracture embers for rate/cost clamp moments.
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
  const m16Tex = useMemo(() => getMellom16Textures(), []);
  return (
    <mesh position={position} rotation={[-Math.PI / 2, 0, 0]} renderOrder={1}>
      <planeGeometry args={size} />
      <meshBasicMaterial
        map={m16Tex.contactShadowMap}
        transparent
        opacity={opacity}
        depthWrite={false}
      />
    </mesh>
  );
};

/**
 * Contemporary 2-Story Nordic Timber & Warm Stucco Residence (Ny bolig)
 */
const ModernNordicHome: React.FC<{
  position?: [number, number, number];
  scale?: number;
}> = ({ position = [0, 0, 0], scale = 1 }) => {
  const taxTex = useMemo(() => getTaxEditorialTextures(), []);
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.5, 0.4, 2.8]} />
        <meshStandardMaterial color="#4A5159" roughness={0.82} />
      </mesh>
      <mesh position={[0, 1.72, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.3, 2.64, 2.56]} />
        <meshStandardMaterial color="#F4F1EA" roughness={0.68} />
      </mesh>
      <mesh position={[-0.85, 1.72, 1.3]} castShadow>
        <boxGeometry args={[1.15, 2.52, 0.06]} />
        <meshStandardMaterial
          map={taxTex.nordicOak.map}
          bumpMap={taxTex.nordicOak.bumpMap}
          bumpScale={0.02}
          roughness={0.62}
        />
      </mesh>
      <mesh position={[0, 3.12, 0]} castShadow>
        <boxGeometry args={[3.56, 0.18, 2.82]} />
        <meshStandardMaterial color={SITE_PALETTE.pineDark} roughness={0.44} metalness={0.3} />
      </mesh>
      <mesh position={[0, 3.24, 0]}>
        <boxGeometry args={[3.6, 0.05, 2.86]} />
        <meshStandardMaterial color={BRASS_COLOR} roughness={0.22} metalness={0.9} />
      </mesh>
      {[1.1, 2.25].map((wy, ri) => (
        <React.Fragment key={ri}>
          {[-0.85, 0.2, 1.0].map((wx, ci) => (
            <group key={`${ri}-${ci}`} position={[wx, wy, 1.3]}>
              <mesh>
                <boxGeometry args={[0.58, 0.62, 0.05]} />
                <meshStandardMaterial color={SITE_PALETTE.pineDark} roughness={0.4} />
              </mesh>
              <mesh position={[0, 0, 0.028]}>
                <planeGeometry args={[0.46, 0.5]} />
                <meshStandardMaterial
                  color="#FFF7D4"
                  emissive="#FFCB7A"
                  emissiveIntensity={0.48}
                  roughness={0.2}
                />
              </mesh>
            </group>
          ))}
        </React.Fragment>
      ))}
    </group>
  );
};

/**
 * SCENE 1 — HOOK:
 * Gammel bolig (left, unsold) + Ny bolig (right, bought first) linked by a descending
 * Brushed-Brass & Glowing Terracotta Mellomfinansiering Bridge Girder.
 */
export const Scene1OldToNewBridge3D: React.FC<{
  visible: boolean;
  localFrame: number;
}> = ({ visible, localFrame }) => {
  const studioTex = useMemo(() => getStudioTextures(), []);
  const m16Tex = useMemo(() => getMellom16Textures(), []);

  if (!visible) return null;

  const newHomeRise = interpolate(localFrame, [42, 74], [0, 1], {
    easing: POWER4_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const bridgeDrop = interpolate(localFrame, [108, 136], [0, 1], {
    easing: POWER4_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const bridgeY = 2.65 + (1 - bridgeDrop) * 4.6;

  return (
    <group>
      {/* LEFT — GAMMEL BOLIG (IKKE SOLGT) */}
      <group position={[-2.95, 0, -0.35]}>
        <ContactShadowPlane position={[0, 0.488, 0.2]} size={[5.6, 7.6]} opacity={0.78} />
        <mesh position={[0, 0.54, 0.1]} receiveShadow castShadow>
          <boxGeometry args={[5.2, 0.14, 7.2]} />
          <meshStandardMaterial map={studioTex.lawn.map} roughness={0.94} />
        </mesh>
        <group position={[-0.2, 0.61, -0.55]} scale={0.4}>
          <NorwegianHouse />
        </group>
        <ScandinavianPine position={[-2.0, 0.61, -1.95]} scale={0.62} />
        <group position={[1.35, 0.63, 1.3]} rotation={[0, -0.45, 0]} scale={0.44}>
          <StylizedNordicCar position={[0, 0, 0]} />
        </group>

        <group position={[0.1, 1.24, 3.25]} rotation={[-0.36, 0, 0]}>
          <mesh castShadow>
            <boxGeometry args={[3.3, 1.32, 0.12]} />
            <meshStandardMaterial color={SITE_PALETTE.pineDark} roughness={0.55} />
          </mesh>
          <mesh position={[0, 0, 0.072]}>
            <planeGeometry args={[3.14, 1.18]} />
            <meshStandardMaterial map={m16Tex.plaqueGammelBolig} roughness={0.96} metalness={0} />
          </mesh>
        </group>
      </group>

      {/* RIGHT — NY BOLIG (KJØPT FØRST) */}
      <group position={[2.95, 0, -0.35]}>
        <ContactShadowPlane position={[0, 0.488, 0.2]} size={[5.6, 7.6]} opacity={0.78} />
        <mesh position={[0, 0.54, 0.1]} receiveShadow castShadow>
          <boxGeometry args={[5.2, 0.14, 7.2]} />
          <meshStandardMaterial color={SITE_PALETTE.sageMid} roughness={0.86} />
        </mesh>
        <group position={[0.05, 0.61, -0.7]} scale={0.88 * Math.max(0.05, newHomeRise)}>
          <ModernNordicHome />
        </group>
        <NordicBirch position={[-1.9, 0.61, -2.1]} scale={0.56} />
        <ScandinavianPine position={[2.05, 0.61, -1.85]} scale={0.56} />

        <group position={[-0.1, 1.24, 3.25]} rotation={[-0.36, 0, 0]}>
          <mesh castShadow>
            <boxGeometry args={[3.3, 1.32, 0.12]} />
            <meshStandardMaterial color={SITE_PALETTE.logoEmerald} roughness={0.55} />
          </mesh>
          <mesh position={[0, 0, 0.072]}>
            <planeGeometry args={[3.14, 1.18]} />
            <meshStandardMaterial map={m16Tex.plaqueNyBolig} roughness={0.96} metalness={0} />
          </mesh>
        </group>
      </group>

      {/* CENTER — BRUSHED-BRASS & GLOWING TERRACOTTA BRIDGE GIRDER */}
      <group position={[0, bridgeY, 0.45]}>
        {/* Bridge piers anchoring left & right */}
        <mesh position={[-1.65, -0.95, 0]} castShadow>
          <boxGeometry args={[0.38, 1.9, 0.65]} />
          <meshStandardMaterial color={DARK_BRONZE} roughness={0.36} metalness={0.65} />
        </mesh>
        <mesh position={[1.65, -0.95, 0]} castShadow>
          <boxGeometry args={[0.38, 1.9, 0.65]} />
          <meshStandardMaterial color={DARK_BRONZE} roughness={0.36} metalness={0.65} />
        </mesh>
        {/* Main horizontal brass tension girder */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[4.4, 0.34, 0.78]} />
          <meshStandardMaterial color={BRASS_COLOR} roughness={0.22} metalness={0.92} />
        </mesh>
        {/* Glowing terracotta warning beam stripe */}
        <mesh position={[0, 0.2, 0]}>
          <boxGeometry args={[4.2, 0.08, 0.56]} />
          <meshStandardMaterial
            color="#FFD9D2"
            emissive={SITE_PALETTE.terracotta}
            emissiveIntensity={bridgeDrop > 0.8 ? 1.65 : 0.4}
            toneMapped={false}
          />
        </mesh>
      </group>
    </group>
  );
};

/**
 * SCENE 2 — REGN NØYE PÅ MELLOMFINANSIERING FØRST:
 * Nordic Oak Gallery Table + Brass Easel holding MELLOMFINANSIERING Dossier
 * + Turned-Oak & Brass Stamp plunging cleanly at localFrame 104!
 */
export const Scene2BridgeDossier3D: React.FC<{
  visible: boolean;
  localFrame: number;
}> = ({ visible, localFrame }) => {
  const m16Tex = useMemo(() => getMellom16Textures(), []);
  const taxTex = useMemo(() => getTaxEditorialTextures(), []);

  if (!visible) return null;

  const stampHitFrame = 104;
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
          <meshStandardMaterial map={m16Tex.bridgeDossierFace} roughness={0.96} metalness={0} />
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
              <meshStandardMaterial map={m16Tex.brassSealFace} roughness={0.45} metalness={0.4} />
            </mesh>
          </group>
        )}
      </group>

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
 * SCENE 3 — 55 DAGER I SNITT Å SELGE BOLIG:
 * Graduated 8-week backplane + 8 architectural week monoliths cascading upward left-to-right
 * (pine U1–U6 -> warm bronze U7 -> terracotta U8 partial height = 55 days).
 */
export const Scene3DaysCalendar3D: React.FC<{
  visible: boolean;
  localFrame: number;
}> = ({ visible, localFrame }) => {
  const m16Tex = useMemo(() => getMellom16Textures(), []);

  if (!visible) return null;

  const weeks = 8;
  const startX = -3.85;
  const stepX = 1.1;

  return (
    <group>
      <ContactShadowPlane position={[0, 0.488, 0.2]} size={[10.8, 3.8]} opacity={0.78} />

      <group position={[0, 4.5, -2.35]}>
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
          <meshStandardMaterial map={m16Tex.salgstidBackplane} roughness={0.82} />
        </mesh>
      </group>

      {Array.from({ length: weeks }).map((_, idx) => {
        const delay = 36 + idx * 12;
        const riseT = interpolate(localFrame, [delay, delay + 22], [0, 1], {
          easing: POWER4_OUT,
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const targetH = idx < 7 ? 1.15 + idx * 0.46 : 4.25;
        const curH = Math.max(0.14, targetH * riseT);
        const colColor =
          idx < 6
            ? SITE_PALETTE.pineDeep
            : idx === 6
              ? "#9E7E52"
              : SITE_PALETTE.terracotta;
        const isLast = idx === 7;

        return (
          <group key={idx} position={[startX + idx * stepX, 0.48, 0.2]}>
            <mesh position={[0, curH / 2, 0]} scale={[0.78, curH, 1.1]} castShadow receiveShadow>
              <boxGeometry args={[1, 1, 1]} />
              <meshStandardMaterial color={colColor} roughness={0.36} metalness={0.18} />
            </mesh>
            <mesh position={[0, curH + 0.05, 0]} scale={[0.84, 0.1, 1.18]}>
              <boxGeometry args={[1, 1, 1]} />
              <meshStandardMaterial color={BRASS_COLOR} roughness={0.22} metalness={0.92} />
            </mesh>
            {isLast && (
              <mesh position={[0, curH + 0.12, 0]} scale={[0.76, 0.05, 1.08]}>
                <boxGeometry args={[1, 1, 1]} />
                <meshStandardMaterial
                  color="#FFD9D2"
                  emissive={SITE_PALETTE.terracotta}
                  emissiveIntensity={riseT > 0.8 ? 1.8 : 0.4}
                  toneMapped={false}
                />
              </mesh>
            )}
          </group>
        );
      })}

      {/* Centered Angled Plaque */}
      <group position={[0, 1.24, 2.35]} rotation={[-0.36, 0, 0]}>
        <mesh castShadow>
          <boxGeometry args={[3.4, 1.32, 0.12]} />
          <meshStandardMaterial color={SITE_PALETTE.terracotta} roughness={0.55} />
        </mesh>
        <mesh position={[0, 0, 0.072]}>
          <planeGeometry args={[3.24, 1.18]} />
          <meshStandardMaterial map={m16Tex.plaque55Dager} roughness={0.96} metalness={0} />
        </mesh>
      </group>
    </group>
  );
};

/**
 * SCENE 4 — 4,5 % STYRINGSRENTE & TO LÅN SAMTIDIG:
 * Two fluted architectural loan pillars (Pine Loan #1 + Terracotta Loan #2)
 * clamped together by a descending dark-bronze & glowing terracotta interest yoke at frame 242!
 */
export const Scene4TwoLoansTower3D: React.FC<{
  visible: boolean;
  localFrame: number;
  frame: number;
}> = ({ visible, localFrame, frame }) => {
  const m16Tex = useMemo(() => getMellom16Textures(), []);

  if (!visible) return null;

  const col1Rise = interpolate(localFrame, [16, 52], [0, 1], {
    easing: POWER4_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const col2Rise = interpolate(localFrame, [196, 236], [0, 1], {
    easing: POWER4_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const yokeDrop = interpolate(localFrame, [224, 248], [0, 1], {
    easing: POWER4_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const sparksActive = localFrame >= 238 && localFrame <= 276;

  const h1 = Math.max(0.2, 3.65 * col1Rise);
  const h2 = Math.max(0.2, 3.65 * col2Rise);
  const yokeY = 4.65 + (1 - yokeDrop) * 3.8;

  return (
    <group>
      <ContactShadowPlane position={[-2.55, 0.488, 0.25]} size={[4.0, 3.6]} opacity={0.78} />
      <ContactShadowPlane position={[2.55, 0.488, 0.25]} size={[4.0, 3.6]} opacity={0.78} />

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
          <meshStandardMaterial map={m16Tex.renteBackplane} roughness={0.82} />
        </mesh>
      </group>

      {/* LEFT — LÅN #1 (GAMMEL BOLIG) */}
      <group position={[-2.55, 0, 0.25]}>
        <mesh position={[0, 0.6, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.0, 0.24, 2.4]} />
          <meshStandardMaterial color={SITE_PALETTE.pineDark} roughness={0.38} metalness={0.5} />
        </mesh>
        <group position={[0, 0.72, 0]}>
          <mesh position={[0, h1 / 2, 0]} scale={[2.0, h1, 1.65]} castShadow receiveShadow>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color={SITE_PALETTE.pineDeep} roughness={0.38} metalness={0.16} />
          </mesh>
          {[-0.75, -0.38, 0, 0.38, 0.75].map((fx, fi) => (
            <mesh key={fi} position={[fx, h1 / 2, 0.85]} scale={[0.1, h1, 0.1]} castShadow>
              <cylinderGeometry args={[1, 1, 1, 12]} />
              <meshStandardMaterial color={SITE_PALETTE.pineDark} roughness={0.32} />
            </mesh>
          ))}
          <mesh position={[0, h1 + 0.1, 0]} scale={[2.25, 0.2, 1.88]} castShadow>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color={BRASS_COLOR} roughness={0.22} metalness={0.92} />
          </mesh>
        </group>

        <group position={[0, 1.24, 2.15]} rotation={[-0.36, 0, 0]}>
          <mesh castShadow>
            <boxGeometry args={[2.85, 1.18, 0.12]} />
            <meshStandardMaterial color={SITE_PALETTE.pineDark} roughness={0.55} />
          </mesh>
          <mesh position={[0, 0, 0.072]}>
            <planeGeometry args={[2.72, 1.06]} />
            <meshStandardMaterial map={m16Tex.plaqueLoan1} roughness={0.96} metalness={0} />
          </mesh>
        </group>
      </group>

      {/* RIGHT — LÅN #2 (NY BOLIG / MELLOMLÅN) */}
      <group position={[2.55, 0, 0.25]}>
        <mesh position={[0, 0.6, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.0, 0.24, 2.4]} />
          <meshStandardMaterial color={DARK_BRONZE} roughness={0.38} metalness={0.5} />
        </mesh>
        <group position={[0, 0.72, 0]}>
          <mesh position={[0, h2 / 2, 0]} scale={[2.0, h2, 1.65]} castShadow receiveShadow>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color={SITE_PALETTE.terracotta} roughness={0.34} metalness={0.14} />
          </mesh>
          {[-0.75, -0.38, 0, 0.38, 0.75].map((fx, fi) => (
            <mesh key={fi} position={[fx, h2 / 2, 0.85]} scale={[0.1, h2, 0.1]} castShadow>
              <cylinderGeometry args={[1, 1, 1, 12]} />
              <meshStandardMaterial color={SITE_PALETTE.terracottaLight} roughness={0.28} />
            </mesh>
          ))}
          <mesh position={[0, h2 + 0.1, 0]} scale={[2.25, 0.2, 1.88]} castShadow>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color={DARK_BRONZE} roughness={0.32} metalness={0.72} />
          </mesh>
        </group>

        <group position={[0, 1.24, 2.15]} rotation={[-0.36, 0, 0]}>
          <mesh castShadow>
            <boxGeometry args={[2.85, 1.18, 0.12]} />
            <meshStandardMaterial color={SITE_PALETTE.terracotta} roughness={0.55} />
          </mesh>
          <mesh position={[0, 0, 0.072]}>
            <planeGeometry args={[2.72, 1.06]} />
            <meshStandardMaterial map={m16Tex.plaqueLoan2} roughness={0.96} metalness={0} />
          </mesh>
        </group>
      </group>

      {/* OVERHEAD INTEREST YOKE CLAMPING BOTH LOANS */}
      <group position={[0, yokeY, 0.25]}>
        <mesh castShadow>
          <boxGeometry args={[7.4, 0.36, 1.8]} />
          <meshStandardMaterial color={DARK_BRONZE} roughness={0.32} metalness={0.74} />
        </mesh>
        <mesh position={[0, 0.22, 0]}>
          <boxGeometry args={[7.1, 0.08, 1.5]} />
          <meshStandardMaterial
            color="#FFD9D2"
            emissive={SITE_PALETTE.terracotta}
            emissiveIntensity={yokeDrop > 0.8 ? 1.85 : 0.45}
            toneMapped={false}
          />
        </mesh>
        <LaserSparksBurst
          origin={[0, -0.1, 0.8]}
          active={sparksActive}
          frame={frame}
          color={SITE_PALETTE.terracotta}
          spreadX={5.2}
        />
      </group>
    </group>
  );
};

/**
 * SCENE 5 — DOBLE BOLIGKOSTNADER I 3–6 MÅNEDER:
 * 6 monthly cost piers (M1..M6): lower 1× pine/oak base present from frame 0,
 * upper +1× fluted terracotta tier slamming onto each pier across localFrame 190..346!
 */
export const Scene5DoubleCostStack3D: React.FC<{
  visible: boolean;
  localFrame: number;
  frame: number;
}> = ({ visible, localFrame, frame }) => {
  const m16Tex = useMemo(() => getMellom16Textures(), []);
  const taxTex = useMemo(() => getTaxEditorialTextures(), []);

  if (!visible) return null;

  const months = 6;
  const startX = -3.75;
  const stepX = 1.5;
  const baseH = 1.45;
  const topH = 1.55;
  const sparksActive = localFrame >= 334 && localFrame <= 368;

  return (
    <group>
      <ContactShadowPlane position={[0, 0.488, 0.2]} size={[10.8, 3.8]} opacity={0.78} />

      <group position={[0, 4.5, -2.35]}>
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
          <meshStandardMaterial map={m16Tex.stressBackplane} roughness={0.82} />
        </mesh>
      </group>

      {Array.from({ length: months }).map((_, idx) => {
        const dropStart = 190 + idx * 24;
        const dropT = interpolate(localFrame, [dropStart, dropStart + 18], [0, 1], {
          easing: POWER4_OUT,
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const baseTopY = 0.48 + baseH + 0.12;
        const topY = baseTopY + (1 - dropT) * 4.4;
        const showTop = localFrame >= dropStart - 2;

        return (
          <group key={idx} position={[startX + idx * stepX, 0, 0.2]}>
            {/* Base 1× Normal Housing Cost Tier */}
            <mesh position={[0, 0.48 + baseH / 2, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.08, baseH, 1.3]} />
              <meshStandardMaterial color={SITE_PALETTE.pineDeep} roughness={0.42} metalness={0.16} />
            </mesh>
            <mesh position={[0, 0.48 + baseH + 0.06, 0]} castShadow>
              <boxGeometry args={[1.16, 0.12, 1.38]} />
              <meshStandardMaterial map={taxTex.nordicOak.map} roughness={0.62} />
            </mesh>

            {/* Stacked +1× Terracotta Double Cost Tier */}
            {showTop && (
              <group position={[0, topY, 0]}>
                <mesh position={[0, topH / 2, 0]} castShadow receiveShadow>
                  <boxGeometry args={[1.04, topH, 1.24]} />
                  <meshStandardMaterial color={SITE_PALETTE.terracotta} roughness={0.34} metalness={0.14} />
                </mesh>
                <mesh position={[0, topH + 0.06, 0]}>
                  <boxGeometry args={[1.12, 0.12, 1.32]} />
                  <meshStandardMaterial color={DARK_BRONZE} roughness={0.32} metalness={0.72} />
                </mesh>
                <mesh position={[0, topH + 0.15, 0]}>
                  <boxGeometry args={[1.0, 0.05, 1.18]} />
                  <meshStandardMaterial
                    color="#FFD9D2"
                    emissive={SITE_PALETTE.terracotta}
                    emissiveIntensity={dropT > 0.85 ? 1.6 : 0.4}
                    toneMapped={false}
                  />
                </mesh>
              </group>
            )}
          </group>
        );
      })}

      {/* Brushed-Brass Overhead Bracket spanning M3–M6 (3–6 mnd) */}
      {localFrame >= 240 && (
        <group position={[1.5, 4.1, 0.2]}>
          <mesh castShadow>
            <boxGeometry args={[5.55, 0.12, 0.18]} />
            <meshStandardMaterial color={BRASS_COLOR} roughness={0.22} metalness={0.94} />
          </mesh>
          <mesh position={[-2.72, -0.25, 0]}>
            <boxGeometry args={[0.1, 0.5, 0.18]} />
            <meshStandardMaterial color={BRASS_COLOR} roughness={0.22} metalness={0.94} />
          </mesh>
          <mesh position={[2.72, -0.25, 0]}>
            <boxGeometry args={[0.1, 0.5, 0.18]} />
            <meshStandardMaterial color={BRASS_COLOR} roughness={0.22} metalness={0.94} />
          </mesh>
        </group>
      )}

      <LaserSparksBurst
        origin={[3.75, 2.1, 0.8]}
        active={sparksActive}
        frame={frame}
        color={SITE_PALETTE.terracotta}
        spreadX={1.6}
      />

      {/* Left & Right Raised Lectern Plaques */}
      <group position={[-2.4, 1.24, 2.25]} rotation={[-0.36, 0, 0]}>
        <mesh castShadow>
          <boxGeometry args={[2.85, 1.18, 0.12]} />
          <meshStandardMaterial color={SITE_PALETTE.pineDark} roughness={0.55} />
        </mesh>
        <mesh position={[0, 0, 0.072]}>
          <planeGeometry args={[2.72, 1.06]} />
          <meshStandardMaterial map={m16Tex.plaqueNormalCost} roughness={0.96} metalness={0} />
        </mesh>
      </group>
      <group position={[2.4, 1.24, 2.25]} rotation={[-0.36, 0, 0]}>
        <mesh castShadow>
          <boxGeometry args={[2.85, 1.18, 0.12]} />
          <meshStandardMaterial color={SITE_PALETTE.terracotta} roughness={0.55} />
        </mesh>
        <mesh position={[0, 0, 0.072]}>
          <planeGeometry args={[2.72, 1.06]} />
          <meshStandardMaterial map={m16Tex.plaqueDoubleCost} roughness={0.96} metalness={0} />
        </mesh>
      </group>
    </group>
  );
};

/**
 * SCENE 6 — PLANLEGG OVERTAKELSESDATOEN SMART & SKAFF OVERSIKT OVER BOLIGENS VERDI FØRST:
 * Left: Brushed-brass takeover rail where SALG & KJØP date monoliths slide flush using nudgeCurve.
 * Right: Nordic oak & brass valuation pedestal with frosted-glass house + glowing emerald check ring.
 */
export const Scene6SmartPlan3D: React.FC<{
  visible: boolean;
  localFrame: number;
}> = ({ visible, localFrame }) => {
  const m16Tex = useMemo(() => getMellom16Textures(), []);
  const taxTex = useMemo(() => getTaxEditorialTextures(), []);

  if (!visible) return null;

  const alignRaw = interpolate(localFrame, [44, 104], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const alignT = nudgeCurve(alignRaw);

  const ringT = interpolate(localFrame, [160, 210], [0, 1], {
    easing: POWER4_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const salgX = -1.25 + alignT * 0.56;
  const kjopX = 1.25 - alignT * 0.56;

  return (
    <group>
      <ContactShadowPlane position={[-2.55, 0.488, 0.25]} size={[4.6, 3.8]} opacity={0.78} />
      <ContactShadowPlane position={[2.55, 0.488, 0.25]} size={[4.6, 3.8]} opacity={0.78} />

      <group position={[0, 4.5, -2.35]}>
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
          <meshStandardMaterial map={m16Tex.planBackplane} roughness={0.82} />
        </mesh>
      </group>

      {/* LEFT — SMART OVERTAKELSESDATO RAIL */}
      <group position={[-2.55, 0, 0.25]}>
        <mesh position={[0, 0.64, 0]} castShadow receiveShadow>
          <boxGeometry args={[4.2, 0.28, 2.2]} />
          <meshStandardMaterial color={BRASS_COLOR} roughness={0.24} metalness={0.9} />
        </mesh>
        {/* SALG block (Oak + Emerald cap) */}
        <group position={[salgX, 0.78, 0]}>
          <mesh position={[0, 0.95, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.3, 1.9, 1.45]} />
            <meshStandardMaterial map={taxTex.nordicOak.map} roughness={0.6} />
          </mesh>
          <mesh position={[0, 1.98, 0]}>
            <boxGeometry args={[1.38, 0.14, 1.52]} />
            <meshStandardMaterial color={SITE_PALETTE.logoEmerald} roughness={0.32} />
          </mesh>
        </group>
        {/* KJØP block (Pine + Brass cap) */}
        <group position={[kjopX, 0.78, 0]}>
          <mesh position={[0, 0.95, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.3, 1.9, 1.45]} />
            <meshStandardMaterial color={SITE_PALETTE.pineDeep} roughness={0.4} />
          </mesh>
          <mesh position={[0, 1.98, 0]}>
            <boxGeometry args={[1.38, 0.14, 1.52]} />
            <meshStandardMaterial color={BRASS_COLOR} roughness={0.22} metalness={0.92} />
          </mesh>
        </group>
        {/* Emerald alignment seal once flushed */}
        {alignT > 0.9 && (
          <mesh position={[0, 2.95, 0]}>
            <boxGeometry args={[2.7, 0.08, 1.3]} />
            <meshStandardMaterial
              color="#C8F7DC"
              emissive={SITE_PALETTE.logoEmerald}
              emissiveIntensity={1.55}
              toneMapped={false}
            />
          </mesh>
        )}

        <group position={[0, 1.24, 2.15]} rotation={[-0.36, 0, 0]}>
          <mesh castShadow>
            <boxGeometry args={[2.95, 1.2, 0.12]} />
            <meshStandardMaterial color={SITE_PALETTE.logoEmerald} roughness={0.55} />
          </mesh>
          <mesh position={[0, 0, 0.072]}>
            <planeGeometry args={[2.8, 1.06]} />
            <meshStandardMaterial map={m16Tex.plaqueOvertakelse} roughness={0.96} metalness={0} />
          </mesh>
        </group>
      </group>

      {/* RIGHT — BOLIGENS VERDI FØRST (GLASS HOUSE + EMERALD CHECK RING) */}
      <group position={[2.55, 0, 0.25]}>
        <mesh position={[0, 0.92, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[1.75, 1.88, 0.88, 32]} />
          <meshStandardMaterial map={taxTex.nordicOak.map} roughness={0.6} />
        </mesh>
        <mesh position={[0, 1.39, 0]}>
          <cylinderGeometry args={[1.82, 1.82, 0.08, 32]} />
          <meshStandardMaterial color={BRASS_COLOR} roughness={0.22} metalness={0.92} />
        </mesh>

        {/* Frosted-Glass Scale House */}
        <group position={[0, 1.45, 0]}>
          <mesh position={[0, 0.56, 0]} castShadow>
            <boxGeometry args={[1.55, 1.08, 1.25]} />
            <meshPhysicalMaterial
              color="#EDF5F0"
              transmission={0.55}
              thickness={0.75}
              roughness={0.12}
              ior={1.45}
            />
          </mesh>
          <mesh position={[0, 1.38, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[1.32, 0.72, 4]} />
            <meshStandardMaterial color={SITE_PALETTE.pineDeep} roughness={0.34} metalness={0.2} />
          </mesh>
        </group>

        {/* Rising Glowing Emerald Valuation Check Ring */}
        <group position={[0, 1.5 + ringT * 0.45, 0]} scale={Math.max(0.1, ringT)}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.52, 0.07, 16, 48]} />
            <meshStandardMaterial
              color="#C8F7DC"
              emissive={SITE_PALETTE.logoEmerald}
              emissiveIntensity={1.6}
              toneMapped={false}
            />
          </mesh>
        </group>

        <group position={[0, 1.24, 2.15]} rotation={[-0.36, 0, 0]}>
          <mesh castShadow>
            <boxGeometry args={[2.95, 1.2, 0.12]} />
            <meshStandardMaterial color={SITE_PALETTE.logoEmerald} roughness={0.55} />
          </mesh>
          <mesh position={[0, 0, 0.072]}>
            <planeGeometry args={[2.8, 1.06]} />
            <meshStandardMaterial map={m16Tex.plaqueVerdi} roughness={0.96} metalness={0} />
          </mesh>
        </group>
      </group>
    </group>
  );
};
