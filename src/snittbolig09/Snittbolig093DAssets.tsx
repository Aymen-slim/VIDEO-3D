import React, { useMemo } from "react";
import * as THREE from "three";
import { interpolate } from "remotion";
import {
  BorettslagBuilding,
  BRASS_COLOR,
  BRASS_HIGHLIGHT,
  BrassBackplane,
  BrassDeltaBracket,
  BrassKeyOnTray,
  ContactShadowPlane,
  DARK_BRONZE,
  FlutedColumn,
  getBeveledBoxGeometry,
  getGabledBlockGeometry,
  getKitPbrLibrary,
  getStudioTextures,
  getTaxEditorialTextures,
  LaserSparksBurst,
  LecternPlaque,
  MiniFenceRow,
  NordicBirch,
  NorwegianHouse,
  POWER4_OUT,
  ScandinavianPine,
  SITE_PALETTE,
  StylizedNordicCar,
} from "../kit";
import { getSnittbolig09Textures } from "./snittbolig09Textures";

const NS_LACQUER = new THREE.Vector2(0.32, 0.32);

/**
 * SCENE 1 — HOOK:
 * Museum-scale sunlit Norwegian architectural estate on the terrazzo plinth
 * (granite retaining border, gravel driveway + EV car, flagstone pavers, white picket fence,
 * birch + spruce trees, NorwegianHouse) framed by a brushed-brass perimeter datum line,
 * paired with BrassKeyOnTray ("SNITTBOLIGEN · 4,86 MILL.") dropping onto the oak/velvet tray.
 */
