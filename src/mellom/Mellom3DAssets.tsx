import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { Easing, interpolate, spring } from "remotion";
import { RoundedBox } from "@react-three/drei";
import { SITE_PALETTE } from "../tax/taxTheme";
import { NorwegianHouse } from "../three/NorwegianHouse";
import { MONO_FONT, SANS_FONT, SERIF_FONT } from "../arvet/arvetFonts";

const EASE_OUT = Easing.bezier(0.16, 1, 0.3, 1);
const BRASS = "#C8A96E";
const PLINTH_TOP = 0.48;

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const prog = (localFrame: number, a: number, b: number) =>
  clamp01((localFrame - a) / Math.max(1, b - a));

interface LabelLine {
  text: string;
  px: number;
  weight: number;
  color: string;
  font: "sans" | "serif" | "mono";
  spacing?: number;
}

function makeLabelCanvas(
  lines: LabelLine[],
  w: number,
  h: number,
  bg: string,
  border: string
): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = border;
  ctx.lineWidth = Math.max(4, w * 0.012);
  ctx.strokeRect(ctx.lineWidth / 2, ctx.lineWidth / 2, w - ctx.lineWidth, h - ctx.lineWidth);
  const totalH = lines.reduce((s, l) => s + l.px * 1.25, 0);
  let y = (h - totalH) / 2;
  ctx.textAlign = "center";
  for (const l of lines) {
    const fam = l.font === "serif" ? SERIF_FONT : l.font === "mono" ? MONO_FONT : SANS_FONT;
    ctx.font = `${l.weight} ${l.px}px '${fam}', Georgia, Arial, sans-serif`;
    ctx.fillStyle = l.color;
    try {
      (ctx as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = `${l.spacing ?? 0}px`;
    } catch {
      /* letterSpacing unsupported — fine */
    }
    ctx.fillText(l.text, w / 2, y + l.px);
    y += l.px * 1.25;
  }
  return c;
}

