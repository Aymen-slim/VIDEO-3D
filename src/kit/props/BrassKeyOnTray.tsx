import React, { useMemo } from "react";
import * as THREE from "three";
import {
  applyWorldBoxUVs,
  computeCreaseNormals,
  createRoundedRectShape,
  getBeveledBoxGeometry,
  getCachedGeometry,
  getMiteredFrameGeometry,
} from "../geometry";
import { getKitPbrLibrary } from "../materials";
import { BRASS_HIGHLIGHT, SITE_PALETTE } from "../tokens";

export interface BrassKeyOnTrayProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  /** Spring progress 0..1 controlling vertical settle of the key and fob onto the tray. */
  dropSpring?: number;
  /** Turns the velvet inlay terracotta when highlighting a warning/cost. */
  alert?: boolean;
  /** Optional 512x256 engraved fob tag texture (e.g. from createKeyTagTexture). */
  tagTexture?: THREE.Texture;
}

const NS_OAK = new THREE.Vector2(0.42, 0.42);
const NS_BRASS = new THREE.Vector2(0.36, 0.36);
const NS_VELVET = new THREE.Vector2(0.38, 0.38);

function getKeyGeometries() {
  const bowOuter = getCachedGeometry("key:bowOuter:v2", () => {
    const outer = new THREE.Shape();
    outer.absellipse(0, 0, 0.62, 0.56, 0, Math.PI * 2, false, 0);
    const inner = new THREE.Path();
    inner.absellipse(0, 0, 0.41, 0.36, 0, Math.PI * 2, true, 0);
    outer.holes.push(inner);

    const raw = new THREE.ExtrudeGeometry(outer, {
      depth: 0.12,
      bevelEnabled: true,
      bevelThickness: 0.036,
      bevelSize: 0.034,
      bevelSegments: 5,
      curveSegments: 44,
    });
    raw.translate(0, 0, -0.06);
    const uv = applyWorldBoxUVs(raw, 0.9, 0.9);
    raw.dispose();
    return computeCreaseNormals(uv, 44);
  });

  const enamelDisc = getCachedGeometry("key:enamelDisc:v2", () => {
    const shape = new THREE.Shape();
    shape.absellipse(0, 0, 0.415, 0.365, 0, Math.PI * 2, false, 0);
    const raw = new THREE.ExtrudeGeometry(shape, {
      depth: 0.088,
      bevelEnabled: true,
      bevelThickness: 0.016,
      bevelSize: 0.014,
      bevelSegments: 4,
      curveSegments: 40,
    });
    raw.translate(0, 0, -0.044);
    raw.computeVertexNormals();
    return raw;
  });

  const houseCrest = getCachedGeometry("key:houseCrest:v2", () => {
    const s = new THREE.Shape();
    s.moveTo(-0.14, -0.11);
    s.lineTo(0.14, -0.11);
    s.lineTo(0.14, 0.025);
    s.lineTo(0.0, 0.14);
    s.lineTo(-0.14, 0.025);
    s.closePath();
    const raw = new THREE.ExtrudeGeometry(s, {
      depth: 0.132,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.008,
      bevelSegments: 2,
    });
    raw.translate(0, 0, -0.066);
    return computeCreaseNormals(raw, 34);
  });

  const collarLathe = getCachedGeometry("key:collarLathe:v2", () => {
    const pts = [
      new THREE.Vector2(0.08, -0.2),
      new THREE.Vector2(0.195, -0.195),
      new THREE.Vector2(0.215, -0.155),
      new THREE.Vector2(0.185, -0.12),
      new THREE.Vector2(0.16, -0.07),
      new THREE.Vector2(0.192, -0.025),
      new THREE.Vector2(0.192, 0.025),
      new THREE.Vector2(0.142, 0.075),
      new THREE.Vector2(0.126, 0.13),
      new THREE.Vector2(0.112, 0.17),
    ];
    const g = new THREE.LatheGeometry(pts, 32);
    g.rotateZ(-Math.PI / 2);
    return computeCreaseNormals(g, 38);
  });

  const barrelLathe = getCachedGeometry("key:barrelLathe:v2", () => {
    const pts = [
      new THREE.Vector2(0.106, 0.0),
      new THREE.Vector2(0.106, 1.56),
      new THREE.Vector2(0.096, 1.63),
      new THREE.Vector2(0.064, 1.69),
      new THREE.Vector2(0.012, 1.72),
      new THREE.Vector2(0.0, 1.725),
    ];
    const g = new THREE.LatheGeometry(pts, 28);
    g.rotateZ(-Math.PI / 2);
    return computeCreaseNormals(g, 42);
  });

  // Continuous precision-machined architectural key bitting comb with chamfered bevels
  const bittingBlade = getCachedGeometry("key:bittingBlade:v2", () => {
    const s = new THREE.Shape();
    s.moveTo(0.0, 0.0);
    s.lineTo(0.0, -0.21);
    s.lineTo(0.07, -0.35);
    s.lineTo(0.18, -0.35);
    s.lineTo(0.21, -0.16);
    s.lineTo(0.27, -0.16);
    s.lineTo(0.3, -0.27);
    s.lineTo(0.39, -0.27);
    s.lineTo(0.42, -0.13);
    s.lineTo(0.47, -0.13);
    s.lineTo(0.5, -0.39);
    s.lineTo(0.62, -0.39);
    s.lineTo(0.66, -0.24);
    s.lineTo(0.7, -0.14);
    s.lineTo(0.7, 0.0);
    s.closePath();

    const raw = new THREE.ExtrudeGeometry(s, {
      depth: 0.056,
      bevelEnabled: true,
      bevelThickness: 0.014,
      bevelSize: 0.012,
      bevelSegments: 2,
    });
    raw.translate(0, 0, -0.028);
    const uv = applyWorldBoxUVs(raw, 1.4, 1.4);
    raw.dispose();
    return computeCreaseNormals(uv, 30);
  });

  const tagBody = getCachedGeometry("key:tagBody:v2", () => {
    const raw = new THREE.ExtrudeGeometry(createRoundedRectShape(1.04, 0.52, 0.055), {
      depth: 0.05,
      bevelEnabled: true,
      bevelThickness: 0.016,
      bevelSize: 0.016,
      bevelSegments: 3,
      curveSegments: 12,
    });
    raw.translate(0, 0, -0.025);
    const uv = applyWorldBoxUVs(raw, 1.1, 1.1);
    raw.dispose();
    return computeCreaseNormals(uv, 34);
  });

  return {
    bowOuter,
    enamelDisc,
    houseCrest,
    collarLathe,
    barrelLathe,
    bittingBlade,
    tagBody,
  };
}

