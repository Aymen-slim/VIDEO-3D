import React, { useMemo } from "react";
import * as THREE from "three";

/**
 * Deterministic spark particles arcing off the active moving laser tip.
 */
const LaserSparks: React.FC<{
  tip: [number, number, number];
  color: string;
  active: boolean;
  frame: number;
}> = ({ tip, color, active, frame }) => {
  if (!active) return null;

  const sparkCount = 18;
  return (
    <group position={tip}>
      {/* Intense glowing emitter core at laser tip */}
      <mesh>
        <sphereGeometry args={[0.16, 10, 10]} />
        <meshStandardMaterial
          color="#ffffff"
          emissive={color}
          emissiveIntensity={5.0}
          toneMapped={false}
        />
      </mesh>
      {/* Dynamic ground bounce light following laser drawing tip */}
      <pointLight
        position={[0, 0.6, 0]}
        color={color}
        intensity={8.5}
        distance={9}
        decay={2}
      />
      {/* Deterministic outward spark arcs */}
      {Array.from({ length: sparkCount }).map((_, idx) => {
        const life = ((frame * 0.085 + idx * 0.37) % 1.0);
        const angle = idx * 2.39996 + frame * 0.04;
        const speed = 0.65 + (idx % 5) * 0.28;
        const px = Math.cos(angle) * speed * life * 1.4;
        const pz = Math.sin(angle) * speed * life * 1.4;
        const py = 1.6 * life - 2.1 * life * life + 0.05;
        const sc = Math.max(0.01, (1 - life) * 0.09);
        return (
          <mesh key={idx} position={[px, Math.max(0.02, py), pz]} scale={sc}>
            <octahedronGeometry args={[1, 0]} />
            <meshStandardMaterial
              color="#ffffff"
              emissive={color}
              emissiveIntensity={4.2 * (1 - life)}
              toneMapped={false}
            />
          </mesh>
        );
      })}
    </group>
  );
};

export interface PerimeterLaserProps {
  /** 0..1 perimeter draw completion */
  progress: number;
  /** 0..1 overall brightness multiplier (allows gentle fade in later scenes) */
  opacity: number;
  frame: number;
}

/**
 * Scene 1 Glowing Emerald Property-Boundary Laser (#34d399)
 * Traces the full 1 450 m² hero plot perimeter:
 *   [-14, 10.6] -> [14, 10.6] -> [14, -11.8] -> [-14, -11.8] -> [-14, 10.6]
 */
