import React, { useMemo } from "react";
import * as THREE from "three";
import { getStudioTextures } from "./textures";

export type HouseVariant = "hero" | "red" | "slateBlue" | "pine";

interface WindowProps {
  position: [number, number, number];
  rotation?: [number, number, number];
  width?: number;
  height?: number;
  lit?: boolean;
  warm?: boolean;
  panesX?: number;
  panesY?: number;
  glowMultiplier?: number;
}

/**
 * Recessed Norwegian timber-cased window with dark mullions (sprosser),
 * metal sill, and HDR warm interior glow plane.
 */
const NorwegianWindow: React.FC<WindowProps> = ({
  position,
  rotation = [0, 0, 0],
  width = 1.28,
  height = 1.48,
  lit = true,
  warm = true,
  panesX = 2,
  panesY = 2,
  glowMultiplier = 1,
}) => {
  const textures = useMemo(() => getStudioTextures(), []);
  const frameT = 0.085;
  const trimW = 0.11;

  return (
    <group position={position} rotation={rotation}>
      {/* Exterior white timber casing (omramming) */}
      <mesh position={[0, height / 2 + trimW / 2 - 0.02, 0.042]} castShadow receiveShadow>
        <boxGeometry args={[width + trimW * 2 + 0.08, trimW + 0.02, 0.075]} />
        <meshStandardMaterial color="#ece8df" roughness={0.78} />
      </mesh>
      <mesh position={[-width / 2 - trimW / 2 + 0.01, 0, 0.038]} castShadow receiveShadow>
        <boxGeometry args={[trimW, height + 0.04, 0.068]} />
        <meshStandardMaterial color="#ece8df" roughness={0.78} />
      </mesh>
      <mesh position={[width / 2 + trimW / 2 - 0.01, 0, 0.038]} castShadow receiveShadow>
        <boxGeometry args={[trimW, height + 0.04, 0.068]} />
        <meshStandardMaterial color="#ece8df" roughness={0.78} />
      </mesh>
      {/* Sloped dark zinc windowsill */}
      <mesh position={[0, -height / 2 - 0.04, 0.068]} rotation={[0.12, 0, 0]} castShadow>
        <boxGeometry args={[width + trimW * 2 + 0.06, 0.055, 0.13]} />
        <meshStandardMaterial color="#2a313a" roughness={0.45} metalness={0.55} />
      </mesh>

      {/* Recessed dark charcoal sash */}
      <mesh position={[0, height / 2 - frameT / 2, 0.028]}>
        <boxGeometry args={[width, frameT, 0.058]} />
        <meshStandardMaterial color="#1a2028" roughness={0.65} />
      </mesh>
      <mesh position={[0, -height / 2 + frameT / 2, 0.028]}>
        <boxGeometry args={[width, frameT, 0.058]} />
        <meshStandardMaterial color="#1a2028" roughness={0.65} />
      </mesh>
      <mesh position={[-width / 2 + frameT / 2, 0, 0.028]}>
        <boxGeometry args={[frameT, height, 0.058]} />
        <meshStandardMaterial color="#1a2028" roughness={0.65} />
      </mesh>
      <mesh position={[width / 2 - frameT / 2, 0, 0.028]}>
        <boxGeometry args={[frameT, height, 0.058]} />
        <meshStandardMaterial color="#1a2028" roughness={0.65} />
      </mesh>

      {/* Interior lit / unlit window glass plane (cleanly proud of clapboard wall!) */}
      <mesh position={[0, 0, 0.016]}>
        <planeGeometry args={[width - frameT * 1.35, height - frameT * 1.35]} />
        {lit ? (
          <meshStandardMaterial
            map={warm ? textures.windowWarmMap : textures.windowCoolMap}
            emissive={warm ? "#ffd082" : "#c79a61"}
            emissiveMap={warm ? textures.windowWarmMap : textures.windowCoolMap}
            emissiveIntensity={(warm ? 1.75 : 0.85) * glowMultiplier}
            roughness={0.18}
            metalness={0.05}
            toneMapped={false}
          />
        ) : (
          <meshStandardMaterial
            color="#15202b"
            roughness={0.12}
            metalness={0.65}
          />
        )}
      </mesh>

      {/* Crisp dark mullions (sprosser) silhouetted against warm glow */}
      {Array.from({ length: panesX - 1 }).map((_, idx) => {
        const x = -width / 2 + ((idx + 1) * width) / panesX;
        return (
          <mesh key={`mx-${idx}`} position={[x, 0, 0.036]}>
            <boxGeometry args={[0.042, height - frameT, 0.03]} />
            <meshStandardMaterial color="#1c232c" roughness={0.6} />
          </mesh>
        );
      })}
      {Array.from({ length: panesY - 1 }).map((_, idx) => {
        const y = -height / 2 + ((idx + 1) * height) / panesY;
        return (
          <mesh key={`my-${idx}`} position={[0, y, 0.036]}>
            <boxGeometry args={[width - frameT, 0.042, 0.03]} />
            <meshStandardMaterial color="#1c232c" roughness={0.6} />
          </mesh>
        );
      })}
    </group>
  );
};

