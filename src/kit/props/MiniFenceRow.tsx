import React, { useMemo } from "react";
import * as THREE from "three";
import {
  applyWorldBoxUVs,
  computeCreaseNormals,
  getBeveledBoxGeometry,
  getCachedGeometry,
} from "../geometry";
import { getKitPbrLibrary } from "../materials";

export interface MiniFenceRowProps {
  position: [number, number, number];
  length: number;
  rotationY?: number;
}

const NS_TIMBER = new THREE.Vector2(0.24, 0.24);
const PICKET_TONES = ["#F3F1EA", "#ECEAE1", "#F6F5F0", "#EFECE4"];

function getFenceSharedGeos() {
  // Traditional beveled peaked Norwegian stakittgjerde picket
  const picket = getCachedGeometry("fence:picket:v2", () => {
    const hw = 0.042;
    const hShoulder = 0.49;
    const hPeak = 0.565;
    const s = new THREE.Shape();
    s.moveTo(-hw, 0);
    s.lineTo(hw, 0);
    s.lineTo(hw, hShoulder);
    s.lineTo(0, hPeak);
    s.lineTo(-hw, hShoulder);
    s.closePath();
    const raw = new THREE.ExtrudeGeometry(s, {
      depth: 0.018,
      bevelEnabled: true,
      bevelThickness: 0.004,
      bevelSize: 0.0035,
      bevelSegments: 2,
    });
    raw.translate(0, 0, -0.009);
    const uv = applyWorldBoxUVs(raw, 1.8, 1.8);
    raw.dispose();
    return computeCreaseNormals(uv, 32);
  });

  const post = getCachedGeometry("fence:post:v2", () =>
    getBeveledBoxGeometry(0.08, 0.61, 0.08, 0.009, 2, 1.5, 32)
  );
  const postCollar = getCachedGeometry("fence:postCollar:v2", () =>
    getBeveledBoxGeometry(0.098, 0.022, 0.098, 0.005, 1, 2.0, 30)
  );
  const postCap = getCachedGeometry("fence:postCap:v2", () => {
    const g = new THREE.ConeGeometry(0.072, 0.052, 4);
    g.rotateY(Math.PI / 4);
    return g;
  });

  return { picket, post, postCollar, postCap };
}

/**
 * Miniature architectural Norwegian white picket fence (`stakittgjerde`)
 * with peaked chamfered pickets, subtle per-board tonal variation, mitered necked post caps,
 * and beveled shed-edge horizontal stringer rails.
 */
export const MiniFenceRow: React.FC<MiniFenceRowProps> = ({
  position,
  length,
  rotationY = 0,
}) => {
  const pbr = useMemo(() => getKitPbrLibrary(), []);
  const shared = useMemo(() => getFenceSharedGeos(), []);
  const railGeo = useMemo(
    () => getBeveledBoxGeometry(length, 0.044, 0.04, 0.007, 1, 1.0, 30),
    [length]
  );

  const posts = Math.max(2, Math.round(length / 1.4) + 1);
  const pickets = Math.max(4, Math.floor(length / 0.185));

  return (
    <group name="kit-mini-fence-row" position={position} rotation={[0, rotationY, 0]}>
      <mesh geometry={railGeo} position={[0, 0.41, 0]} castShadow receiveShadow>
        <meshStandardMaterial
          color="#EAE8DF"
          normalMap={pbr.paintedTimber.normalMap}
          normalScale={NS_TIMBER}
          roughness={0.7}
        />
      </mesh>
      <mesh geometry={railGeo} position={[0, 0.16, 0]} castShadow receiveShadow>
        <meshStandardMaterial
          color="#EAE8DF"
          normalMap={pbr.paintedTimber.normalMap}
          normalScale={NS_TIMBER}
          roughness={0.7}
        />
      </mesh>
      {Array.from({ length: posts }).map((_, i) => {
        const px = -length / 2 + (i / (posts - 1)) * length;
        return (
          <group key={`p-${i}`} position={[px, 0, 0]}>
            <mesh geometry={shared.post} position={[0, 0.305, 0]} castShadow receiveShadow>
              <meshStandardMaterial
                color="#F2F0E9"
                normalMap={pbr.paintedTimber.normalMap}
                normalScale={NS_TIMBER}
                roughness={0.68}
              />
            </mesh>
            <mesh geometry={shared.postCollar} position={[0, 0.618, 0]} castShadow>
              <meshStandardMaterial color="#E2DFD5" roughness={0.62} />
            </mesh>
            <mesh geometry={shared.postCap} position={[0, 0.654, 0]} castShadow>
              <meshStandardMaterial color="#F5F4EE" roughness={0.62} />
            </mesh>
          </group>
        );
      })}
      {Array.from({ length: pickets }).map((_, i) => (
        <mesh
          key={`k-${i}`}
          geometry={shared.picket}
          position={[-length / 2 + ((i + 0.5) / pickets) * length, 0.015, 0.026]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial
            color={PICKET_TONES[(i * 7 + 3) % PICKET_TONES.length]}
            normalMap={pbr.paintedTimber.normalMap}
            normalScale={NS_TIMBER}
            roughness={0.72}
          />
        </mesh>
      ))}
    </group>
  );
};