export const PerimeterLaser: React.FC<PerimeterLaserProps> = ({
  progress,
  opacity,
  frame,
}) => {
  const waypoints = useMemo(
    () => [
      new THREE.Vector3(-14, 0.32, 10.6),
      new THREE.Vector3(14, 0.32, 10.6),
      new THREE.Vector3(14, 0.32, -11.8),
      new THREE.Vector3(-14, 0.32, -11.8),
      new THREE.Vector3(-14, 0.32, 10.6),
    ],
    []
  );

  const segments = useMemo(() => {
    const segs: Array<{
      a: THREE.Vector3;
      b: THREE.Vector3;
      len: number;
      startDist: number;
    }> = [];
    let acc = 0;
    for (let i = 0; i < waypoints.length - 1; i++) {
      const a = waypoints[i];
      const b = waypoints[i + 1];
      const len = a.distanceTo(b);
      segs.push({ a, b, len, startDist: acc });
      acc += len;
    }
    return { segs, totalLen: acc };
  }, [waypoints]);

  if (progress <= 0.002 || opacity <= 0.01) return null;

  const currentDist = Math.min(1, Math.max(0, progress)) * segments.totalLen;
  let tipPos: [number, number, number] = [-14, 0.32, 10.6];

  const pulse = 0.92 + 0.14 * Math.sin(frame * 0.12);

  return (
    <group>
      {segments.segs.map((seg, idx) => {
        const segProgress = Math.max(
          0,
          Math.min(1, (currentDist - seg.startDist) / seg.len)
        );
        if (segProgress <= 0.001) return null;

        const endPt = new THREE.Vector3().lerpVectors(seg.a, seg.b, segProgress);
        if (segProgress < 1 || idx === segments.segs.length - 1) {
          if (currentDist >= seg.startDist && currentDist <= seg.startDist + seg.len + 0.01) {
            tipPos = [endPt.x, endPt.y, endPt.z];
          }
        }

        const mid = new THREE.Vector3().addVectors(seg.a, endPt).multiplyScalar(0.5);
        const curLen = seg.a.distanceTo(endPt);
        const isXAxis = Math.abs(seg.b.x - seg.a.x) > Math.abs(seg.b.z - seg.a.z);

        return (
          <group key={`lseg-${idx}`}>
            {/* Core intense HDR emerald laser beam (unit box scaled -> zero BufferGeometry churn) */}
            <mesh
              position={[mid.x, mid.y, mid.z]}
              scale={isXAxis ? [curLen, 0.11, 0.11] : [0.11, 0.11, curLen]}
            >
              <boxGeometry args={[1, 1, 1]} />
              <meshStandardMaterial
                color="#a7f3d0"
                emissive="#34d399"
                emissiveIntensity={3.6 * opacity * pulse}
                transparent
                opacity={opacity}
                toneMapped={false}
              />
            </mesh>
            {/* Subtle luminous vertical boundary energy veil */}
            <mesh
              position={[mid.x, mid.y + 0.42, mid.z]}
              scale={isXAxis ? [curLen, 0.85, 0.025] : [0.025, 0.85, curLen]}
            >
              <boxGeometry args={[1, 1, 1]} />
              <meshBasicMaterial
                color="#34d399"
                transparent
                opacity={0.14 * opacity}
                depthWrite={false}
                blending={THREE.AdditiveBlending}
              />
            </mesh>
          </group>
        );
      })}

      {/* 4 Glowing Survey Corner Stakes lighting up as the laser reaches each corner */}
      {waypoints.slice(0, 4).map((wp, ci) => {
        const cornerThreshold = ci === 0 ? 0.01 : segments.segs[ci - 1].startDist + segments.segs[ci - 1].len;
        const lit = currentDist >= cornerThreshold - 0.1;
        if (!lit) return null;
        return (
          <group key={`stake-${ci}`} position={[wp.x, 0, wp.z]}>
            <mesh position={[0, 0.72, 0]}>
              <cylinderGeometry args={[0.06, 0.06, 1.44, 8]} />
              <meshStandardMaterial
                color="#d1fae5"
                emissive="#34d399"
                emissiveIntensity={3.2 * opacity}
                transparent
                opacity={opacity}
                toneMapped={false}
              />
            </mesh>
            <mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.25, 0.48, 24]} />
              <meshBasicMaterial
                color="#34d399"
                transparent
                opacity={0.55 * opacity}
                side={THREE.DoubleSide}
                depthWrite={false}
              />
            </mesh>
          </group>
        );
      })}

      {/* Active sparks while drawing */}
      <LaserSparks
        tip={tipPos}
        color="#34d399"
        active={progress > 0.01 && progress < 0.995 && opacity > 0.25}
        frame={frame}
      />
    </group>
  );
};

/**
 * Translucent Holographic Wireframe Norwegian Infill House (Scene 3)
 * Uses both EdgesGeometry luminous architectural wireframes + additive glass volume.
 */