const Plaque: React.FC<{
  lines: LabelLine[];
  worldW: number;
  worldH: number;
  canvasW?: number;
  canvasH?: number;
  bg?: string;
  border?: string;
  position: [number, number, number];
  rotation?: [number, number, number];
  opacity?: number;
  scale?: number;
}> = ({
  lines,
  worldW,
  worldH,
  canvasW = 640,
  canvasH = 200,
  bg = "#FFFFFF",
  border = SITE_PALETTE.pineDeep,
  position,
  rotation = [0, 0, 0],
  opacity = 1,
  scale = 1,
}) => {
  const textureKey = JSON.stringify({ lines, canvasW, canvasH, bg, border });
  const tex = useMemo(() => {
    const t = new THREE.CanvasTexture(makeLabelCanvas(lines, canvasW, canvasH, bg, border));
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 16;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.magFilter = THREE.LinearFilter;
    return t;
    // Content key prevents per-frame texture rebuilds while allowing state changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [textureKey]);
  useEffect(() => () => tex.dispose(), [tex]);
  return (
    <mesh position={position} rotation={rotation} scale={scale}>
      <planeGeometry args={[worldW, worldH]} />
      <meshBasicMaterial map={tex} transparent opacity={opacity} toneMapped={false} depthWrite={false} />
    </mesh>
  );
};

const MiniPine: React.FC<{ position: [number, number, number]; scale?: number }> = ({
  position,
  scale = 1,
}) => (
  <group position={position} scale={scale}>
    <mesh position={[0, 0.35, 0]} castShadow>
      <cylinderGeometry args={[0.07, 0.1, 0.7, 8]} />
      <meshStandardMaterial color="#6B5239" roughness={0.9} />
    </mesh>
    <mesh position={[0, 1.15, 0]} castShadow>
      <coneGeometry args={[0.72, 1.5, 12]} />
      <meshStandardMaterial color={SITE_PALETTE.pineDark} roughness={0.9} />
    </mesh>
    <mesh position={[0, 1.95, 0]} castShadow>
      <coneGeometry args={[0.5, 1.2, 12]} />
      <meshStandardMaterial color={SITE_PALETTE.pineDeep} roughness={0.9} />
    </mesh>
  </group>
);

export interface MellomScene3DProps {
  visible: boolean;
  localFrame: number;
  durationFrames: number;
  fps?: number;
  /** Slice of the master choreography to play on this screen, e.g. [0.28, 1]. */
  phase?: [number, number];
  /** Which half of a split beat this screen is (hides the other half's props). */
  part?: "a" | "b";
}

/** Maps a screen-local frame into the shared choreography timeline (so split screens continue each other). */
const phaseFrame = (
  localFrame: number,
  durationFrames: number,
  phase?: [number, number]
): number => {
  if (!phase) return localFrame;
  const p = Math.max(0, Math.min(1, localFrame / Math.max(1, durationFrames)));
  return (phase[0] + p * (phase[1] - phase[0])) * durationFrames;
};

/* ------------------------------------------------------------------ */
/* SCENE 1 — Hook: two homes linked by a brass & pine bridge           */
/* ------------------------------------------------------------------ */

export const MellomHookScene3D: React.FC<MellomScene3DProps> = ({
  visible,
  localFrame,
  durationFrames,
}) => {
  if (!visible) return null;
  const rise = interpolate(localFrame, [8, Math.max(9, Math.round(durationFrames * 0.45))], [0, 1], {
    easing: EASE_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const deckY = 0.95 + rise * 0.75;
  const labelP = prog(localFrame, 20, 60);

  return (
    <group>
      {/* Left: townhouse (old home to sell) */}
      <NorwegianHouse
        variant="slateBlue"
        position={[-3.15, PLINTH_TOP + 0.06, 0.25]}
        rotation={[0, 0.22, 0]}
        scale={0.44}
        windowGlow={0.9}
      />
      {/* Right: modern family house (new home to buy) */}
      <NorwegianHouse
        variant="pine"
        position={[3.25, PLINTH_TOP + 0.06, -0.35]}
        rotation={[0, -0.24, 0]}
        scale={0.48}
        windowGlow={1}
      />

      {/* Brushed-brass & deep-pine bridge linking the homes */}
      <group position={[0, deckY, 2.35]}>
        <RoundedBox args={[4.25, 0.16, 1.2]} radius={0.045} smoothness={4} castShadow receiveShadow>
          <meshPhysicalMaterial color={SITE_PALETTE.pineDark} metalness={0.25} roughness={0.5} clearcoat={0.35} />
        </RoundedBox>
        {/* Individually modelled oak/brass deck slats catch the softbox reflections */}
        {Array.from({ length: 13 }).map((_, i) => (
          <RoundedBox
            key={i}
            args={[0.25, 0.045, 1.04]}
            radius={0.012}
            smoothness={3}
            position={[-1.86 + i * 0.31, 0.1, 0]}
            castShadow
          >
            <meshPhysicalMaterial
              color={i % 3 === 1 ? "#A98557" : "#D8B878"}
              metalness={i % 3 === 1 ? 0.2 : 0.85}
              roughness={i % 3 === 1 ? 0.52 : 0.32}
              clearcoat={0.45}
            />
          </RoundedBox>
        ))}
        {/* Deep-pine edge beams and brass rails on both sides */}
        {[-0.62, 0.62].map((z) => (
          <group key={z}>
            <RoundedBox args={[4.25, 0.11, 0.12]} radius={0.025} smoothness={3} position={[0, 0.16, z]} castShadow>
              <meshStandardMaterial color={SITE_PALETTE.pineDark} roughness={0.58} />
            </RoundedBox>
            {[-1.95, -0.98, 0, 0.98, 1.95].map((x) => (
              <group key={x}>
                <RoundedBox args={[0.075, 0.58, 0.075]} radius={0.02} smoothness={3} position={[x, 0.43, z]} castShadow>
                  <meshPhysicalMaterial color="#D8B878" metalness={0.9} roughness={0.28} clearcoat={0.55} />
                </RoundedBox>
                <mesh position={[x, 0.74, z]} castShadow>
                  <sphereGeometry args={[0.075, 12, 8]} />
                  <meshPhysicalMaterial color="#E2C88F" metalness={0.9} roughness={0.24} />
                </mesh>
              </group>
            ))}
            <RoundedBox args={[4.25, 0.065, 0.065]} radius={0.022} smoothness={3} position={[0, 0.72, z]} castShadow>
              <meshPhysicalMaterial color="#D8B878" metalness={0.9} roughness={0.28} clearcoat={0.55} />
            </RoundedBox>
          </group>
        ))}
        <Plaque
          lines={[
            { text: "3 MND", px: 58, weight: 700, color: SITE_PALETTE.logoForest, font: "mono" },
            { text: "OVERLAPP", px: 30, weight: 700, color: SITE_PALETTE.pineDark, font: "mono", spacing: 3 },
          ]}
          worldW={1.35}
          worldH={0.52}
          canvasW={360}
          canvasH={150}
          bg="#FFF7D4"
          border="#C8A96E"
          position={[0, 0.38, 0.665]}
        />
      </group>
      {/* Pine bridge pillars with brass foot collars */}
      {[-1.1, 1.1].map((x) => (
        <group key={x}>
          <mesh position={[x, (PLINTH_TOP + deckY) / 2, 2.35]} castShadow receiveShadow>
            <cylinderGeometry args={[0.14, 0.18, Math.max(0.1, deckY - PLINTH_TOP), 16]} />
            <meshStandardMaterial color={SITE_PALETTE.pineDark} roughness={0.62} />
          </mesh>
          <mesh position={[x, PLINTH_TOP + 0.1, 2.35]} castShadow>
            <cylinderGeometry args={[0.22, 0.25, 0.2, 16]} />
            <meshPhysicalMaterial color="#D8B878" metalness={0.85} roughness={0.32} />
          </mesh>
        </group>
      ))}

      <Plaque
        lines={[{ text: "GAMMEL BOLIG", px: 54, weight: 700, color: SITE_PALETTE.pineDark, font: "mono", spacing: 4 }]}
        worldW={2.5}
        worldH={0.55}
        canvasW={512}
        canvasH={128}
        position={[-3.15, 0.95, 3.35]}
        rotation={[-0.12, 0.22, 0]}
        opacity={labelP}
        scale={0.6 + 0.4 * labelP}
      />
      <Plaque
        lines={[{ text: "NY BOLIG", px: 54, weight: 700, color: SITE_PALETTE.pineDark, font: "mono", spacing: 4 }]}
        worldW={2.5}
        worldH={0.55}
        canvasW={512}
        canvasH={128}
        position={[3.25, 0.95, 3.35]}
        rotation={[-0.12, -0.24, 0]}
        opacity={labelP}
        scale={0.6 + 0.4 * labelP}
      />

      <MiniPine position={[-5.55, PLINTH_TOP, -1.25]} scale={0.72} />
      <MiniPine position={[5.65, PLINTH_TOP, -1.55]} scale={0.82} />
      <MiniPine position={[-6.15, PLINTH_TOP, -3.1]} scale={0.58} />
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* SCENE 2 — Loan structure: brass cutting plane splits the home       */
/* ------------------------------------------------------------------ */

export const MellomStructureScene3D: React.FC<MellomScene3DProps> = ({
  visible,
  localFrame: rawFrame,
  durationFrames,
  phase,
}) => {
  if (!visible) return null;
  const localFrame = phaseFrame(rawFrame, durationFrames, phase);
  const sliceT = prog(localFrame, durationFrames * 0.3, durationFrames * 0.52);
  const sliceY = 6.3 - sliceT * (6.3 - 0.94);
  const sliceOpacity = sliceT < 0.98 ? 1 : Math.max(0, 1 - (sliceT - 0.98) * 40);
  const restP = prog(localFrame, durationFrames * 0.5, durationFrames * 0.62);
  const equityP = prog(localFrame, durationFrames * 0.62, durationFrames * 0.74);
  const priceP = prog(localFrame, 8, 44);

  return (
    <group>
      {/* Divided loan slabs under the home: pine restlån (42%) + oak-brass egenkapital (58%) */}
      <RoundedBox args={[5.8, 0.46, 4.3]} radius={0.055} smoothness={4} position={[0, PLINTH_TOP + 0.23, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={SITE_PALETTE.pineDark} roughness={0.62} />
      </RoundedBox>
      <RoundedBox args={[5.8, 0.64, 4.3]} radius={0.065} smoothness={4} position={[0, PLINTH_TOP + 0.46 + 0.32, 0]} castShadow receiveShadow>
        <meshPhysicalMaterial color="#B08D5F" metalness={0.42} roughness={0.4} clearcoat={0.4} />
      </RoundedBox>
      {/* Persistent brass kerf makes the two financing layers unmistakable */}
      <group position={[0, PLINTH_TOP + 0.46, 0]}>
        {[-2.18, 2.18].map((z) => (
          <mesh key={z} position={[0, 0, z]} castShadow>
            <boxGeometry args={[5.98, 0.075, 0.075]} />
            <meshPhysicalMaterial color="#E2C88F" metalness={0.9} roughness={0.25} emissive="#8a6d35" emissiveIntensity={0.16} />
          </mesh>
        ))}
        {[-2.95, 2.95].map((x) => (
          <mesh key={x} position={[x, 0, 0]} castShadow>
            <boxGeometry args={[0.075, 0.075, 4.36]} />
            <meshPhysicalMaterial color="#E2C88F" metalness={0.9} roughness={0.25} emissive="#8a6d35" emissiveIntensity={0.16} />
          </mesh>
        ))}
      </group>

      <NorwegianHouse
        variant="hero"
        position={[0, PLINTH_TOP + 1.1, 0]}
        rotation={[0, 0.16, 0]}
        scale={0.62}
        isHero
        windowGlow={1}
      />

      {/* Brass cutting plane sweeping down to the slab boundary */}
      <mesh position={[0, sliceY, 0]} rotation={[0.06, 0, 0]}>
        <boxGeometry args={[6.3, 0.07, 4.8]} />
        <meshPhysicalMaterial
          color={BRASS}
          metalness={1}
          roughness={0.22}
          transparent
          opacity={Math.min(1, sliceOpacity + 0.15)}
          emissive="#8a6d35"
          emissiveIntensity={0.25}
        />
      </mesh>

      <Plaque
        lines={[
          { text: "6 200 000 KR", px: 72, weight: 700, color: SITE_PALETTE.logoForest, font: "mono" },
          { text: "boligverdi", px: 40, weight: 600, color: SITE_PALETTE.inkMuted, font: "sans" },
        ]}
        worldW={3.4}
        worldH={1.05}
        canvasW={640}
        canvasH={220}
        position={[0, 6.55, 1.2]}
        opacity={priceP}
        scale={0.7 + 0.3 * priceP}
      />
      <Plaque
        lines={[
          { text: "RESTLÅN", px: 36, weight: 700, color: SITE_PALETTE.sageMid, font: "mono", spacing: 4 },
          { text: "2,6 MILL.", px: 62, weight: 700, color: "#FFFFFF", font: "mono" },
        ]}
        worldW={2.75}
        worldH={0.92}
        canvasW={560}
        canvasH={190}
        bg={SITE_PALETTE.pineDark}
        border={SITE_PALETTE.pineDark}
        position={[-2.0, 0.84, 3.2]}
        rotation={[-0.3, 0.08, 0]}
        opacity={restP}
        scale={0.6 + 0.4 * restP}
      />
      <Plaque
        lines={[
          { text: "BUNDET EGENKAPITAL", px: 32, weight: 700, color: SITE_PALETTE.pineDark, font: "mono", spacing: 2 },
          { text: "3,6 MILL. · 6,8 %", px: 54, weight: 700, color: SITE_PALETTE.logoForest, font: "mono" },
        ]}
        worldW={3.45}
        worldH={0.98}
        canvasW={700}
        canvasH={200}
        bg="#FFF7D4"
        border={BRASS}
        position={[2.0, 0.84, 3.2]}
        rotation={[-0.3, -0.08, 0]}
        opacity={equityP}
        scale={0.6 + 0.4 * equityP}
      />
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* SCENE 3 — Monthly cost: stacked 3D column + NOK scale               */
/* ------------------------------------------------------------------ */

const SEGMENTS = [
  { label: "15 912 KR", sub: "mellomfinansiering", color: SITE_PALETTE.terracotta, h: 2.7 },
  { label: "8 957 KR", sub: "renter gammelt lån", color: SITE_PALETTE.pineDeep, h: 1.53 },
  { label: "3 500 KR", sub: "faste bokostnader", color: "#A9A89F", h: 0.6 },
];

export const MellomMonthlyScene3D: React.FC<MellomScene3DProps> = ({
  visible,
  localFrame: rawFrame,
  durationFrames,
  phase,
}) => {
  if (!visible) return null;
  const localFrame = phaseFrame(rawFrame, durationFrames, phase);
  const X = -1.3;
  const lifts: number[] = [];
  let acc = PLINTH_TOP;
  SEGMENTS.forEach((s) => {
    lifts.push(acc);
    acc += s.h;
  });
  const colTop = acc;
  const slabIn = prog(localFrame, durationFrames * 0.44, durationFrames * 0.56);
  const slabOut = prog(localFrame, durationFrames * 0.78, durationFrames * 0.88);
  const fradragT = prog(localFrame, durationFrames * 0.6, durationFrames * 0.84);
  const plaqueP = prog(localFrame, durationFrames * 0.72, durationFrames * 0.84);
  const ticks = [0, 10000, 20000, 28369];

  return (
    <group>
      {SEGMENTS.map((s, i) => {
        const g = prog(localFrame, durationFrames * (0.08 + i * 0.18), durationFrames * (0.2 + i * 0.18));
        const base = lifts[i];
        return (
          <group key={s.label}>
            <RoundedBox
              args={[2.85, s.h, 1.95]}
              radius={0.075}
              smoothness={4}
              position={[X, base + (s.h * g) / 2, 0]}
              castShadow
              receiveShadow
              visible={g > 0.03}
              scale={[1, Math.max(0.001, g), 1]}
            >
              <meshStandardMaterial color={s.color} roughness={0.52} metalness={0.04} />
            </RoundedBox>
            {/* Fine brass separator + leader line into the editorial value tag */}
            <RoundedBox
              args={[2.92, 0.045, 2.02]}
              radius={0.014}
              smoothness={3}
              position={[X, base + s.h * g + 0.024, 0]}
              visible={g > 0.03}
            >
              <meshPhysicalMaterial color="#D8B878" metalness={0.85} roughness={0.3} />
            </RoundedBox>
            <mesh position={[X + 1.67, base + s.h / 2, 1.08]}>
              <boxGeometry args={[0.52, 0.035, 0.035]} />
              <meshBasicMaterial color="#C8A96E" transparent opacity={g} toneMapped={false} />
            </mesh>
            <Plaque
              lines={[
                { text: s.label, px: 58, weight: 700, color: SITE_PALETTE.logoForest, font: "mono" },
                { text: s.sub, px: 38, weight: 600, color: SITE_PALETTE.inkMuted, font: "sans" },
              ]}
              worldW={2.95}
              worldH={0.9}
              canvasW={560}
              canvasH={180}
              position={[X + 3.35, base + s.h / 2, 1.15]}
              rotation={[0, 0.1, 0]}
              opacity={g}
              scale={0.65 + 0.35 * g}
            />
          </group>
        );
      })}

      {/* Translucent fradrag slab lifting off the top */}
      <group position={[X, colTop + 0.3 + fradragT * 2.7, 0]} visible={slabIn > 0.02}>
        <RoundedBox args={[2.85, 0.55, 1.95]} radius={0.08} smoothness={4}>
          <meshPhysicalMaterial
            color="#F7FFF9"
            transparent
            opacity={slabIn * (0.46 - 0.16 * fradragT) * (1 - slabOut)}
            roughness={0.12}
            clearcoat={0.9}
          />
        </RoundedBox>
        <Plaque
          lines={[
            { text: "−7 014 KR", px: 54, weight: 700, color: SITE_PALETTE.logoEmerald, font: "mono" },
            { text: "22 % skattefradrag", px: 36, weight: 600, color: SITE_PALETTE.inkMuted, font: "sans" },
          ]}
          worldW={2.7}
          worldH={0.95}
          canvasW={512}
          canvasH={200}
          position={[0, 0, 1.0]}
          opacity={slabIn * (1 - slabOut)}
        />
      </group>

      {/* Brass net plaque */}
      <group position={[X, colTop + 1.32, 1.7]} scale={0.6 + 0.4 * plaqueP}>
        <RoundedBox args={[4.3, 1.05, 0.14]} radius={0.06} smoothness={4} castShadow>
          <meshPhysicalMaterial color="#D8B878" metalness={0.85} roughness={0.28} clearcoat={0.6} transparent opacity={plaqueP} />
        </RoundedBox>
        <Plaque
          lines={[
            { text: "28 369 KR / MND", px: 56, weight: 700, color: SITE_PALETTE.logoForest, font: "mono" },
            { text: "NETTO", px: 36, weight: 700, color: SITE_PALETTE.pineDark, font: "sans", spacing: 6 },
          ]}
          worldW={4.1}
          worldH={0.92}
          canvasW={640}
          canvasH={160}
          bg="#FFF7D4"
          border={BRASS}
          position={[0, 0, 0.09]}
          opacity={plaqueP}
        />
      </group>

      {/* NOK scale axis */}
      <mesh position={[X - 2.1, PLINTH_TOP + (colTop - PLINTH_TOP) / 2, 0]} castShadow>
        <boxGeometry args={[0.09, colTop - PLINTH_TOP, 0.09]} />
        <meshStandardMaterial color={SITE_PALETTE.pineDark} roughness={0.6} />
      </mesh>
      {ticks.map((t) => {
        const y = PLINTH_TOP + (t / 28369) * (colTop - PLINTH_TOP);
        return (
          <group key={t}>
            <mesh position={[X - 1.95, y, 0]}>
              <boxGeometry args={[0.42, 0.05, 0.05]} />
              <meshPhysicalMaterial color={BRASS} metalness={1} roughness={0.35} />
            </mesh>
            <Plaque
              lines={[{ text: t === 28369 ? "28 369" : `${Math.round(t / 1000)} 000`, px: 46, weight: 700, color: SITE_PALETTE.pineDark, font: "mono" }]}
              worldW={1.5}
              worldH={0.48}
              canvasW={300}
              canvasH={110}
              position={[X - 3.0, y + (t === 0 ? 0.34 : 0), 0.2]}
              rotation={[0, 0.25, 0]}
            />
          </group>
        );
      })}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* SCENE 4 — Six stepped month monoliths: 3 mnd vs 6 mnd               */
/* ------------------------------------------------------------------ */

export const MellomMonthsScene3D: React.FC<MellomScene3DProps> = ({
  visible,
  localFrame: rawFrame,
  durationFrames,
  fps = 60,
  phase,
}: MellomScene3DProps) => {
  if (!visible) return null;
  const localFrame = phaseFrame(rawFrame, durationFrames, phase);
  const flip = prog(localFrame, durationFrames * 0.52, durationFrames * 0.66);
  const plaque3 = prog(localFrame, durationFrames * 0.1, durationFrames * 0.2);
  const plaque6 = prog(localFrame, durationFrames * 0.66, durationFrames * 0.8);
  const pine = new THREE.Color(SITE_PALETTE.pineDeep);
  const terra = new THREE.Color(SITE_PALETTE.terracotta);

  return (
    <group>
      {/* Shared brass datum grounds the six museum-scale month blocks */}
      <RoundedBox args={[8.65, 0.09, 1.28]} radius={0.03} smoothness={3} position={[0, PLINTH_TOP + 0.015, -0.08]} receiveShadow>
        <meshPhysicalMaterial color="#D8B878" metalness={0.72} roughness={0.38} />
      </RoundedBox>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const grow = spring({
          frame: Math.max(0, localFrame - 12 - i * 14),
          fps,
          config: { damping: 17, stiffness: 130, mass: 0.9 },
        });
        const baseH = 1.35 + i * 0.22;
        const surge = i >= 3 ? flip : 0;
        const h = baseH * (1 + surge * 0.85) * Math.max(0.001, grow);
        const col = i >= 3 ? pine.clone().lerp(terra, surge) : pine;
        return (
          <group key={i} position={[-3.75 + i * 1.5, PLINTH_TOP, 0]}>
            <RoundedBox args={[0.98, h, 0.98]} radius={0.065} smoothness={4} position={[0, h / 2, 0]} castShadow receiveShadow>
              <meshStandardMaterial color={col} roughness={0.5} metalness={0.04} />
            </RoundedBox>
            <RoundedBox args={[1.06, 0.1, 1.06]} radius={0.035} smoothness={4} position={[0, h + 0.05, 0]} castShadow>
              <meshPhysicalMaterial color="#D8B878" metalness={0.85} roughness={0.28} clearcoat={0.5} />
            </RoundedBox>
            <Plaque
              lines={[{ text: `MND ${i + 1}`, px: 50, weight: 700, color: i >= 3 && surge > 0.5 ? "#FFFFFF" : SITE_PALETTE.logoForest, font: "mono" }]}
              worldW={1.05}
              worldH={0.42}
              canvasW={300}
              canvasH={120}
              bg={i >= 3 && surge > 0.5 ? SITE_PALETTE.terracotta : "#FFFFFF"}
              border={i >= 3 && surge > 0.5 ? SITE_PALETTE.terracotta : SITE_PALETTE.pineDeep}
              position={[0, Math.min(h - 0.35, 0.85), 0.51]}
              opacity={grow}
            />
          </group>
        );
      })}

      <Plaque
        lines={[
          { text: "3 MND · 85 107 KR", px: 52, weight: 700, color: "#FFFFFF", font: "mono" },
        ]}
        worldW={3.6}
        worldH={0.75}
        canvasW={640}
        canvasH={140}
        bg={SITE_PALETTE.pineDark}
        border={SITE_PALETTE.pineDark}
        position={[-2.25, 3.15, 0.8]}
        opacity={plaque3}
        scale={0.65 + 0.35 * plaque3}
      />
      <Plaque
        lines={[{ text: "2×", px: 86, weight: 800, color: SITE_PALETTE.terracotta, font: "sans" }]}
        worldW={1.2}
        worldH={1.0}
        canvasW={260}
        canvasH={220}
        bg="#FFF7D4"
        border={SITE_PALETTE.terracotta}
        position={[-0.55, 4.45, 1.1]}
        opacity={plaque6}
        scale={0.55 + 0.45 * plaque6}
      />
      <Plaque
        lines={[
          { text: "6 MND · 170 214 KR", px: 52, weight: 700, color: "#FFFFFF", font: "mono" },
        ]}
        worldW={3.6}
        worldH={0.75}
        canvasW={640}
        canvasH={140}
        bg={SITE_PALETTE.terracotta}
        border={SITE_PALETTE.terracotta}
        position={[2.25, 5.65, 0.8]}
        opacity={plaque6}
        scale={0.65 + 0.35 * plaque6}
      />
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* SCENE 5 — Bank stresstest: brass caliper shaves the home            */
/* ------------------------------------------------------------------ */

export const MellomStressScene3D: React.FC<MellomScene3DProps> = ({
  visible,
  localFrame: rawFrame,
  durationFrames,
  fps = 60,
  phase,
  part = "b",
}: MellomScene3DProps) => {
  if (!visible) return null;
  const localFrame = phaseFrame(rawFrame, durationFrames, phase);
  const squeeze = prog(localFrame, durationFrames * 0.24, durationFrames * 0.56);
  // Label lands faster than the physical squeeze: in phase "a" (0–0.6 remap)
  // the squeeze-driven opacity only reached 1.0 in the scene's final frames,
  // leaving "−15 % STRESSTEST" a translucent ghost while the VO says the numbers.
  const plaqueP = prog(localFrame, durationFrames * 0.22, durationFrames * 0.42);
  const eased = squeeze * squeeze * (3 - 2 * squeeze);
  const houseScaleX = 1 - eased * 0.15;
  const caliperX = 3.35 - eased * 0.62;
  const rangeP = prog(localFrame, durationFrames * 0.5, durationFrames * 0.64);
  const stampSpring = spring({
    frame: Math.max(0, localFrame - Math.round(durationFrames * 0.6)),
    fps,
    config: { damping: 13, stiffness: 170, mass: 0.8 },
  });
  const stampY = 5.6 - stampSpring * 2.0;

  return (
    <group>
      {/* Ghost outline at original (unstressed) width */}
      <group position={[0, PLINTH_TOP + 2.1, 0]}>
        {[-3.11, 3.11].map((x) => (
          <mesh key={x} position={[x, 0, 0]}>
            <boxGeometry args={[0.05, 4.2, 0.05]} />
            <meshBasicMaterial color={SITE_PALETTE.pineDeep} transparent opacity={0.4} toneMapped={false} />
          </mesh>
        ))}
        <mesh position={[0, 2.1, 0]}>
          <boxGeometry args={[6.27, 0.05, 0.05]} />
          <meshBasicMaterial color={SITE_PALETTE.pineDeep} transparent opacity={0.4} toneMapped={false} />
        </mesh>
      </group>

      {/* Shaved home monolith */}
      <group scale={[houseScaleX, 1, 1]}>
        <NorwegianHouse
          variant="hero"
          position={[0, PLINTH_TOP + 0.05, 0]}
          rotation={[0, 0.14, 0]}
          scale={0.66}
          isHero
          windowGlow={0.85}
        />
      </group>

      {/* Brushed-brass caliper */}
      {[-1, 1].map((side) => (
        <group key={side} position={[side * caliperX, PLINTH_TOP + 2.0, 2.0]}>
          <mesh castShadow>
            <boxGeometry args={[0.22, 4.4, 1.35]} />
            <meshPhysicalMaterial color="#D8B878" metalness={0.85} roughness={0.38} clearcoat={0.5} />
          </mesh>
          <mesh position={[0, 2.2, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.09, 0.09, Math.max(0.3, caliperX * 2 - 6.2) + 0.6, 12]} />
            <meshPhysicalMaterial color={BRASS} metalness={1} roughness={0.3} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, PLINTH_TOP + 4.35, 2.0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.11, 0.11, caliperX * 2 + 0.5, 14]} />
        <meshPhysicalMaterial color="#D8B878" metalness={0.85} roughness={0.28} />
      </mesh>
      {/* Etched measuring ticks and terracotta removed-value zones */}
      {Array.from({ length: 17 }).map((_, i) => (
        <mesh key={i} position={[-caliperX + (i / 16) * caliperX * 2, PLINTH_TOP + 4.5, 2.02]}>
          <boxGeometry args={[0.025, i % 4 === 0 ? 0.26 : 0.15, 0.025]} />
          <meshStandardMaterial color={SITE_PALETTE.pineDark} roughness={0.5} />
        </mesh>
      ))}
      {[-1, 1].map((side) => {
        const gap = Math.max(0.001, 3.11 - caliperX);
        return (
          <mesh key={side} position={[side * (caliperX + gap / 2), PLINTH_TOP + 2.0, 1.92]}>
            <boxGeometry args={[gap, 3.8, 0.035]} />
            <meshBasicMaterial color={SITE_PALETTE.terracotta} transparent opacity={0.24 * eased} depthWrite={false} toneMapped={false} />
          </mesh>
        );
      })}

      <Plaque
        lines={[{ text: "−15 % STRESSTEST", px: 56, weight: 700, color: "#FFFFFF", font: "mono" }]}
        worldW={3.4}
        worldH={0.8}
        canvasW={640}
        canvasH={150}
        bg={SITE_PALETTE.terracotta}
        border={SITE_PALETTE.terracotta}
        position={[-0.7, 6.3, 1.35]}
        opacity={plaqueP}
        scale={0.6 + 0.4 * plaqueP}
      />
      <Plaque
        lines={[
          { text: "5 270 000 – 5 580 000 KR", px: 44, weight: 700, color: SITE_PALETTE.logoForest, font: "mono" },
          { text: "STRESTET SALGSVERDI", px: 32, weight: 700, color: SITE_PALETTE.inkMuted, font: "mono", spacing: 2 },
        ]}
        worldW={3.5}
        worldH={1.0}
        canvasW={840}
        canvasH={240}
        bg="#FFF7D4"
        border={SITE_PALETTE.terracotta}
        position={[-1.55, 0.88, 4.5]}
        rotation={[-0.22, 0.08, 0]}
        opacity={rangeP}
        scale={0.65 + 0.35 * rangeP}
      />
      {/* E-TAKST KREVES brass stamp plaque — only on the second beat */}
      {part === "b" && (
        <group position={[2.15, stampY, 2.7]} rotation={[0, -0.18, -0.05]}>
          <mesh castShadow>
            <boxGeometry args={[2.6, 0.9, 0.14]} />
            <meshPhysicalMaterial color={BRASS} metalness={1} roughness={0.28} clearcoat={0.6} />
          </mesh>
          <Plaque
            lines={[{ text: "E-TAKST KREVES", px: 54, weight: 700, color: SITE_PALETTE.logoForest, font: "mono" }]}
            worldW={2.7}
            worldH={0.78}
            canvasW={560}
            canvasH={150}
            bg="#FFF7D4"
            border={BRASS}
            position={[0, 0, 0.09]}
          />
        </group>
      )}
    </group>
  );
};
