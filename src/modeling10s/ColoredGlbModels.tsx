import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { staticFile, useDelayRender } from "remotion";

export type ModelKind = "house" | "borettslag" | "birch";

const MODEL_PATHS: Record<ModelKind, string> = {
  house: "models/01-norwegian-house.glb",
  borettslag: "models/02-borettslag-building.glb",
  birch: "models/08-nordic-birch-tree.glb",
};

interface ProcessedModelData {
  geometry: THREE.BufferGeometry;
  height: number;
  width: number;
  depth: number;
  vertexCount: number;
  triangleCount: number;
}

const processedCache = new Map<ModelKind, Promise<ProcessedModelData>>();

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/** Deterministic 3D micro-noise in [0, 1] for subtle natural pigment variation */
function hashNoise3(x: number, y: number, z: number): number {
  const s = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453;
  return s - Math.floor(s);
}

/**
 * Computes a fast per-sector outer wall radius table so recessed windows,
 * doorways, and balcony alcoves on raw untextured shape GLBs get rich glass/shadow colors!
 */
function buildOuterRadiusGrid(
  pos: THREE.BufferAttribute,
  minY: number,
  height: number,
  sectors: number,
  bands: number
): Float32Array {
  const grid = new Float32Array(sectors * bands);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const h = clamp01((y - minY) / height);
    const b = Math.min(bands - 1, Math.floor(h * bands));
    const ang = Math.atan2(z, x) + Math.PI; // [0, 2PI]
    const s = Math.min(sectors - 1, Math.floor((ang / (Math.PI * 2)) * sectors));
    const r = Math.hypot(x, z);
    const idx = b * sectors + s;
    if (r > grid[idx]) grid[idx] = r;
  }
  return grid;
}

/**
 * Applies handcrafted multi-zone Scandinavian architectural vertex colors to a normalized GLB geometry.
 * Colors are stored in linear space (THREE.Color.set converts sRGB hex -> linear automatically).
 */