const HologramHouse: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  width?: number;
  depth?: number;
  wallH?: number;
  roofH?: number;
  riseProgress: number;
  opacity: number;
  frame: number;
}> = ({
  position,
  rotationY = 0,
  width = 7.4,
  depth = 5.8,
  wallH = 3.1,
  roofH = 2.35,
  riseProgress,
  opacity,
  frame,
}) => {
  const { bodyGeo, bodyEdges, roofGeo, roofEdges, windowEdges } = useMemo(() => {
    const bGeo = new THREE.BoxGeometry(width, wallH, depth);
    const bEdges = new THREE.EdgesGeometry(bGeo);

    // Extruded pitched Nordic roof shell
    const shape = new THREE.Shape();
    shape.moveTo(-depth / 2 - 0.35, 0);
    shape.lineTo(depth / 2 + 0.35, 0);
    shape.lineTo(0, roofH);
    shape.closePath();
    const rGeo = new THREE.ExtrudeGeometry(shape, {
      depth: width + 0.6,
      bevelEnabled: false,
    });
    rGeo.rotateY(Math.PI / 2);
    rGeo.translate(-(width + 0.6) / 2, 0, 0);
    const rEdges = new THREE.EdgesGeometry(rGeo);

    const wGeo = new THREE.BoxGeometry(1.3, 1.35, 0.08);
    const wEdges = new THREE.EdgesGeometry(wGeo);

    return {
      bodyGeo: bGeo,
      bodyEdges: bEdges,
      roofGeo: rGeo,
      roofEdges: rEdges,
      windowEdges: wEdges,
    };
  }, [width, depth, wallH, roofH]);

  if (riseProgress <= 0.005 || opacity <= 0.01) return null;

  const yScale = Math.max(0.02, riseProgress);
  const scanY = ((frame * 0.09) % (wallH + roofH));
  const flicker = 0.92 + 0.1 * Math.sin(frame * 0.24);

  return (
    <group
      position={[position[0], position[1], position[2]]}
      rotation={[0, rotationY, 0]}
      scale={[1, yScale, 1]}
    >
      {/* Translucent Holographic Glass Main Volume */}
      <mesh geometry={bodyGeo} position={[0, wallH / 2, 0]}>
        <meshBasicMaterial
          color="#10b981"
          transparent
          opacity={0.08 * opacity}
          depthWrite={false}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      {/* Crisp Glowing Wireframe Outline */}
      <lineSegments geometry={bodyEdges} position={[0, wallH / 2, 0]}>
        <lineBasicMaterial
          color="#6ee7b7"
          transparent
          opacity={0.95 * opacity * flicker}
          toneMapped={false}
        />
      </lineSegments>

      {/* Holographic Gable Roof */}
      <mesh geometry={roofGeo} position={[0, wallH, 0]}>
        <meshBasicMaterial
          color="#34d399"
          transparent
          opacity={0.09 * opacity}
          depthWrite={false}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <lineSegments geometry={roofEdges} position={[0, wallH, 0]}>
        <lineBasicMaterial
          color="#a7f3d0"
          transparent
          opacity={0.98 * opacity * flicker}
          toneMapped={false}
        />
      </lineSegments>

      {/* Wireframe architectural window accents */}
      {[-2.0, 0, 2.0].map((wx, wi) => (
        <lineSegments
          key={`hw-${wi}`}
          geometry={windowEdges}
          position={[wx, wallH * 0.56, depth / 2 + 0.03]}
        >
          <lineBasicMaterial
            color="#d1fae5"
            transparent
            opacity={0.85 * opacity}
            toneMapped={false}
          />
        </lineSegments>
      ))}

      {/* Luminous base pad outline */}
      <mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[width + 0.35, depth + 0.35]} />
        <meshBasicMaterial
          color="#34d399"
          transparent
          opacity={0.09 * opacity}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Hollow Sweeping Horizontal Holographic Scan Perimeter Frame */}
      <group position={[0, scanY, 0]}>
        {[
          { pos: [0, 0, depth / 2 + 0.14] as [number, number, number], size: [width + 0.34, 0.08, 0.08] as [number, number, number] },
          { pos: [0, 0, -(depth / 2 + 0.14)] as [number, number, number], size: [width + 0.34, 0.08, 0.08] as [number, number, number] },
          { pos: [width / 2 + 0.14, 0, 0] as [number, number, number], size: [0.08, 0.08, depth + 0.34] as [number, number, number] },
          { pos: [-(width / 2 + 0.14), 0, 0] as [number, number, number], size: [0.08, 0.08, depth + 0.34] as [number, number, number] },
        ].map((edge, ei) => (
          <mesh key={ei} position={edge.pos}>
            <boxGeometry args={edge.size} />
            <meshStandardMaterial
              color="#a7f3d0"
              emissive="#34d399"
              emissiveIntensity={2.4 * opacity}
              transparent
              opacity={0.85 * opacity}
              toneMapped={false}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
};

export interface PlotSubdivisionFXProps {
  /** 0..1 golden parcel-split laser cut across X = +1.7 */
  splitProgress: number;
  /** 0..1 hologram houses rising out of the new subdivided plot */
  hologramRise: number;
  /** 0..1 overall opacity */
  opacity: number;
  frame: number;
}

/**
 * Scene 3 Hidden Plot Value VFX:
 * - Golden parcel-split laser (#fbbf24) slicing the 1 450 m² lot in two at X = +1.7
 * - Pulsing concentric emerald radar rings on the subdivided parcel
 * - 2 translucent holographic wireframe houses rising out of the new plot
 */
export const PlotSubdivisionFX: React.FC<PlotSubdivisionFXProps> = ({
  splitProgress,
  hologramRise,
  opacity,
  frame,
}) => {
  if (opacity <= 0.01) return null;

  const startZ = 10.6;
  const endZ = -11.8;
  const curZ = startZ + (endZ - startZ) * Math.max(0, Math.min(1, splitProgress));
  const curLen = Math.abs(curZ - startZ);
  const midZ = (startZ + curZ) / 2;

  return (
    <group>
      {/* 1. GOLDEN GLOWING PARCEL-SPLIT LASER (#fbbf24) */}
      {splitProgress > 0.01 && (
        <group>
          <mesh position={[1.7, 0.34, midZ]} scale={[0.16, 0.14, Math.max(0.01, curLen)]}>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial
              color="#fef3c7"
              emissive="#fbbf24"
              emissiveIntensity={4.0 * opacity}
              transparent
              opacity={opacity}
              toneMapped={false}
            />
          </mesh>
          {/* Golden vertical light sheet */}
          <mesh position={[1.7, 0.95, midZ]} scale={[0.04, 1.35, Math.max(0.01, curLen)]}>
            <boxGeometry args={[1, 1, 1]} />
            <meshBasicMaterial
              color="#fbbf24"
              transparent
              opacity={0.2 * opacity}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
          <LaserSparks
            tip={[1.7, 0.34, curZ]}
            color="#fbbf24"
            active={splitProgress > 0.02 && splitProgress < 0.98}
            frame={frame}
          />
        </group>
      )}

      {/* 2. PULSING EMERALD RADAR RINGS ON THE NEW SUBDIVIDED PARCEL (X=+7.8, Z=-0.6) */}
      {hologramRise > 0.01 &&
        [0, 1, 2].map((ri) => {
          const wave = ((frame * 0.016 + ri * 0.333) % 1.0);
          const radius = 1.2 + wave * 9.5;
          const ringAlpha = (1 - wave) * 0.72 * opacity * Math.min(1, hologramRise * 1.5);
          return (
            <mesh
              key={`radar-${ri}`}
              position={[7.8, 0.14, -0.6]}
              rotation={[-Math.PI / 2, 0, 0]}
              scale={radius}
            >
              <ringGeometry args={[0.96, 1.0, 48]} />
              <meshStandardMaterial
                color="#6ee7b7"
                emissive="#34d399"
                emissiveIntensity={3.0}
                transparent
                opacity={ringAlpha}
                side={THREE.DoubleSide}
                depthWrite={false}
                toneMapped={false}
              />
            </mesh>
          );
        })}

      {/* Emerald illuminated parcel fill tint on subdivided right half */}
      {splitProgress > 0.5 && (
        <mesh position={[7.85, 0.075, -0.6]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[12.1, 22.1]} />
          <meshBasicMaterial
            color="#34d399"
            transparent
            opacity={0.11 * opacity * Math.min(1, (splitProgress - 0.5) * 2)}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      )}

      {/* 3. TWO RISING HOLOGRAPHIC WIREFRAME INFILL HOUSES */}
      <HologramHouse
        position={[7.8, 0.06, -5.2]}
        rotationY={0}
        width={7.6}
        depth={5.6}
        wallH={3.1}
        roofH={2.3}
        riseProgress={Math.max(0, Math.min(1, hologramRise * 1.15))}
        opacity={opacity}
        frame={frame}
      />
      <HologramHouse
        position={[7.8, 0.06, 4.1]}
        rotationY={Math.PI}
        width={7.4}
        depth={5.5}
        wallH={2.95}
        roofH={2.15}
        riseProgress={Math.max(0, Math.min(1, (hologramRise - 0.14) * 1.25))}
        opacity={opacity}
        frame={frame + 18}
      />
    </group>
  );
};
