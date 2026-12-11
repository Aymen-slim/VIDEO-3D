import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { RoundedBox } from "@react-three/drei";
import { SITE_PALETTE } from "../tax/taxTheme";
import { NorwegianHouse } from "../three/NorwegianHouse";
import { MONO_FONT, SANS_FONT, SERIF_FONT } from "../arvet/arvetFonts";
import { getArvetTextures } from "../arvet/arvetTextures";

/**
 * Oppussing før salg — 3D props for the 9-screen / 35.1 s reel.
 *
 * Museum-scale dioramas on the daylight studio plinth:
 *   S1      hero home + "5 400 000 KR" price tag
 *   S2-S4   stacked renovation cost column (350 000 + 280 000 -> 630 000 KR)
 *   S5-S6   cost vs. value columns, terracotta stamp for the 230 000 kr gap
 *   S7-S8   neighbourhood price ceiling + "etter oppussing" monolith breaking it
 *   S9      hero home behind the phone / end card
 *
 * Every screen owns a short "stage" choreography (build + label inside ~1 s),
 * so the key number is on screen while the VO says it — no phase remapping.
 */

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

const ContactShadowPlane: React.FC<{
  position: [number, number, number];
  size: [number, number];
  opacity?: number;
}> = ({ position, size, opacity = 0.8 }) => {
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

export interface OppussingScene3DProps {
  visible: boolean;
  localFrame: number;
  durationFrames: number;
}

/* ------------------------------------------------------------------ */
/* S1 / S9 — Hero home with the "before" price tag                     */
/* ------------------------------------------------------------------ */

export const OppussingHookScene3D: React.FC<
  OppussingScene3DProps & { showPriceTag?: boolean; endcard?: boolean }
> = ({ visible, localFrame, durationFrames, showPriceTag = true, endcard = false }) => {
  if (!visible) return null;
  const priceP = showPriceTag ? prog(localFrame, 8, Math.max(16, durationFrames * 0.34)) : 0;

  return (
    <group>
      <ContactShadowPlane
        position={endcard ? [-0.85, PLINTH_TOP + 0.008, -1.8] : [0, PLINTH_TOP + 0.008, 0]}
        size={endcard ? [6.4, 5.2] : [7.0, 5.6]}
        opacity={endcard ? 0.72 : 0.78}
      />
      <NorwegianHouse
        variant="hero"
        position={endcard ? [-0.85, PLINTH_TOP + 0.06, -1.8] : [0, PLINTH_TOP + 0.06, 0]}
        rotation={[0, endcard ? 0.22 : 0.16, 0]}
        scale={endcard ? 0.56 : 0.62}
        isHero={!endcard}
        windowGlow={1}
      />
      {showPriceTag && (
        <Plaque
          lines={[
            { text: "5 400 000 KR", px: 66, weight: 700, color: SITE_PALETTE.logoForest, font: "mono" },
            { text: "boligverdi i dag", px: 38, weight: 600, color: SITE_PALETTE.inkMuted, font: "sans" },
          ]}
          worldW={3.5}
          worldH={1.05}
          canvasW={660}
          canvasH={220}
          position={[0, 6.7, 1.1]}
          opacity={priceP}
          scale={0.72 + 0.28 * priceP}
        />
      )}
      <MiniPine position={endcard ? [-4.8, PLINTH_TOP, -2.6] : [-4.9, PLINTH_TOP, -1.35]} scale={0.72} />
      <MiniPine position={endcard ? [4.6, PLINTH_TOP, -2.4] : [4.95, PLINTH_TOP, -1.55]} scale={endcard ? 0.74 : 0.82} />
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* S2-S4 — Stacked renovation cost column: 350 000 + 280 000           */
/* ------------------------------------------------------------------ */

const COST_SEGMENTS = [
  { label: "350 000 KR", sub: "nytt kjøkken", color: SITE_PALETTE.pineDeep, h: 1.62 },
  { label: "280 000 KR", sub: "nytt bad", color: SITE_PALETTE.pineDark, h: 1.3 },
];

const STACK_X = -1.15;

export const OppussingStackScene3D: React.FC<
  OppussingScene3DProps & { stage: "kitchen" | "bath" | "total" }
> = ({ visible, localFrame, stage }) => {
  if (!visible) return null;
  const M = 234; // screen length in frames at 60 fps (3.9 s)
  const t = (p: number) => p * M;

  const shown = stage === "kitchen" ? 1 : 2;
  const segG = COST_SEGMENTS.map((_, i) => {
    if (i >= shown) return 0;
    if (stage === "kitchen" && i === 0) return prog(localFrame, t(0.04), t(0.24));
    if (stage === "bath" && i === 1) return prog(localFrame, t(0.04), t(0.24));
    return 1;
  });
  const plaqueP = COST_SEGMENTS.map((_, i) => {
    if (i >= shown) return 0;
    if (stage === "kitchen" && i === 0) return prog(localFrame, t(0.14), t(0.32));
    if (stage === "bath" && i === 1) return prog(localFrame, t(0.16), t(0.34));
    return 1;
  });
  const totalP = stage === "total" ? prog(localFrame, t(0.04), t(0.26)) : 0;

  const lifts: number[] = [];
  let acc = PLINTH_TOP;
  COST_SEGMENTS.forEach((s) => {
    lifts.push(acc);
    acc += s.h;
  });
  const colTop = acc;
  const totalLift = totalP * 0.55;

  return (
    <group>
      <ContactShadowPlane position={[STACK_X, PLINTH_TOP + 0.008, 0]} size={[4.2, 3.2]} opacity={0.78} />
      {COST_SEGMENTS.map((s, i) => {
        const g = segG[i];
        const pPlaque = plaqueP[i];
        const base = lifts[i];
        if (g <= 0.001) return null;
        return (
          <group key={s.label}>
            <RoundedBox
              args={[2.8, s.h, 1.95]}
              radius={0.075}
              smoothness={4}
              position={[STACK_X, base + (s.h * g) / 2, 0]}
              castShadow
              receiveShadow
              scale={[1, Math.max(0.001, g), 1]}
            >
              <meshStandardMaterial color={s.color} roughness={0.52} metalness={0.04} />
            </RoundedBox>
            <RoundedBox
              args={[2.88, 0.045, 2.02]}
              radius={0.014}
              smoothness={3}
              position={[STACK_X, base + s.h * g + 0.024, 0]}
              visible={g > 0.03}
            >
              <meshPhysicalMaterial color="#D8B878" metalness={0.85} roughness={0.3} />
            </RoundedBox>
            <mesh position={[STACK_X + 1.56, base + s.h / 2, 1.05]}>
              <boxGeometry args={[0.36, 0.035, 0.035]} />
              <meshBasicMaterial color={BRASS} transparent opacity={g} toneMapped={false} />
            </mesh>
            <Plaque
              lines={[
                { text: s.label, px: 58, weight: 700, color: SITE_PALETTE.logoForest, font: "mono" },
                { text: s.sub, px: 38, weight: 600, color: SITE_PALETTE.inkMuted, font: "sans" },
              ]}
              worldW={2.65}
              worldH={0.9}
              canvasW={560}
              canvasH={180}
              position={[STACK_X + 3.05, base + s.h / 2, 1.12]}
              rotation={[0, 0.1, 0]}
              opacity={pPlaque}
              scale={0.65 + 0.35 * pPlaque}
            />
          </group>
        );
      })}

      {/* Brass total plaque locking the 630 000 kr sum */}
      {stage === "total" && (
        <group
          position={[STACK_X, colTop + 0.55 + totalLift, 1.55]}
          scale={0.62 + 0.38 * totalP}
          visible={totalP > 0.01}
        >
          <RoundedBox args={[4.35, 1.06, 0.14]} radius={0.06} smoothness={4} castShadow>
            <meshPhysicalMaterial
              color="#D8B878"
              metalness={0.85}
              roughness={0.28}
              clearcoat={0.6}
              transparent
              opacity={totalP}
            />
          </RoundedBox>
          <Plaque
            lines={[
              { text: "630 000 KR", px: 62, weight: 700, color: SITE_PALETTE.logoForest, font: "mono" },
              { text: "TIL SAMMEN", px: 34, weight: 700, color: SITE_PALETTE.pineDark, font: "sans", spacing: 5 },
            ]}
            worldW={4.15}
            worldH={0.92}
            canvasW={680}
            canvasH={170}
            bg="#FFF7D4"
            border={BRASS}
            position={[0, 0, 0.09]}
            opacity={totalP}
          />
        </group>
      )}

      {/* Brass datum line + labelled NOK ticks.
          Pole and tick plaques sit cleanly left of the cost column so they
          never overlap the block edges or pierce the S4 total plaque. */}
      <mesh position={[STACK_X - 1.85, PLINTH_TOP + 1.48, 0]} castShadow>
        <boxGeometry args={[0.075, 2.96, 0.075]} />
        <meshStandardMaterial color={SITE_PALETTE.pineDark} roughness={0.6} />
      </mesh>
      {[
        { y: PLINTH_TOP, label: "0 KR" },
        { y: PLINTH_TOP + COST_SEGMENTS[0].h, label: "350K" },
        { y: PLINTH_TOP + COST_SEGMENTS[0].h + COST_SEGMENTS[1].h, label: "630K KR" },
      ].map((tick) => (
        <group key={tick.label}>
          <mesh position={[STACK_X - 2.0, tick.y, 0]}>
            <boxGeometry args={[0.3, 0.045, 0.045]} />
            <meshPhysicalMaterial color={BRASS} metalness={1} roughness={0.35} />
          </mesh>
          <Plaque
            lines={[
              {
                text: tick.label,
                px: 46,
                weight: 700,
                color: SITE_PALETTE.logoForest,
                font: "mono",
              },
            ]}
            worldW={1.05}
            worldH={0.4}
            canvasW={280}
            canvasH={112}
            position={[
              STACK_X - 2.68,
              tick.y === PLINTH_TOP ? PLINTH_TOP + 0.22 : tick.y,
              0.35,
            ]}
            rotation={[0, 0.06, 0]}
          />
        </group>
      ))}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* S5-S6 — Cost (630 000) vs value (+400 000): the 230 000 gap         */
/* ------------------------------------------------------------------ */

const COST_H = 3.1;
const VALUE_H = 1.97;

export const OppussingValueScene3D: React.FC<
  OppussingScene3DProps & { stage: "value" | "loss" }
> = ({ visible, localFrame, stage }) => {
  if (!visible) return null;
  const M = 234;
  const t = (p: number) => p * M;

  const valueG = stage === "value" ? prog(localFrame, t(0.05), t(0.28)) : 1;
  const valueP = stage === "value" ? prog(localFrame, t(0.26), t(0.42)) : 1;
  const gapP = stage === "loss" ? prog(localFrame, t(0.04), t(0.28)) : 0;
  const stampScale = 1.32 - 0.24 * gapP;
  const valuePlaqueOpacity = stage === "loss" ? valueP * (1 - clamp01(gapP * 1.5)) : valueP;

  return (
    <group>
      <ContactShadowPlane position={[-1.75, PLINTH_TOP + 0.008, 0]} size={[3.0, 3.0]} opacity={0.78} />
      <ContactShadowPlane position={[1.45, PLINTH_TOP + 0.008, 0]} size={[3.0, 3.0]} opacity={0.78} />

      {/* Cost column */}
      <group position={[-1.75, PLINTH_TOP, 0]}>
        <RoundedBox
          args={[1.75, COST_H, 1.85]}
          radius={0.07}
          smoothness={4}
          position={[0, COST_H / 2, 0]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color={SITE_PALETTE.pineDeep} roughness={0.52} metalness={0.04} />
        </RoundedBox>
        <RoundedBox
          args={[1.83, 0.1, 1.93]}
          radius={0.03}
          smoothness={3}
          position={[0, COST_H + 0.05, 0]}
        >
          <meshPhysicalMaterial color="#D8B878" metalness={0.85} roughness={0.28} />
        </RoundedBox>
        <Plaque
          lines={[
            { text: "630 000", px: 54, weight: 700, color: SITE_PALETTE.logoForest, font: "mono" },
            { text: "KOSTNAD", px: 30, weight: 700, color: SITE_PALETTE.inkMuted, font: "mono", spacing: 3 },
          ]}
          worldW={2.55}
          worldH={0.84}
          canvasW={500}
          canvasH={168}
          position={[0, COST_H + 0.66, 0.9]}
        />
      </group>

      {/* Brass reference line + translucent gap block showing the 230 000 kr shortfall */}
      {stage === "loss" && gapP > 0.01 && (
        <group>
          <mesh position={[-0.15, PLINTH_TOP + COST_H + 0.05, 0]}>
            <boxGeometry args={[3.2, 0.04, 0.04]} />
            <meshBasicMaterial color={BRASS} transparent opacity={gapP} toneMapped={false} />
          </mesh>
          <mesh position={[1.45, PLINTH_TOP + (COST_H + VALUE_H) / 2, 0]}>
            <boxGeometry args={[1.72, COST_H - VALUE_H, 1.82]} />
            <meshStandardMaterial
              color={SITE_PALETTE.terracotta}
              transparent
              opacity={0.18 * gapP}
              roughness={0.6}
              depthWrite={false}
            />
          </mesh>
        </group>
      )}

      {/* Value column */}
      <group position={[1.45, PLINTH_TOP, 0]}>
        <RoundedBox
          args={[1.75, VALUE_H, 1.85]}
          radius={0.07}
          smoothness={4}
          position={[0, (VALUE_H * Math.max(0.001, valueG)) / 2, 0]}
          castShadow
          receiveShadow
          scale={[1, Math.max(0.001, valueG), 1]}
        >
          <meshStandardMaterial color={SITE_PALETTE.logoEmerald} roughness={0.5} metalness={0.05} />
        </RoundedBox>
        <RoundedBox
          args={[1.83, 0.1, 1.93]}
          radius={0.03}
          smoothness={3}
          position={[0, VALUE_H * valueG + 0.05, 0]}
          visible={valueG > 0.02}
        >
          <meshPhysicalMaterial color="#D8B878" metalness={0.85} roughness={0.28} />
        </RoundedBox>
        {valuePlaqueOpacity > 0.01 && (
          <Plaque
            lines={[
              { text: "+400 000", px: 54, weight: 700, color: SITE_PALETTE.logoEmerald, font: "mono" },
              { text: "VERDIØKNING", px: 30, weight: 700, color: SITE_PALETTE.inkMuted, font: "mono", spacing: 2 },
            ]}
            worldW={2.55}
            worldH={0.84}
            canvasW={500}
            canvasH={168}
            position={[0, VALUE_H + 0.62, 0.9]}
            opacity={valuePlaqueOpacity}
            scale={0.7 + 0.3 * valueP}
          />
        )}

        {/* Terracotta stamp: the value gain is erased by the loss */}
        {stage === "loss" && gapP > 0.01 && (
          <Plaque
            lines={[
              { text: "−230 000 KR", px: 52, weight: 700, color: "#FFFFFF", font: "mono" },
              { text: "NETTO TAP", px: 28, weight: 700, color: "#FFE7E1", font: "mono", spacing: 3 },
            ]}
            worldW={2.65}
            worldH={0.94}
            canvasW={560}
            canvasH={190}
            bg={SITE_PALETTE.terracotta}
            border={SITE_PALETTE.terracotta}
            position={[0, VALUE_H + 0.62, 1.18]}
            rotation={[0, 0.01, -0.045 * gapP]}
            opacity={gapP}
            scale={stampScale}
          />
        )}
      </group>
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* S7-S8 — Neighbourhood ceiling vs. the renovated value               */
/* ------------------------------------------------------------------ */

const BEAM_Y = PLINTH_TOP + 4.72;
const AFTER_Y = PLINTH_TOP + 5.58;
const MONO_X = 1.95;

export const OppussingCeilingScene3D: React.FC<
  OppussingScene3DProps & { stage: "ceiling" | "over" }
> = ({ visible, localFrame, stage }) => {
  if (!visible) return null;
  const M = 234;
  const t = (p: number) => p * M;

  const beamDrop = stage === "ceiling" ? prog(localFrame, t(0.04), t(0.28)) : 1;
  const beamEased = 1 - Math.pow(1 - beamDrop, 3);
  const beamP = stage === "ceiling" ? prog(localFrame, t(0.18), t(0.38)) : 1;
  const yardAlpha = stage === "ceiling" ? beamP : 1 - prog(localFrame, 0, 10);
  const monoG = stage === "over" ? prog(localFrame, t(0.04), t(0.3)) : 0;
  const afterP = stage === "over" ? prog(localFrame, t(0.34), t(0.52)) : 0;
  const overP = stage === "over" ? prog(localFrame, t(0.42), t(0.6)) : 0;

  return (
    <group>
      <ContactShadowPlane position={[-2.15, PLINTH_TOP + 0.008, 0]} size={[5.8, 4.6]} opacity={0.76} />
      {stage === "over" && monoG > 0.01 && (
        <ContactShadowPlane position={[MONO_X, PLINTH_TOP + 0.008, 0]} size={[3.2, 3.0]} opacity={0.78 * monoG} />
      )}

      {/* Existing home */}
      <NorwegianHouse
        variant="hero"
        position={[-2.15, PLINTH_TOP + 0.05, 0]}
        rotation={[0, 0.18, 0]}
        scale={0.48}
        isHero={false}
        windowGlow={0.95}
      />

      {/* Own valuation on a brass yard sign — centered in the yard, retires smoothly at S8 */}
      {yardAlpha > 0.01 && (
        <group
          position={[1.65, PLINTH_TOP, 1.35]}
          scale={[1, yardAlpha, 1]}
        >
          <mesh position={[0, 1.02, 0]} castShadow>
            <cylinderGeometry args={[0.035, 0.05, 2.04, 10]} />
            <meshPhysicalMaterial color={BRASS} metalness={0.9} roughness={0.34} />
          </mesh>
          <Plaque
            lines={[
              { text: "5 400 000", px: 50, weight: 700, color: SITE_PALETTE.logoForest, font: "mono" },
              { text: "I DAG", px: 28, weight: 700, color: SITE_PALETTE.inkMuted, font: "mono", spacing: 3 },
            ]}
            worldW={2.05}
            worldH={0.7}
            canvasW={440}
            canvasH={150}
            position={[0, 2.4, 0]}
            rotation={[0, -0.06, 0]}
            opacity={yardAlpha}
            scale={0.7 + 0.3 * yardAlpha}
          />
        </group>
      )}

      {/* Grounded vertical brass support pillar */}
      <mesh
        position={[3.4, PLINTH_TOP + ((BEAM_Y - PLINTH_TOP) * beamEased) / 2, 0]}
        scale={[1, Math.max(0.001, beamEased), 1]}
        visible={beamDrop > 0.02}
        castShadow
      >
        <boxGeometry args={[0.12, BEAM_Y - PLINTH_TOP, 0.12]} />
        <meshPhysicalMaterial color={BRASS} metalness={0.9} roughness={0.32} />
      </mesh>

      {/* Brass neighbourhood ceiling beam — descends deterministically onto the pillar */}
      <group position={[0.2, BEAM_Y + (1 - beamEased) * 4.4, 0]} visible={beamDrop > 0.02}>
        <RoundedBox
          args={[9.8, 0.16, 2.6]}
          radius={0.04}
          smoothness={3}
          position={[0, 0, 0]}
          castShadow
        >
          <meshPhysicalMaterial color="#D8B878" metalness={0.9} roughness={0.3} clearcoat={0.5} />
        </RoundedBox>
        <Plaque
          lines={[
            { text: "NABOLAGETS TAK", px: 34, weight: 700, color: SITE_PALETTE.pineDark, font: "mono", spacing: 2 },
            { text: "5 800 000 KR", px: 48, weight: 700, color: SITE_PALETTE.logoForest, font: "mono" },
          ]}
          worldW={3.0}
          worldH={0.86}
          canvasW={620}
          canvasH={180}
          bg="#FFF7D4"
          border={BRASS}
          position={[-2.2, 0.51, 0.72]}
          rotation={[0, 0.03, 0]}
          opacity={beamP}
          scale={0.7 + 0.3 * beamP}
        />
      </group>

      {/* "After renovation" monolith breaking through the ceiling */}
      {stage === "over" && monoG > 0.01 && (
        <group position={[MONO_X, PLINTH_TOP, 0]}>
          <RoundedBox
            args={[2.0, AFTER_Y - PLINTH_TOP, 1.85]}
            radius={0.07}
            smoothness={4}
            position={[0, ((AFTER_Y - PLINTH_TOP) * monoG) / 2, 0]}
            castShadow
            receiveShadow
            scale={[1, Math.max(0.001, monoG), 1]}
          >
            <meshStandardMaterial color={SITE_PALETTE.pineDeep} roughness={0.52} metalness={0.04} />
          </RoundedBox>
          {/* Terracotta overshoot zone above the brass ceiling */}
          <mesh position={[0, (BEAM_Y + AFTER_Y) / 2 - PLINTH_TOP, 0]} visible={overP > 0.02}>
            <boxGeometry args={[2.08, Math.max(0.001, AFTER_Y - BEAM_Y), 1.93]} />
            <meshStandardMaterial color={SITE_PALETTE.terracotta} roughness={0.5} />
          </mesh>
          <RoundedBox
            args={[2.08, 0.1, 1.93]}
            radius={0.03}
            smoothness={3}
            position={[0, (AFTER_Y - PLINTH_TOP) * monoG + 0.05, 0]}
            visible={monoG > 0.4}
          >
            <meshPhysicalMaterial color="#D8B878" metalness={0.85} roughness={0.28} />
          </RoundedBox>
          <Plaque
            lines={[
              { text: "6 030 000 KR", px: 52, weight: 700, color: SITE_PALETTE.logoForest, font: "mono" },
              { text: "ETTER OPPUSSING", px: 28, weight: 700, color: SITE_PALETTE.inkMuted, font: "mono", spacing: 2 },
            ]}
            worldW={2.65}
            worldH={0.8}
            canvasW={560}
            canvasH={168}
            position={[0, AFTER_Y - PLINTH_TOP + 0.66, 0.96]}
            opacity={afterP}
            scale={0.7 + 0.3 * afterP}
          />
          <Plaque
            lines={[
              { text: "230 000 KR", px: 48, weight: 700, color: "#FFFFFF", font: "mono" },
              { text: "OVER NABOLAGETS TAK", px: 26, weight: 700, color: "#FFE7E1", font: "mono", spacing: 2 },
            ]}
            worldW={2.35}
            worldH={0.66}
            canvasW={560}
            canvasH={190}
            bg={SITE_PALETTE.terracotta}
            border={SITE_PALETTE.terracotta}
            position={[0, (BEAM_Y + AFTER_Y) / 2 - PLINTH_TOP + 0.02, 1.04]}
            opacity={overP}
            scale={0.7 + 0.3 * overP}
          />
        </group>
      )}

      <MiniPine position={[-4.75, PLINTH_TOP, -2.2]} scale={0.62} />
      <MiniPine position={[4.85, PLINTH_TOP, -1.8]} scale={0.6} />
    </group>
  );
};