function applyProceduralColors(geom: THREE.BufferGeometry, kind: ModelKind): void {
  const pos = geom.getAttribute("position") as THREE.BufferAttribute;
  const norm = geom.getAttribute("normal") as THREE.BufferAttribute;
  geom.computeBoundingBox();
  const bb = geom.boundingBox!;
  const minY = bb.min.y;
  const height = Math.max(0.001, bb.max.y - bb.min.y);

  const colors = new Float32Array(pos.count * 3);
  const c = new THREE.Color();
  const cAlt = new THREE.Color();

  const SECTORS = 48;
  const BANDS = 10;
  const outerGrid = kind !== "birch" ? buildOuterRadiusGrid(pos, minY, height, SECTORS, BANDS) : null;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const nx = norm.getX(i);
    const ny = norm.getY(i);
    const nz = norm.getZ(i);
    const h = clamp01((y - minY) / height);
    const r = Math.hypot(x, z);
    const micro = (hashNoise3(x * 7.3, y * 7.3, z * 7.3) - 0.5) * 0.05;

    if (kind === "house") {
      // 01-norwegian-house: Classic Norwegian Falu Terracotta Red timber home,
      // crisp cream corner/eave trim, dark Nordic slate pitched roof, warm stone base, sage lawn plinth.
      let recess = 0;
      if (outerGrid && h > 0.21 && h < 0.53) {
        const b = Math.min(BANDS - 1, Math.floor(h * BANDS));
        const ang = Math.atan2(z, x) + Math.PI;
        const s = Math.min(SECTORS - 1, Math.floor((ang / (Math.PI * 2)) * SECTORS));
        recess = outerGrid[b * SECTORS + s] - r;
      }

      if (h < 0.135) {
        // Base diorama lawn & dressed granite plinth skirt
        if (ny > 0.42) {
          c.set("#77916C");
          cAlt.set("#8EA580");
          c.lerp(cAlt, clamp01(0.45 + Math.sin(x * 6 + z * 5) * 0.35 + micro));
        } else {
          c.set("#7D7A71");
          c.offsetHSL(0, 0, micro * 0.6);
        }
      } else if (h < 0.205) {
        // Warm Nordic dressed stone foundation & porch steps
        c.set("#A8A498");
        c.offsetHSL(0, 0, micro * 0.5);
      } else if (h >= 0.49 && ny > 0.27) {
        // Pitched Norwegian dark charcoal slate roof with subtle shingle ridge variation
        const shingle = Math.sin(h * 145) * 0.028;
        c.set("#2E373D");
        cAlt.set("#445058");
        c.lerp(cAlt, clamp01(0.25 + (h - 0.49) * 0.9 + shingle));
      } else if (h >= 0.47 && h < 0.555 && ny <= 0.27 && ny > -0.35) {
        // Crisp off-white Norwegian fascia & eave trim
        c.set("#F3EFE6");
      } else if (h > 0.83 && r < 0.42 && Math.abs(ny) < 0.4) {
        // Brick chimney rising above roof ridge
        c.set("#8D4C3A");
      } else {
        // Timber clapboard walls (classic Norwegian Falu terracotta red)
        const clapboard = Math.sin(h * 150) * 0.025;
        c.set("#B9593E");
        cAlt.set("#CC6A4B");
        c.lerp(cAlt, clamp01(0.32 + clapboard + micro));

        // Crisp Nordic cream corner boards
        if (Math.abs(nx) > 0.34 && Math.abs(nz) > 0.34 && Math.abs(ny) < 0.3 && h < 0.52) {
          c.set("#F4F0E6");
        }
        // Horizontal window sill / porch deck ledges
        if (ny > 0.55 && h < 0.48) {
          c.set("#E9E4D8");
        }
        // Recessed window panes & doorway alcoves -> deep glass blue-slate with warm sunlit tint
        if (recess > 0.048 && Math.abs(ny) < 0.35) {
          const warmPane = smoothstep(0.05, 0.11, recess);
          c.set("#273A42");
          cAlt.set("#E6C080");
          // Warm interior glow hint in central window panes
          const glowBias = Math.sin(x * 11 + z * 9) > 0.25 ? 0.38 : 0.08;
          c.lerp(cAlt, warmPane * glowBias);
        }
      }
    } else if (kind === "borettslag") {
      // 02-borettslag-building: Modern Scandinavian Borettslag apartment block
      // Sage-pine architectural facade + warm cream limestone bands + Nordic oak balconies + zinc roof.
      let recess = 0;
      if (outerGrid && h > 0.2 && h < 0.85) {
        const b = Math.min(BANDS - 1, Math.floor(h * BANDS));
        const ang = Math.atan2(z, x) + Math.PI;
        const s = Math.min(SECTORS - 1, Math.floor((ang / (Math.PI * 2)) * SECTORS));
        recess = outerGrid[b * SECTORS + s] - r;
      }

      if (h < 0.135) {
        // Courtyard lawn & terrazzo stone plinth
        if (ny > 0.42) {
          c.set("#7F9574");
          cAlt.set("#C5C2B6");
          const pathMix = smoothstep(0.55, 0.92, r);
          c.lerp(cAlt, pathMix * 0.45);
        } else {
          c.set("#848178");
        }
      } else if (h < 0.215) {
        // Ground-floor architectural concrete base
        c.set("#99978E");
      } else if (h >= 0.855) {
        // Dark architectural standing-seam roof & crisp parapet cap
        if (ny > 0.32) {
          c.set("#343E43");
          cAlt.set("#49555C");
          c.lerp(cAlt, clamp01(0.3 + Math.sin(x * 24) * 0.15));
        } else {
          c.set("#E2DFD5");
        }
      } else if (Math.abs(ny) > 0.45) {
        // Balcony slabs, ledges & Nordic oak timber soffits
        if (ny > 0.45) {
          c.set("#E7E4DA");
        } else {
          c.set("#C69A6B");
        }
      } else {
        // Main multi-story Scandinavian facade: clean warm limestone & deep pine-sage architectural zones
        const floorStripe = Math.sin(h * 46);
        const sideBand = Math.abs(nx) > 0.65;
        if (sideBand) {
          c.set("#5E736B"); // Deep Scandinavian pine-sage gable facades
          cAlt.set("#6F857C");
          c.lerp(cAlt, clamp01(0.4 + floorStripe * 0.12 + micro));
        } else {
          c.set("#E3DFD4"); // Warm Nordic limestone front/back facades
          cAlt.set("#CFCBBF");
          c.lerp(cAlt, clamp01(0.28 + floorStripe * 0.15 + micro));
        }

        // Recessed balcony alcoves & window bays -> deep pine-slate glass + subtle oak/terracotta accent
        if (recess > 0.05) {
          const depthT = smoothstep(0.05, 0.13, recess);
          c.set("#283C42");
          cAlt.set("#C99664");
          c.lerp(cAlt, depthT * (h < 0.45 ? 0.22 : 0.12));
        }
      }
    } else {
      // 08-nordic-birch-tree: Authentic white Nordic birch bark with charcoal lenticel bands
      // and lush multi-tone sage / emerald / sunlit chartreuse Scandinavian birch foliage!
      const isTrunk = h < 0.235 || (h < 0.44 && r < 0.145);

      if (h < 0.065) {
        // Mossy forest root collar
        c.set("#5B6F56");
      } else if (isTrunk) {
        // Papery white birch bark + horizontal charcoal lenticel rings
        const ang = Math.atan2(z, x);
        const barkBand =
          Math.sin(y * 38.0 + Math.sin(ang * 3.0) * 1.4) *
          Math.cos(y * 17.0 - ang * 2.0);
        c.set("#F2EFE8");
        if (barkBand > 0.62) {
          c.set("#34322D");
        } else if (barkBand > 0.48) {
          c.set("#9C988E");
        }
      } else {
        // Layered Nordic birch foliage: pine shadow underneath -> sage mid -> sunlit birch crown tips
        const sunFactor = clamp01(ny * 0.55 + h * 0.65 - 0.1 + micro * 2.2);
        const leafCluster = Math.sin(x * 16 + y * 13 + z * 15) * 0.5 + 0.5;
        if (sunFactor < 0.38) {
          c.set("#3D5B4C"); // deep pine shadow
          cAlt.set("#5C7F62");
          c.lerp(cAlt, sunFactor / 0.38);
        } else if (sunFactor < 0.72) {
          c.set("#5F8464"); // Scandinavian sage-emerald
          cAlt.set("#8EAA78");
          c.lerp(cAlt, (sunFactor - 0.38) / 0.34);
        } else {
          c.set("#96B37C"); // Sunlit Nordic birch foliage
          cAlt.set("#C3D696");
          c.lerp(cAlt, clamp01(((sunFactor - 0.72) / 0.28) * 0.75 + leafCluster * 0.25));
        }
      }
    }

    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }

  geom.setAttribute("color", new THREE.BufferAttribute(colors, 3));
}

