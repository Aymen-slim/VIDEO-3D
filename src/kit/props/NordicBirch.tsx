import React, { useMemo } from "react";
import * as THREE from "three";
import { getCachedGeometry } from "../geometry";
import { getKitPbrLibrary } from "../materials";
import { mulberry32 } from "../textures";

export interface NordicBirchProps {
  position: [number, number, number];
  scale?: number;
  /** Deterministic growth seed controlling bough forks and airy leaf-sprig placement. */
  seed?: number;
}

interface BranchJob {
  origin: THREE.Vector3;
  orientation: THREE.Quaternion;
  length: number;
  radius: number;
  level: number;
  sections: number;
  segments: number;
}

interface SectionSample {
  origin: THREE.Vector3;
  orientation: THREE.Quaternion;
  radius: number;
}

interface BirchPreset {
  maxLevel: number;
  length: number[];
  radius: number[];
  taper: number[];
  children: number[];
  childStart: number[];
  angleDeg: number[];
  gnarliness: number[];
  sections: number[];
  segments: number[];
  tropism: [number, number, number];
  tropismStrength: number[];
  sprigsPerTwig: number;
  sprigSize: number;
}

/**
 * Miniature architectural `Betula pendula` (Nordic silver birch) growth preset scaled to
 * match the existing ~3.6-unit diorama tree envelope cleanly at `scale = 1`.
 */
const BIRCH_PRESET: BirchPreset = {
  maxLevel: 2,
  length: [1.55, 1.05, 0.72],
  radius: [0.118, 0.56, 0.52],
  taper: [0.46, 0.62, 0.86],
  children: [6, 5, 0],
  childStart: [0, 0.58, 0.3],
  angleDeg: [0, 36, 40],
  gnarliness: [0.065, 0.14, 0.2],
  sections: [8, 6, 4],
  segments: [10, 7, 5],
  tropism: [0, 1, 0],
  tropismStrength: [0.12, 0.08, -0.05], // ascending trunk/boughs with graceful weeping silver-birch twig tips
  sprigsPerTwig: 6,
  sprigSize: 0.68,
};

