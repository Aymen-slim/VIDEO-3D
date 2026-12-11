import React, { useMemo } from "react";
import * as THREE from "three";
import { geoMercator } from "d3-geo";
import { feature } from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import type { Feature, MultiPolygon, Polygon, Position } from "geojson";
import worldAtlas from "world-atlas/countries-50m.json";

export interface NorwegianCity {
  name: string;
  lon: number;
  lat: number;
  tier: "primary" | "major";
}

export const NORWEGIAN_CITIES: NorwegianCity[] = [
  { name: "Oslo", lon: 10.7522, lat: 59.9139, tier: "primary" },
  { name: "Bærum", lon: 10.525, lat: 59.891, tier: "major" },
  { name: "Drammen", lon: 10.2045, lat: 59.744, tier: "major" },
  { name: "Kristiansand", lon: 8.0182, lat: 58.1599, tier: "major" },
  { name: "Stavanger", lon: 5.7331, lat: 58.97, tier: "primary" },
  { name: "Bergen", lon: 5.3221, lat: 60.3913, tier: "primary" },
  { name: "Trondheim", lon: 10.3951, lat: 63.4305, tier: "primary" },
  { name: "Tromsø", lon: 18.9553, lat: 69.6492, tier: "primary" },
];

// Additional realistic Norwegian population clusters for glowing homeowner dots
const POPULATION_CENTERS: Array<{ lon: number; lat: number; spreadLon: number; spreadLat: number; count: number }> = [
  { lon: 10.75, lat: 59.92, spreadLon: 0.95, spreadLat: 0.48, count: 42 }, // Oslo / Akershus / Bærum
  { lon: 10.22, lat: 59.68, spreadLon: 0.72, spreadLat: 0.42, count: 22 }, // Drammen / Vestfold / Østfold
  { lon: 8.15, lat: 58.38, spreadLon: 0.95, spreadLat: 0.35, count: 16 }, // Kristiansand / Agder
  { lon: 5.82, lat: 58.96, spreadLon: 0.55, spreadLat: 0.45, count: 22 }, // Stavanger / Sandnes / Rogaland
  { lon: 5.48, lat: 60.38, spreadLon: 0.65, spreadLat: 0.52, count: 26 }, // Bergen / Vestland
  { lon: 6.45, lat: 62.45, spreadLon: 0.95, spreadLat: 0.48, count: 14 }, // Ålesund / Molde / Møre
  { lon: 10.42, lat: 63.42, spreadLon: 0.95, spreadLat: 0.55, count: 22 }, // Trondheim / Trøndelag
  { lon: 10.85, lat: 60.88, spreadLon: 0.85, spreadLat: 0.58, count: 14 }, // Innlandet / Hamar / Lillehammer
  { lon: 14.42, lat: 67.28, spreadLon: 0.85, spreadLat: 0.65, count: 12 }, // Bodø / Nordland
  { lon: 18.95, lat: 69.62, spreadLon: 1.15, spreadLat: 0.55, count: 12 }, // Tromsø / Troms
  { lon: 23.68, lat: 70.05, spreadLon: 2.2, spreadLat: 0.55, count: 10 }, // Alta / Finnmark
];

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pointInRing(pt: [number, number], ring: Position[]): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i][0];
    const yi = ring[i][1];
    const xj = ring[j][0];
    const yj = ring[j][1];
    const intersect =
      yi > pt[1] !== yj > pt[1] &&
      pt[0] < ((xj - xi) * (pt[1] - yi)) / (yj - yi + 1e-12) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

interface NorwayMapGeometryData {
  extrudeGeometries: THREE.ExtrudeGeometry[];
  coastlineGeometries: THREE.BufferGeometry[];
  cityPositions: Array<NorwegianCity & { x: number; y: number }>;
  dotPositions: Array<{ x: number; y: number; delay: number; size: number }>;
}

let cachedNorwayMap: NorwayMapGeometryData | null = null;