async function loadAndProcessGlb(kind: ModelKind): Promise<ProcessedModelData> {
  const url = staticFile(MODEL_PATHS[kind]);
  const loader = new GLTFLoader();
  const gltf = await loader.loadAsync(url);

  let foundGeom: THREE.BufferGeometry | null = null;
  gltf.scene.traverse((obj) => {
    if (!foundGeom && (obj as THREE.Mesh).isMesh) {
      const m = obj as THREE.Mesh;
      foundGeom = m.geometry.clone();
    }
  });

  if (!foundGeom) {
    throw new Error(`No mesh found in ${url}`);
  }

  const geom: THREE.BufferGeometry = foundGeom;
  geom.computeBoundingBox();
  const bb = geom.boundingBox!;
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  bb.getSize(size);
  bb.getCenter(center);

  // Normalize: rest cleanly on y = 0, centered on X/Z, unit max dimension = 1
  const maxDim = Math.max(size.x, size.y, size.z, 0.001);
  const scale = 1 / maxDim;
  geom.translate(-center.x, -bb.min.y, -center.z);
  geom.scale(scale, scale, scale);
  geom.computeVertexNormals();
  geom.computeBoundingBox();

  applyProceduralColors(geom, kind);

  const finalSize = new THREE.Vector3();
  geom.boundingBox!.getSize(finalSize);
  const posAttr = geom.getAttribute("position");
  const idxAttr = geom.getIndex();

  return {
    geometry: geom,
    height: finalSize.y,
    width: finalSize.x,
    depth: finalSize.z,
    vertexCount: posAttr.count,
    triangleCount: idxAttr ? Math.floor(idxAttr.count / 3) : Math.floor(posAttr.count / 3),
  };
}

function getProcessedGlbPromise(kind: ModelKind): Promise<ProcessedModelData> {
  let p = processedCache.get(kind);
  if (!p) {
    p = loadAndProcessGlb(kind);
    processedCache.set(kind, p);
  }
  return p;
}

/**
 * Remotion-safe GLB loader hook that blocks frame capture via useDelayRender()
 * until the GLB is parsed, normalized, normal-computed, and procedurally colored.
 */
export function useColoredGlb(kind: ModelKind): ProcessedModelData | null {
  const [data, setData] = useState<ProcessedModelData | null>(null);
  const { delayRender, continueRender } = useDelayRender();

  useEffect(() => {
    let active = true;
    const handle = delayRender(`Loading & coloring GLB: ${kind}`);
    getProcessedGlbPromise(kind)
      .then((res) => {
        if (active) setData(res);
        continueRender(handle);
      })
      .catch((err) => {
        console.error(`Failed loading GLB ${kind}:`, err);
        continueRender(handle);
      });
    return () => {
      active = false;
    };
  }, [kind, delayRender, continueRender]);

  return data;
}