export interface NorwegianHouseProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  variant?: HouseVariant;
  isHero?: boolean;
  windowGlow?: number;
  showPorchLight?: boolean;
}

/**
 * Modular, architectural Norwegian Enebolig (detached family home)
 * Dimensions: ~9.4m W x 7.4m D x 7.2m H
 */
export const NorwegianHouse: React.FC<NorwegianHouseProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  variant = "hero",
  isHero = false,
  windowGlow = 1,
  showPorchLight = false,
}) => {
  const textures = useMemo(() => getStudioTextures(), []);

  const sidingSet = useMemo(() => {
    switch (variant) {
      case "red":
        return textures.clapboardRed;
      case "slateBlue":
        return textures.clapboardSlateBlue;
      case "pine":
        return textures.clapboardPine;
      default:
        return textures.clapboard;
    }
  }, [variant, textures]);

  const W = 9.4;
  const D = 7.4;
  const plinthH = 0.78;
  const wallH = 3.25;
  const wallTopY = plinthH + wallH; // 4.03m
  const ridgeH = 2.95; // steep 38.5 deg Nordic gable pitch
  const roofAngle = Math.atan2(ridgeH, D / 2);
  const roofSlopeLen = Math.hypot(D / 2, ridgeH) + 0.78; // generous Nordic eave overhang
  const roofLengthX = W + 1.15; // gable overhang

  // Extruded triangular gable end geometry (zero seam with main clapboard walls)
  const gableGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-D / 2, 0);
    shape.lineTo(D / 2, 0);
    shape.lineTo(0, ridgeH);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: W,
      bevelEnabled: false,
    });
    // Center along X after rotating around Y
    geo.rotateY(Math.PI / 2);
    geo.translate(-W / 2, 0, 0);
    // Normalize UVs so horizontal clapboard planks match wall scale seamlessly
    const uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) {
      uv.setXY(i, uv.getX(i) * 0.28, uv.getY(i) * 0.28);
    }
    geo.computeVertexNormals();
    return geo;
  }, [W, D, ridgeH]);

  // Dormer gable triangle
  const dormerW = 2.45;
  const dormerD = 2.15;
  const dormerH = 1.42;
  const dormerPeak = 0.78;
  const dormerGableGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-dormerW / 2, 0);
    shape.lineTo(dormerW / 2, 0);
    shape.lineTo(0, dormerPeak);
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: dormerD,
      bevelEnabled: false,
    });
    geo.translate(0, 0, -dormerD / 2);
    geo.computeVertexNormals();
    return geo;
  }, [dormerW, dormerD, dormerPeak]);

  const trimColor = variant === "hero" ? "#efeae0" : "#e5e1d8";
  const roofColor = variant === "red" ? "#1d2228" : "#222a33";

  // Slope midpoints for front (+Z) and back (-Z) roof planes
  const slopeMidZ = (D / 2 + 0.14) / 2;
  const slopeMidY = wallTopY + ridgeH / 2 - 0.08;

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* 1. STONE FOUNDATION PLINTH (Grunnmur) */}
      <mesh position={[0, plinthH / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[W + 0.14, plinthH, D + 0.14]} />
        <meshStandardMaterial
          map={textures.stoneFoundation.map}
          bumpMap={textures.stoneFoundation.bumpMap}
          bumpScale={0.04}
          roughnessMap={textures.stoneFoundation.roughnessMap}
          roughness={0.92}
        />
      </mesh>
      {/* Plinth drip cap water table (vannbrett) */}
      <mesh position={[0, plinthH + 0.03, 0]} castShadow receiveShadow>
        <boxGeometry args={[W + 0.24, 0.08, D + 0.24]} />
        <meshStandardMaterial color="#384049" roughness={0.65} metalness={0.25} />
      </mesh>
      {/* Basement vent grilles on front plinth */}
      {[-3.1, 3.1].map((vx) => (
        <mesh key={vx} position={[vx, plinthH * 0.56, D / 2 + 0.08]}>
          <boxGeometry args={[0.48, 0.22, 0.04]} />
          <meshStandardMaterial color="#181d22" roughness={0.5} metalness={0.6} />
        </mesh>
      ))}

      {/* 2. MAIN CLAPBOARD TIMBER BODY */}
      <mesh position={[0, plinthH + wallH / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[W, wallH, D]} />
        <meshStandardMaterial
          map={sidingSet.map}
          bumpMap={sidingSet.bumpMap}
          bumpScale={0.055}
          roughnessMap={sidingSet.roughnessMap}
          roughness={0.85}
        />
      </mesh>

      {/* Extruded Gable Attic Walls */}
      <mesh geometry={gableGeo} position={[0, wallTopY - 0.01, 0]} castShadow receiveShadow>
        <meshStandardMaterial
          map={sidingSet.map}
          bumpMap={sidingSet.bumpMap}
          bumpScale={0.055}
          roughnessMap={sidingSet.roughnessMap}
          roughness={0.85}
        />
      </mesh>

      {/* Vertical Corner Trim Boards (Hjørnekasser) */}
      {[
        [-W / 2, -D / 2],
        [W / 2, -D / 2],
        [-W / 2, D / 2],
        [W / 2, D / 2],
      ].map(([cx, cz], i) => (
        <mesh
          key={`corner-${i}`}
          position={[cx + Math.sign(cx) * 0.02, plinthH + wallH / 2, cz + Math.sign(cz) * 0.02]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[0.18, wallH + 0.04, 0.18]} />
          <meshStandardMaterial color={trimColor} roughness={0.78} />
        </mesh>
      ))}

      {/* Horizontal Eave Soffit Band */}
      <mesh position={[0, wallTopY - 0.04, 0]} castShadow>
        <boxGeometry args={[W + 0.22, 0.12, D + 0.22]} />
        <meshStandardMaterial color={trimColor} roughness={0.8} />
      </mesh>

      {/* 3. STEEP NORDIC GABLE ROOF (Slate Takstein + Overhangs + Gutters) */}
      {/* Front Roof Slope (+Z) */}
      <mesh
        position={[0, slopeMidY, slopeMidZ]}
        rotation={[roofAngle, 0, 0]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[roofLengthX, 0.19, roofSlopeLen]} />
        <meshStandardMaterial
          color={roofColor}
          map={textures.slateRoof.map}
          bumpMap={textures.slateRoof.bumpMap}
          bumpScale={0.06}
          roughnessMap={textures.slateRoof.roughnessMap}
          roughness={0.76}
          metalness={0.12}
        />
      </mesh>
      {/* Back Roof Slope (-Z) */}
      <mesh
        position={[0, slopeMidY, -slopeMidZ]}
        rotation={[-roofAngle, 0, 0]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[roofLengthX, 0.19, roofSlopeLen]} />
        <meshStandardMaterial
          color={roofColor}
          map={textures.slateRoof.map}
          bumpMap={textures.slateRoof.bumpMap}
          bumpScale={0.06}
          roughnessMap={textures.slateRoof.roughnessMap}
          roughness={0.76}
          metalness={0.12}
        />
      </mesh>

      {/* Roof Ridge Cap (Mønepanne) */}
      <mesh position={[0, wallTopY + ridgeH + 0.09, 0]} castShadow>
        <boxGeometry args={[roofLengthX + 0.06, 0.18, 0.26]} />
        <meshStandardMaterial color="#181e25" roughness={0.62} metalness={0.25} />
      </mesh>

      {/* Crisp White Gable Bargeboards / Fascia (Vindskier) */}
      {[-roofLengthX / 2, roofLengthX / 2].map((fx, sideIdx) => (
        <group key={`fascia-${sideIdx}`}>
          <mesh
            position={[fx, slopeMidY - 0.05, slopeMidZ]}
            rotation={[roofAngle, 0, 0]}
            castShadow
          >
            <boxGeometry args={[0.07, 0.25, roofSlopeLen + 0.04]} />
            <meshStandardMaterial color={trimColor} roughness={0.75} />
          </mesh>
          <mesh
            position={[fx, slopeMidY - 0.05, -slopeMidZ]}
            rotation={[-roofAngle, 0, 0]}
            castShadow
          >
            <boxGeometry args={[0.07, 0.25, roofSlopeLen + 0.04]} />
            <meshStandardMaterial color={trimColor} roughness={0.75} />
          </mesh>
        </group>
      ))}

      {/* Zinc Rain Gutters (Takrenner) + Corner Downspouts (Nedløpsrør) */}
      {[1, -1].map((dir) => (
        <group key={`gutter-${dir}`}>
          <mesh
            position={[0, wallTopY - 0.34, dir * (D / 2 + 0.62)]}
            rotation={[0, 0, Math.PI / 2]}
            castShadow
          >
            <cylinderGeometry args={[0.075, 0.075, roofLengthX + 0.08, 12]} />
            <meshStandardMaterial color="#2a323b" roughness={0.4} metalness={0.7} />
          </mesh>
          {/* Downspout pipe */}
          <mesh
            position={[dir * (W / 2 + 0.16), plinthH + wallH / 2 - 0.3, dir * (D / 2 + 0.18)]}
            castShadow
          >
            <cylinderGeometry args={[0.045, 0.045, wallH + 0.25, 10]} />
            <meshStandardMaterial color="#2a323b" roughness={0.42} metalness={0.72} />
          </mesh>
        </group>
      ))}

      {/* Classic Norwegian Snow-Guard Rail on Front Roof Eave (Snøfanger) */}
      <mesh
        position={[0, wallTopY + 0.36, D / 2 - 0.22]}
        rotation={[0, 0, Math.PI / 2]}
        castShadow
      >
        <cylinderGeometry args={[0.028, 0.028, W - 0.6, 8]} />
        <meshStandardMaterial color="#262d36" roughness={0.45} metalness={0.68} />
      </mesh>

      {/* 4. FRONT DORMER (Ark) */}
      <group position={[0, wallTopY + 0.88, D / 2 - 1.25]}>
        {/* Dormer walls */}
        <mesh position={[0, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[dormerW, dormerH, dormerD]} />
          <meshStandardMaterial
            map={sidingSet.map}
            bumpMap={sidingSet.bumpMap}
            bumpScale={0.04}
            roughness={0.85}
          />
        </mesh>
        {/* Dormer gable peak */}
        <mesh geometry={dormerGableGeo} position={[0, dormerH / 2 - 0.01, 0]} castShadow>
          <meshStandardMaterial
            map={sidingSet.map}
            bumpMap={sidingSet.bumpMap}
            bumpScale={0.04}
            roughness={0.85}
          />
        </mesh>
        {/* Dormer roof slopes */}
        {[-1, 1].map((side) => {
          const dAngle = Math.atan2(dormerPeak, dormerW / 2);
          const dSlope = Math.hypot(dormerW / 2, dormerPeak) + 0.26;
          return (
            <mesh
              key={`droof-${side}`}
              position={[side * (dormerW / 4 + 0.04), dormerH / 2 + dormerPeak / 2 - 0.02, 0.08]}
              rotation={[0, 0, -side * dAngle]}
              castShadow
            >
              <boxGeometry args={[dSlope, 0.13, dormerD + 0.42]} />
              <meshStandardMaterial
                color={roofColor}
                map={textures.slateRoof.map}
                bumpMap={textures.slateRoof.bumpMap}
                bumpScale={0.05}
                roughness={0.76}
              />
            </mesh>
          );
        })}
        {/* Dormer upper window */}
        <NorwegianWindow
          position={[0, 0.08, dormerD / 2 + 0.02]}
          width={1.36}
          height={1.06}
          lit={true}
          warm={true}
          panesX={2}
          panesY={2}
          glowMultiplier={windowGlow * 0.95}
        />
      </group>

      {/* 5. BRICK/SLATE CHIMNEY (Pipe) */}
      <group position={[2.35, wallTopY + ridgeH - 0.35, -1.05]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.78, 2.35, 0.78]} />
          <meshStandardMaterial
            color="#353b42"
            map={textures.stoneFoundation.map}
            bumpMap={textures.stoneFoundation.bumpMap}
            bumpScale={0.05}
            roughness={0.9}
          />
        </mesh>
        {/* Chimney crown cap */}
        <mesh position={[0, 1.21, 0]} castShadow>
          <boxGeometry args={[0.92, 0.1, 0.92]} />
          <meshStandardMaterial color="#1f252c" roughness={0.5} metalness={0.55} />
        </mesh>
        {/* Metal flue hood */}
        <mesh position={[0, 1.38, 0]} castShadow>
          <boxGeometry args={[0.64, 0.06, 0.64]} />
          <meshStandardMaterial color="#20262e" roughness={0.45} metalness={0.65} />
        </mesh>
      </group>

      {/* 6. FRONT WOODEN PORCH / VERANDA & ENTRANCE */}
      <group position={[0, 0, D / 2]}>
        {/* Porch elevated deck */}
        <mesh position={[0, plinthH - 0.05, 0.98]} castShadow receiveShadow>
          <boxGeometry args={[4.45, 0.16, 1.96]} />
          <meshStandardMaterial
            map={textures.woodDeck.map}
            bumpMap={textures.woodDeck.bumpMap}
            bumpScale={0.04}
            roughnessMap={textures.woodDeck.roughnessMap}
            roughness={0.86}
          />
        </mesh>
        {/* Porch foundation skirt */}
        <mesh position={[0, (plinthH - 0.12) / 2, 0.95]} castShadow receiveShadow>
          <boxGeometry args={[4.3, plinthH - 0.12, 1.85]} />
          <meshStandardMaterial
            map={textures.stoneFoundation.map}
            roughness={0.92}
          />
        </mesh>
        {/* 3 Porch entrance steps leading to walkway */}
        {[0, 1, 2].map((step) => (
          <mesh
            key={`step-${step}`}
            position={[0, plinthH - 0.18 - step * 0.21, 2.08 + step * 0.34]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[1.62, 0.14, 0.36]} />
            <meshStandardMaterial
              map={textures.woodDeck.map}
              roughness={0.85}
            />
          </mesh>
        ))}

        {/* Porch Posts (4 chamfered timber pillars) */}
        {[-2.08, -0.84, 0.84, 2.08].map((px, i) => (
          <mesh key={`post-${i}`} position={[px, plinthH + 1.24, 1.84]} castShadow>
            <boxGeometry args={[0.13, 2.48, 0.13]} />
            <meshStandardMaterial color={trimColor} roughness={0.76} />
          </mesh>
        ))}

        {/* Porch Railings & Balusters (Left and Right sections flanking stairs) */}
        {[-1, 1].map((side) => (
          <group key={`rail-${side}`}>
            {/* Front rail segment */}
            <mesh position={[side * 1.46, plinthH + 0.86, 1.84]} castShadow>
              <boxGeometry args={[1.28, 0.075, 0.085]} />
              <meshStandardMaterial color={trimColor} roughness={0.76} />
            </mesh>
            <mesh position={[side * 1.46, plinthH + 0.18, 1.84]} castShadow>
              <boxGeometry args={[1.28, 0.06, 0.065]} />
              <meshStandardMaterial color={trimColor} roughness={0.76} />
            </mesh>
            {[0, 1, 2, 3, 4].map((b) => (
              <mesh
                key={`fb-${b}`}
                position={[side * (1.02 + b * 0.22), plinthH + 0.52, 1.84]}
                castShadow
              >
                <boxGeometry args={[0.04, 0.68, 0.04]} />
                <meshStandardMaterial color={trimColor} roughness={0.78} />
              </mesh>
            ))}
            {/* Side rail segment */}
            <mesh position={[side * 2.08, plinthH + 0.86, 0.92]} castShadow>
              <boxGeometry args={[0.085, 0.075, 1.84]} />
              <meshStandardMaterial color={trimColor} roughness={0.76} />
            </mesh>
            <mesh position={[side * 2.08, plinthH + 0.18, 0.92]} castShadow>
              <boxGeometry args={[0.065, 0.06, 1.84]} />
              <meshStandardMaterial color={trimColor} roughness={0.76} />
            </mesh>
            {[0, 1, 2, 3, 4, 5, 6].map((b) => (
              <mesh
                key={`sb-${b}`}
                position={[side * 2.08, plinthH + 0.52, 0.24 + b * 0.24]}
                castShadow
              >
                <boxGeometry args={[0.04, 0.68, 0.04]} />
                <meshStandardMaterial color={trimColor} roughness={0.78} />
              </mesh>
            ))}
          </group>
        ))}

        {/* Pitched Porch Canopy Roof */}
        <mesh position={[0, plinthH + 2.52, 1.02]} castShadow>
          <boxGeometry args={[4.52, 0.14, 2.04]} />
          <meshStandardMaterial color={trimColor} roughness={0.78} />
        </mesh>
        <mesh
          position={[0, plinthH + 2.74, 1.08]}
          rotation={[0.24, 0, 0]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[4.76, 0.13, 2.34]} />
          <meshStandardMaterial
            color={roofColor}
            map={textures.slateRoof.map}
            bumpMap={textures.slateRoof.bumpMap}
            bumpScale={0.04}
            roughness={0.76}
          />
        </mesh>

        {/* Recessed Front Door + Sidelight */}
        <group position={[0, plinthH + 1.08, 0.02]}>
          {/* Outer frame */}
          <mesh castShadow>
            <boxGeometry args={[1.38, 2.18, 0.1]} />
            <meshStandardMaterial color={trimColor} roughness={0.78} />
          </mesh>
          {/* Dark Nordic paneled door leaf */}
          <mesh position={[-0.1, -0.02, 0.02]} castShadow>
            <boxGeometry args={[0.98, 2.02, 0.08]} />
            <meshStandardMaterial color="#1f2830" roughness={0.62} />
          </mesh>
          {/* Warm frosted glass inset in door */}
          <mesh position={[-0.1, 0.34, 0.068]}>
            <planeGeometry args={[0.42, 0.64]} />
            <meshStandardMaterial
              color="#ffd28a"
              emissive="#ffbe63"
              emissiveIntensity={1.25 * windowGlow}
              toneMapped={false}
            />
          </mesh>
          {/* Brass handle */}
          <mesh position={[0.26, -0.04, 0.085]}>
            <boxGeometry args={[0.12, 0.035, 0.05]} />
            <meshStandardMaterial color="#d4af63" roughness={0.3} metalness={0.85} />
          </mesh>
          {/* Warm porch wall lantern sconce */}
          <group position={[0.88, 0.42, 0.1]}>
            <mesh>
              <boxGeometry args={[0.14, 0.24, 0.14]} />
              <meshStandardMaterial color="#1b2128" roughness={0.45} metalness={0.65} />
            </mesh>
            <mesh position={[0, -0.02, 0.02]}>
              <boxGeometry args={[0.1, 0.15, 0.12]} />
              <meshStandardMaterial
                color="#ffe1a8"
                emissive="#ffbe63"
                emissiveIntensity={2.3 * windowGlow}
                toneMapped={false}
              />
            </mesh>
            {showPorchLight && (
              <pointLight
                position={[0, -0.1, 0.35]}
                color="#ffbe6b"
                intensity={2.4 * windowGlow}
                distance={6.5}
                decay={2}
              />
            )}
          </group>
        </group>
      </group>

      {/* 7. WINDOWS — FRONT, SIDES, GABLES, BACK */}
      {/* Front ground floor flanking porch */}
      <NorwegianWindow
        position={[-3.05, plinthH + 1.66, D / 2 + 0.01]}
        width={1.64}
        height={1.48}
        lit={true}
        warm={true}
        panesX={3}
        panesY={2}
        glowMultiplier={windowGlow}
      />
      <NorwegianWindow
        position={[3.05, plinthH + 1.66, D / 2 + 0.01]}
        width={1.64}
        height={1.48}
        lit={true}
        warm={true}
        panesX={3}
        panesY={2}
        glowMultiplier={windowGlow}
      />

      {/* Right Gable Side (+X) — Ground floor + Upper loft windows */}
      <NorwegianWindow
        position={[W / 2 + 0.01, plinthH + 1.66, 1.55]}
        rotation={[0, Math.PI / 2, 0]}
        width={1.32}
        height={1.42}
        lit={true}
        warm={true}
        glowMultiplier={windowGlow * 0.92}
      />
      <NorwegianWindow
        position={[W / 2 + 0.01, plinthH + 1.66, -1.55]}
        rotation={[0, Math.PI / 2, 0]}
        width={1.32}
        height={1.42}
        lit={isHero}
        warm={false}
        glowMultiplier={windowGlow * 0.78}
      />
      <NorwegianWindow
        position={[W / 2 + 0.01, wallTopY + 1.12, 0]}
        rotation={[0, Math.PI / 2, 0]}
        width={1.24}
        height={1.18}
        lit={true}
        warm={true}
        glowMultiplier={windowGlow * 0.9}
      />

      {/* Left Gable Side (-X) */}
      <NorwegianWindow
        position={[-W / 2 - 0.01, plinthH + 1.66, 1.55]}
        rotation={[0, -Math.PI / 2, 0]}
        width={1.32}
        height={1.42}
        lit={true}
        warm={true}
        glowMultiplier={windowGlow * 0.95}
      />
      <NorwegianWindow
        position={[-W / 2 - 0.01, plinthH + 1.66, -1.55]}
        rotation={[0, -Math.PI / 2, 0]}
        width={1.32}
        height={1.42}
        lit={true}
        warm={false}
        glowMultiplier={windowGlow * 0.72}
      />
      <NorwegianWindow
        position={[-W / 2 - 0.01, wallTopY + 1.12, 0]}
        rotation={[0, -Math.PI / 2, 0]}
        width={1.24}
        height={1.18}
        lit={true}
        warm={true}
        glowMultiplier={windowGlow * 0.85}
      />

      {/* Rear Windows (-Z) for aerial / crane shots */}
      {[-2.6, 0, 2.6].map((rx, idx) => (
        <NorwegianWindow
          key={`back-${idx}`}
          position={[rx, plinthH + 1.66, -D / 2 - 0.01]}
          rotation={[0, Math.PI, 0]}
          width={1.44}
          height={1.42}
          lit={idx !== 1}
          warm={true}
          glowMultiplier={windowGlow * 0.85}
        />
      ))}
    </group>
  );
};