/**
 * Datum-driven stepped Nordic oak & brushed-brass presentation tray with a true recessed
 * woven-velvet cavity holding a sculpted brushed-brass house key (flush emerald cloisonné
 * bow inlay, turned LatheGeometry collar, milled keyway flutes, continuous chamfered bitting
 * blade) and optional brass-framed architectural key fob tag.
 */
export const BrassKeyOnTray: React.FC<BrassKeyOnTrayProps> = ({
  position = [2.15, 0.56, 3.95],
  rotation = [0, -0.28, 0],
  dropSpring = 1,
  alert = false,
  tagTexture,
}) => {
  const pbr = useMemo(() => getKitPbrLibrary(), []);
  const keyGeos = useMemo(() => getKeyGeometries(), []);

  const trayGeos = useMemo(
    () => ({
      shadowShoe: getBeveledBoxGeometry(4.46, 0.04, 2.16, 0.008, 1, 0.4, 30),
      oakBase: getBeveledBoxGeometry(4.74, 0.16, 2.44, 0.022, 2, 0.34, 34),
      oakRim: getMiteredFrameGeometry(4.12, 1.82, 0.31, 0.31, 0.21, 0.0, "tray", 0.36),
      brassInlayLip: getMiteredFrameGeometry(4.06, 1.76, 0.055, 0.055, 0.228, 0.04, "liner", 0.6),
      brassOuterBand: getMiteredFrameGeometry(4.7, 2.4, 0.036, 0.036, 0.042, 0.0, "liner", 0.6),
      velvetPad: getBeveledBoxGeometry(4.08, 0.075, 1.78, 0.015, 2, 0.9, 40),
      cradleBar: getBeveledBoxGeometry(0.32, 0.12, 0.88, 0.018, 2, 1.2, 34),
      bladeFlute: getBeveledBoxGeometry(1.48, 0.038, 0.232, 0.008, 2, 1.4, 30),
      eyeletLug: getCachedGeometry(
        "key:eyeletLug:v2",
        () => new THREE.TorusGeometry(0.11, 0.034, 12, 24)
      ),
    }),
    []
  );

  const keyHoverY = 0.64 + (1 - dropSpring) * 4.8;
  const keyRotZ = (1 - dropSpring) * 0.22;
  const velvetColor = alert ? "#8F3E28" : "#2D3C36";
  const velvetSheen = alert ? "#D97559" : "#6F8A7E";

  return (
    <group name="kit-brass-key-on-tray" position={position} rotation={rotation}>
      {/* Recessed Dark-Bronze Underside Shadow Foot */}
      <mesh geometry={trayGeos.shadowShoe} position={[0, 0.02, 0]} castShadow receiveShadow>
        <meshStandardMaterial
          map={pbr.darkBronze.map}
          roughnessMap={pbr.darkBronze.roughnessMap}
          roughness={1.0}
          metalness={0.78}
        />
      </mesh>

      {/* Solid Beveled Nordic Oak Tray Floor */}
      <mesh geometry={trayGeos.oakBase} position={[0, 0.11, 0]} castShadow receiveShadow>
        <meshStandardMaterial
          map={pbr.nordicOak.map}
          normalMap={pbr.nordicOak.normalMap}
          normalScale={NS_OAK}
          roughnessMap={pbr.nordicOak.roughnessMap}
          roughness={1.0}
          metalness={0.02}
        />
      </mesh>

      {/* Continuous 4-Rail Mitered Nordic Oak Perimeter Gallery Rim (true open interior recess) */}
      <mesh
        geometry={trayGeos.oakRim}
        position={[0, 0.17, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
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
        />
      </mesh>

      {/* Mitered Brushed-Brass Inner Cavity Lip Molding */}
      <mesh
        geometry={trayGeos.brassInlayLip}
        position={[0, 0.165, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        castShadow
      >
        <meshPhysicalMaterial
          map={pbr.brushedBrass.map}
          normalMap={pbr.brushedBrass.normalMap}
          normalScale={NS_BRASS}
          roughnessMap={pbr.brushedBrass.roughnessMap}
          roughness={0.94}
          metalness={0.94}
          clearcoat={0.28}
          clearcoatRoughness={0.16}
        />
      </mesh>

      {/* Subtle Lower Brushed-Brass Outer Reveal Collar */}
      <mesh
        geometry={trayGeos.brassOuterBand}
        position={[0, 0.19, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <meshPhysicalMaterial
          map={pbr.brushedBrass.map}
          roughnessMap={pbr.brushedBrass.roughnessMap}
          roughness={1.0}
          metalness={0.92}
          clearcoat={0.2}
        />
      </mesh>

      {/* Deep Recessed Presentation Velvet Pad with Physical Fabric Sheen */}
      <mesh geometry={trayGeos.velvetPad} position={[0, 0.228, 0]} receiveShadow>
        <meshPhysicalMaterial
          color={velvetColor}
          normalMap={pbr.velvet.normalMap}
          normalScale={NS_VELVET}
          roughnessMap={pbr.velvet.roughnessMap}
          roughness={1.0}
          metalness={0}
          sheen={0.62}
          sheenRoughness={0.66}
          sheenColor={velvetSheen}
          envMapIntensity={0.42}
        />
      </mesh>

      {/* Low Velvet-Capped Brass Display Cradle Resting Under the Key Shaft */}
      <mesh geometry={trayGeos.cradleBar} position={[0.42, 0.305, 0.02]} castShadow receiveShadow>
        <meshPhysicalMaterial
          map={pbr.brushedBrass.map}
          roughnessMap={pbr.brushedBrass.roughnessMap}
          roughness={0.95}
          metalness={0.92}
          clearcoat={0.24}
        />
      </mesh>

      {/* Sculpted Machined Brushed-Brass House Key */}
      <group
        name="sculpted-brass-key"
        position={[-0.12, keyHoverY, 0.04]}
        rotation={[0.32, 0, keyRotZ]}
      >
        {/* Beveled Oval-Arch Brass Bow */}
        <mesh geometry={keyGeos.bowOuter} position={[-1.08, 0, 0]} castShadow receiveShadow>
          <meshPhysicalMaterial
            map={pbr.brushedBrass.map}
            normalMap={pbr.brushedBrass.normalMap}
            normalScale={NS_BRASS}
            roughnessMap={pbr.brushedBrass.roughnessMap}
            roughness={0.86}
            metalness={0.95}
            clearcoat={0.34}
            clearcoatRoughness={0.14}
          />
        </mesh>

        {/* Flush Emerald Cloisonné Enamel Medallion (aligned cleanly in XY bow aperture) */}
        <mesh geometry={keyGeos.enamelDisc} position={[-1.08, 0, 0]} castShadow receiveShadow>
          <meshPhysicalMaterial
            color={SITE_PALETTE.logoEmerald}
            emissive="#0B4730"
            emissiveIntensity={0.36}
            roughness={0.14}
            metalness={0.14}
            clearcoat={1.0}
            clearcoatRoughness={0.04}
            envMapIntensity={1.2}
          />
        </mesh>

        {/* Embossed Miniature Brass House Crest Centered in Enamel Inlay */}
        <mesh geometry={keyGeos.houseCrest} position={[-1.08, 0.0, 0]}>
          <meshPhysicalMaterial
            color={BRASS_HIGHLIGHT}
            roughness={0.18}
            metalness={0.96}
            clearcoat={0.35}
          />
        </mesh>

        {/* Integral Split-Ring Eyelet Boss on Lower-Left Bow Shoulder */}
        <mesh
          geometry={trayGeos.eyeletLug}
          position={[-1.63, -0.34, 0.02]}
          rotation={[0.25, 0.45, 0.6]}
        >
          <meshPhysicalMaterial
            color={BRASS_HIGHLIGHT}
            roughness={0.2}
            metalness={0.95}
            clearcoat={0.3}
          />
        </mesh>

        {/* Turned Fluted Brass Shoulder Collar */}
        <mesh geometry={keyGeos.collarLathe} position={[-0.38, 0, 0]} castShadow>
          <meshPhysicalMaterial
            color={BRASS_HIGHLIGHT}
            map={pbr.brushedBrass.map}
            roughnessMap={pbr.brushedBrass.roughnessMap}
            roughness={0.84}
            metalness={0.96}
            clearcoat={0.36}
            clearcoatRoughness={0.12}
          />
        </mesh>

        {/* Continuous Turned Taper-Nose Brass Barrel Shaft */}
        <mesh geometry={keyGeos.barrelLathe} position={[-0.24, 0, 0]} castShadow>
          <meshPhysicalMaterial
            map={pbr.brushedBrass.map}
            normalMap={pbr.brushedBrass.normalMap}
            normalScale={NS_BRASS}
            roughnessMap={pbr.brushedBrass.roughnessMap}
            roughness={0.86}
            metalness={0.95}
            clearcoat={0.34}
            clearcoatRoughness={0.14}
          />
        </mesh>

        {/* Precision Milled Longitudinal Keyway Rib Flange */}
        <mesh geometry={trayGeos.bladeFlute} position={[0.53, 0, 0]}>
          <meshPhysicalMaterial
            color={BRASS_HIGHLIGHT}
            roughness={0.2}
            metalness={0.96}
            clearcoat={0.35}
          />
        </mesh>

        {/* Continuous Chamfered Architectural Bitting Comb */}
        <mesh geometry={keyGeos.bittingBlade} position={[0.68, -0.05, 0]} castShadow>
          <meshPhysicalMaterial
            color={BRASS_HIGHLIGHT}
            map={pbr.brushedBrass.map}
            roughnessMap={pbr.brushedBrass.roughnessMap}
            roughness={0.85}
            metalness={0.96}
            clearcoat={0.34}
            clearcoatRoughness={0.14}
          />
        </mesh>
      </group>

      {/* Optional Split-Ring Engraved Architectural Key Fob Tag */}
      {tagTexture && (
        <group
          name="brass-key-tag"
          position={[-1.22, keyHoverY - 0.14, 0.68]}
          rotation={[-0.3, 0.22, 0.1]}
        >
          <mesh position={[0.38, 0.23, -0.04]} rotation={[Math.PI / 2, 0.45, 0]}>
            <torusGeometry args={[0.145, 0.028, 14, 28]} />
            <meshPhysicalMaterial
              color={BRASS_HIGHLIGHT}
              roughness={0.18}
              metalness={0.96}
              clearcoat={0.32}
            />
          </mesh>
          <mesh geometry={keyGeos.tagBody} castShadow receiveShadow>
            <meshPhysicalMaterial
              map={pbr.brushedBrass.map}
              normalMap={pbr.brushedBrass.normalMap}
              normalScale={NS_BRASS}
              roughnessMap={pbr.brushedBrass.roughnessMap}
              roughness={0.92}
              metalness={0.94}
              clearcoat={0.28}
            />
          </mesh>
          <mesh position={[0, 0, 0.043]}>
            <planeGeometry args={[0.96, 0.46]} />
            <meshStandardMaterial
              map={tagTexture}
              color="#DDE1D7"
              roughness={0.94}
              metalness={0}
              envMapIntensity={0.18}
            />
          </mesh>
        </group>
      )}
    </group>
  );
};