function shuffledIndices(count: number, rng: () => number): number[] {
  const arr = Array.from({ length: count }, (_, i) => i);
  for (let i = count - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function compileNordicBirch(seed: number): {
  barkGeo: THREE.BufferGeometry;
  leafGeo: THREE.BufferGeometry;
} {
  const barkKey = `birch:bark:v2:${seed}`;
  const leafKey = `birch:leaf:v2:${seed}`;
  let builtLeaf: THREE.BufferGeometry | null = null;

  const barkGeo = getCachedGeometry(barkKey, () => {
    const rng = mulberry32(seed);
    const p = BIRCH_PRESET;
    const up = new THREE.Vector3(0, 1, 0);
    const axisX = new THREE.Vector3(1, 0, 0);
    const tropismDir = new THREE.Vector3(...p.tropism).normalize();

    const bPos: number[] = [];
    const bNorm: number[] = [];
    const bUv: number[] = [];
    const bCol: number[] = [];
    const bIdx: number[] = [];

    const lOrigins: { pos: THREE.Vector3; quat: THREE.Quaternion; size: number }[] = [];

    const qRoot = new THREE.Quaternion().setFromEuler(
      new THREE.Euler((rng() - 0.5) * 0.07, rng() * Math.PI * 2, (rng() - 0.5) * 0.07)
    );
    const queue: BranchJob[] = [
      {
        origin: new THREE.Vector3(0, -0.03, 0),
        orientation: qRoot,
        length: p.length[0],
        radius: p.radius[0],
        level: 0,
        sections: p.sections[0],
        segments: p.segments[0],
      },
    ];

    const colDarkBark = new THREE.Color("#4C4841");
    const colWhiteBark = new THREE.Color("#F4F1EA");
    const tmpColor = new THREE.Color();

    while (queue.length > 0) {
      const job = queue.shift()!;
      const baseVertex = bPos.length / 3;
      const curOrigin = job.origin.clone();
      const curQuat = job.orientation.clone();
      const secLen = job.length / job.sections;
      const samples: SectionSample[] = [];
      // Radius-proportional circumferential UV wrap preserves consistent lenticel density
      const uvWrapsX = Math.max(1, Math.round(job.radius * 9.5));
      let arcV = 0;

      for (let si = 0; si <= job.sections; si++) {
        const t = si / job.sections;
        // Subtle natural basal root collar flare at the bottom of the trunk
        const rootFlare = job.level === 0 ? Math.pow(Math.max(0, 1 - t * 3.8), 2) * 0.068 : 0;
        const rad = Math.max(0.004, job.radius * (1 - p.taper[job.level] * t) + rootFlare);

        // Dark fissured birch trunk base fading cleanly upward into chalky silver-white paper bark
        const barkTintT = THREE.MathUtils.smoothstep(curOrigin.y, 0.08, 0.62);
        const twigShade = job.level === 2 ? 0.78 : 1.0;
        tmpColor.copy(colDarkBark).lerp(colWhiteBark, barkTintT).multiplyScalar(twigShade);

        const uvV = arcV * 1.15;
        for (let ri = 0; ri <= job.segments; ri++) {
          const ang = (ri / job.segments) * Math.PI * 2;
          const radial = new THREE.Vector3(Math.cos(ang), 0, Math.sin(ang));
          const worldNorm = radial.clone().applyQuaternion(curQuat).normalize();
          const worldPos = worldNorm.clone().multiplyScalar(rad).add(curOrigin);

          bPos.push(worldPos.x, worldPos.y, worldPos.z);
          bNorm.push(worldNorm.x, worldNorm.y, worldNorm.z);
          bUv.push((ri / job.segments) * uvWrapsX, uvV);
          bCol.push(tmpColor.r, tmpColor.g, tmpColor.b);
        }

        samples.push({
          origin: curOrigin.clone(),
          orientation: curQuat.clone(),
          radius: rad,
        });

        const stepDir = up.clone().applyQuaternion(curQuat);
        curOrigin.addScaledVector(stepDir, secLen);
        arcV += secLen;

        // Deterministic organic wander + phototropic pull (zero spiral helices)
        const g = p.gnarliness[job.level];
        const qJitter = new THREE.Quaternion().setFromEuler(
          new THREE.Euler((rng() - 0.5) * 2 * g, (rng() - 0.5) * 0.45, (rng() - 0.5) * 2 * g)
        );
        curQuat.multiply(qJitter);

        const curUp = up.clone().applyQuaternion(curQuat);
        const pullAxis = new THREE.Vector3().crossVectors(curUp, tropismDir);
        const sinA = pullAxis.length();
        if (sinA > 1e-5) {
          pullAxis.divideScalar(sinA);
          const qPull = new THREE.Quaternion().setFromAxisAngle(
            pullAxis,
            p.tropismStrength[job.level]
          );
          curQuat.premultiply(qPull);
        }
        curQuat.normalize();
      }

      const stride = job.segments + 1;
      for (let si = 0; si < job.sections; si++) {
        for (let ri = 0; ri < job.segments; ri++) {
          const a = baseVertex + si * stride + ri;
          const b = a + 1;
          const c = a + stride;
          const d = b + stride;
          bIdx.push(a, c, b, b, c, d);
        }
      }

      const last = samples[samples.length - 1];
      if (job.level < p.maxLevel) {
        const nextLevel = job.level + 1;
        // Apical leader continuation preserves natural narrow oval Scandinavian silver-birch habit
        queue.push({
          origin: last.origin.clone(),
          orientation: last.orientation.clone(),
          length: p.length[nextLevel] * (job.level === 0 ? 1.06 : 0.88),
          radius: last.radius * 0.92,
          level: nextLevel,
          sections: p.sections[nextLevel],
          segments: p.segments[nextLevel],
        });

        // Stratified longitudinal slots + independently permuted azimuth slots (avoids whorls)
        const count = p.children[job.level];
        const start = p.childStart[nextLevel];
        const step = (1 - start) / count;
        const azOrder = shuffledIndices(count, rng);
        const azBase = rng();
        for (let slot = 0; slot < count; slot++) {
          const uAlong = THREE.MathUtils.clamp(start + (slot + 0.15 + rng() * 0.7) * step, 0, 0.98);
          const scaled = uAlong * (samples.length - 1);
          const i0 = Math.floor(scaled);
          const i1 = Math.min(samples.length - 1, i0 + 1);
          const alpha = scaled - i0;
          const sOrigin = new THREE.Vector3().lerpVectors(samples[i0].origin, samples[i1].origin, alpha);
          const sQuat = samples[i0].orientation.clone().slerp(samples[i1].orientation, alpha);
          const sRad = THREE.MathUtils.lerp(samples[i0].radius, samples[i1].radius, alpha);

          const azimuth = Math.PI * 2 * (azBase + (azOrder[slot] + (rng() - 0.5) * 0.42) / count);
          const emergence = THREE.MathUtils.degToRad(p.angleDeg[nextLevel] * (0.82 + rng() * 0.36));
          const childQuat = sQuat
            .clone()
            .multiply(new THREE.Quaternion().setFromAxisAngle(up, azimuth))
            .multiply(new THREE.Quaternion().setFromAxisAngle(axisX, emergence));

          queue.push({
            origin: sOrigin,
            orientation: childQuat,
            length: p.length[nextLevel] * (0.78 + rng() * 0.42) * (1.12 - uAlong * 0.28),
            radius: Math.max(0.008, sRad * p.radius[nextLevel]),
            level: nextLevel,
            sections: p.sections[nextLevel],
            segments: p.segments[nextLevel],
          });
        }
      } else {
        // Emit crossed botanical birch-sprig leaf clusters only along final tertiary shoots
        const count = p.sprigsPerTwig;
        const azOrder = shuffledIndices(count, rng);
        const azBase = rng();
        for (let s = 0; s < count; s++) {
          const uAlong = 0.22 + ((s + rng() * 0.7) / count) * 0.78;
          const scaled = Math.min(1, uAlong) * (samples.length - 1);
          const i0 = Math.floor(scaled);
          const i1 = Math.min(samples.length - 1, i0 + 1);
          const alpha = scaled - i0;
          const origin = new THREE.Vector3().lerpVectors(samples[i0].origin, samples[i1].origin, alpha);
          const quat = samples[i0].orientation
            .clone()
            .slerp(samples[i1].orientation, alpha)
            .multiply(
              new THREE.Quaternion().setFromAxisAngle(
                up,
                Math.PI * 2 * (azBase + (azOrder[s] + (rng() - 0.5) * 0.5) / count)
              )
            )
            .multiply(
              new THREE.Quaternion().setFromAxisAngle(axisX, THREE.MathUtils.degToRad(34 + rng() * 44))
            );
          lOrigins.push({
            pos: origin,
            quat,
            size: p.sprigSize * (0.76 + rng() * 0.48),
          });
        }
      }
    }

    // Compute volumetric crown center for smooth spherical foliage normal blending & crown AO
    const crownCenter = new THREE.Vector3();
    for (const lo of lOrigins) crownCenter.add(lo.pos);
    if (lOrigins.length > 0) crownCenter.divideScalar(lOrigins.length);
    let maxDist = 0.5;
    for (const lo of lOrigins) {
      maxDist = Math.max(maxDist, lo.pos.distanceTo(crownCenter));
    }

    // Editorial Scandinavian olive-sage palette gradient (inner AO -> mid foliage -> sunlit tips)
    const colInner = new THREE.Color("#526B5C");
    const colMid = new THREE.Color("#7E9676");
    const colTip = new THREE.Color("#B4C396");

    const lPos: number[] = [];
    const lNorm: number[] = [];
    const lUv: number[] = [];
    const lCol: number[] = [];
    const lIdx: number[] = [];

    const quadPts = [
      new THREE.Vector3(-0.5, 1, 0),
      new THREE.Vector3(-0.5, 0, 0),
      new THREE.Vector3(0.5, 0, 0),
      new THREE.Vector3(0.5, 1, 0),
    ];
    const quadUvs: [number, number][] = [
      [0, 1],
      [0, 0],
      [1, 0],
      [1, 1],
    ];

    for (const sprig of lOrigins) {
      const radialT = THREE.MathUtils.clamp(sprig.pos.distanceTo(crownCenter) / maxDist, 0, 1);
      const heightT = THREE.MathUtils.clamp((sprig.pos.y - (crownCenter.y - maxDist * 0.7)) / (maxDist * 1.6), 0, 1);
      const lightT = THREE.MathUtils.clamp(radialT * 0.48 + heightT * 0.52 + (rng() - 0.5) * 0.14, 0, 1);
      if (lightT < 0.52) {
        tmpColor.copy(colInner).lerp(colMid, lightT / 0.52);
      } else {
        tmpColor.copy(colMid).lerp(colTip, (lightT - 0.52) / 0.48);
      }

      for (const crossRot of [0, Math.PI * 0.5]) {
        const base = lPos.length / 3;
        const qCross = new THREE.Quaternion().setFromAxisAngle(up, crossRot);
        const cardNormal = new THREE.Vector3(0, 0, 1).applyQuaternion(qCross).applyQuaternion(sprig.quat);

        for (let k = 0; k < 4; k++) {
          const v = quadPts[k]
            .clone()
            .multiplyScalar(sprig.size)
            .applyQuaternion(qCross)
            .applyQuaternion(sprig.quat)
            .add(sprig.pos);

          // Blend 76% radial crown-volume normal + 24% card normal to eliminate flat-plane flips
          const volNormal = v.clone().sub(crownCenter);
          volNormal.y += 0.25;
          volNormal.normalize();
          const blended = volNormal.multiplyScalar(0.76).addScaledVector(cardNormal, 0.24).normalize();

          lPos.push(v.x, v.y, v.z);
          lNorm.push(blended.x, blended.y, blended.z);
          lUv.push(quadUvs[k][0], quadUvs[k][1]);
          lCol.push(tmpColor.r, tmpColor.g, tmpColor.b);
        }
        lIdx.push(base, base + 1, base + 2, base, base + 2, base + 3);
      }
    }

    builtLeaf = new THREE.BufferGeometry();
    builtLeaf.setAttribute("position", new THREE.Float32BufferAttribute(lPos, 3));
    builtLeaf.setAttribute("normal", new THREE.Float32BufferAttribute(lNorm, 3));
    builtLeaf.setAttribute("uv", new THREE.Float32BufferAttribute(lUv, 2));
    builtLeaf.setAttribute("color", new THREE.Float32BufferAttribute(lCol, 3));
    builtLeaf.setIndex(lIdx);
    builtLeaf.computeBoundingBox();
    builtLeaf.computeBoundingSphere();

    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(bPos, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(bNorm, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(bUv, 2));
    g.setAttribute("color", new THREE.Float32BufferAttribute(bCol, 3));
    g.setIndex(bIdx);
    g.computeBoundingBox();
    g.computeBoundingSphere();
    return g;
  });

  const leafGeo = getCachedGeometry(leafKey, () => builtLeaf ?? new THREE.BufferGeometry());
  return { barkGeo, leafGeo };
}

const NS_BARK = new THREE.Vector2(0.58, 0.58);

/**
 * Deterministic hierarchical Scandinavian silver birch (`Betula pendula`).
 * Grown iteratively with flared root collar, tapered curved boughs, radius-normalized
 * chalk-white lenticel bark UVs, and crossed botanical leaf-sprig cards shaded with
 * blended crown-volume normals and sage-olive interior-to-tip ambient occlusion tinting.
 */
export const NordicBirch: React.FC<NordicBirchProps> = ({
  position,
  scale = 1,
  seed = 1402,
}) => {
  const pbr = useMemo(() => getKitPbrLibrary(), []);
  const { barkGeo, leafGeo } = useMemo(() => compileNordicBirch(seed), [seed]);

  return (
    <group name="kit-nordic-birch" position={position} scale={scale}>
      <mesh geometry={barkGeo} castShadow receiveShadow>
        <meshStandardMaterial
          map={pbr.birchBark.map}
          normalMap={pbr.birchBark.normalMap}
          normalScale={NS_BARK}
          roughnessMap={pbr.birchBark.roughnessMap}
          roughness={1.0}
          metalness={0}
          vertexColors
          envMapIntensity={0.62}
        />
      </mesh>
      <mesh geometry={leafGeo} castShadow receiveShadow>
        <meshStandardMaterial
          map={pbr.birchLeafMap}
          alphaTest={0.44}
          side={THREE.DoubleSide}
          roughness={0.78}
          metalness={0}
          vertexColors
          envMapIntensity={0.58}
        />
      </mesh>
    </group>
  );
};
