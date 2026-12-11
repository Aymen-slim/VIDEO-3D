import React, { useMemo } from "react";
import { getStudioTextures } from "./textures";

/**
 * Stylized architectural-maquette craftsperson (Håndverker)
 * Clean faceted proportions, high-vis amber vest, hardhat/beanie, deterministic motion.
 */
const StylizedWorker: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  armAngle?: number;
  headNod?: number;
  holdingRoller?: boolean;
  holdingBoard?: boolean;
}> = ({
  position,
  rotationY = 0,
  armAngle = 0,
  headNod = 0,
  holdingRoller = false,
  holdingBoard = false,
}) => {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Work boots */}
      {[-0.12, 0.12].map((lx, i) => (
        <group key={`leg-${i}`} position={[lx, 0, 0]}>
          <mesh position={[0, 0.1, 0.04]} castShadow>
            <boxGeometry args={[0.14, 0.2, 0.26]} />
            <meshStandardMaterial color="#1f1d1b" roughness={0.88} />
          </mesh>
          {/* Dark charcoal work trousers */}
          <mesh position={[0, 0.52, 0]} castShadow>
            <boxGeometry args={[0.16, 0.68, 0.18]} />
            <meshStandardMaterial color="#27313d" roughness={0.85} />
          </mesh>
        </group>
      ))}

      {/* Torso with High-Vis Amber Safety Vest (#fbbf24) + reflective silver stripe */}
      <mesh position={[0, 1.12, 0]} castShadow>
        <boxGeometry args={[0.44, 0.56, 0.24]} />
        <meshStandardMaterial color="#d98a18" roughness={0.68} />
      </mesh>
      {/* Reflective silver safety bands */}
      <mesh position={[0, 1.0, 0]}>
        <boxGeometry args={[0.455, 0.06, 0.255]} />
        <meshStandardMaterial color="#dce4ec" roughness={0.32} metalness={0.55} />
      </mesh>
      <mesh position={[0, 1.18, 0]}>
        <boxGeometry args={[0.455, 0.055, 0.255]} />
        <meshStandardMaterial color="#dce4ec" roughness={0.32} metalness={0.55} />
      </mesh>

      {/* Head + Amber Safety Hardhat */}
      <group position={[0, 1.54, 0]} rotation={[headNod, 0, 0]}>
        <mesh castShadow>
          <sphereGeometry args={[0.15, 12, 10]} />
          <meshStandardMaterial color="#d6b49c" roughness={0.72} />
        </mesh>
        {/* Hardhat dome + brim */}
        <mesh position={[0, 0.06, 0]} castShadow>
          <sphereGeometry args={[0.175, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
          <meshStandardMaterial color="#fbbf24" roughness={0.35} metalness={0.12} />
        </mesh>
        <mesh position={[0, 0.05, 0.05]}>
          <boxGeometry args={[0.28, 0.03, 0.26]} />
          <meshStandardMaterial color="#f59e0b" roughness={0.38} />
        </mesh>
      </group>

      {/* Left Arm */}
      <group position={[-0.29, 1.32, 0]} rotation={[holdingBoard ? -0.75 : -0.25, 0, 0.1]}>
        <mesh position={[0, -0.24, 0]} castShadow>
          <boxGeometry args={[0.13, 0.52, 0.13]} />
          <meshStandardMaterial color="#36414d" roughness={0.82} />
        </mesh>
      </group>

      {/* Right Active Arm */}
      <group
        position={[0.29, 1.32, 0]}
        rotation={[holdingRoller ? -1.15 + armAngle : -0.65 + armAngle * 0.4, 0, -0.08]}
      >
        <mesh position={[0, -0.24, 0]} castShadow>
          <boxGeometry args={[0.13, 0.52, 0.13]} />
          <meshStandardMaterial color="#36414d" roughness={0.82} />
        </mesh>
        {/* Paint Roller on Extension Pole */}
        {holdingRoller && (
          <group position={[0, -0.46, 0.28]} rotation={[1.2, 0, 0]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.022, 0.022, 1.25, 8]} />
              <meshStandardMaterial color="#9aa4b0" roughness={0.4} metalness={0.7} />
            </mesh>
            <mesh position={[0, 0.65, 0.08]} rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[0.06, 0.06, 0.34, 10]} />
              <meshStandardMaterial color="#efeae0" roughness={0.9} />
            </mesh>
          </group>
        )}
      </group>

      {/* Optional Timber Plank Carried by Worker 2 */}
      {holdingBoard && (
        <mesh position={[0, 1.02, 0.32]} rotation={[0, 0.18, 0.05]} castShadow>
          <boxGeometry args={[1.95, 0.07, 0.22]} />
          <meshStandardMaterial color="#c89e68" roughness={0.82} />
        </mesh>
      )}
    </group>
  );
};

