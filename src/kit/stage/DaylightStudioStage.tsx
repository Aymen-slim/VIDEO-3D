import React, { useMemo } from "react";
import * as THREE from "three";
import { getBeveledBoxGeometry } from "../geometry";
import { getKitPbrLibrary } from "../materials";
import { ContactShadowPlane } from "../props/ContactShadowPlane";
import { PLINTH_TOP_Y, SITE_PALETTE } from "../tokens";

export interface DaylightStudioStageProps {
  /** Show inlaid front metric brass/pine scale ticks along the terrazzo lip. */
  showScaleTicks?: boolean;
}

const PLINTH_W = 17.2;
const PLINTH_D = 15.2;
const SLAB_H = 0.23;

const NS_OAK = new THREE.Vector2(0.45, 0.45);
const NS_BRONZE = new THREE.Vector2(0.35, 0.35);
const NS_BRASS = new THREE.Vector2(0.42, 0.42);
const NS_TERRAZZO = new THREE.Vector2(0.28, 0.28);

let cachedBackdropTex: THREE.CanvasTexture | null = null;
let cachedFloorGridTex: THREE.CanvasTexture | null = null;

function getCycloramaTexture(): THREE.CanvasTexture {
  if (cachedBackdropTex) return cachedBackdropTex;
  const canvas = document.createElement("canvas");
  canvas.width = 32;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0.0, "#D8DFCE");
  g.addColorStop(0.28, "#E3E9DA");
  g.addColorStop(0.49, "#EDF0E7");
  g.addColorStop(0.57, "#F2F4ED");
  g.addColorStop(0.72, "#E8EDE0");
  g.addColorStop(1.0, "#D6DEC9");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 32, 512);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  cachedBackdropTex = tex;
  return tex;
}

function getDraftingFloorTexture(): THREE.CanvasTexture {
  if (cachedFloorGridTex) return cachedFloorGridTex;
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  // Calibrated sage-oatmeal drafting board so lit ACES daylight renders crisp #EDF0E7
  ctx.fillStyle = "#DFE5D5";
  ctx.fillRect(0, 0, size, size);

  // Fine minor 4×4 subdivision rulings
  const minor = size / 4;
  ctx.strokeStyle = "rgba(130, 146, 128, 0.22)";
  ctx.lineWidth = 1.5;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(i * minor, 0);
    ctx.lineTo(i * minor, size);
    ctx.moveTo(0, i * minor);
    ctx.lineTo(size, i * minor);
    ctx.stroke();
  }

  // Primary module boundary rules
  ctx.strokeStyle = "rgba(93, 114, 106, 0.34)";
  ctx.lineWidth = 2.4;
  ctx.strokeRect(0, 0, size, size);

  // Precision architectural registration crosshairs at major intersections
  ctx.strokeStyle = "rgba(67, 84, 78, 0.5)";
  ctx.lineWidth = 2.6;
  const arm = 12;
  const corners: [number, number][] = [
    [0, 0],
    [size, 0],
    [0, size],
    [size, size],
  ];
  for (const [cx, cy] of corners) {
    ctx.beginPath();
    ctx.moveTo(cx - arm, cy);
    ctx.lineTo(cx + arm, cy);
    ctx.moveTo(cx, cy - arm);
    ctx.lineTo(cx, cy + arm);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(22, 22);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 12;
  tex.needsUpdate = true;
  cachedFloorGridTex = tex;
  return tex;
}

/**
 * Museum-grade Scandinavian architectural gallery pedestal (kit edition):
 * - Continuous smooth daylight sage-oatmeal cyclorama (zero horizon crease)
 * - Calibrated multi-scale drafting grid floor with architectural registration ticks
 * - Recessed dark floating shadow toe-kick grounded by a soft ambient occlusion halo
 * - World-UV-mapped pale quartersawn Nordic oak pedestal skirt (chamfered corners)
 * - Stepped machined brushed-brass gallery reveal molding (anisotropic PBR)
 * - Beveled seamless honed terrazzo top slab strictly resting its datum at `PLINTH_TOP_Y = 0.48`
 * - Flush hairline metric brass/pine scale inlay along the front lip
 */