export const Scene1SnittboligDiorama3D: React.FC<{
  visible: boolean;
  localFrame: number;
  keyDropSpring: number;
}> = ({ visible, localFrame, keyDropSpring }) => {
  const studioTex = useMemo(() => getStudioTextures(), []);
  const taxTex = useMemo(() => getTaxEditorialTextures(), []);
  const tex = useMemo(() => getSnittbolig09Textures(), []);

  if (!visible) return null;

  const perimeterDraw = interpolate(localFrame, [16, 58], [0, 1], {
    easing: POWER4_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const PLOT_HW = 3.25;
  const PLOT_HD = 3.65;
  const EDGE_Y = 0.1;

  return (
    <group>
      <ContactShadowPlane position={[-1.35, 0.488, -0.35]} size={[7.2, 8.0]} opacity={0.8} />
      <group position={[-1.35, 0.55, -0.35]}>
        {/* Manicured Sunlit Architectural Lawn Pad + Granite Retaining Border */}
        <mesh receiveShadow castShadow>
          <boxGeometry args={[PLOT_HW * 2, 0.14, PLOT_HD * 2]} />
          <meshStandardMaterial
            map={taxTex.daylightLawn.map}
            bumpMap={taxTex.daylightLawn.bumpMap}
            bumpScale={0.025}
            roughness={0.88}
          />
        </mesh>
        <mesh position={[0, -0.015, 0]}>
          <boxGeometry args={[PLOT_HW * 2 + 0.16, 0.11, PLOT_HD * 2 + 0.16]} />
          <meshStandardMaterial color="#C8CEC0" roughness={0.75} />
        </mesh>

        {/* Crushed Gravel Driveway + Modern Nordic EV Car */}
        <mesh position={[-2.28, 0.082, 1.55]} receiveShadow>
          <boxGeometry args={[1.45, 0.025, 3.6]} />
          <meshStandardMaterial
            color="#B8BBAE"
            map={studioTex.gravel.map}
            bumpMap={studioTex.gravel.bumpMap}
            bumpScale={0.03}
            roughness={0.9}
          />
        </mesh>
        <group position={[-2.28, 0.1, 1.55]} rotation={[0, 0.06, 0]} scale={0.42}>
          <StylizedNordicCar position={[0, 0, 0]} bodyColor={SITE_PALETTE.pineDeep} lightsOn={false} />
        </group>

        {/* Flagstone Pavers leading to Porch */}
        {[0, 1, 2, 3].map((pi) => (
          <mesh key={pi} position={[0.62, 0.082, 1.35 + pi * 0.48]} receiveShadow>
            <boxGeometry args={[0.72, 0.022, 0.34]} />
            <meshStandardMaterial color="#D4D8CC" roughness={0.8} />
          </mesh>
        ))}

        {/* Crisp White Architectural Picket Fence */}
        <MiniFenceRow position={[1.75, 0.07, 3.42]} length={1.85} />
        <MiniFenceRow position={[-PLOT_HW + 0.08, 0.07, -0.4]} length={6.2} rotationY={Math.PI / 2} />

        {/* Classic Norwegian Family House */}
        <NorwegianHouse
          position={[0.62, 0.08, -0.55]}
          rotation={[0, 0.12, 0]}
          scale={0.44}
          variant="hero"
          isHero
          windowGlow={0.44}
        />

        {/* Multi-Species Nordic Landscaping */}
        <ScandinavianPine position={[-2.45, 0.08, -2.5]} scale={0.62} rotationY={0.4} shade={0.3} />
        <NordicBirch position={[2.6, 0.08, -2.45]} scale={0.62} />
        <ScandinavianPine position={[2.68, 0.08, -0.55]} scale={0.5} rotationY={1.8} shade={0.22} />

        {/* Brushed-brass architectural perimeter datum frame */}
        {perimeterDraw > 0.01 && (
          <group>
            <mesh position={[0, EDGE_Y, -PLOT_HD]} scale={[perimeterDraw * (PLOT_HW * 2 + 0.12), 0.06, 0.06]}>
              <boxGeometry args={[1, 1, 1]} />
              <meshStandardMaterial color={BRASS_COLOR} roughness={0.24} metalness={0.9} />
            </mesh>
            <mesh position={[-PLOT_HW, EDGE_Y, 0]} scale={[0.06, 0.06, perimeterDraw * (PLOT_HD * 2)]}>
              <boxGeometry args={[1, 1, 1]} />
              <meshStandardMaterial color={BRASS_COLOR} roughness={0.24} metalness={0.9} />
            </mesh>
            <mesh position={[PLOT_HW, EDGE_Y, 0]} scale={[0.06, 0.06, perimeterDraw * (PLOT_HD * 2)]}>
              <boxGeometry args={[1, 1, 1]} />
              <meshStandardMaterial color={BRASS_COLOR} roughness={0.24} metalness={0.9} />
            </mesh>
            <mesh position={[0, EDGE_Y + 0.02, PLOT_HD]} scale={[perimeterDraw * (PLOT_HW * 2 + 0.12), 0.075, 0.18]}>
              <boxGeometry args={[1, 1, 1]} />
              <meshStandardMaterial color={SITE_PALETTE.logoEmerald} roughness={0.28} metalness={0.25} />
            </mesh>
          </group>
        )}
      </group>

      {/* Scaled cleanly at 0.86 so right edge stays well inside 9:16 safe margin */}
      <group position={[2.6, 0.56, 3.35]} scale={0.86}>
        <BrassKeyOnTray
          position={[0, 0, 0]}
          rotation={[0, -0.32, 0]}
          dropSpring={keyDropSpring}
          tagTexture={tex.keyTag}
        />
      </group>

      <LecternPlaque
        position={[-1.35, 1.24, 3.82]}
        texture={tex.plaqueHook}
        frameColor={SITE_PALETTE.logoEmerald}
      />
    </group>
  );
};

/**
 * SCENE 2 — REGIONAL SPREAD:
 * 4 FlutedColumn price towers across Norway (Distrikt ~2,6M · Bergen/Tr.heim ~4,4M ·
 * Landssnitt 4,86M · Oslo ~6,8M+), capped with a brushed-brass & emerald 4,86M datum beam
 * and right-side BrassDeltaBracket measuring the huge regional gap.
 */
export const Scene2RegionalSpread3D: React.FC<{
  visible: boolean;
  localFrame: number;
}> = ({ visible, localFrame }) => {
  const tex = useMemo(() => getSnittbolig09Textures(), []);

  if (!visible) return null;

  const towers = [
    {
      x: -3.45,
      delay: 16,
      targetH: 1.65,
      color: SITE_PALETTE.pineDark,
      rib: "#354942",
      glow: BRASS_COLOR,
      plaque: tex.plaqueDistrikt,
    },
    {
      x: -1.15,
      delay: 40,
      targetH: 2.65,
      color: SITE_PALETTE.pineDeep,
      rib: "#728980",
      glow: BRASS_COLOR,
      plaque: tex.plaqueStorby,
    },
    {
      x: 1.15,
      delay: 64,
      targetH: 3.05,
      color: SITE_PALETTE.logoEmerald,
      rib: "#209467",
      glow: SITE_PALETTE.logoEmerald,
      plaque: tex.plaqueSnitt,
    },
    {
      x: 3.45,
      delay: 88,
      targetH: 4.55,
      color: SITE_PALETTE.terracotta,
      rib: SITE_PALETTE.terracottaLight,
      glow: SITE_PALETTE.terracotta,
      plaque: tex.plaqueOslo,
    },
  ];

  const crestY = (h: number) => 0.48 + 0.25 + h + 0.2775;
  const DATUM_Y = crestY(3.05) + 0.04;
  const DATUM_Z = 0.35 + 1.15;

  const beamT = interpolate(localFrame, [95, 140], [0, 1], {
    easing: POWER4_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const bracketT = interpolate(localFrame, [120, 150], [0, 1], {
    easing: POWER4_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const minCrestY = crestY(1.65);
  const maxCrestY = crestY(4.55);

  return (
    <group>
      <BrassBackplane width={10.8} height={6.8} texture={tex.spreadBackplane} />

      {towers.map((tw, idx) => {
        const rise = interpolate(localFrame, [tw.delay, tw.delay + 28], [0, 1], {
          easing: POWER4_OUT,
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const h = Math.max(0.24, tw.targetH * rise);
        return (
          <group key={idx} position={[tw.x, 0.48, 0.35]}>
            <ContactShadowPlane position={[0, 0.008, 0]} size={[2.25, 2.25]} opacity={0.76} />
            <FlutedColumn
              height={h}
              width={1.38}
              depth={1.28}
              color={tw.color}
              ribHighlightColor={tw.rib}
              glowColor={tw.glow}
              glowActive={rise > 0.78}
              includeBasePad={true}
            />
            <LecternPlaque
              position={[0, 0.76, 1.92]}
              width={1.95}
              height={0.86}
              texture={tw.plaque}
              frameColor={tw.color}
            />
          </group>
        );
      })}

      {/* 4,86M national average datum beam sweeping across the 4 towers */}
      {beamT > 0.02 && (
        <group position={[0, DATUM_Y, DATUM_Z]}>
          <mesh position={[-4.25 + 4.25 * beamT, -0.05, 0]} scale={[8.5 * beamT, 0.055, 0.095]}>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color={BRASS_COLOR} roughness={0.2} metalness={0.94} />
          </mesh>
          <mesh position={[-4.25 + 4.25 * beamT, 0, 0]} scale={[8.5 * beamT, 0.05, 0.065]}>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial
              color="#D9FFF0"
              emissive={SITE_PALETTE.logoEmerald}
              emissiveIntensity={beamT > 0.9 ? 1.65 : 0.9}
              toneMapped={false}
            />
          </mesh>
          {[-4.25, -4.25 + 8.5 * beamT].map((x, i) => (
            <mesh key={i} position={[x, -0.02, 0]}>
              <boxGeometry args={[0.065, 0.28, 0.13]} />
              <meshStandardMaterial color={BRASS_COLOR} roughness={0.2} metalness={0.94} />
            </mesh>
          ))}
        </group>
      )}

      {/* Right-side elevation caliper bracket spanning Distrikt crest -> Oslo crest */}
      {bracketT > 0.02 && (
        <BrassDeltaBracket
          position={[4.72, minCrestY, 0.35]}
          height={Math.max(0.2, (maxCrestY - minCrestY) * bracketT)}
          tickDirection="left"
        />
      )}
    </group>
  );
};

/**
 * SCENE 3 — EIENDOM NORGE YTD (+2,4 %):
 * 5 ascending FlutedColumn pillars with rising brass & emerald trend rail,
 * elevated "+2,4 % HITTIL I ÅR" crest badge, BrassDeltaBracket, and center LecternPlaque.
 */
export const Scene3EiendomNorgeYtd3D: React.FC<{
  visible: boolean;
  localFrame: number;
}> = ({ visible, localFrame }) => {
  const tex = useMemo(() => getSnittbolig09Textures(), []);

  if (!visible) return null;

  const pillars = [
    { x: -3.4, delay: 44, h: 1.55, color: SITE_PALETTE.pineDark, rib: "#354942", isPeak: false },
    { x: -1.7, delay: 88, h: 2.05, color: SITE_PALETTE.pineDark, rib: "#354942", isPeak: false },
    { x: 0.0, delay: 132, h: 2.55, color: SITE_PALETTE.pineDeep, rib: "#728980", isPeak: false },
    { x: 1.7, delay: 176, h: 3.1, color: SITE_PALETTE.pineDeep, rib: "#728980", isPeak: false },
    { x: 3.4, delay: 220, h: 3.7, color: SITE_PALETTE.logoEmerald, rib: "#209467", isPeak: true },
  ];

  const crestY = (h: number) => 0.48 + 0.25 + h + 0.2775;
  const trendT = interpolate(localFrame, [180, 278], [0, 1], {
    easing: POWER4_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const badgePop = interpolate(localFrame, [268, 294], [0, 1], {
    easing: POWER4_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Straight rising trend vector from first pillar crest to last pillar crest
  const xStart = -3.4;
  const yStart = crestY(1.55) + 0.14;
  const xEnd = 3.4;
  const yEnd = crestY(3.7) + 0.14;
  const dx = xEnd - xStart;
  const dy = yEnd - yStart;
  const railLen = Math.hypot(dx, dy);
  const railAngle = Math.atan2(dy, dx);

  return (
    <group>
      <BrassBackplane width={10.8} height={6.8} texture={tex.ytdBackplane} />

      {pillars.map((p, idx) => {
        const rise = interpolate(localFrame, [p.delay, p.delay + 28], [0, 1], {
          easing: POWER4_OUT,
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const curH = Math.max(0.24, p.h * rise);
        return (
          <group key={idx} position={[p.x, 0.48, 0.35]}>
            <ContactShadowPlane position={[0, 0.008, 0]} size={[2.0, 2.0]} opacity={0.74} />
            <FlutedColumn
              height={curH}
              width={1.22}
              depth={1.22}
              color={p.color}
              ribHighlightColor={p.rib}
              glowColor={p.isPeak ? SITE_PALETTE.logoEmerald : BRASS_COLOR}
              glowActive={rise > 0.78}
              includeBasePad={true}
            />
          </group>
        );
      })}

      {/* Rising brushed-brass + emerald-lit trend rail across all 5 crests */}
      {trendT > 0.02 && (
        <group
          position={[
            xStart + (dx * trendT) / 2,
            yStart + (dy * trendT) / 2,
            0.98,
          ]}
          rotation={[0, 0, railAngle]}
        >
          <mesh scale={[railLen * trendT, 0.06, 0.09]} castShadow>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color={BRASS_COLOR} roughness={0.2} metalness={0.94} />
          </mesh>
          <mesh position={[0, 0.045, 0]} scale={[railLen * trendT, 0.045, 0.055]}>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial
              color="#D9FFF0"
              emissive={SITE_PALETTE.logoEmerald}
              emissiveIntensity={1.55}
              toneMapped={false}
            />
          </mesh>
        </group>
      )}

      {/* Elevated emerald "+2,4 % HITTIL I ÅR" badge above the rightmost peak */}
      {badgePop > 0.02 && (
        <group position={[2.25, crestY(3.7) + 0.78, 1.05]} scale={badgePop}>
          <mesh castShadow>
            <boxGeometry args={[3.0, 1.0, 0.12]} />
            <meshStandardMaterial color={SITE_PALETTE.logoEmerald} roughness={0.35} metalness={0.2} />
          </mesh>
          <mesh position={[0, 0, 0.072]}>
            <planeGeometry args={[2.84, 0.88]} />
            <meshStandardMaterial map={tex.ytdBadge} roughness={0.96} metalness={0} />
          </mesh>
        </group>
      )}

      {badgePop > 0.1 && (
        <BrassDeltaBracket
          position={[4.48, 0.73, 0.35]}
          height={(crestY(3.7) - 0.73) * badgePop}
          tickDirection="left"
        />
      )}

      <LecternPlaque
        position={[0, 1.24, 2.38]}
        width={3.3}
        texture={tex.plaqueYtd}
        frameColor={SITE_PALETTE.logoEmerald}
      />
    </group>
  );
};

/**
 * SCENE 4 — SSB 10-YEAR INDEX (+45,1 %):
 * 10 machined beveled decade columns tracing 10 years of Norwegian home price growth,
 * culminating in an emerald +45,1 % crest badge, BrassDeltaBracket, and 2 balanced LecternPlaques.
 */
export const Scene4Ssb10Year3D: React.FC<{
  visible: boolean;
  localFrame: number;
}> = ({ visible, localFrame }) => {
  const tex = useMemo(() => getSnittbolig09Textures(), []);
  const pbr = useMemo(() => getKitPbrLibrary(), []);

  const colGeo = useMemo(() => getBeveledBoxGeometry(0.62, 1.0, 1.15, 0.022, 2, 0.35, 32), []);
  const baseGeo = useMemo(() => getBeveledBoxGeometry(0.76, 0.12, 1.28, 0.018, 2, 0.4, 32), []);
  const capGeo = useMemo(() => getBeveledBoxGeometry(0.7, 0.09, 1.22, 0.018, 2, 0.4, 32), []);

  if (!visible) return null;

  const heights = [1.25, 1.52, 1.74, 1.98, 2.35, 2.86, 3.18, 3.48, 3.92, 4.48];
  const badgePop = interpolate(localFrame, [276, 302], [0, 1], {
    easing: POWER4_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const y1Crest = 0.48 + 0.12 + heights[0] + 0.09;
  const y10Crest = 0.48 + 0.12 + heights[9] + 0.09;

  return (
    <group>
      <BrassBackplane width={10.8} height={6.8} texture={tex.ssbBackplane} />

      {heights.map((targetH, idx) => {
        const delay = 26 + idx * 24;
        const rise = interpolate(localFrame, [delay, delay + 26], [0, 1], {
          easing: POWER4_OUT,
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const curH = Math.max(0.18, targetH * rise);
        const x = -4.05 + idx * 0.9;
        const isLate = idx >= 8;
        const isMid = idx >= 4 && idx < 8;
        const colColor = isLate
          ? SITE_PALETTE.logoEmerald
          : isMid
          ? SITE_PALETTE.pineDeep
          : SITE_PALETTE.pineDark;

        return (
          <group key={idx} position={[x, 0.48, 0.35]}>
            <ContactShadowPlane position={[0, 0.008, 0]} size={[1.1, 1.55]} opacity={0.68} />
            <mesh geometry={baseGeo} position={[0, 0.06, 0]} castShadow receiveShadow>
              <meshStandardMaterial color={DARK_BRONZE} roughness={0.36} metalness={0.72} />
            </mesh>
            <mesh
              geometry={colGeo}
              position={[0, 0.12 + curH / 2, 0]}
              scale={[1, curH, 1]}
              castShadow
              receiveShadow
            >
              <meshStandardMaterial
                color={colColor}
                map={pbr.matteLacquer.map}
                normalMap={pbr.matteLacquer.normalMap}
                normalScale={NS_LACQUER}
                roughness={0.56}
                metalness={0.08}
              />
            </mesh>
            <mesh geometry={capGeo} position={[0, 0.12 + curH + 0.045, 0]} castShadow>
              <meshPhysicalMaterial
                color={BRASS_HIGHLIGHT}
                map={pbr.brushedBrass.map}
                roughnessMap={pbr.brushedBrass.roughnessMap}
                roughness={0.88}
                metalness={0.94}
                clearcoat={0.28}
              />
            </mesh>
            {isLate && rise > 0.78 && (
              <mesh position={[0, 0.12 + curH + 0.105, 0]}>
                <boxGeometry args={[0.64, 0.036, 1.14]} />
                <meshStandardMaterial
                  color="#D9FFF0"
                  emissive={SITE_PALETTE.logoEmerald}
                  emissiveIntensity={1.45}
                  toneMapped={false}
                />
              </mesh>
            )}
          </group>
        );
      })}

      {/* Elevated SSB +45,1 % crest badge */}
      {badgePop > 0.02 && (
        <group position={[2.6, y10Crest + 0.62, 0.95]} scale={badgePop}>
          <mesh castShadow>
            <boxGeometry args={[3.05, 1.0, 0.12]} />
            <meshStandardMaterial color={SITE_PALETTE.logoEmerald} roughness={0.35} metalness={0.2} />
          </mesh>
          <mesh position={[0, 0, 0.072]}>
            <planeGeometry args={[2.88, 0.88]} />
            <meshStandardMaterial map={tex.ssbCrestBadge} roughness={0.96} metalness={0} />
          </mesh>
        </group>
      )}

      {badgePop > 0.1 && (
        <BrassDeltaBracket
          position={[4.78, y1Crest, 0.35]}
          height={Math.max(0.2, (y10Crest - y1Crest) * badgePop)}
          tickDirection="left"
        />
      )}

      <LecternPlaque
        position={[-2.35, 1.24, 2.32]}
        width={2.6}
        texture={tex.plaque10YrStart}
        frameColor={SITE_PALETTE.pineDeep}
      />
      <LecternPlaque
        position={[2.35, 1.24, 2.32]}
        width={2.6}
        texture={tex.plaque10YrNow}
        frameColor={SITE_PALETTE.logoEmerald}
      />
    </group>
  );
};

/**
 * SCENE 5 — LANDSSNIT VS. DIN BOLIG:
 * Left: Generic national average pedestal (muted pine FlutedColumn + neutral BorettslagBuilding).
 * Center: Brushed-brass & terracotta `≠` divider glyph.
 * Right: Elevated emerald FlutedColumn + oak/brass platform + warm-lit hero NorwegianHouse + NordicBirch
 * swept by a precision brass & emerald valuation scan ring.
 */
export const Scene5AverageVsYourHome3D: React.FC<{
  visible: boolean;
  localFrame: number;
  frame: number;
}> = ({ visible, localFrame, frame }) => {
  const tex = useMemo(() => getSnittbolig09Textures(), []);
  const taxTex = useMemo(() => getTaxEditorialTextures(), []);

  if (!visible) return null;

  const rightRise = interpolate(localFrame, [90, 150], [0, 1], {
    easing: POWER4_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const glyphPop = interpolate(localFrame, [55, 85], [0, 1], {
    easing: POWER4_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const scanActive = localFrame >= 150 && localFrame <= 250;
  const scanProgress = interpolate(localFrame, [150, 250], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const scanY = 2.95 + Math.sin(scanProgress * Math.PI) * 1.45;
  const sparkPeak = localFrame >= 205 && localFrame <= 228;

  return (
    <group>
      <BrassBackplane width={10.8} height={6.8} texture={tex.vsBackplane} />

      {/* Left: Generic National Average (4,86M) */}
      <group position={[-2.55, 0.48, 0.35]}>
        <ContactShadowPlane position={[0, 0.008, 0]} size={[3.6, 3.2]} opacity={0.76} />
        <FlutedColumn
          height={1.85}
          width={2.05}
          depth={1.78}
          color={SITE_PALETTE.pineDark}
          ribHighlightColor="#354942"
          glowColor={SITE_PALETTE.terracotta}
          glowActive={localFrame >= 68}
          includeBasePad={true}
        />
        <group position={[0, 0.25 + 1.85 + 0.28, 0]}>
          <BorettslagBuilding position={[0, 0, 0]} scale={0.46} seed={905} />
        </group>
        <LecternPlaque
          position={[0, 0.76, 2.02]}
          width={2.9}
          texture={tex.plaqueGenericAvg}
          frameColor={SITE_PALETTE.terracotta}
        />
      </group>

      {/* Center: Crisp 3D architectural ≠ glyph */}
      {glyphPop > 0.02 && (
        <group position={[0, 2.55, 0.55]} scale={glyphPop}>
          <mesh position={[0, 0.16, 0]} castShadow>
            <boxGeometry args={[0.72, 0.11, 0.12]} />
            <meshStandardMaterial color={BRASS_COLOR} roughness={0.22} metalness={0.92} />
          </mesh>
          <mesh position={[0, -0.16, 0]} castShadow>
            <boxGeometry args={[0.72, 0.11, 0.12]} />
            <meshStandardMaterial color={BRASS_COLOR} roughness={0.22} metalness={0.92} />
          </mesh>
          <mesh rotation={[0, 0, -0.62]} castShadow>
            <boxGeometry args={[0.88, 0.12, 0.14]} />
            <meshStandardMaterial
              color={SITE_PALETTE.terracotta}
              emissive={SITE_PALETTE.terracotta}
              emissiveIntensity={0.45}
              roughness={0.3}
            />
          </mesh>
        </group>
      )}

      {/* Right: Your Individual Home ("Akkurat din bolig") */}
      <group position={[2.55, 0.48, 0.35]}>
        <ContactShadowPlane position={[0, 0.008, 0]} size={[3.6, 3.2]} opacity={0.78} />
        <FlutedColumn
          height={Math.max(0.24, 2.15 * rightRise)}
          width={2.05}
          depth={1.78}
          color={SITE_PALETTE.logoEmerald}
          ribHighlightColor="#209467"
          glowColor={SITE_PALETTE.logoEmerald}
          glowActive={rightRise > 0.72}
          includeBasePad={true}
        />
        <group position={[0, 0.25 + 2.15 * rightRise + 0.29, 0]} scale={Math.max(0.05, rightRise)}>
          <mesh position={[0, 0.06, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.46, 0.12, 1.98]} />
            <meshStandardMaterial map={taxTex.nordicOak.map} roughness={0.62} />
          </mesh>
          <mesh position={[0, 0.125, 0]}>
            <boxGeometry args={[2.52, 0.03, 2.04]} />
            <meshStandardMaterial color={BRASS_COLOR} roughness={0.22} metalness={0.92} />
          </mesh>
          <NorwegianHouse position={[-0.22, 0.14, 0.04]} scale={0.26} variant="hero" isHero windowGlow={0.55} />
          <NordicBirch position={[0.82, 0.14, 0.22]} scale={0.34} />
        </group>

        {/* Precision valuation scan caliper ring sweeping vertically over your home */}
        {scanActive && (
          <group position={[0, scanY, 0]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[1.38, 0.042, 12, 48]} />
              <meshStandardMaterial
                color="#D9FFF0"
                emissive={SITE_PALETTE.logoEmerald}
                emissiveIntensity={1.75}
                toneMapped={false}
              />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[1.46, 0.025, 10, 48]} />
              <meshStandardMaterial color={BRASS_COLOR} roughness={0.2} metalness={0.94} />
            </mesh>
          </group>
        )}

        <LaserSparksBurst
          origin={[0, 3.6, 0.8]}
          active={sparkPeak}
          frame={frame}
          color={SITE_PALETTE.logoEmerald}
          spreadX={2.2}
        />

        <LecternPlaque
          position={[0, 0.76, 2.02]}
          width={2.9}
          texture={tex.plaqueYourHome}
          frameColor={SITE_PALETTE.logoEmerald}
        />
      </group>
    </group>
  );
};

/**
 * SCENE 6 — 3 VALUE DRIVERS (BELIGGENHET, STANDARD, LOKAL ETTERSPØRSEL):
 * 3 sculpted architectural rule monoliths rising sequentially on exact VO word cues,
 * each crowned with a bespoke miniature brass/crystal emblem, locked together by an
 * elevated "± HUNDRETUSENER" unifying beam & crest badge at frame 224.
 */
export const Scene6ThreeValueDrivers3D: React.FC<{
  visible: boolean;
  localFrame: number;
}> = ({ visible, localFrame }) => {
  const tex = useMemo(() => getSnittbolig09Textures(), []);
  const pbr = useMemo(() => getKitPbrLibrary(), []);
  const miniHouseGeo = useMemo(() => getGabledBlockGeometry(0.72, 0.42, 0.78, 0.56, 0.02), []);

  if (!visible) return null;

  const drivers = [
    { x: -3.15, delay: 14, h: 2.55, color: SITE_PALETTE.pineDark, tex: tex.factorTablets[0] },
    { x: 0.0, delay: 76, h: 2.95, color: SITE_PALETTE.pineDeep, tex: tex.factorTablets[1] },
    { x: 3.15, delay: 116, h: 3.4, color: SITE_PALETTE.logoEmerald, tex: tex.factorTablets[2] },
  ];

  const archPop = interpolate(localFrame, [218, 244], [0, 1], {
    easing: POWER4_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <group>
      <BrassBackplane width={10.8} height={6.8} texture={tex.factorsBackplane} />

      {drivers.map((d, idx) => {
        const rise = interpolate(localFrame, [d.delay, d.delay + 24], [0, 1], {
          easing: POWER4_OUT,
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const curH = Math.max(0.24, d.h * rise);
        const crestTopY = 0.12 + curH + 0.14;
        const settled = rise > 0.82;

        return (
          <group key={idx} position={[d.x, 0.48, 0.35]}>
            <ContactShadowPlane position={[0, 0.008, 0]} size={[2.9, 2.4]} opacity={0.76} />
            {/* Dark bronze base shoe */}
            <mesh position={[0, 0.06, 0]} castShadow receiveShadow>
              <boxGeometry args={[2.32, 0.12, 1.72]} />
              <meshStandardMaterial color={DARK_BRONZE} roughness={0.38} metalness={0.68} />
            </mesh>
            {/* Matte architectural monolith body */}
            <mesh position={[0, 0.12 + curH / 2, 0]} castShadow receiveShadow>
              <boxGeometry args={[2.14, curH, 1.54]} />
              <meshStandardMaterial
                color={d.color}
                map={pbr.matteLacquer.map}
                normalMap={pbr.matteLacquer.normalMap}
                normalScale={NS_LACQUER}
                roughness={0.54}
                metalness={0.08}
              />
            </mesh>
            {/* Brass crest cap */}
            <mesh position={[0, 0.12 + curH + 0.07, 0]} castShadow>
              <boxGeometry args={[2.28, 0.14, 1.68]} />
              <meshPhysicalMaterial
                color={BRASS_HIGHLIGHT}
                map={pbr.brushedBrass.map}
                roughnessMap={pbr.brushedBrass.roughnessMap}
                roughness={0.86}
                metalness={0.94}
                clearcoat={0.28}
              />
            </mesh>
            {/* Subtle glowing top strip */}
            <mesh position={[0, 0.12 + curH + 0.16, 0]}>
              <boxGeometry args={[2.12, 0.04, 1.54]} />
              <meshStandardMaterial
                color="#FFF7D4"
                emissive={d.color}
                emissiveIntensity={settled ? 1.35 : 0.2}
                toneMapped={false}
              />
            </mesh>
            {/* Front archival tablet */}
            <mesh position={[0, 0.12 + Math.max(0.55, curH - 0.85), 0.785]}>
              <planeGeometry args={[1.86, 1.3]} />
              <meshStandardMaterial map={d.tex} roughness={0.96} metalness={0} />
            </mesh>

            {/* Bespoke miniature brass/crystal crown emblem per driver */}
            <group position={[0, crestTopY + 0.05, 0]} scale={Math.max(0.02, rise)}>
              {idx === 0 && (
                /* 1. Beliggenhet: Brushed-brass compass rose + directional pin */
                <group>
                  <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.04, 0]} castShadow>
                    <torusGeometry args={[0.42, 0.045, 12, 36]} />
                    <meshStandardMaterial color={BRASS_COLOR} roughness={0.22} metalness={0.94} />
                  </mesh>
                  <mesh position={[0, 0.04, 0]} rotation={[0, Math.PI / 4, 0]}>
                    <boxGeometry args={[0.68, 0.05, 0.11]} />
                    <meshStandardMaterial color={BRASS_HIGHLIGHT} roughness={0.2} metalness={0.95} />
                  </mesh>
                  <mesh position={[0, 0.34, 0]} castShadow>
                    <coneGeometry args={[0.16, 0.48, 16]} />
                    <meshStandardMaterial color={SITE_PALETTE.logoEmerald} roughness={0.28} metalness={0.3} />
                  </mesh>
                  <mesh position={[0, 0.62, 0]}>
                    <sphereGeometry args={[0.12, 16, 12]} />
                    <meshStandardMaterial color={BRASS_HIGHLIGHT} roughness={0.18} metalness={0.95} />
                  </mesh>
                </group>
              )}

              {idx === 1 && (
                /* 2. Standard: Frosted-crystal gabled house prism + brass roof trim */
                <group position={[0, 0.02, 0]}>
                  <mesh geometry={miniHouseGeo} castShadow>
                    <meshPhysicalMaterial
                      color="#EFF4EE"
                      roughness={0.26}
                      metalness={0.05}
                      transmission={0.55}
                      thickness={0.4}
                      ior={1.48}
                    />
                  </mesh>
                  <mesh position={[0, 0.8, 0]} castShadow>
                    <boxGeometry args={[0.1, 0.06, 0.62]} />
                    <meshStandardMaterial color={BRASS_COLOR} roughness={0.2} metalness={0.94} />
                  </mesh>
                </group>
              )}

              {idx === 2 && (
                /* 3. Lokal etterspørsel: 3 ascending brushed-brass demand bars with emerald tips */
                <group>
                  {[
                    { bx: -0.26, bh: 0.36 },
                    { bx: 0.0, bh: 0.56 },
                    { bx: 0.26, bh: 0.78 },
                  ].map((b, bi) => (
                    <group key={bi} position={[b.bx, 0, 0]}>
                      <mesh position={[0, b.bh / 2, 0]} castShadow>
                        <boxGeometry args={[0.18, b.bh, 0.22]} />
                        <meshStandardMaterial color={BRASS_COLOR} roughness={0.22} metalness={0.94} />
                      </mesh>
                      <mesh position={[0, b.bh + 0.035, 0]}>
                        <boxGeometry args={[0.2, 0.05, 0.24]} />
                        <meshStandardMaterial
                          color="#D9FFF0"
                          emissive={SITE_PALETTE.logoEmerald}
                          emissiveIntensity={1.5}
                          toneMapped={false}
                        />
                      </mesh>
                    </group>
                  ))}
                </group>
              )}
            </group>
          </group>
        );
      })}

      {/* Unifying brushed-brass arch beam & "± HUNDRETUSENER" badge locking at frame 224 */}
      {archPop > 0.02 && (
        <group position={[0, 5.18, 0.55]} scale={archPop}>
          <mesh position={[0, -0.34, -0.2]} castShadow>
            <boxGeometry args={[6.9, 0.1, 0.16]} />
            <meshStandardMaterial color={BRASS_COLOR} roughness={0.2} metalness={0.94} />
          </mesh>
          <mesh castShadow>
            <boxGeometry args={[3.45, 1.06, 0.14]} />
            <meshStandardMaterial color={SITE_PALETTE.logoEmerald} roughness={0.34} metalness={0.2} />
          </mesh>
          <mesh position={[0, 0, 0.082]}>
            <planeGeometry args={[3.28, 0.92]} />
            <meshStandardMaterial map={tex.factorsCrestBadge} roughness={0.96} metalness={0} />
          </mesh>
        </group>
      )}

      <LecternPlaque
        position={[0, 1.24, 2.38]}
        width={3.4}
        texture={tex.plaqueFactors}
        frameColor={SITE_PALETTE.logoEmerald}
      />
    </group>
  );
};
