import React, { useMemo } from "react";
import * as THREE from "three";
import { interpolate } from "remotion";
import {
  applyWorldBoxUVs,
  computeCreaseNormals,
  getBeveledBoxGeometry,
  getCachedGeometry,
  getMiteredFrameGeometry,
} from "../geometry";
import { getKitPbrLibrary } from "../materials";
import { EASE_OUT, POWER3_IN } from "../motion";
import { BRASS_HIGHLIGHT, SITE_PALETTE } from "../tokens";
import { ContactShadowPlane } from "./ContactShadowPlane";

export interface DossierEaselAndStampProps {
  localFrame: number;
  stampHitFrame: number;
  dossierTexture: THREE.Texture;
  sealTexture: THREE.Texture;
  perimeterAccentColor?: string;
}

const NS_BRASS = new THREE.Vector2(0.36, 0.36);
const NS_CLOTH = new THREE.Vector2(0.46, 0.46);
const NS_OAK = new THREE.Vector2(0.34, 0.34);
const NS_PAPER = new THREE.Vector2(0.16, 0.16);

const REED_ANGLES = Array.from({ length: 40 }, (_, i) => (i / 40) * Math.PI * 2);

function getDossierAndStampGeometries() {
  // L-shaped flush brass bookbinder corner protector (inner origin at outer top-right corner)
  const cornerShield = getCachedGeometry("dossier:cornerShield:v2", () => {
    const outer = 0.44;
    const arm = 0.145;
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.lineTo(-outer, 0);
    s.lineTo(-outer, -arm);
    s.lineTo(-arm, -arm);
    s.lineTo(-arm, -outer);
    s.lineTo(0, -outer);
    s.closePath();
    const raw = new THREE.ExtrudeGeometry(s, {
      depth: 0.255,
      bevelEnabled: true,
      bevelThickness: 0.016,
      bevelSize: 0.014,
      bevelSegments: 3,
    });
    raw.translate(0, 0, -0.1275);
    const uv = applyWorldBoxUVs(raw, 1.4, 1.4);
    raw.dispose();
    return computeCreaseNormals(uv, 32);
  });

  // Sculpted LatheGeometry flared solid-brass notary stamp base die (bottom sits strictly at y = 0)
  const stampBrassBase = getCachedGeometry("stamp:brassBase:v2", () => {
    const pts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.75, 0.0),
      new THREE.Vector2(0.79, 0.032),
      new THREE.Vector2(0.79, 0.135),
      new THREE.Vector2(0.755, 0.175),
      new THREE.Vector2(0.68, 0.195),
      new THREE.Vector2(0.58, 0.225),
      new THREE.Vector2(0.42, 0.3),
      new THREE.Vector2(0.32, 0.39),
      new THREE.Vector2(0.285, 0.475),
      new THREE.Vector2(0.315, 0.505),
      new THREE.Vector2(0.315, 0.545),
      new THREE.Vector2(0.275, 0.568),
      new THREE.Vector2(0.0, 0.568),
    ];
    return computeCreaseNormals(new THREE.LatheGeometry(pts, 44), 40);
  });

  // Seamless continuous Scandinavian hourglass turned white-oak stamp handle (y = 0.55 .. 1.94)
  // Planar vertical-grain UV mapping mimics a handle turned from solid straight-grained oak
  // without north-pole concentric zebra pinching on the rounded palm dome.
  const stampOakHandle = getCachedGeometry("stamp:oakHandle:v2", () => {
    const pts = [
      new THREE.Vector2(0.268, 0.55),
      new THREE.Vector2(0.238, 0.65),
      new THREE.Vector2(0.198, 0.78),
      new THREE.Vector2(0.186, 0.92),
      new THREE.Vector2(0.205, 1.08),
      new THREE.Vector2(0.258, 1.24),
      new THREE.Vector2(0.335, 1.39),
      new THREE.Vector2(0.392, 1.54),
      new THREE.Vector2(0.402, 1.66),
      new THREE.Vector2(0.372, 1.77),
      new THREE.Vector2(0.305, 1.86),
      new THREE.Vector2(0.205, 1.92),
      new THREE.Vector2(0.115, 1.945),
      new THREE.Vector2(0.0, 1.95),
    ];
    const g = new THREE.LatheGeometry(pts, 44);
    const pos = g.attributes.position;
    const uvs = new Float32Array(pos.count * 2);
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      // Horizontal texture fiber axis U runs along vertical handle Y for authentic spindle grain
      uvs[i * 2] = y * 0.72;
      uvs[i * 2 + 1] = (x * 0.78 + z * 0.62) * 0.95 + 0.5;
    }
    g.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
    return computeCreaseNormals(g, 52);
  });

  // Brass finial crown medallion recessed subtly at the dome apex
  const stampFinial = getCachedGeometry("stamp:finial:v2", () => {
    const pts = [
      new THREE.Vector2(0.0, 1.964),
      new THREE.Vector2(0.105, 1.962),
      new THREE.Vector2(0.145, 1.946),
      new THREE.Vector2(0.148, 1.926),
    ];
    return computeCreaseNormals(new THREE.LatheGeometry(pts, 32), 40);
  });

  // Lathed stepped coin medallion base for the stamped notary wax/brass seal
  const sealCoin = getCachedGeometry("dossier:sealCoin:v2", () => {
    const pts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.815, 0.0),
      new THREE.Vector2(0.825, 0.028),
      new THREE.Vector2(0.805, 0.088),
      new THREE.Vector2(0.775, 0.118),
      new THREE.Vector2(0.735, 0.118),
      new THREE.Vector2(0.715, 0.095),
      new THREE.Vector2(0.0, 0.095),
    ];
    const g = new THREE.LatheGeometry(pts, 48);
    g.rotateX(Math.PI / 2);
    return computeCreaseNormals(g, 34);
  });

  const sealReed = getCachedGeometry("dossier:sealReed:v2", () =>
    getBeveledBoxGeometry(0.032, 0.044, 0.082, 0.006, 1, 2.0, 30)
  );

  const rivet = getCachedGeometry("dossier:rivet:v2", () => new THREE.SphereGeometry(0.024, 12, 8));

  return {
    cornerShield,
    stampBrassBase,
    stampOakHandle,
    stampFinial,
    sealCoin,
    sealReed,
    rivet,
  };
}

