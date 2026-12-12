import * as THREE from "three";

/**
 * Shared procedural geometry helpers for the VurderBoligen 3D Editorial Kit.
 *
 * Conventions (matching Three.js Y-up stage coordinates):
 * - Every visible manufactured edge carries a deliberate scale-appropriate bevel or fillet.
 * - Box/extruded surfaces receive uniform world-density planar UVs (no stretched UV stripes).
 * - Sculpted frames emit 4 individually mitered solid rails with along-rail `u` and
 *   across-profile `v` coordinates so directional brushed-metal grains follow every miter.
 * - Geometries are cached by parameter key (or memoized by caller) to avoid per-frame churn.
 */

const geometryCache = new Map<string, THREE.BufferGeometry>();

export function getCachedGeometry<T extends THREE.BufferGeometry>(
  key: string,
  factory: () => T
): T {
  const existing = geometryCache.get(key);
  if (existing) return existing as T;
  const created = factory();
  geometryCache.set(key, created);
  return created;
}

/**
 * Rounded 2D rectangle shape centered at the origin.
 */
export function createRoundedRectShape(
  width: number,
  height: number,
  radius: number
): THREE.Shape {
  const s = new THREE.Shape();
  const hw = width / 2;
  const hh = height / 2;
  const r = Math.max(0.0005, Math.min(radius, hw * 0.96, hh * 0.96));
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.absarc(hw - r, -hh + r, r, -Math.PI / 2, 0, false);
  s.lineTo(hw, hh - r);
  s.absarc(hw - r, hh - r, r, 0, Math.PI / 2, false);
  s.lineTo(-hw + r, hh);
  s.absarc(-hw + r, hh - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(-hw, -hh + r);
  s.absarc(-hw + r, -hh + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}

/**
 * Octagonal-chamfered 2D rectangle shape centered at the origin (crisp 45° architectural corners).
 */
export function createChamferRectShape(
  width: number,
  height: number,
  chamfer: number
): THREE.Shape {
  const s = new THREE.Shape();
  const hw = width / 2;
  const hh = height / 2;
  const c = Math.max(0, Math.min(chamfer, hw * 0.45, hh * 0.45));
  if (c <= 1e-5) {
    s.moveTo(-hw, -hh);
    s.lineTo(hw, -hh);
    s.lineTo(hw, hh);
    s.lineTo(-hw, hh);
    s.closePath();
    return s;
  }
  s.moveTo(-hw + c, -hh);
  s.lineTo(hw - c, -hh);
  s.lineTo(hw, -hh + c);
  s.lineTo(hw, hh - c);
  s.lineTo(hw - c, hh);
  s.lineTo(-hw + c, hh);
  s.lineTo(-hw, hh - c);
  s.lineTo(-hw, -hh + c);
  s.closePath();
  return s;
}

/**
 * Applies tri-planar box-projected UVs scaled in consistent world units (`uvScale` repeats/unit).
 * Eliminates anisotropic texture smear on vertical faces of slabs, skirts, plinths, and beams.
 */
export function applyWorldBoxUVs(
  geometry: THREE.BufferGeometry,
  uvScaleX = 1,
  uvScaleY = uvScaleX
): THREE.BufferGeometry {
  const g = geometry.index ? geometry.toNonIndexed() : geometry;
  g.computeVertexNormals();
  const pos = g.attributes.position;
  const norm = g.attributes.normal;
  const uvs = new Float32Array(pos.count * 2);

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const ax = Math.abs(norm.getX(i));
    const ay = Math.abs(norm.getY(i));
    const az = Math.abs(norm.getZ(i));

    let u = 0;
    let v = 0;
    if (ay >= ax && ay >= az) {
      // Top / bottom horizontal faces: run grain along X
      u = x * uvScaleX;
      v = z * uvScaleY;
    } else if (az >= ax) {
      // Front / back faces: run grain along X
      u = x * uvScaleX;
      v = y * uvScaleY;
    } else {
      // Left / right faces: run grain along Z
      u = z * uvScaleX;
      v = y * uvScaleY;
    }
    uvs[i * 2] = u;
    uvs[i * 2 + 1] = v;
  }

  g.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  return g;
}

/**
 * Recomputes per-corner vertex normals averaged strictly across neighboring triangles whose
 * face normals lie within `creaseAngleDeg`. Preserves crisp machined arrises while smoothly
 * shading fillets, chamfers, turned sections, and sculpted moldings.
 */
export function computeCreaseNormals(
  geometry: THREE.BufferGeometry,
  creaseAngleDeg = 34
): THREE.BufferGeometry {
  const g = geometry.index ? geometry.toNonIndexed() : geometry;
  const pos = g.attributes.position;
  const vertCount = pos.count;
  const triCount = Math.floor(vertCount / 3);
  const cosThreshold = Math.cos(THREE.MathUtils.degToRad(creaseAngleDeg));

  const faceNormals = new Float32Array(triCount * 3);
  const faceAreas = new Float32Array(triCount);
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  const ab = new THREE.Vector3();
  const ac = new THREE.Vector3();
  const cross = new THREE.Vector3();

  const quant = 1e4;
  const buckets = new Map<string, number[]>();

  for (let t = 0; t < triCount; t++) {
    const i0 = t * 3;
    a.fromBufferAttribute(pos, i0);
    b.fromBufferAttribute(pos, i0 + 1);
    c.fromBufferAttribute(pos, i0 + 2);
    ab.subVectors(b, a);
    ac.subVectors(c, a);
    cross.crossVectors(ab, ac);
    const len = cross.length();
    faceAreas[t] = len * 0.5;
    if (len > 1e-10) {
      faceNormals[t * 3] = cross.x / len;
      faceNormals[t * 3 + 1] = cross.y / len;
      faceNormals[t * 3 + 2] = cross.z / len;
    } else {
      faceNormals[t * 3 + 1] = 1;
    }

    for (let k = 0; k < 3; k++) {
      const vi = i0 + k;
      const key = `${Math.round(pos.getX(vi) * quant)},${Math.round(pos.getY(vi) * quant)},${Math.round(pos.getZ(vi) * quant)}`;
      let list = buckets.get(key);
      if (!list) {
        list = [];
        buckets.set(key, list);
      }
      list.push(t);
    }
  }

  const outNormals = new Float32Array(vertCount * 3);
  for (let t = 0; t < triCount; t++) {
    const fnx = faceNormals[t * 3];
    const fny = faceNormals[t * 3 + 1];
    const fnz = faceNormals[t * 3 + 2];
    const i0 = t * 3;
    for (let k = 0; k < 3; k++) {
      const vi = i0 + k;
      const key = `${Math.round(pos.getX(vi) * quant)},${Math.round(pos.getY(vi) * quant)},${Math.round(pos.getZ(vi) * quant)}`;
      const list = buckets.get(key)!;
      let sx = 0;
      let sy = 0;
      let sz = 0;
      for (let j = 0; j < list.length; j++) {
        const nt = list[j];
        const nx = faceNormals[nt * 3];
        const ny = faceNormals[nt * 3 + 1];
        const nz = faceNormals[nt * 3 + 2];
        const dot = fnx * nx + fny * ny + fnz * nz;
        if (dot >= cosThreshold) {
          const w = Math.max(1e-6, faceAreas[nt]);
          sx += nx * w;
          sy += ny * w;
          sz += nz * w;
        }
      }
      const slen = Math.hypot(sx, sy, sz);
      if (slen > 1e-10) {
        outNormals[vi * 3] = sx / slen;
        outNormals[vi * 3 + 1] = sy / slen;
        outNormals[vi * 3 + 2] = sz / slen;
      } else {
        outNormals[vi * 3] = fnx;
        outNormals[vi * 3 + 1] = fny;
        outNormals[vi * 3 + 2] = fnz;
      }
    }
  }

  g.setAttribute("normal", new THREE.BufferAttribute(outNormals, 3));
  return g;
}

/**
 * Centered machined solid block with exact outer bounding dimensions `[width, height, depth]`
 * and crisp beveled edges on all 12 arrises. Uses world-density box UVs and crease normals.
 */
export function getBeveledBoxGeometry(
  width: number,
  height: number,
  depth: number,
  bevel: number,
  bevelSegments = 2,
  uvScale = 0.25,
  creaseDeg = 38
): THREE.BufferGeometry {
  const b = Math.max(
    0.001,
    Math.min(bevel, width * 0.28, height * 0.36, depth * 0.28)
  );
  const key = `bbox:${width.toFixed(4)}:${height.toFixed(4)}:${depth.toFixed(4)}:${b.toFixed(4)}:${bevelSegments}:${uvScale.toFixed(3)}:${creaseDeg}`;
  return getCachedGeometry(key, () => {
    const coreW = Math.max(0.002, width - b * 2);
    const coreD = Math.max(0.002, depth - b * 2);
    const coreH = Math.max(0.002, height - b * 2);
    const shape = createRoundedRectShape(coreW, coreD, b * 0.35);
    const raw = new THREE.ExtrudeGeometry(shape, {
      depth: coreH,
      bevelEnabled: true,
      bevelThickness: b,
      bevelSize: b,
      bevelSegments,
      curveSegments: Math.max(2, bevelSegments + 1),
    });
    // ExtrudeGeometry builds along +Z; rotate so extrusion thickness lies along +Y centered at 0.
    raw.rotateX(-Math.PI / 2);
    raw.translate(0, -coreH / 2, 0);
    const withUV = applyWorldBoxUVs(raw, uvScale, uvScale);
    raw.dispose();
    computeCreaseNormals(withUV, creaseDeg);
    withUV.computeBoundingBox();
    withUV.computeBoundingSphere();
    return withUV;
  });
}

export interface FrameProfilePoint {
  /** Normalized transverse offset from inner aperture rim (`0`) to outer silhouette edge (`1`). */
  t: number;
  /** Local front elevation along +Z relative to datum plane (`z = 0`). */
  z: number;
}

/**
 * Clean Scandinavian architectural gallery molding profile:
 * inner crisp rabbet bead -> shadow cove -> broad subtle chamfered face -> sharp outer bevel return.
 */
export function buildArchitecturalFrameProfile(
  depth: number,
  variant: "gallery" | "liner" | "tray" = "gallery"
): FrameProfilePoint[] {
  if (variant === "liner") {
    return [
      { t: 0.0, z: depth * 0.32 },
      { t: 0.14, z: depth * 0.92 },
      { t: 0.32, z: depth * 1.0 },
      { t: 0.72, z: depth * 0.96 },
      { t: 0.9, z: depth * 0.78 },
      { t: 1.0, z: depth * 0.45 },
    ];
  }
  if (variant === "tray") {
    return [
      { t: 0.0, z: depth * 0.55 },
      { t: 0.12, z: depth * 0.94 },
      { t: 0.24, z: depth * 1.0 },
      { t: 0.78, z: depth * 0.98 },
      { t: 0.92, z: depth * 0.84 },
      { t: 1.0, z: depth * 0.52 },
    ];
  }
  // Scandinavian stepped architectural gallery rail with fine double grazing catch-light bevels
  return [
    { t: 0.0, z: depth * 0.24 },
    { t: 0.07, z: depth * 0.56 },
    { t: 0.14, z: depth * 0.62 },
    { t: 0.22, z: depth * 0.44 },
    { t: 0.3, z: depth * 0.86 },
    { t: 0.38, z: depth * 0.98 },
    { t: 0.78, z: depth * 1.0 },
    { t: 0.89, z: depth * 0.9 },
    { t: 0.96, z: depth * 0.72 },
    { t: 1.0, z: depth * 0.46 },
  ];
}

function mergeSimpleIndexedGeometries(
  geos: THREE.BufferGeometry[]
): THREE.BufferGeometry {
  let totalPos = 0;
  let totalUv = 0;
  let totalIdx = 0;
  for (const g of geos) {
    totalPos += g.attributes.position.count * 3;
    totalUv += g.attributes.uv.count * 2;
    totalIdx += g.index ? g.index.count : g.attributes.position.count;
  }
  const positions = new Float32Array(totalPos);
  const uvs = new Float32Array(totalUv);
  const indices = new Uint32Array(totalIdx);

  let posOffset = 0;
  let uvOffset = 0;
  let idxOffset = 0;
  let vertBase = 0;

  for (const g of geos) {
    const p = g.attributes.position.array as Float32Array;
    const u = g.attributes.uv.array as Float32Array;
    positions.set(p, posOffset);
    uvs.set(u, uvOffset);
    const count = g.attributes.position.count;
    if (g.index) {
      const idx = g.index.array;
      for (let i = 0; i < idx.length; i++) {
        indices[idxOffset + i] = idx[i] + vertBase;
      }
      idxOffset += idx.length;
    } else {
      for (let i = 0; i < count; i++) {
        indices[idxOffset + i] = vertBase + i;
      }
      idxOffset += count;
    }
    posOffset += p.length;
    uvOffset += u.length;
    vertBase += count;
    g.dispose();
  }

  const merged = new THREE.BufferGeometry();
  merged.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  merged.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  merged.setIndex(new THREE.BufferAttribute(indices, 1));
  return merged;
}

type RailOrientation = "top" | "bottom" | "left" | "right";

/**
 * Closed solid 4-rail mitered rectangular frame in the XY plane (aperture open cleanly inside
 * `innerWidth × innerHeight`, extending outward by `railWidthX` and `railWidthY`, spanning
 * `backZ .. max(profile.z)`).
 *
 * Adapted from the sculpted-gallery-frame miter sweep mechanism with outward-verified winding
 * on every rail and crease-split normals across crisp architectural chamfers.
 */
export function getMiteredFrameGeometry(
  innerWidth: number,
  innerHeight: number,
  railWidthX: number,
  railWidthY: number,
  frontDepth: number,
  backZ: number,
  variant: "gallery" | "liner" | "tray" = "gallery",
  uvDensity = 0.5
): THREE.BufferGeometry {
  const key = `mframe:${innerWidth.toFixed(4)}:${innerHeight.toFixed(4)}:${railWidthX.toFixed(4)}:${railWidthY.toFixed(4)}:${frontDepth.toFixed(4)}:${backZ.toFixed(4)}:${variant}:${uvDensity.toFixed(3)}`;
  return getCachedGeometry(key, () => {
    const profile = buildArchitecturalFrameProfile(frontDepth, variant);
    const ihw = innerWidth / 2;
    const ihh = innerHeight / 2;
    const orientations: RailOrientation[] = ["top", "bottom", "left", "right"];

    const railPoint = (
      orient: RailOrientation,
      t: number,
      s: number,
      z: number
    ): [number, number, number] => {
      const spanX = ihw + t * railWidthX;
      const spanY = ihh + t * railWidthY;
      const u = s * 2 - 1;
      if (orient === "top") {
        // s: 0 (left) -> 1 (right), t: 0 (inner/-Y) -> 1 (outer/+Y)
        return [u * spanX, spanY, z];
      }
      if (orient === "bottom") {
        // s: 0 (right) -> 1 (left), t: 0 (inner/+Y) -> 1 (outer/-Y)
        return [-u * spanX, -spanY, z];
      }
      if (orient === "right") {
        // s: 0 (top) -> 1 (bottom), t: 0 (inner/-X) -> 1 (outer/+X) -> (-Y) x (+X) = +Z outward
        return [spanX, -u * spanY, z];
      }
      // left: s: 0 (bottom) -> 1 (top), t: 0 (inner/+X) -> 1 (outer/-X) -> (+Y) x (-X) = +Z outward
      return [-spanX, u * spanY, z];
    };

    const rails = orientations.map((orient) => {
      const length =
        orient === "top" || orient === "bottom"
          ? innerWidth + railWidthX * 2
          : innerHeight + railWidthY * 2;
      const rW = orient === "top" || orient === "bottom" ? railWidthY : railWidthX;
      const positions: number[] = [];
      const uvs: number[] = [];
      const indices: number[] = [];

      const pushV = (p: [number, number, number], u: number, v: number) => {
        const id = positions.length / 3;
        positions.push(p[0], p[1], p[2]);
        uvs.push(u, v);
        return id;
      };

      const addQuad = (a: number, b: number, c: number, d: number) => {
        // Winding chosen so (b - a) x (c - a) points outward
        indices.push(a, b, c, b, d, c);
      };

      // Closed cross-section loop: front profile (0..n-1) followed by outer-back & inner-back
      const ring: { t: number; z: number; vDist: number }[] = [];
      let accumV = 0;
      for (let i = 0; i < profile.length; i++) {
        if (i > 0) {
          accumV += Math.hypot(
            (profile[i].t - profile[i - 1].t) * rW,
            profile[i].z - profile[i - 1].z
          );
        }
        ring.push({ t: profile[i].t, z: profile[i].z, vDist: accumV * uvDensity });
      }
      const last = profile[profile.length - 1];
      accumV += Math.abs(last.z - backZ);
      ring.push({ t: 1, z: backZ, vDist: accumV * uvDensity });
      accumV += rW;
      ring.push({ t: 0, z: backZ, vDist: accumV * uvDensity });

      const m = ring.length;
      const s0Ids: number[] = [];
      const s1Ids: number[] = [];
      const uLen = length * uvDensity;
      for (let i = 0; i < m; i++) {
        const pt = ring[i];
        s0Ids.push(pushV(railPoint(orient, pt.t, 0, pt.z), 0, pt.vDist));
        s1Ids.push(pushV(railPoint(orient, pt.t, 1, pt.z), uLen, pt.vDist));
      }

      for (let i = 0; i < m; i++) {
        const ni = (i + 1) % m;
        // For top rail: s increases +X, ring runs inner->outer (+Y along front) -> (+X) x (+Y) = +Z outward!
        addQuad(s0Ids[i], s1Ids[i], s0Ids[ni], s1Ids[ni]);
      }

      // Close miter end caps cleanly so each individual rail is watertight
      const capS0: number[] = [];
      const capS1: number[] = [];
      for (let i = 0; i < m; i++) {
        const pt = ring[i];
        capS0.push(pushV(railPoint(orient, pt.t, 0, pt.z), pt.t * rW * uvDensity, pt.z * uvDensity));
        capS1.push(pushV(railPoint(orient, pt.t, 1, pt.z), pt.t * rW * uvDensity, pt.z * uvDensity));
      }
      for (let i = 1; i < m - 1; i++) {
        indices.push(capS0[0], capS0[i + 1], capS0[i]);
        indices.push(capS1[0], capS1[i], capS1[i + 1]);
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
      geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
      geo.setIndex(indices);
      return geo;
    });

    const merged = mergeSimpleIndexedGeometries(rails);
    const crisp = computeCreaseNormals(merged, 26);
    merged.dispose();
    crisp.computeBoundingBox();
    crisp.computeBoundingSphere();
    return crisp;
  });
}

/**
 * Generates an extruded, chamfered rounded-plane geometry with normalized `[0, 1]` front UVs.
 */
export function getRoundedPlaneGeometry(
  width: number,
  height: number,
  radius: number,
  curveSegments = 48
): THREE.ShapeGeometry {
  const key = `rplane:${width.toFixed(4)}:${height.toFixed(4)}:${radius.toFixed(4)}:${curveSegments}`;
  return getCachedGeometry(key, () => {
    const g = new THREE.ShapeGeometry(
      createRoundedRectShape(width, height, radius),
      curveSegments
    );
    const pos = g.attributes.position;
    const uv = g.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      uv.setXY(i, (pos.getX(i) + width / 2) / width, (pos.getY(i) + height / 2) / height);
    }
    uv.needsUpdate = true;
    return g;
  });
}

/**
 * Creates a unit-height (Y: -0.5 .. +0.5) fluted architectural column shaft extruded in XZ
 * with crisp machined concave cove flutes recessed across both the front/back and side faces.
 * Unit-height scaling keeps animation zero-allocation per frame with zero geometry churn.
 */
export function getFlutedShaftGeometry(
  width: number,
  depth: number,
  flutesX = 5,
  flutesZ = 3
): THREE.BufferGeometry {
  const key = `fshaft:${width.toFixed(3)}:${depth.toFixed(3)}:${flutesX}:${flutesZ}`;
  return getCachedGeometry(key, () => {
    const hw = width / 2;
    const hd = depth / 2;
    const cornerChamfer = Math.min(width, depth) * 0.045;
    const marginX = Math.min(width * 0.11, 0.22);
    const marginZ = Math.min(depth * 0.13, 0.22);
    const fluteDepth = Math.min(width, depth) * 0.036;
    const arcSegs = 6;
    const pts: [number, number][] = [];

    const emitFlutedEdge = (
      x0: number,
      y0: number,
      x1: number,
      y1: number,
      inNx: number,
      inNy: number,
      margin: number,
      count: number
    ) => {
      const len = Math.hypot(x1 - x0, y1 - y0);
      const usable = Math.max(0.05, len - margin * 2);
      const pitch = usable / count;
      const fluteW = pitch * 0.68;
      const filletW = (pitch - fluteW) * 0.5;
      const dx = (x1 - x0) / len;
      const dy = (y1 - y0) / len;

      const at = (d: number, inset = 0): [number, number] => [
        x0 + dx * d + inNx * inset,
        y0 + dy * d + inNy * inset,
      ];

      pts.push(at(0));
      for (let i = 0; i < count; i++) {
        const start = margin + i * pitch + filletW;
        pts.push(at(start, 0));
        for (let s = 1; s < arcSegs; s++) {
          const theta = (s / arcSegs) * Math.PI;
          const u = start + (0.5 - 0.5 * Math.cos(theta)) * fluteW;
          const inset = Math.sin(theta) * fluteDepth;
          pts.push(at(u, inset));
        }
        pts.push(at(start + fluteW, 0));
      }
      pts.push(at(len));
    };

    // Counter-clockwise perimeter in XY (becomes XZ after rotateX(-PI/2))
    // Bottom edge (-Z in world -> -Y in shape)
    emitFlutedEdge(-hw + cornerChamfer, -hd, hw - cornerChamfer, -hd, 0, 1, marginX, flutesX);
    // Right edge (+X)
    emitFlutedEdge(hw, -hd + cornerChamfer, hw, hd - cornerChamfer, -1, 0, marginZ, flutesZ);
    // Top edge (+Z in world -> +Y in shape)
    emitFlutedEdge(hw - cornerChamfer, hd, -hw + cornerChamfer, hd, 0, -1, marginX, flutesX);
    // Left edge (-X)
    emitFlutedEdge(-hw, hd - cornerChamfer, -hw, -hd + cornerChamfer, 1, 0, marginZ, flutesZ);

    const shape = new THREE.Shape();
    shape.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) {
      shape.lineTo(pts[i][0], pts[i][1]);
    }
    shape.closePath();

    const raw = new THREE.ExtrudeGeometry(shape, {
      depth: 1,
      bevelEnabled: false,
      steps: 1,
    });
    raw.rotateX(-Math.PI / 2);
    raw.translate(0, -0.5, 0);
    const withUV = applyWorldBoxUVs(raw, 0.55, 0.55);
    raw.dispose();
    // Crease angle 46° keeps concave flutes silky-smooth while snapping crisp vertical fillets!
    computeCreaseNormals(withUV, 46);
    withUV.computeBoundingBox();
    withUV.computeBoundingSphere();
    return withUV;
  });
}