export const DaylightStudioStage: React.FC<DaylightStudioStageProps> = ({
  showScaleTicks = true,
}) => {
  const pbr = useMemo(() => getKitPbrLibrary(), []);
  const backdropTex = useMemo(() => getCycloramaTexture(), []);
  const floorGridTex = useMemo(() => getDraftingFloorTexture(), []);

  const geos = useMemo(
    () => ({
      terrazzoSlab: getBeveledBoxGeometry(PLINTH_W, SLAB_H, PLINTH_D, 0.028, 3, 0.24, 34),
      brassCollarUpper: getBeveledBoxGeometry(
        PLINTH_W + 0.08,
        0.036,
        PLINTH_D + 0.08,
        0.011,
        2,
        0.38,
        30
      ),
      brassShadowBand: getBeveledBoxGeometry(
        PLINTH_W - 0.14,
        0.03,
        PLINTH_D - 0.14,
        0.008,
        1,
        0.4,
        30
      ),
      oakSkirt: getBeveledBoxGeometry(
        PLINTH_W - 0.3,
        0.2,
        PLINTH_D - 0.3,
        0.018,
        2,
        0.22,
        34
      ),
      toeKick: getBeveledBoxGeometry(
        PLINTH_W - 0.92,
        0.06,
        PLINTH_D - 0.92,
        0.008,
        1,
        0.3,
        30
      ),
      brassCornerFoot: getBeveledBoxGeometry(0.42, 0.024, 0.42, 0.006, 2, 0.6, 30),
    }),
    []
  );

  // Subtle tick positions spanning [-7.5, +7.5] every 0.5 unit along the front terrazzo edge
  const ticks = useMemo(() => Array.from({ length: 31 }, (_, i) => i - 15), []);
  const slabCenterY = PLINTH_TOP_Y - SLAB_H / 2;

  return (
    <group name="kit-daylight-studio-stage">
      {/* Continuous Daylight Gallery Cyclorama */}
      <mesh name="studio-cyclorama">
        <sphereGeometry args={[145, 32, 24]} />
        <meshBasicMaterial map={backdropTex} side={THREE.BackSide} depthWrite={false} />
      </mesh>

      {/* Multi-Scale Architectural Drafting Studio Floor */}
      <mesh
        name="studio-drafting-floor"
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.02, 0]}
        receiveShadow
      >
        <planeGeometry args={[190, 190]} />
        <meshStandardMaterial
          map={floorGridTex}
          roughness={0.93}
          metalness={0}
          envMapIntensity={0.42}
        />
      </mesh>

      {/* Soft perimeter ambient occlusion grounding the floating plinth skirt */}
      <ContactShadowPlane
        position={[0, -0.014, 0.15]}
        size={[PLINTH_W + 3.2, PLINTH_D + 3.0]}
        opacity={0.56}
      />

      {/* Recessed Floating Dark-Bronze Shadow Toe-Kick */}
      <mesh
        name="plinth-toe-kick"
        geometry={geos.toeKick}
        position={[0, 0.01, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color="#252C28" roughness={0.78} metalness={0.28} />
      </mesh>

      {/* Beveled Pale Quartersawn Nordic Oak Pedestal Skirt */}
      <mesh
        name="plinth-oak-skirt"
        geometry={geos.oakSkirt}
        position={[0, 0.135, 0]}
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
          envMapIntensity={0.72}
        />
      </mesh>

      {/* Dark Architectural Reveal Shadow Groove */}
      <mesh
        name="plinth-reveal-groove"
        geometry={geos.brassShadowBand}
        position={[0, 0.242, 0]}
        receiveShadow
      >
        <meshStandardMaterial
          map={pbr.darkBronze.map}
          normalMap={pbr.darkBronze.normalMap}
          normalScale={NS_BRONZE}
          roughnessMap={pbr.darkBronze.roughnessMap}
          roughness={1.0}
          metalness={0.82}
        />
      </mesh>

      {/* Stepped Machined Brushed-Brass Gallery Reveal Trim */}
      <mesh
        name="plinth-brass-trim"
        geometry={geos.brassCollarUpper}
        position={[0, 0.258, 0]}
        castShadow
        receiveShadow
      >
        <meshPhysicalMaterial
          map={pbr.brushedBrass.map}
          normalMap={pbr.brushedBrass.normalMap}
          normalScale={NS_BRASS}
          roughnessMap={pbr.brushedBrass.roughnessMap}
          roughness={1.0}
          metalness={0.92}
          clearcoat={0.22}
          clearcoatRoughness={0.2}
        />
      </mesh>

      {/* Beveled Honed Fine-Aggregate Terrazzo Stone Top Slab (top surface === 0.48) */}
      <mesh
        name="plinth-terrazzo-slab"
        geometry={geos.terrazzoSlab}
        position={[0, slabCenterY, 0]}
        castShadow
        receiveShadow
      >
        <meshPhysicalMaterial
          map={pbr.terrazzo.map}
          normalMap={pbr.terrazzo.normalMap}
          normalScale={NS_TERRAZZO}
          roughnessMap={pbr.terrazzo.roughnessMap}
          roughness={1.0}
          metalness={0.02}
          clearcoat={0.08}
          clearcoatRoughness={0.55}
          envMapIntensity={0.62}
        />
      </mesh>

      {/* Hairline Inlaid Brushed-Brass Front Drafting Baseline & Scale Graduations */}
      {showScaleTicks && (
        <group name="plinth-scale-inlay" position={[0, PLINTH_TOP_Y + 0.0025, PLINTH_D / 2 - 0.22]}>
          <mesh receiveShadow>
            <boxGeometry args={[15.1, 0.004, 0.016]} />
            <meshStandardMaterial
              map={pbr.brushedBrass.map}
              roughness={0.32}
              metalness={0.88}
            />
          </mesh>
          {ticks.map((idx) => {
            const isMajor = idx % 5 === 0;
            const isMid = !isMajor && idx % 2 === 0;
            const tickLen = isMajor ? 0.24 : isMid ? 0.12 : 0.065;
            const tickW = isMajor ? 0.026 : 0.014;
            return (
              <mesh key={idx} position={[idx * 0.5, 0.0005, -tickLen / 2]}>
                <boxGeometry args={[tickW, 0.004, tickLen]} />
                <meshStandardMaterial
                  color={isMajor ? SITE_PALETTE.pineDark : "#8F7A4D"}
                  roughness={isMajor ? 0.46 : 0.3}
                  metalness={isMajor ? 0.42 : 0.88}
                />
              </mesh>
            );
          })}
          {/* Recessed miter corner brass index squares */}
          {[-PLINTH_W / 2 + 0.34, PLINTH_W / 2 - 0.34].map((cx, ci) => (
            <mesh
              key={ci}
              geometry={geos.brassCornerFoot}
              position={[cx, -0.011, -0.12]}
            >
              <meshStandardMaterial
                map={pbr.brushedBrass.map}
                roughness={0.28}
                metalness={0.9}
              />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
};
