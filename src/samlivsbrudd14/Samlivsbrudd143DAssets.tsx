import React, { useMemo } from "react";
import { interpolate } from "remotion";
import {
  BrassBackplane,
  BrassDeltaBracket,
  BrassKeyOnTray,
  BRASS_COLOR,
  ContactShadowPlane,
  DARK_BRONZE,
  DossierEaselAndStamp,
  FlutedColumn,
  getStudioTextures,
  getTaxEditorialTextures,
  GlassHousePaperweight,
  LaserSparksBurst,
  LecternPlaque,
  MiniFenceRow,
  NordicBirch,
  NorwegianHouse,
  OakGalleryTable,
  POWER4_OUT,
  ScandinavianPine,
  SITE_PALETTE,
  StylizedNordicCar,
} from "../kit";
import { getSamlivsbrudd14Textures } from "./samlivsbrudd14Textures";

/**
 * SCENE 1 — HOOK:
 * Museum-grade landscaped Norwegian architectural estate (granite retaining border,
 * gravel driveway + EV car, flagstone pavers, white picket fence, birch + spruce trees)
 * divided cleanly along its 50/50 brass property seam before sweeping emerald on buyout,
 * paired with BrassKeyOnTray ("50 → 100 % UTKJØPSSUM") dropping onto the oak/velvet tray.
 */