export interface RenovationPropsState {
  /** 0..1 visibility/scale transition for Scene 2 props */
  progress: number;
  /** Scene-local frame for deterministic worker & worklight animation */
  sceneFrame: number;
}

/**
 * Scene 2 Renovation Set Dressing placed flush along the Hero House's right gable wall
 * (Hero House occupies X: -8.9..+0.5, Z: -5.5..+1.9).
 * Includes 2-tier steel scaffolding, ladder, paint buckets, lumber pallet, cones,
 * portable LED floodlight, and two animated stylized craftspeople.
 */
export const RenovationProps: React.FC<RenovationPropsState> = ({
  progress,
  sceneFrame,
}) => {
  const textures = useMemo(() => getStudioTextures(), []);

  if (progress <= 0.005) return null;

  const rollerSwing = Math.sin(sceneFrame * 0.14) * 0.36;
  const worker2Gesture = Math.sin(sceneFrame * 0.09 + 1.1) * 0.28;
  const headNod = Math.sin(sceneFrame * 0.07) * 0.09;

  // Scaffold spans X: +0.85 .. +2.15, Z: -4.8 .. +1.6 (flush next to house right wall X=+0.5)
  const scafX1 = 0.88;
  const scafX2 = 2.12;
  const scafZPosts = [-4.6, -1.5, 1.6];
  const scafHeight = 5.4;
  const deckLevels = [2.1, 4.15];

  return (
    <group scale={[1, Math.max(0.01, progress), 1]}>
      {/* 1. TWO-TIER TUBULAR STEEL SCAFFOLDING (Stillas) */}
      <group>
        {/* Vertical galvanized steel uprights */}
        {scafZPosts.map((pz, zi) =>
          [scafX1, scafX2].map((px, xi) => (
            <mesh
              key={`up-${zi}-${xi}`}
              position={[px, scafHeight / 2, pz]}
              castShadow
              receiveShadow
            >
              <cylinderGeometry args={[0.042, 0.042, scafHeight, 8]} />
              <meshStandardMaterial color="#8793a0" roughness={0.42} metalness={0.78} />
            </mesh>
          ))
        )}

        {/* Horizontal ledgers, guardrails & wooden scaffold planks at both tiers */}
        {deckLevels.map((dy, li) => (
          <group key={`tier-${li}`}>
            {/* Wooden walkway deck planks */}
            <mesh position={[(scafX1 + scafX2) / 2, dy, -1.5]} castShadow receiveShadow>
              <boxGeometry args={[1.18, 0.08, 6.45]} />
              <meshStandardMaterial
                map={textures.woodDeck.map}
                bumpMap={textures.woodDeck.bumpMap}
                bumpScale={0.03}
                roughness={0.88}
              />
            </mesh>
            {/* Yellow/amber safety toe-board along outer edge */}
            <mesh position={[scafX2 - 0.03, dy + 0.14, -1.5]} castShadow>
              <boxGeometry args={[0.05, 0.2, 6.4]} />
              <meshStandardMaterial color="#d98c1c" roughness={0.72} />
            </mesh>
            {/* Outer safety guardrails */}
            {[0.55, 1.05].map((gy, gi) => (
              <mesh
                key={`gr-${gi}`}
                position={[scafX2, dy + gy, -1.5]}
                rotation={[Math.PI / 2, 0, 0]}
                castShadow
              >
                <cylinderGeometry args={[0.032, 0.032, 6.3, 8]} />
                <meshStandardMaterial color="#93a0ad" roughness={0.42} metalness={0.76} />
              </mesh>
            ))}
            {/* Cross transoms */}
            {scafZPosts.map((pz, zi) => (
              <mesh
                key={`tr-${zi}`}
                position={[(scafX1 + scafX2) / 2, dy - 0.05, pz]}
                rotation={[0, 0, Math.PI / 2]}
              >
                <cylinderGeometry args={[0.035, 0.035, scafX2 - scafX1 + 0.12, 8]} />
                <meshStandardMaterial color="#7d8996" roughness={0.45} metalness={0.75} />
              </mesh>
            ))}
          </group>
        ))}

        {/* Diagonal steel X-bracing on outer scaffold face */}
        {[
          { y: 1.15, z: -3.05, rotX: 0.56 },
          { y: 1.15, z: 0.05, rotX: -0.56 },
          { y: 3.2, z: -3.05, rotX: -0.56 },
          { y: 3.2, z: 0.05, rotX: 0.56 },
        ].map((br, bi) => (
          <mesh
            key={`brace-${bi}`}
            position={[scafX2 + 0.03, br.y, br.z]}
            rotation={[br.rotX, 0, 0]}
            castShadow
          >
            <cylinderGeometry args={[0.025, 0.025, 3.65, 6]} />
            <meshStandardMaterial color="#7e8a97" roughness={0.45} metalness={0.75} />
          </mesh>
        ))}

        {/* Leaning Aluminum Extension Ladder */}
        <group position={[2.68, 1.32, 1.72]} rotation={[0, 0, 0.34]}>
          {[-0.22, 0.22].map((lz, idx) => (
            <mesh key={`lr-${idx}`} position={[0, 0, lz]} castShadow>
              <boxGeometry args={[0.06, 2.95, 0.04]} />
              <meshStandardMaterial color="#b4bec9" roughness={0.35} metalness={0.82} />
            </mesh>
          ))}
          {Array.from({ length: 9 }).map((_, ri) => (
            <mesh key={`rung-${ri}`} position={[0, -1.2 + ri * 0.3, 0]}>
              <boxGeometry args={[0.04, 0.035, 0.44]} />
              <meshStandardMaterial color="#c4ced9" roughness={0.35} metalness={0.8} />
            </mesh>
          ))}
        </group>
      </group>

      {/* 2. STACKED LUMBER PALLET & TIMBER CRATES */}
      <group position={[4.15, 0.04, 1.65]} rotation={[0, -0.14, 0]}>
        {/* Wooden Euro-pallet base */}
        <mesh position={[0, 0.08, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.35, 0.16, 2.85]} />
          <meshStandardMaterial color="#8a6c4c" roughness={0.92} />
        </mesh>
        {/* Stacked fresh-cut timber boards (4 rows x 5 planks) */}
        {[0, 1, 2, 3].map((row) =>
          [-0.44, -0.22, 0, 0.22, 0.44].map((px, pi) => (
            <mesh
              key={`plank-${row}-${pi}`}
              position={[px, 0.22 + row * 0.11, (pi % 2 === 0 ? 0.04 : -0.04)]}
              castShadow
              receiveShadow
            >
              <boxGeometry args={[0.18, 0.085, 2.75]} />
              <meshStandardMaterial
                color={row % 2 === 0 ? "#cfa670" : "#bf945e"}
                roughness={0.84}
              />
            </mesh>
          ))
        )}
        {/* Dark strapping bands around lumber bundle */}
        {[-0.85, 0.85].map((sz, i) => (
          <mesh key={`strap-${i}`} position={[0, 0.38, sz]}>
            <boxGeometry args={[1.22, 0.46, 0.05]} />
            <meshStandardMaterial color="#1f242b" roughness={0.6} />
          </mesh>
        ))}
        {/* Tool & Hardware Supply Crate beside pallet */}
        <mesh position={[1.15, 0.32, 0.65]} rotation={[0, 0.22, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.88, 0.64, 0.72]} />
          <meshStandardMaterial color="#9c7a52" roughness={0.88} />
        </mesh>
      </group>

      {/* 3. PAINT BUCKETS & ROLLER TRAY */}
      <group position={[2.85, 0.04, 3.35]}>
        {[
          { x: 0, z: 0, h: 0.42, r: 0.19, c: "#e6e2d9", open: true },
          { x: 0.48, z: -0.18, h: 0.42, r: 0.19, c: "#e6e2d9", open: false },
          { x: 0.22, z: 0.38, h: 0.34, r: 0.16, c: "#2c3947", open: true },
          { x: -0.42, z: 0.26, h: 0.36, r: 0.17, c: "#d99226", open: false },
        ].map((b, bi) => (
          <group key={`bucket-${bi}`} position={[b.x, b.h / 2, b.z]}>
            <mesh castShadow receiveShadow>
              <cylinderGeometry args={[b.r, b.r * 0.86, b.h, 14]} />
              <meshStandardMaterial color={b.c} roughness={0.48} />
            </mesh>
            {/* Paint lid or creamy interior paint surface */}
            <mesh position={[0, b.h / 2 + 0.006, 0]}>
              <cylinderGeometry args={[b.r * 0.92, b.r * 0.92, 0.02, 14]} />
              <meshStandardMaterial
                color={b.open ? "#f4efe4" : "#3a434d"}
                roughness={b.open ? 0.18 : 0.6}
              />
            </mesh>
          </group>
        ))}
        {/* Black roller tray */}
        <mesh position={[-0.72, 0.04, -0.35]} rotation={[0, 0.45, 0]} castShadow>
          <boxGeometry args={[0.46, 0.07, 0.62]} />
          <meshStandardMaterial color="#1f252c" roughness={0.65} />
        </mesh>
      </group>

      {/* 4. AMBER WARNING CONES (#fbbf24) */}
      {[
        [1.45, 0.04, 4.45],
        [4.95, 0.04, 3.75],
        [5.65, 0.04, -0.95],
      ].map(([cx, cy, cz], ci) => (
        <group key={`cone-${ci}`} position={[cx, cy, cz]}>
          <mesh position={[0, 0.03, 0]} castShadow>
            <boxGeometry args={[0.44, 0.06, 0.44]} />
            <meshStandardMaterial color="#1f242a" roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.34, 0]} castShadow>
            <coneGeometry args={[0.16, 0.62, 10]} />
            <meshStandardMaterial color="#f59e0b" roughness={0.48} />
          </mesh>
          <mesh position={[0, 0.36, 0]}>
            <cylinderGeometry args={[0.088, 0.112, 0.12, 10]} />
            <meshStandardMaterial
              color="#fef3c7"
              emissive="#fbbf24"
              emissiveIntensity={0.45}
            />
          </mesh>
        </group>
      ))}

      {/* 5. PORTABLE TRIPOD LED WORKLIGHT CASTING WARM-AMBER RENOVATION GLOW */}
      <group position={[4.55, 0.04, 4.15]} rotation={[0, -2.35, 0]}>
        {/* Tripod legs */}
        {[0, 2.09, 4.19].map((ang, li) => (
          <mesh
            key={`tleg-${li}`}
            position={[Math.sin(ang) * 0.28, 0.44, Math.cos(ang) * 0.28]}
            rotation={[Math.cos(ang) * 0.48, 0, -Math.sin(ang) * 0.48]}
            castShadow
          >
            <cylinderGeometry args={[0.022, 0.022, 1.05, 6]} />
            <meshStandardMaterial color="#252c35" roughness={0.5} metalness={0.65} />
          </mesh>
        ))}
        {/* Vertical mast */}
        <mesh position={[0, 1.38, 0]} castShadow>
          <cylinderGeometry args={[0.026, 0.032, 1.35, 8]} />
          <meshStandardMaterial color="#f59e0b" roughness={0.45} metalness={0.35} />
        </mesh>
        {/* Dual floodlight housing */}
        <mesh position={[0, 2.06, 0]} rotation={[0.18, 0, 0]} castShadow>
          <boxGeometry args={[0.56, 0.28, 0.14]} />
          <meshStandardMaterial color="#1f252d" roughness={0.5} metalness={0.6} />
        </mesh>
        {/* Blazing LED diffuser panel (HDR emissive for Bloom!) */}
        <mesh position={[0, 2.06, 0.075]} rotation={[0.18, 0, 0]}>
          <planeGeometry args={[0.48, 0.21]} />
          <meshStandardMaterial
            color="#fff3d1"
            emissive="#fbbf24"
            emissiveIntensity={2.9 * progress}
            toneMapped={false}
          />
        </mesh>
        <pointLight
          position={[0, 2.1, 0.65]}
          color="#ffcf75"
          intensity={9.5 * progress}
          distance={14}
          decay={2}
        />
      </group>

      {/* 6. TWO STYLIZED WORKERS (Painter on Scaffold + Carpenter by Lumber) */}
      <StylizedWorker
        position={[1.48, 2.14, -1.1]}
        rotationY={-Math.PI / 2}
        armAngle={rollerSwing}
        headNod={headNod}
        holdingRoller={true}
      />
      <StylizedWorker
        position={[3.05, 0.04, -0.35]}
        rotationY={-0.65}
        armAngle={worker2Gesture}
        headNod={-headNod}
        holdingBoard={true}
      />
    </group>
  );
};