function buildNorwayMapData(): NorwayMapGeometryData {
  if (cachedNorwayMap) return cachedNorwayMap;

  const topo = worldAtlas as unknown as Topology<{ countries: GeometryCollection }>;
  const countries = feature(topo, topo.objects.countries);
  const norwayRaw = countries.features.find((f) => String(f.id) === "578") as
    | Feature<MultiPolygon | Polygon>
    | undefined;

  if (!norwayRaw) {
    throw new Error("Norway (ISO 578) not found in world-atlas/countries-50m.json");
  }

  // Extract mainland Norway + Lofoten & coastal islands (exclude distant Svalbard > 72.5N)
  const rawPolys: Position[][][] =
    norwayRaw.geometry.type === "MultiPolygon"
      ? norwayRaw.geometry.coordinates
      : [norwayRaw.geometry.coordinates];

  const mainlandPolys = rawPolys.filter((poly) => {
    const outer = poly[0];
    const maxLat = Math.max(...outer.map((c) => c[1]));
    const minLon = Math.min(...outer.map((c) => c[0]));
    // Exclude Svalbard (>72.5N) and distant Jan Mayen (<4.0E) so mainland Norway + Lofoten fills the frame!
    return maxLat < 72.5 && minLon > 4.0 && outer.length >= 6;
  });

  const mainlandFeature: Feature<MultiPolygon> = {
    type: "Feature",
    properties: {},
    geometry: {
      type: "MultiPolygon",
      coordinates: mainlandPolys,
    },
  };

  // Fit real d3-geo Mercator projection cleanly into 3D vertical canvas units
  const MAP_W = 14.5;
  const MAP_H = 19.5;
  const projection = geoMercator().fitExtent(
    [
      [-MAP_W / 2, -MAP_H / 2],
      [MAP_W / 2, MAP_H / 2],
    ],
    mainlandFeature
  );

  // Helper: d3-geo Y increases downward, Three.js Y increases upward -> flip Y
  const projectPt = (lonLat: [number, number]): [number, number] => {
    const p = projection(lonLat);
    if (!p) return [0, 0];
    return [p[0], -p[1]];
  };

  const extrudeGeometries: THREE.ExtrudeGeometry[] = [];
  const coastlineGeometries: THREE.BufferGeometry[] = [];

  for (const poly of mainlandPolys) {
    const outerRing = poly[0];
    const pts2D: THREE.Vector2[] = [];
    const pts3D: THREE.Vector3[] = [];

    for (let i = 0; i < outerRing.length; i++) {
      const [px, py] = projectPt([outerRing[i][0], outerRing[i][1]]);
      pts2D.push(new THREE.Vector2(px, py));
      pts3D.push(new THREE.Vector3(px, py, 0.44));
    }

    if (pts2D.length >= 3) {
      const shape = new THREE.Shape(pts2D);
      const extGeo = new THREE.ExtrudeGeometry(shape, {
        depth: 0.38,
        bevelEnabled: true,
        bevelThickness: 0.05,
        bevelSize: 0.04,
        bevelSegments: 2,
      });
      extrudeGeometries.push(extGeo);

      const lineGeo = new THREE.BufferGeometry().setFromPoints(pts3D);
      coastlineGeometries.push(lineGeo);
    }
  }

  // Project all 8 named cities
  const cityPositions = NORWEGIAN_CITIES.map((c) => {
    const [x, y] = projectPt([c.lon, c.lat]);
    return { ...c, x, y };
  });

  // Generate ~200 deterministic glowing homeowner dots strictly inside mainland Norway polygons
  const rng = mulberry32(2026);
  const mainlandOuter = mainlandPolys[0][0];
  const dotPositions: Array<{ x: number; y: number; delay: number; size: number }> = [];

  for (const cluster of POPULATION_CENTERS) {
    let added = 0;
    let attempts = 0;
    while (added < cluster.count && attempts < cluster.count * 12) {
      attempts++;
      const u1 = Math.max(1e-6, rng());
      const u2 = rng();
      const gauss1 = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
      const gauss2 = Math.sqrt(-2 * Math.log(u1)) * Math.sin(2 * Math.PI * u2);
      const lon = cluster.lon + gauss1 * cluster.spreadLon * 0.42;
      const lat = cluster.lat + gauss2 * cluster.spreadLat * 0.42;

      const isInside =
        pointInRing([lon, lat], mainlandOuter) ||
        mainlandPolys.some((p) => pointInRing([lon, lat], p[0]));
      if (!isInside) continue;

      const [x, y] = projectPt([lon, lat]);
      // Wave ripples smoothly south-to-north from Oslo upward to Tromsø
      const normLat = Math.max(0, Math.min(1, (lat - 58.0) / 13.0));
      dotPositions.push({
        x,
        y,
        delay: normLat * 0.62 + rng() * 0.18,
        size: 0.055 + rng() * 0.045,
      });
      added++;
    }
  }

  cachedNorwayMap = {
    extrudeGeometries,
    coastlineGeometries,
    cityPositions,
    dotPositions,
  };
  return cachedNorwayMap;
}