export const Scene1SplitHome3D: React.FC<{
  visible: boolean;
  localFrame: number;
  keyDropSpring: number;
}> = ({ visible, localFrame, keyDropSpring }) => {
  const studioTex = useMemo(() => getStudioTextures(), []);
  const taxTex = useMemo(() => getTaxEditorialTextures(), []);
  const tex = useMemo(() => getSamlivsbrudd14Textures(), []);

  if (!visible) return null;

  const seamDraw = interpolate(localFrame, [24, 52], [0, 1], {
    easing: POWER4_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const buyout = interpolate(localFrame, [104, 168], [0, 1], {
    easing: POWER4_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const PLOT_HW = 3.25;
  const PLOT_HD = 3.65;
  const EDGE_Y = 0.1;

  return (
    <group>
      <ContactShadowPlane position={[-1.25, 0.488, -0.35]} size={[7.2, 8.0]} opacity={0.8} />
      <group position={[-1.25, 0.55, -0.35]}>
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

        {/* Crushed Gravel Driveway + Modern Nordic EV Car (clear of house left wall) */}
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
        <MiniFenceRow position={[1.95, 0.07, 3.42]} length={2.25} />
        <MiniFenceRow position={[-PLOT_HW + 0.08, 0.07, -0.4]} length={6.2} rotationY={Math.PI / 2} />

        {/* Joint Norwegian Family House */}
        <NorwegianHouse
          position={[0.62, 0.08, -0.55]}
          rotation={[0, 0.12, 0]}
          scale={0.44}
          variant="hero"
          isHero
          windowGlow={0.42}
        />

        {/* Multi-Species Nordic Landscaping */}
        <ScandinavianPine position={[-2.45, 0.08, -2.5]} scale={0.62} rotationY={0.4} shade={0.3} />
        <NordicBirch position={[2.6, 0.08, -2.45]} scale={0.62} />
        <ScandinavianPine position={[2.68, 0.08, -0.55]} scale={0.5} rotationY={1.8} shade={0.22} />

        {/* Brushed-brass perimeter frame around the plot (architectural property line) */}
        {[
          { p: [0, EDGE_Y, -PLOT_HD] as [number, number, number], s: [PLOT_HW * 2 + 0.12, 0.06, 0.06] as [number, number, number] },
          { p: [-PLOT_HW, EDGE_Y, 0] as [number, number, number], s: [0.06, 0.06, PLOT_HD * 2] as [number, number, number] },
          { p: [PLOT_HW, EDGE_Y, 0] as [number, number, number], s: [0.06, 0.06, PLOT_HD * 2] as [number, number, number] },
        ].map((r, i) => (
          <mesh key={i} position={r.p} scale={r.s}>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color={BRASS_COLOR} roughness={0.24} metalness={0.9} />
          </mesh>
        ))}

        {/* Front-edge ownership inlays: Part A (emerald) | Part B (terracotta -> bought out) */}
        {seamDraw > 0.01 && (
          <group position={[0, EDGE_Y + 0.02, PLOT_HD]}>
            <mesh position={[-PLOT_HW / 2, 0, 0]} scale={[PLOT_HW * seamDraw, 0.12, 0.34]} castShadow>
              <boxGeometry args={[1, 1, 1]} />
              <meshStandardMaterial color={SITE_PALETTE.logoEmerald} roughness={0.3} metalness={0.22} />
            </mesh>
            <mesh position={[PLOT_HW / 2, 0, 0]} scale={[PLOT_HW * seamDraw, 0.12, 0.34]} castShadow>
              <boxGeometry args={[1, 1, 1]} />
              <meshStandardMaterial color={SITE_PALETTE.terracotta} roughness={0.34} metalness={0.18} />
            </mesh>
            {buyout > 0.01 && (
              <mesh
                position={[(PLOT_HW * buyout) / 2, 0.012, 0]}
                scale={[PLOT_HW * buyout, 0.13, 0.36]}
              >
                <boxGeometry args={[1, 1, 1]} />
                <meshStandardMaterial color={SITE_PALETTE.logoEmerald} roughness={0.3} metalness={0.22} />
              </mesh>
            )}
            <mesh position={[0, 0.075, 0]} scale={[PLOT_HW * 2 * seamDraw + 0.12, 0.03, 0.4]}>
              <boxGeometry args={[1, 1, 1]} />
              <meshStandardMaterial color={BRASS_COLOR} roughness={0.22} metalness={0.92} />
            </mesh>
          </group>
        )}

        {/* Low glowing brass 50/50 seam line across the lawn + end posts (fades after buyout) */}
        {seamDraw > 0.01 && buyout < 0.99 && (
          <group>
            <mesh
              position={[0, EDGE_Y, PLOT_HD - PLOT_HD * seamDraw]}
              scale={[0.07, 0.035, PLOT_HD * 2 * seamDraw]}
            >
              <boxGeometry args={[1, 1, 1]} />
              <meshStandardMaterial
                color="#FFF7D4"
                emissive={BRASS_COLOR}
                emissiveIntensity={1.4 * (1 - buyout)}
                toneMapped={false}
                transparent
                opacity={1 - buyout}
              />
            </mesh>
            {[PLOT_HD, -PLOT_HD].map((z, i) => (
              <group key={i} position={[0, EDGE_Y, z]} scale={[1, Math.max(0.01, seamDraw * (1 - buyout)), 1]}>
                <mesh position={[0, 0.32, 0]} castShadow>
                  <cylinderGeometry args={[0.07, 0.09, 0.64, 16]} />
                  <meshStandardMaterial color={BRASS_COLOR} roughness={0.2} metalness={0.94} />
                </mesh>
                <mesh position={[0, 0.68, 0]}>
                  <sphereGeometry args={[0.1, 16, 12]} />
                  <meshStandardMaterial
                    color="#FFF7D4"
                    emissive={BRASS_COLOR}
                    emissiveIntensity={1.3}
                    toneMapped={false}
                  />
                </mesh>
              </group>
            ))}
          </group>
        )}
      </group>

      {/* Scaled cleanly at 0.86 so right edge stays well inside 9:16 safe margin */}
      <group position={[2.35, 0.56, 2.35]} scale={0.86}>
        <BrassKeyOnTray
          position={[0, 0, 0]}
          rotation={[0, -0.32, 0]}
          dropSpring={keyDropSpring}
          tagTexture={tex.keyTag}
        />
      </group>

      <LecternPlaque
        position={[-1.25, 1.24, 3.82]}
        texture={tex.plaqueHook}
        frameColor={SITE_PALETTE.logoEmerald}
      />
    </group>
  );
};

/**
 * SCENE 2 — FORMELEN SOM HINDRER DYRE FEIL:
 * 4 sequential architectural formula monoliths (1. Verdi, 2. −Gjeld, 3. −Salg, 4. 0 kr Avgift)
 * with brass pedestals, glowing top strips, and 3D arithmetic operators (−, −, =).
 */
export const Scene2Formula3D: React.FC<{
  visible: boolean;
  localFrame: number;
}> = ({ visible, localFrame }) => {
  const tex = useMemo(() => getSamlivsbrudd14Textures(), []);

  if (!visible) return null;

  const steps = [
    { x: -3.54, delay: 18, h: 2.3, color: SITE_PALETTE.logoEmerald, tex: tex.ruleTablets[0] },
    { x: -1.18, delay: 44, h: 2.7, color: SITE_PALETTE.pineDeep, tex: tex.ruleTablets[1] },
    { x: 1.18, delay: 70, h: 3.1, color: SITE_PALETTE.terracotta, tex: tex.ruleTablets[2] },
    { x: 3.54, delay: 96, h: 3.5, color: SITE_PALETTE.logoEmerald, tex: tex.ruleTablets[3] },
  ];
  const operators = [
    { x: -2.36, delay: 44, color: SITE_PALETTE.pineDeep },
    { x: 0.0, delay: 70, color: SITE_PALETTE.terracotta },
    { x: 2.36, delay: 96, color: SITE_PALETTE.logoEmerald },
  ];

  return (
    <group>
      <BrassBackplane width={10.8} height={6.8} texture={tex.formulaBackplane} />
      {steps.map((s, idx) => {
        const rise = interpolate(localFrame, [s.delay, s.delay + 20], [0, 1], {
          easing: POWER4_OUT,
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const curH = Math.max(0.22, s.h * rise);
        const settled = rise > 0.85;
        return (
          <group key={idx} position={[s.x, 0.48, 0.35]}>
            <ContactShadowPlane position={[0, 0.008, 0]} size={[2.55, 2.35]} opacity={0.74} />
            {/* Dark bronze base shoe */}
            <mesh position={[0, 0.06, 0]} castShadow receiveShadow>
              <boxGeometry args={[2.06, 0.12, 1.66]} />
              <meshStandardMaterial color={DARK_BRONZE} roughness={0.38} metalness={0.65} />
            </mesh>
            <mesh position={[0, 0.12 + curH / 2, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.88, curH, 1.48]} />
              <meshStandardMaterial color={s.color} roughness={0.36} metalness={0.16} />
            </mesh>
            {/* Brass crest cap + subtle glowing accent strip */}
            <mesh position={[0, 0.12 + curH + 0.07, 0]} castShadow>
              <boxGeometry args={[2.02, 0.14, 1.62]} />
              <meshStandardMaterial color={BRASS_COLOR} roughness={0.22} metalness={0.92} />
            </mesh>
            <mesh position={[0, 0.12 + curH + 0.16, 0]}>
              <boxGeometry args={[1.9, 0.04, 1.5]} />
              <meshStandardMaterial
                color="#FFF7D4"
                emissive={s.color}
                emissiveIntensity={settled ? 1.35 : 0.2}
                toneMapped={false}
              />
            </mesh>
            <mesh position={[0, 0.12 + Math.min(curH * 0.56, 1.2), 0.752]}>
              <planeGeometry args={[1.64, 1.15]} />
              <meshStandardMaterial map={s.tex} roughness={0.96} metalness={0} />
            </mesh>
          </group>
        );
      })}
      {operators.map((op, idx) => {
        const pop = interpolate(localFrame, [op.delay + 4, op.delay + 16], [0, 1], {
          easing: POWER4_OUT,
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        if (pop <= 0.01) return null;
        const isEquals = idx === 2;
        return (
          <group key={`op-${idx}`} position={[op.x, 1.28, 1.25]} scale={pop}>
            <mesh position={[0, isEquals ? 0.09 : 0, 0]} castShadow>
              <boxGeometry args={[0.34, 0.09, 0.09]} />
              <meshStandardMaterial color={op.color} roughness={0.3} metalness={0.3} />
            </mesh>
            {isEquals && (
              <mesh position={[0, -0.09, 0]} castShadow>
                <boxGeometry args={[0.34, 0.09, 0.09]} />
                <meshStandardMaterial color={op.color} roughness={0.3} metalness={0.3} />
              </mesh>
            )}
          </group>
        );
      })}
      <LecternPlaque
        position={[0, 1.24, 2.55]}
        texture={tex.plaqueFormula}
        frameColor={SITE_PALETTE.pineDeep}
      />
    </group>
  );
};

/**
 * SCENE 3 — STEG 1: 2–3 UAVHENGIGE VERDIVURDERINGER → GJENNOMSNITT SOM MARKEDSVERDI:
 * 3 FlutedColumn appraisal towers (5,85M · 6,00M · 6,15M) inside 9:16 safe bounds,
 * capped by a sweeping brushed-brass averaging datum line & elevated "SNITT = 6 000 000 KR" badge.
 */
export const Scene3Valuations3D: React.FC<{
  visible: boolean;
  localFrame: number;
}> = ({ visible, localFrame }) => {
  const tex = useMemo(() => getSamlivsbrudd14Textures(), []);

  if (!visible) return null;

  const towers = [
    { x: -3.1, delay: 68, targetH: 3.25, isAvg: false, plaque: tex.plaqueTakst1 },
    { x: 0.0, delay: 112, targetH: 3.6, isAvg: true, plaque: tex.plaqueTakst2 },
    { x: 3.1, delay: 156, targetH: 3.95, isAvg: false, plaque: tex.plaqueTakst3 },
  ];

  const crestY = (h: number) => 0.48 + 0.25 + h + 0.2775;
  const DATUM_Y = crestY(3.6) + 0.05;
  const DATUM_Z = 0.35 + 1.25;

  const beamT = interpolate(localFrame, [245, 300], [0, 1], {
    easing: POWER4_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const avgLocked = localFrame >= 300;
  const devT = interpolate(localFrame, [300, 322], [0, 1], {
    easing: POWER4_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const badgePop = interpolate(localFrame, [302, 322], [0, 1], {
    easing: POWER4_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <group>
      <BrassBackplane width={10.8} height={6.8} texture={tex.valuationsBackplane} />

      {towers.map((tw, idx) => {
        const rise = interpolate(localFrame, [tw.delay, tw.delay + 28], [0, 1], {
          easing: POWER4_OUT,
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const h = Math.max(0.24, tw.targetH * rise);
        const emerald = tw.isAvg && avgLocked;
        return (
          <group key={idx} position={[tw.x, 0.48, 0.35]}>
            <ContactShadowPlane position={[0, 0.008, 0]} size={[2.75, 2.55]} opacity={0.76} />
            <FlutedColumn
              height={h}
              width={1.6}
              depth={1.42}
              color={emerald ? SITE_PALETTE.logoEmerald : tw.isAvg ? SITE_PALETTE.pineDeep : SITE_PALETTE.pineDark}
              ribHighlightColor={emerald ? "#209467" : tw.isAvg ? "#728980" : "#354942"}
              glowColor={emerald ? SITE_PALETTE.logoEmerald : BRASS_COLOR}
              glowActive={rise > 0.8}
              includeBasePad={true}
            />
            <LecternPlaque
              position={[0, 0.76, 1.92]}
              width={2.25}
              height={0.92}
              texture={tw.plaque}
              frameColor={emerald ? SITE_PALETTE.logoEmerald : SITE_PALETTE.pineDeep}
            />
          </group>
        );
      })}

      {/* Emerald-glass & brass averaging datum line sweeping left -> right at the 6,00M crest */}
      {beamT > 0.02 && (
        <group position={[0, DATUM_Y, DATUM_Z]}>
          <mesh position={[-4.25 + 4.25 * beamT, -0.06, 0]} scale={[8.5 * beamT, 0.06, 0.1]}>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color={BRASS_COLOR} roughness={0.2} metalness={0.94} />
          </mesh>
          <mesh position={[-4.25 + 4.25 * beamT, 0, 0]} scale={[8.5 * beamT, 0.055, 0.07]}>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial
              color="#D9FFF0"
              emissive={SITE_PALETTE.logoEmerald}
              emissiveIntensity={avgLocked ? 1.7 : 0.9}
              toneMapped={false}
            />
          </mesh>
          {[-4.25, -4.25 + 8.5 * beamT].map((x, i) => (
            <mesh key={i} position={[x, -0.03, 0]}>
              <boxGeometry args={[0.07, 0.3, 0.14]} />
              <meshStandardMaterial color={BRASS_COLOR} roughness={0.2} metalness={0.94} />
            </mesh>
          ))}
        </group>
      )}

      {/* Deviation ticks: −150 000 kr (left, below datum) and +150 000 kr (right, above datum) */}
      {devT > 0.01 &&
        [
          { x: -3.1, top: DATUM_Y, bottom: crestY(3.25) },
          { x: 3.1, top: crestY(3.95), bottom: DATUM_Y },
        ].map((d, i) => {
          const len = (d.top - d.bottom) * devT;
          return (
            <mesh key={i} position={[d.x + 0.92, d.bottom + len / 2, DATUM_Z]}>
              <boxGeometry args={[0.05, Math.max(0.01, len), 0.05]} />
              <meshStandardMaterial
                color={SITE_PALETTE.terracottaLight}
                emissive={SITE_PALETTE.terracotta}
                emissiveIntensity={0.95}
                toneMapped={false}
              />
            </mesh>
          );
        })}

      {/* Floating architectural average readout badge above middle tower once datum locks */}
      {badgePop > 0.02 && (
        <group position={[0, DATUM_Y + 0.62, DATUM_Z + 0.15]} scale={badgePop}>
          <mesh castShadow>
            <boxGeometry args={[3.2, 1.06, 0.12]} />
            <meshStandardMaterial color={SITE_PALETTE.logoEmerald} roughness={0.35} metalness={0.2} />
          </mesh>
          <mesh position={[0, 0, 0.072]}>
            <planeGeometry args={[3.04, 0.92]} />
            <meshStandardMaterial map={tex.snittBeamBadge} roughness={0.96} metalness={0} />
          </mesh>
        </group>
      )}

      {avgLocked && (
        <BrassDeltaBracket position={[4.65, 0.73, 0.35]} height={crestY(3.6) - 0.73} tickDirection="left" />
      )}
    </group>
  );
};

/**
 * SCENE 4 — STEG 2: TREKK FRA FELLES GJELD OG BOLIGLÅN:
 * Left 6,00M stack is sliced horizontally by terracotta laser; 4-tier 3,40M mortgage bullion
 * lifts away cleanly, leaving the 2,60M bruto egenkapital base + oak-mounted NorwegianHouse on right.
 */
export const Scene4DebtDeduction3D: React.FC<{
  visible: boolean;
  localFrame: number;
  frame: number;
}> = ({ visible, localFrame, frame }) => {
  const tex = useMemo(() => getSamlivsbrudd14Textures(), []);
  const taxTex = useMemo(() => getTaxEditorialTextures(), []);

  if (!visible) return null;

  const sliceT = interpolate(localFrame, [34, 114], [0, 1], {
    easing: POWER4_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const laserActive = localFrame >= 28 && localFrame <= 96;
  const eqRise = interpolate(localFrame, [76, 130], [0, 1], {
    easing: POWER4_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <group>
      <BrassBackplane width={10.8} height={6.8} texture={tex.debtBackplane} />

      {/* Left: 6,00M Stack sliced at 2,60M -> 4-tier −3,40M Felles Boliglån lifts off */}
      <group position={[-2.4, 0.48, 0.35]}>
        <ContactShadowPlane position={[0, 0.008, 0]} size={[3.7, 3.3]} opacity={0.78} />

        {/* Base 2,60M Equity Core */}
        <FlutedColumn
          height={2.15}
          width={2.02}
          depth={1.74}
          color={SITE_PALETTE.logoEmerald}
          ribHighlightColor="#209467"
          glowColor={SITE_PALETTE.logoEmerald}
          glowActive={true}
          includeBasePad={true}
        />

        {/* Upper 3,40M Multi-Module Mortgage Debt Vault peeling away */}
        <group
          position={[-sliceT * 1.05, 2.75 + sliceT * 1.12, 0]}
          rotation={[0, 0, sliceT * 0.13]}
        >
          {[0, 1, 2, 3].map((bi) => (
            <group key={bi} position={[0, 0.33 + bi * 0.66, 0]}>
              <mesh castShadow receiveShadow>
                <boxGeometry args={[2.22, 0.56, 1.88]} />
                <meshStandardMaterial
                  color={bi % 2 === 0 ? SITE_PALETTE.terracotta : SITE_PALETTE.terracottaLight}
                  roughness={0.34}
                  metalness={0.18}
                />
              </mesh>
              <mesh position={[0, 0.3, 0]}>
                <boxGeometry args={[2.3, 0.06, 1.96]} />
                <meshStandardMaterial color={bi === 3 ? BRASS_COLOR : DARK_BRONZE} roughness={0.28} metalness={0.85} />
              </mesh>
            </group>
          ))}
          {/* 4 vertical bronze corner mullions binding the debt vault */}
          {[
            [-1.08, -0.9],
            [1.08, -0.9],
            [-1.08, 0.9],
            [1.08, 0.9],
          ].map(([mx, mz], mi) => (
            <mesh key={mi} position={[mx, 1.32, mz]} castShadow>
              <boxGeometry args={[0.09, 2.66, 0.09]} />
              <meshStandardMaterial color={DARK_BRONZE} roughness={0.32} metalness={0.82} />
            </mesh>
          ))}
        </group>

        {laserActive && (
          <>
            <mesh position={[0, 2.72, 0]} scale={[3.7, 0.07, 2.8]}>
              <boxGeometry args={[1, 1, 1]} />
              <meshStandardMaterial
                color="#FFF1F0"
                emissive={SITE_PALETTE.terracotta}
                emissiveIntensity={2.8}
                toneMapped={false}
              />
            </mesh>
            <LaserSparksBurst
              origin={[0, 2.72, 0.85]}
              active={true}
              frame={frame}
              color={SITE_PALETTE.terracotta}
              spreadX={2.6}
            />
          </>
        )}

        <LecternPlaque
          position={[0, 0.76, 2.02]}
          width={2.95}
          texture={tex.plaqueDebt}
          frameColor={SITE_PALETTE.terracotta}
        />
      </group>

      {/* Right: Clean 2,60M Brutto Egenkapital Result + Oak-Mounted Miniature Home */}
      <group position={[2.45, 0.48, 0.35]}>
        <ContactShadowPlane position={[0, 0.008, 0]} size={[3.7, 3.3]} opacity={0.78} />
        <FlutedColumn
          height={Math.max(0.24, 2.15 * eqRise)}
          width={2.02}
          depth={1.74}
          color={SITE_PALETTE.logoEmerald}
          ribHighlightColor="#209467"
          glowColor={SITE_PALETTE.logoEmerald}
          glowActive={eqRise > 0.7}
          includeBasePad={true}
        />
        {/* Grounded Nordic oak & brass saddle atop crest cap (y = 0.25 + 2.15*eqRise + 0.28) */}
        <group position={[0, 0.25 + 2.15 * eqRise + 0.3, 0]} scale={Math.max(0.05, eqRise)}>
          <mesh position={[0, 0.06, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.18, 0.12, 1.88]} />
            <meshStandardMaterial map={taxTex.nordicOak.map} roughness={0.62} />
          </mesh>
          <mesh position={[0, 0.125, 0]}>
            <boxGeometry args={[2.24, 0.03, 1.94]} />
            <meshStandardMaterial color={BRASS_COLOR} roughness={0.22} metalness={0.92} />
          </mesh>
          <NorwegianHouse position={[0, 0.14, 0]} scale={0.26} variant="hero" windowGlow={0.4} />
        </group>
        <BrassDeltaBracket position={[1.62, 0.25, 0]} height={2.15} tickDirection="left" />
        <LecternPlaque
          position={[0, 0.76, 2.02]}
          width={2.95}
          texture={tex.plaqueBruttoEk}
          frameColor={SITE_PALETTE.logoEmerald}
        />
      </group>
    </group>
  );
};

/**
 * SCENE 5 — STEG 3: FIKTIVE SALGSKOSTNADER & 50/50 FORDELING (1 230 000 KR):
 * Beat 1 (0..220f): Forgotten selling cost stack hovers ominously on left fluted pine block.
 * Beat 2 (245..450f): 3 labeled terracotta cost slabs (Megler, Foto, Oppgjør) are laser-sliced
 * sequentially with sparks, and 2 equal 50/50 columns capped by a brushed-brass balance yoke
 * rise on the right (1 230 000 kr each).
 */
export const Scene5SalgskostAndSplit3D: React.FC<{
  visible: boolean;
  localFrame: number;
  frame: number;
}> = ({ visible, localFrame, frame }) => {
  const tex = useMemo(() => getSamlivsbrudd14Textures(), []);
  const taxTex = useMemo(() => getTaxEditorialTextures(), []);

  if (!visible) return null;

  const sliceTriggers = [245, 295, 345];
  const anySlicing = localFrame >= 245 && localFrame <= 375;
  const activeLaserIdx = sliceTriggers.findIndex(
    (trig) => localFrame >= trig - 6 && localFrame <= trig + 18
  );
  const yokePop = interpolate(localFrame, [444, 468], [0, 1], {
    easing: POWER4_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <group>
      <BrassBackplane width={10.8} height={6.8} texture={tex.salgskostBackplane} />

      {/* Left: 2,60M Fluted Pine Equity Base + Oak Deck + 3 Labeled Peeling Sale Cost Slabs */}
      <group position={[-2.65, 0.48, 0.25]}>
        <ContactShadowPlane position={[0, 0.008, 0]} size={[3.6, 3.2]} opacity={0.78} />
        <FlutedColumn
          height={2.05}
          width={2.15}
          depth={1.85}
          color={SITE_PALETTE.pineDeep}
          ribHighlightColor="#728980"
          glowColor={BRASS_COLOR}
          glowActive={true}
          includeBasePad={true}
        />
        <mesh position={[0, 2.66, 0]} castShadow>
          <boxGeometry args={[2.75, 0.14, 2.15]} />
          <meshStandardMaterial map={taxTex.nordicOak.map} roughness={0.62} />
        </mesh>

        {sliceTriggers.map((trig, i) => {
          const peel = interpolate(localFrame, [trig, trig + 28], [0, 1], {
            easing: POWER4_OUT,
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          const yBase = 2.98 + i * 0.56;
          return (
            <group
              key={i}
              position={[-peel * 1.28, yBase + peel * 0.36, peel * 0.22]}
              rotation={[0, 0, peel * 0.17]}
              scale={1 - peel * 0.32}
            >
              <mesh castShadow>
                <boxGeometry args={[2.52, 0.44, 1.9]} />
                <meshStandardMaterial
                  color={SITE_PALETTE.terracotta}
                  roughness={0.34}
                  emissive={localFrame >= 95 && localFrame < trig ? SITE_PALETTE.terracotta : "#000000"}
                  emissiveIntensity={localFrame >= 95 && localFrame < trig ? 0.35 : 0}
                />
              </mesh>
              <mesh position={[0, 0.24, 0]}>
                <boxGeometry args={[2.6, 0.06, 1.98]} />
                <meshStandardMaterial color={DARK_BRONZE} roughness={0.32} metalness={0.72} />
              </mesh>
              {/* Engraved label plate on front of each cost slab */}
              <mesh position={[0, 0, 0.96]}>
                <planeGeometry args={[2.22, 0.36]} />
                <meshStandardMaterial map={tex.costSlabLabels[i]} roughness={0.96} metalness={0} />
              </mesh>
            </group>
          );
        })}

        {/* Active terracotta laser plane slicing the current slab */}
        {activeLaserIdx >= 0 && (
          <mesh position={[0, 2.74 + activeLaserIdx * 0.56, 0]} scale={[3.4, 0.06, 2.6]}>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial
              color="#FFF1F0"
              emissive={SITE_PALETTE.terracotta}
              emissiveIntensity={2.8}
              toneMapped={false}
            />
          </mesh>
        )}

        <LaserSparksBurst
          origin={[0, 3.05, 1.0]}
          active={anySlicing}
          frame={frame}
          color={SITE_PALETTE.terracotta}
          spreadX={2.4}
        />

        <LecternPlaque
          position={[0, 0.76, 2.05]}
          width={2.85}
          texture={tex.plaqueSalgskost}
          frameColor={SITE_PALETTE.terracotta}
        />
      </group>

      {/* Right: 2 Equal 50/50 Netto Pillars (1 230 000 kr Utkjøp vs 1 230 000 kr Eierandel) */}
      {[
        { x: 0.95, delay: 395, plaque: tex.plaqueShareUtkjop, color: SITE_PALETTE.logoEmerald, rib: "#209467" },
        { x: 3.35, delay: 425, plaque: tex.plaqueShareBeholder, color: SITE_PALETTE.pineDeep, rib: "#728980" },
      ].map((p, idx) => {
        const rise = interpolate(localFrame, [p.delay, p.delay + 28], [0, 1], {
          easing: POWER4_OUT,
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const h = Math.max(0.2, 3.05 * rise);
        return (
          <group key={idx} position={[p.x, 0.48, 0.25]}>
            <ContactShadowPlane position={[0, 0.008, 0]} size={[2.35, 2.35]} opacity={0.74} />
            <FlutedColumn
              height={h}
              width={1.52}
              depth={1.48}
              color={p.color}
              ribHighlightColor={p.rib}
              glowColor={SITE_PALETTE.logoEmerald}
              glowActive={rise > 0.75}
              includeBasePad={false}
            />
            <LecternPlaque
              position={[0, 0.76, 1.88]}
              width={2.05}
              height={0.92}
              texture={p.plaque}
              frameColor={p.color}
            />
          </group>
        );
      })}

      {/* Brushed-brass 50/50 balance yoke connecting both equal pillars at the crest */}
      {yokePop > 0.02 && (
        <group position={[2.15, 0.48 + 3.05 + 0.42, 0.25]} scale={[yokePop, 1, 1]}>
          <mesh castShadow>
            <boxGeometry args={[4.1, 0.14, 0.28]} />
            <meshStandardMaterial color={BRASS_COLOR} roughness={0.2} metalness={0.94} />
          </mesh>
          <mesh position={[0, 0.14, 0]}>
            <cylinderGeometry args={[0.16, 0.16, 0.14, 24]} />
            <meshStandardMaterial
              color="#D9FFF0"
              emissive={SITE_PALETTE.logoEmerald}
              emissiveIntensity={1.45}
              toneMapped={false}
            />
          </mesh>
        </group>
      )}
    </group>
  );
};

/**
 * SCENE 6 — STEG 4: DOKUMENTAVGIFT-FRITAK FOR EKTEFELLER & SAMBOERE:
 * OakGalleryTable + GlassHousePaperweight + DossierEaselAndStamp plunging at frame 342.
 */
export const Scene6DokumentavgiftDossier3D: React.FC<{
  visible: boolean;
  localFrame: number;
}> = ({ visible, localFrame }) => {
  const tex = useMemo(() => getSamlivsbrudd14Textures(), []);

  if (!visible) return null;

  return (
    <group>
      <OakGalleryTable />
      <GlassHousePaperweight />
      <DossierEaselAndStamp
        localFrame={localFrame}
        stampHitFrame={342}
        dossierTexture={tex.dossierFace}
        sealTexture={tex.brassSeal}
        perimeterAccentColor={SITE_PALETTE.logoEmerald}
      />
    </group>
  );
};