interface CustomShaderUniforms {
  uScanProgress: { value: number };
  uScanGlow: { value: number };
  uHeight: { value: number };
  uWindTime: { value: number };
  uWindAmp: { value: number };
  uWindPhase: { value: number };
  uSculptWave: { value: number };
  uScanColor: { value: THREE.Color };
}

export interface AnimatedGlbModelProps {
  kind: ModelKind;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number | [number, number, number];
  /** 0 = raw clay + blueprint grid, 0..1 = laser scan sweeping up, >=1.15 = fully painted PBR */
  colorReveal?: number;
  /** Emissive laser scan ring intensity (0..1) */
  scanGlow?: number;
  /** Wireframe topology overlay opacity (0..1) */
  wireframeOpacity?: number;
  /** Deterministic time in seconds (frame / fps) for shader wind/sculpt motion */
  timeSec?: number;
  /** Vertex wind sway amplitude (0 for buildings, ~0.07-0.13 for birch trees) */
  windAmp?: number;
  /** Phase offset so sibling birch trees sway organically out of sync */
  windPhase?: number;
  /** Subtle modeling sculpt ripple during materialization (0..1) */
  sculptWave?: number;
  /** Scan laser color hex */
  scanColor?: string;
  roughness?: number;
  visible?: boolean;
}

/**
 * Renders any of the 3 user GLB models with:
 * - Multi-zone Scandinavian procedural PBR vertex colors
 * - Deterministic GLSL shader for Clay -> Glowing 3D Laser Scan -> Painted Color sweep
 * - Deterministic GLSL vertex wind-sway & leaf flutter (anchored at y = 0)
 * - Optional crisp architectural 3D wireframe topology cage overlay
 */