/**
 * Creates a solid extruded gabled prism centered in X and Z with bottom face sitting at `y = 0`.
 */
export function getGabledBlockGeometry(
  width: number,
  wallHeight: number,
  ridgeHeight: number,
  depth: number,
  bevel = 0.025
): THREE.BufferGeometry {
  const key = `gable:${width.toFixed(4)}:${wallHeight.toFixed(4)}:${ridgeHeight.toFixed(4)}:${depth.toFixed(4)}:${bevel.toFixed(4)}`;
  return getCachedGeometry(key, () => {
    const hw = Math.max(0.02, width / 2 - bevel);
    const wh = Math.max(0.02, wallHeight);
    const rh = Math.max(wh + 0.02, ridgeHeight - bevel);
    const coreD = Math.max(0.02, depth - bevel * 2);
    const s = new THREE.Shape();
    s.moveTo(-hw, bevel);
    s.lineTo(hw, bevel);
    s.lineTo(hw, wh);
    s.lineTo(0, rh);
    s.lineTo(-hw, wh);
    s.closePath();
    const raw = new THREE.ExtrudeGeometry(s, {
      depth: coreD,
      bevelEnabled: bevel > 0,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 3,
    });
    raw.translate(0, 0, -coreD / 2);
    const withUV = applyWorldBoxUVs(raw, 0.8, 0.8);
    raw.dispose();
    computeCreaseNormals(withUV, 32);
    withUV.computeBoundingBox();
    withUV.computeBoundingSphere();
    return withUV;
  });
}