/**
 * Brushed-brass A-frame museum display easel anchored to the gallery tabletop (`y = 1.60`),
 * holding an angled linen-bound archival dossier portfolio with L-shaped mitered brass corner
 * protectors, layered deckle folio sheet stack, glare-calibrated certificate print face,
 * milled coin-edge brass notary seal, and a continuous LatheGeometry turned-oak & brass stamp
 * that settles solidly onto the oak tabletop beside the folio after impact.
 */
export const DossierEaselAndStamp: React.FC<DossierEaselAndStampProps> = ({
  localFrame,
  stampHitFrame,
  dossierTexture,
  sealTexture,
  perimeterAccentColor = SITE_PALETTE.logoEmerald,
}) => {
  const pbr = useMemo(() => getKitPbrLibrary(), []);
  const parts = useMemo(() => getDossierAndStampGeometries(), []);

  const geos = useMemo(
    () => ({
      coverBoard: getBeveledBoxGeometry(5.16, 6.26, 0.22, 0.028, 3, 0.45, 36),
      sheetLower: getBeveledBoxGeometry(4.86, 5.96, 0.024, 0.004, 1, 0.5, 30),
      sheetMid: getBeveledBoxGeometry(4.82, 5.92, 0.024, 0.004, 1, 0.5, 30),
      sheetTop: getBeveledBoxGeometry(4.78, 5.9, 0.02, 0.004, 1, 0.5, 30),
      accentInlay: getMiteredFrameGeometry(4.8, 5.91, 0.068, 0.068, 0.146, 0.108, "liner", 0.55),
      frontLedge: getBeveledBoxGeometry(5.38, 0.068, 0.16, 0.016, 2, 0.45, 32),
      rearStrut: getCachedGeometry(
        "dossier:rearStrut:v2",
        () => new THREE.CylinderGeometry(0.062, 0.072, 3.68, 20)
      ),
      crossBar: getCachedGeometry(
        "dossier:crossBar:v2",
        () => new THREE.CylinderGeometry(0.052, 0.052, 3.22, 18)
      ),
      footFerrule: getCachedGeometry(
        "dossier:footFerrule:v2",
        () => new THREE.CylinderGeometry(0.095, 0.108, 0.09, 18)
      ),
    }),
    []
  );

  const plungeT = interpolate(localFrame, [stampHitFrame - 7, stampHitFrame], [0, 1], {
    easing: POWER3_IN,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const liftOutT = interpolate(localFrame, [stampHitFrame + 14, stampHitFrame + 34], [0, 1], {
    easing: EASE_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const stamped = localFrame >= stampHitFrame;

  // Hit apex lands stamp bottom directly onto the bottom-right seal zone; arc lift settles cleanly at y = 1.60
  const hitPos: [number, number, number] = [1.32, 2.73, 0.68];
  const restPos: [number, number, number] = [3.5, 1.6, -1.65];
  const preHitY = 5.55 - plungeT * (5.55 - hitPos[1]);
  const liftArcY = Math.sin(liftOutT * Math.PI) * 0.95;

  const stampPos: [number, number, number] = [
    hitPos[0] + (restPos[0] - hitPos[0]) * liftOutT,
    preHitY + (restPos[1] - hitPos[1]) * liftOutT + liftArcY,
    hitPos[2] + (restPos[2] - hitPos[2]) * liftOutT,
  ];
  const stampRotX = 0.42 * (1 - liftOutT);

  const sealScale = stamped
    ? interpolate(localFrame, [stampHitFrame, stampHitFrame + 10], [0.58, 1], {
        easing: EASE_OUT,
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;

  const cornerTransforms: { pos: [number, number, number]; rotZ: number }[] = [
    { pos: [2.6, 3.15, 0.008], rotZ: 0 },
    { pos: [-2.6, 3.15, 0.008], rotZ: Math.PI / 2 },
    { pos: [-2.6, -3.15, 0.008], rotZ: Math.PI },
    { pos: [2.6, -3.15, 0.008], rotZ: -Math.PI / 2 },
  ];

  return (
    <group name="kit-dossier-easel-and-stamp">
      {/* Grounded Brushed-Brass A-Frame Display Easel (feet flush on tabletop y = 1.60) */}
      <group name="brass-easel-frame">
        {[-1.52, 1.52].map((sx, si) => (
          <group key={si}>
            <mesh
              geometry={geos.rearStrut}
              position={[0.15 + sx, 3.28, -1.94]}
              rotation={[-0.36, 0, 0]}
              castShadow
            >
              <meshPhysicalMaterial
                map={pbr.brushedBrass.map}
                roughnessMap={pbr.brushedBrass.roughnessMap}
                roughness={0.9}
                metalness={0.94}
                clearcoat={0.28}
              />
            </mesh>
            <mesh geometry={geos.footFerrule} position={[0.15 + sx, 1.645, -2.56]} castShadow>
              <meshStandardMaterial
                map={pbr.darkBronze.map}
                roughnessMap={pbr.darkBronze.roughnessMap}
                roughness={1.0}
                metalness={0.78}
              />
            </mesh>
          </group>
        ))}
        <mesh
          geometry={geos.crossBar}
          position={[0.15, 3.35, -1.98]}
          rotation={[0, 0, Math.PI / 2]}
          castShadow
        >
          <meshPhysicalMaterial
            map={pbr.brushedBrass.map}
            roughnessMap={pbr.brushedBrass.roughnessMap}
            roughness={0.9}
            metalness={0.94}
            clearcoat={0.26}
          />
        </mesh>
        {/* Tabletop Brass Front Stopper Ledge Retaining Portfolio Base */}
        <mesh geometry={geos.frontLedge} position={[0.15, 1.634, 1.98]} castShadow receiveShadow>
          <meshPhysicalMaterial
            map={pbr.brushedBrass.map}
            normalMap={pbr.brushedBrass.normalMap}
            normalScale={NS_BRASS}
            roughnessMap={pbr.brushedBrass.roughnessMap}
            roughness={0.9}
            metalness={0.94}
            clearcoat={0.3}
          />
        </mesh>
      </group>

      {/* Linen Bookcloth Archival Portfolio Dossier */}
      <group name="dossier-portfolio" position={[0.15, 3.62, 0.05]} rotation={[-0.72, 0, 0]}>
        <mesh geometry={geos.coverBoard} castShadow receiveShadow>
          <meshPhysicalMaterial
            color={stamped ? "#354B43" : "#343D39"}
            map={pbr.bookcloth.map}
            normalMap={pbr.bookcloth.normalMap}
            normalScale={NS_CLOTH}
            roughnessMap={pbr.bookcloth.roughnessMap}
            roughness={1.02}
            metalness={0.04}
            sheen={0.32}
            sheenRoughness={0.78}
            sheenColor="#6D857B"
          />
        </mesh>

        {/* Flush L-Shaped Beveled Bookbinder Brass Corner Protectors + Domed Pins */}
        {cornerTransforms.map((ct, ci) => (
          <group key={ci} position={ct.pos} rotation={[0, 0, ct.rotZ]}>
            <mesh geometry={parts.cornerShield} castShadow>
              <meshPhysicalMaterial
                map={pbr.brushedBrass.map}
                normalMap={pbr.brushedBrass.normalMap}
                normalScale={NS_BRASS}
                roughnessMap={pbr.brushedBrass.roughnessMap}
                roughness={0.88}
                metalness={0.95}
                clearcoat={0.32}
                clearcoatRoughness={0.14}
              />
            </mesh>
            <mesh geometry={parts.rivet} position={[-0.085, -0.085, 0.142]}>
              <meshPhysicalMaterial color={BRASS_HIGHLIGHT} roughness={0.18} metalness={0.96} />
            </mesh>
          </group>
        ))}

        {/* Layered Archival Folio Sheet Stack Showing Physical Paper Thickness */}
        <mesh geometry={geos.sheetLower} position={[0.015, -0.012, 0.118]} receiveShadow>
          <meshStandardMaterial color="#CFCFC4" roughness={0.94} metalness={0} envMapIntensity={0.2} />
        </mesh>
        <mesh geometry={geos.sheetMid} position={[-0.01, -0.006, 0.132]} receiveShadow>
          <meshStandardMaterial color="#DBDCD2" roughness={0.94} metalness={0} envMapIntensity={0.2} />
        </mesh>
        <mesh geometry={geos.sheetTop} position={[0, 0, 0.145]} receiveShadow>
          <meshStandardMaterial color="#E4E5DC" roughness={0.94} metalness={0} envMapIntensity={0.2} />
        </mesh>

        {/* Glare-Calibrated Matte Cotton-Rag Official Certificate Face */}
        <mesh position={[0, 0, 0.158]} receiveShadow>
          <planeGeometry args={[4.75, 5.88]} />
          <meshStandardMaterial
            map={dossierTexture}
            color="#D2D6CB"
            normalMap={pbr.paperNormal}
            normalScale={NS_PAPER}
            roughness={0.97}
            metalness={0}
            envMapIntensity={0.12}
          />
        </mesh>

        {/* Crisp Slim Mitered Verification Accent Inlay Rule (revealed on stamp hit) */}
        {stamped && (
          <mesh geometry={geos.accentInlay} position={[0, 0, 0.008]}>
            <meshStandardMaterial
              color={perimeterAccentColor}
              emissive={perimeterAccentColor}
              emissiveIntensity={0.85}
              roughness={0.32}
              metalness={0.25}
              toneMapped={false}
            />
          </mesh>
        )}

        {/* Sculpted Milled Coin-Edge Embossed Brass Notary Seal */}
        {stamped && (
          <group name="dossier-brass-seal" position={[1.18, -1.78, 0.162]} scale={sealScale}>
            {/* Tight local drop shadow grounding coin wafer onto cotton rag */}
            <mesh position={[0.045, -0.05, 0.002]}>
              <circleGeometry args={[0.88, 36]} />
              <meshBasicMaterial color="#18201C" transparent opacity={0.26} depthWrite={false} />
            </mesh>
            <mesh geometry={parts.sealCoin} castShadow receiveShadow>
              <meshPhysicalMaterial
                map={pbr.brushedBrass.map}
                normalMap={pbr.brushedBrass.normalMap}
                normalScale={NS_BRASS}
                roughnessMap={pbr.brushedBrass.roughnessMap}
                roughness={0.84}
                metalness={0.95}
                clearcoat={0.36}
                clearcoatRoughness={0.14}
              />
            </mesh>
            {REED_ANGLES.map((ang, ri) => (
              <mesh
                key={ri}
                geometry={parts.sealReed}
                position={[Math.cos(ang) * 0.808, Math.sin(ang) * 0.808, 0.048]}
                rotation={[0, 0, ang]}
              >
                <meshPhysicalMaterial
                  color={BRASS_HIGHLIGHT}
                  roughness={0.2}
                  metalness={0.96}
                />
              </mesh>
            ))}
            <mesh position={[0, 0, 0.098]}>
              <circleGeometry args={[0.725, 44]} />
              <meshPhysicalMaterial
                map={sealTexture}
                color="#E4DAC2"
                normalMap={pbr.brushedBrass.normalMap}
                normalScale={NS_BRASS}
                roughness={0.36}
                metalness={0.42}
                clearcoat={0.24}
                clearcoatRoughness={0.26}
                envMapIntensity={0.78}
              />
            </mesh>
          </group>
        )}
      </group>

      {/* Soft Contact Shadow fading in beneath the stamp as it settles on the oak tabletop */}
      {liftOutT > 0.25 && (
        <ContactShadowPlane
          position={[restPos[0] + 0.06, 1.608, restPos[2] + 0.06]}
          size={[2.15, 2.15]}
          opacity={0.72 * interpolate(liftOutT, [0.25, 1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
        />
      )}

      {/* Seamless Continuous LatheGeometry Turned White-Oak & Brushed-Brass Official Stamp */}
      <group name="notary-brass-oak-stamp" position={stampPos} rotation={[stampRotX, 0, 0]}>
        <mesh geometry={parts.stampBrassBase} castShadow receiveShadow>
          <meshPhysicalMaterial
            map={pbr.brushedBrass.map}
            normalMap={pbr.brushedBrass.normalMap}
            normalScale={NS_BRASS}
            roughnessMap={pbr.brushedBrass.roughnessMap}
            roughness={0.84}
            metalness={0.95}
            clearcoat={0.36}
            clearcoatRoughness={0.13}
          />
        </mesh>
        <mesh geometry={parts.stampOakHandle} castShadow receiveShadow>
          <meshPhysicalMaterial
            map={pbr.turnedOak.map}
            normalMap={pbr.turnedOak.normalMap}
            normalScale={NS_OAK}
            roughnessMap={pbr.turnedOak.roughnessMap}
            roughness={0.92}
            metalness={0.02}
            clearcoat={0.26}
            clearcoatRoughness={0.36}
          />
        </mesh>
        <mesh geometry={parts.stampFinial} castShadow>
          <meshPhysicalMaterial
            color={BRASS_HIGHLIGHT}
            roughness={0.18}
            metalness={0.96}
            clearcoat={0.38}
          />
        </mesh>
      </group>
    </group>
  );
};