export const AnimatedGlbModel: React.FC<AnimatedGlbModelProps> = ({
  kind,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  colorReveal = 1.25,
  scanGlow = 0,
  wireframeOpacity = 0,
  timeSec = 0,
  windAmp = 0,
  windPhase = 0,
  sculptWave = 0,
  scanColor = "#147A53",
  roughness = 0.72,
  visible = true,
}) => {
  const model = useColoredGlb(kind);

  const uniformsRef = useRef<CustomShaderUniforms>({
    uScanProgress: { value: colorReveal },
    uScanGlow: { value: scanGlow },
    uHeight: { value: 1.0 },
    uWindTime: { value: timeSec },
    uWindAmp: { value: windAmp },
    uWindPhase: { value: windPhase },
    uSculptWave: { value: sculptWave },
    uScanColor: { value: new THREE.Color(scanColor) },
  });

  const material = useMemo(() => {
    const mat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness,
      metalness: 0.06,
    });

    mat.customProgramCacheKey = () => "modeling10s-scan-wind-pbr-v1";
    mat.onBeforeCompile = (shader) => {
      const u = uniformsRef.current;
      shader.uniforms.uScanProgress = u.uScanProgress;
      shader.uniforms.uScanGlow = u.uScanGlow;
      shader.uniforms.uHeight = u.uHeight;
      shader.uniforms.uWindTime = u.uWindTime;
      shader.uniforms.uWindAmp = u.uWindAmp;
      shader.uniforms.uWindPhase = u.uWindPhase;
      shader.uniforms.uSculptWave = u.uSculptWave;
      shader.uniforms.uScanColor = u.uScanColor;

      shader.vertexShader = shader.vertexShader
        .replace(
          "#include <common>",
          `#include <common>
          uniform float uHeight;
          uniform float uWindTime;
          uniform float uWindAmp;
          uniform float uWindPhase;
          uniform float uSculptWave;
          uniform float uScanProgress;
          varying vec3 vModelLocalPos;`
        )
        .replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>
          vModelLocalPos = position;
          float hNorm = clamp(position.y / max(uHeight, 0.001), 0.0, 1.0);

          // 1. Deterministic 3D Wind Sway & Canopy Leaf Flutter (for birch trees)
          if (uWindAmp > 0.0001) {
            float bend = pow(hNorm, 1.65);
            float t = uWindTime * 2.5 + uWindPhase;
            float swayX = (sin(t) * 0.72 + sin(t * 2.15 + 0.8) * 0.28) * uWindAmp * bend;
            float swayZ = (cos(t * 0.88 + 0.4) * 0.65 + sin(t * 1.9) * 0.35) * uWindAmp * 0.65 * bend;
            float canopyMask = smoothstep(0.24, 0.48, hNorm);
            float rHoriz = length(position.xz);
            float leafFlutter = sin(uWindTime * 7.2 + position.x * 16.0 + position.y * 12.0 + position.z * 14.0 + uWindPhase)
              * uWindAmp * 0.14 * canopyMask * smoothstep(0.08, 0.28, rHoriz);
            transformed.x += swayX + leafFlutter;
            transformed.z += swayZ + leafFlutter * 0.7;
            transformed.y -= (swayX * swayX + swayZ * swayZ) * 0.28;
          }

          // 2. Subtle Architectural Sculpt Expansion right along the 3D scan wave
          if (uSculptWave > 0.0001) {
            float scanH = uScanProgress;
            float distScan = abs(hNorm - scanH);
            float wavePulse = exp(-distScan * distScan * 42.0) * uSculptWave * 0.028;
            transformed += normal * wavePulse;
          }`
        );

      shader.fragmentShader = shader.fragmentShader
        .replace(
          "#include <common>",
          `#include <common>
          uniform float uScanProgress;
          uniform float uScanGlow;
          uniform float uHeight;
          uniform vec3 uScanColor;
          varying vec3 vModelLocalPos;`
        )
        .replace(
          "#include <color_fragment>",
          `#include <color_fragment>
          float fNormY = clamp(vModelLocalPos.y / max(uHeight, 0.001), 0.0, 1.0);
          float paintMask = 1.0 - smoothstep(uScanProgress - 0.035, uScanProgress + 0.035, fNormY);

          // Crisp architectural studio clay + subtle 3D CAD contour grid on unpainted region
          vec3 clayCol = vec3(0.68, 0.70, 0.66);
          float gridY = abs(fract(vModelLocalPos.y * 14.0) - 0.5);
          float gridX = abs(fract(vModelLocalPos.x * 14.0) - 0.5);
          float gridZ = abs(fract(vModelLocalPos.z * 14.0) - 0.5);
          float gridLine = 1.0 - smoothstep(0.02, 0.075, min(gridY, min(gridX, gridZ)));
          vec3 clayGrid = mix(clayCol, vec3(0.32, 0.42, 0.38), gridLine * 0.45);

          diffuseColor.rgb = mix(clayGrid, diffuseColor.rgb, paintMask);`
        )
        .replace(
          "#include <emissivemap_fragment>",
          `#include <emissivemap_fragment>
          float eNormY = clamp(vModelLocalPos.y / max(uHeight, 0.001), 0.0, 1.0);
          float bandDist = abs(eNormY - uScanProgress);
          float scanLine = exp(-bandDist * bandDist * 380.0) * uScanGlow;
          totalEmissiveRadiance += uScanColor * scanLine * 2.2;`
        );
    };

    return mat;
  }, [roughness]);

  const wireMaterial = useMemo(() => {
    return new THREE.MeshBasicMaterial({
      color: new THREE.Color("#147A53"),
      wireframe: true,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
  }, []);

  useEffect(() => {
    return () => {
      material.dispose();
      wireMaterial.dispose();
    };
  }, [material, wireMaterial]);

  // Update uniforms deterministically before every frame render
  useLayoutEffect(() => {
    const u = uniformsRef.current;
    u.uScanProgress.value = colorReveal;
    u.uScanGlow.value = scanGlow;
    u.uHeight.value = model ? model.height : 1.0;
    u.uWindTime.value = timeSec;
    u.uWindAmp.value = windAmp;
    u.uWindPhase.value = windPhase;
    u.uSculptWave.value = sculptWave;
    u.uScanColor.value.set(scanColor);
    wireMaterial.opacity = wireframeOpacity;
  }, [
    colorReveal,
    scanGlow,
    model,
    timeSec,
    windAmp,
    windPhase,
    sculptWave,
    scanColor,
    wireframeOpacity,
    wireMaterial,
  ]);

  if (!model || !visible) return null;

  const scaleArr: [number, number, number] =
    typeof scale === "number" ? [scale, scale, scale] : scale;

  return (
    <group position={position} rotation={rotation} scale={scaleArr}>
      <mesh geometry={model.geometry} material={material} castShadow receiveShadow />
      {wireframeOpacity > 0.01 && (
        <mesh
          geometry={model.geometry}
          material={wireMaterial}
          scale={[1.003, 1.003, 1.003]}
        />
      )}
    </group>
  );
};