export interface NorwayMap3DProps {
  /** World position of the floating 3D Norway map stage */
  position?: [number, number, number];
  /** 0..1 visibility/materialization */
  visibility: number;
  /** 0..1 dot wave lighting up across Norway */
  dotsProgress: number;
  /** 0..1 10-year 5.5% compound growth bar animation */
  barsProgress: number;
  frame: number;
}

/**
 * Scene 4 Real GeoJSON/TopoJSON 3D Relief Map of Norway
 * with glowing emerald fjord coastlines, ~200 glowing homeowner dots,
 * 8 pulsing Norwegian city beacons, and 3D 10-year value growth bars (6.5M -> 11.1M).
 */
export const NorwayMap3D: React.FC<NorwayMap3DProps> = ({
  position = [0, 32, -8],
  visibility,
  dotsProgress,
  barsProgress,
  frame,
}) => {
  const mapData = useMemo(() => buildNorwayMapData(), []);

  // 10-year compound growth curve at 5.5% / yr: 6.5M -> 11.102939M
  const growthBars = useMemo(() => {
    const startVal = 6_500_000;
    const rate = 0.055;
    return Array.from({ length: 10 }).map((_, idx) => {
      const year = idx + 1;
      const val = startVal * Math.pow(1 + rate, year);
      const height = 1.15 + ((val - startVal) / 4_602_939) * 4.25;
      return { year, val, height };
    });
  }, []);

  if (visibility <= 0.005) return null;

  const gentleTilt = Math.sin(frame * 0.015) * 0.04;

  return (
    <group
      position={position}
      rotation={[-0.26, gentleTilt, 0]}
      scale={0.78 + visibility * 0.22}
    >
      {/* Subtle architectural coordinate radar grid behind Norway */}
      <group position={[0, 0, -0.35]}>
        {[-6, -3, 0, 3, 6].map((gx) => (
          <mesh key={`gx-${gx}`} position={[gx, 0, 0]}>
            <boxGeometry args={[0.025, 22, 0.01]} />
            <meshBasicMaterial
              color="#34d399"
              transparent
              opacity={0.09 * visibility}
              depthWrite={false}
            />
          </mesh>
        ))}
        {[-9, -6, -3, 0, 3, 6, 9].map((gy) => (
          <mesh key={`gy-${gy}`} position={[0, gy, 0]}>
            <boxGeometry args={[17, 0.025, 0.01]} />
            <meshBasicMaterial
              color="#34d399"
              transparent
              opacity={0.09 * visibility}
              depthWrite={false}
            />
          </mesh>
        ))}
      </group>

      {/* Subtle atmospheric emerald rim light illuminating the 3D Norway relief */}
      <pointLight
        position={[0, 1, 8]}
        color="#34d399"
        intensity={18 * visibility}
        distance={32}
        decay={2}
      />

      {/* 1. EXTRUDED 3D DARK-SLATE NORWAY LANDMASS (Mainland + Coastal Islands) */}
      <group position={[0.55, 1.55, 0]} scale={0.86}>
        {mapData.extrudeGeometries.map((geo, i) => (
          <mesh key={`no-poly-${i}`} geometry={geo} receiveShadow castShadow>
            <meshStandardMaterial
              color="#14202b"
              emissive="#091a19"
              emissiveIntensity={0.45 * visibility}
              roughness={0.58}
              metalness={0.32}
              transparent
              opacity={0.96 * visibility}
            />
          </mesh>
        ))}

        {/* Glowing Emerald Fjord Coastline Rim Outline */}
        {mapData.coastlineGeometries.map((lineGeo, i) => (
          <lineLoop key={`no-coast-${i}`} geometry={lineGeo}>
            <lineBasicMaterial
              color="#34d399"
              transparent
              opacity={0.85 * visibility}
              toneMapped={false}
            />
          </lineLoop>
        ))}

        {/* 2. ~200 GLOWING EMERALD HOMEOWNER DOTS ACROSS NORWAY */}
        {mapData.dotPositions.map((dot, idx) => {
          const localPop = Math.max(0, Math.min(1, (dotsProgress - dot.delay) * 4.5));
          if (localPop <= 0.01) return null;
          const shimmer = 0.8 + 0.35 * Math.sin(frame * 0.11 + idx * 0.7);
          return (
            <mesh
              key={`dot-${idx}`}
              position={[dot.x, dot.y, 0.48]}
              scale={localPop}
            >
              <sphereGeometry args={[dot.size, 8, 8]} />
              <meshStandardMaterial
                color="#a7f3d0"
                emissive="#34d399"
                emissiveIntensity={1.85 * shimmer * visibility}
                toneMapped={false}
              />
            </mesh>
          );
        })}

        {/* 3. EIGHT PULSING NORWEGIAN CITY BEACONS */}
        {mapData.cityPositions.map((city, idx) => {
          const cityDelay = idx * 0.06;
          const pop = Math.max(0, Math.min(1, (dotsProgress - cityDelay) * 4.0));
          if (pop <= 0.01) return null;

          const wave = ((frame * 0.022 + idx * 0.17) % 1.0);
          const pillarH = Math.max(0.02, (city.tier === "primary" ? 0.95 : 0.62) * pop);
          const ringScale = 0.25 + wave * 0.72;
          return (
            <group key={city.name} position={[city.x, city.y, 0.45]}>
              {/* Luminous vertical city pin (unit cylinder scaled -> zero BufferGeometry churn) */}
              <mesh
                position={[0, 0, pillarH / 2]}
                rotation={[Math.PI / 2, 0, 0]}
                scale={[1, pillarH, 1]}
              >
                <cylinderGeometry args={[0.06, 0.1, 1, 10]} />
                <meshStandardMaterial
                  color="#ecfdf5"
                  emissive="#34d399"
                  emissiveIntensity={3.6 * visibility}
                  toneMapped={false}
                />
              </mesh>
              {/* Bright city cap orb */}
              <mesh position={[0, 0, pillarH + 0.08]}>
                <sphereGeometry args={[city.tier === "primary" ? 0.15 : 0.11, 10, 10]} />
                <meshStandardMaterial
                  color="#ffffff"
                  emissive={city.name === "Oslo" ? "#fbbf24" : "#6ee7b7"}
                  emissiveIntensity={4.2 * visibility}
                  toneMapped={false}
                />
              </mesh>
              {/* Expanding emerald beacon ring on map surface */}
              <mesh position={[0, 0, 0.04]} scale={ringScale}>
                <ringGeometry args={[0.84, 1.0, 24]} />
                <meshBasicMaterial
                  color={city.name === "Oslo" ? "#fbbf24" : "#34d399"}
                  transparent
                  opacity={(1 - wave) * 0.8 * visibility}
                  side={THREE.DoubleSide}
                  depthWrite={false}
                  toneMapped={false}
                />
              </mesh>
            </group>
          );
        })}
      </group>

      {/* 4. 3D 10-YEAR VALUE GROWTH BAR CHART (Lower-Right Flank of Norway) */}
      {barsProgress > 0.01 && (
        <group position={[1.15, -5.6, 1.35]} rotation={[0.18, -0.14, 0]}>
          {/* Sleek dark base platform under bars */}
          <mesh position={[2.25, -0.1, 0]}>
            <boxGeometry args={[5.4, 0.12, 0.95]} />
            <meshStandardMaterial
              color="#141e27"
              roughness={0.5}
              metalness={0.5}
              transparent
              opacity={0.9 * visibility}
            />
          </mesh>
          {/* 10 Compounding Annual Growth Columns */}
          {growthBars.map((bar, bi) => {
            const barPop = Math.max(
              0,
              Math.min(1, (barsProgress - bi * 0.065) * 3.2)
            );
            if (barPop <= 0.01) return null;

            const curH = Math.max(0.02, bar.height * barPop);
            const bx = bi * 0.5;
            const isFinal = bi === 9;
            return (
              <group key={bar.year} position={[bx, 0, 0]}>
                {/* Glassy emerald vertical bar (unit box scaled -> zero BufferGeometry churn) */}
                <mesh position={[0, curH / 2, 0]} scale={[0.34, curH, 0.38]}>
                  <boxGeometry args={[1, 1, 1]} />
                  <meshStandardMaterial
                    color={isFinal ? "#fde68a" : "#10b981"}
                    emissive={isFinal ? "#fbbf24" : "#34d399"}
                    emissiveIntensity={(isFinal ? 1.85 : 0.9 + bi * 0.09) * visibility}
                    roughness={0.22}
                    metalness={0.3}
                    transparent
                    opacity={0.86 * visibility}
                    toneMapped={false}
                  />
                </mesh>
                {/* Luminous top cap */}
                <mesh position={[0, curH + 0.05, 0]}>
                  <boxGeometry args={[0.38, 0.09, 0.42]} />
                  <meshStandardMaterial
                    color="#ffffff"
                    emissive={isFinal ? "#fbbf24" : "#6ee7b7"}
                    emissiveIntensity={3.4 * visibility}
                    toneMapped={false}
                  />
                </mesh>
              </group>
            );
          })}
        </group>
      )}
    </group>
  );
};
