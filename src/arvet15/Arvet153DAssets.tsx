import React, { useMemo } from "react";
import { interpolate } from "remotion";
import {
  BrassBackplane,
  BrassDeltaBracket,
  BrassKeyOnTray,
  BRASS_COLOR,
  ContactShadowPlane,
  DARK_BRONZE,
  DossierEaselAndStamp,
  FlutedColumn,
  getStudioTextures,
  getTaxEditorialTextures,
  GlassHousePaperweight,
  LaserSparksBurst,
  LecternPlaque,
  NordicBirch,
  NorwegianHouse,
  OakGalleryTable,
  POWER4_OUT,
  ScandinavianPine,
  SITE_PALETTE,
  StylizedNordicCar,
} from "../kit";
import { getArvet15Textures } from "./arvet15Textures";

/**
 * SCENE 1 — HOOK:
 * Inherited Norwegian family home on sage lawn + BrassKeyOnTray ("3 SØSKEN").
 */
export const Scene1InheritedHome3D: React.FC<{
  visible: boolean;
  keyDropSpring: number;
}> = ({ visible, keyDropSpring }) => {
  const studioTex = useMemo(() => getStudioTextures(), []);
  const tex = useMemo(() => getArvet15Textures(), []);

  if (!visible) return null;

  return (
    <group>
      <ContactShadowPlane position={[-1.45, 0.488, -0.4]} size={[7.4, 8.2]} opacity={0.8} />
      <group position={[-1.45, 0.55, -0.4]}>
        <mesh receiveShadow castShadow>
          <boxGeometry args={[6.8, 0.14, 7.6]} />
          <meshStandardMaterial map={studioTex.lawn.map} roughness={0.94} />
        </mesh>
        <group position={[0, 0.08, -0.5]} scale={0.44}>
          <NorwegianHouse />
        </group>
        <NordicBirch position={[-2.35, 0.08, -2.0]} scale={0.62} />
        <ScandinavianPine position={[2.45, 0.08, -2.1]} scale={0.64} />
        <group position={[1.7, 0.1, 1.6]} rotation={[0, -0.45, 0]} scale={0.46}>
          <StylizedNordicCar position={[0, 0, 0]} />
        </group>
      </group>

      <BrassKeyOnTray
        position={[2.35, 0.56, 2.25]}
        rotation={[0, -0.28, 0]}
        dropSpring={keyDropSpring}
        tagTexture={tex.keyTag}
      />

      <LecternPlaque
        position={[-1.45, 1.24, 3.65]}
        texture={tex.plaqueHook}
        frameColor={SITE_PALETTE.logoEmerald}
      />
    </group>
  );
};

/**
 * SCENE 2 — SJEKK DETTE FØR DERE LEGGER DEN UT FOR SALG:
 * 3 rising checklist monoliths (1. Inngangsverdi, 2. Fradrag, 3. Netto per arving).
 */
export const Scene2Checklist3D: React.FC<{
  visible: boolean;
  localFrame: number;
}> = ({ visible, localFrame }) => {
  const tex = useMemo(() => getArvet15Textures(), []);

  if (!visible) return null;

  const steps = [
    { x: -3.2, delay: 24, h: 2.4, color: SITE_PALETTE.logoEmerald, tex: tex.ruleTablets[0] },
    { x: 0.0, delay: 72, h: 2.9, color: SITE_PALETTE.terracotta, tex: tex.ruleTablets[1] },
    { x: 3.2, delay: 120, h: 3.4, color: SITE_PALETTE.pineDeep, tex: tex.ruleTablets[2] },
  ];

  return (
    <group>
      <BrassBackplane texture={tex.checklistBackplane} />
      {steps.map((s, idx) => {
        const rise = interpolate(localFrame, [s.delay, s.delay + 24], [0, 1], {
          easing: POWER4_OUT,
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const curH = Math.max(0.25, s.h * rise);
        return (
          <group key={idx} position={[s.x, 0.48, 0.35]}>
            <ContactShadowPlane position={[0, 0.008, 0]} size={[3.2, 2.8]} opacity={0.75} />
            <mesh position={[0, curH / 2, 0]} castShadow receiveShadow>
              <boxGeometry args={[2.3, curH, 1.7]} />
              <meshStandardMaterial color={s.color} roughness={0.38} metalness={0.16} />
            </mesh>
            <mesh position={[0, curH + 0.08, 0]} castShadow>
              <boxGeometry args={[2.46, 0.16, 1.86]} />
              <meshStandardMaterial color={BRASS_COLOR} roughness={0.22} metalness={0.92} />
            </mesh>
            <mesh position={[0, Math.min(curH * 0.55, 1.3), 0.88]}>
              <planeGeometry args={[1.95, 1.38]} />
              <meshStandardMaterial map={s.tex} roughness={0.96} metalness={0} />
            </mesh>
          </group>
        );
      })}
      <LecternPlaque
        position={[0, 1.24, 2.45]}
        texture={tex.plaqueChecklist}
        frameColor={SITE_PALETTE.logoEmerald}
      />
    </group>
  );
};

/**
 * SCENE 3 — FÅ AVKLART INNGANGSVERDIEN:
 * OakGalleryTable + GlassHousePaperweight + DossierEaselAndStamp slamming at frame 108.
 */
export const Scene3InngangsverdiDossier3D: React.FC<{
  visible: boolean;
  localFrame: number;
}> = ({ visible, localFrame }) => {
  const tex = useMemo(() => getArvet15Textures(), []);

  if (!visible) return null;

  return (
    <group>
      <OakGalleryTable />
      <GlassHousePaperweight />
      <DossierEaselAndStamp
        localFrame={localFrame}
        stampHitFrame={108}
        dossierTexture={tex.dossierFace}
        sealTexture={tex.brassSeal}
        perimeterAccentColor={SITE_PALETTE.logoEmerald}
      />
    </group>
  );
};

/**
 * SCENE 4 — SKATTEFRI INNGANGSVERDI VED DØDSFALL:
 * Left tall emerald FlutedColumn (Markedsverdi ved dødsfall) vs. Right 0 kr Gevinstskatt wafer + BrassDeltaBracket.
 */
export const Scene4TaxFreeRule3D: React.FC<{
  visible: boolean;
  localFrame: number;
}> = ({ visible, localFrame }) => {
  const tex = useMemo(() => getArvet15Textures(), []);

  if (!visible) return null;

  const leftRise = interpolate(localFrame, [40, 120], [0, 1], {
    easing: POWER4_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const rightRise = interpolate(localFrame, [390, 440], [0, 1], {
    easing: POWER4_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const colH = 4.25 * Math.max(0.08, leftRise);

  return (
    <group>
      <BrassBackplane texture={tex.taxFreeBackplane} />

      <ContactShadowPlane position={[-2.65, 0.488, 0.25]} size={[4.2, 3.8]} opacity={0.78} />
      <FlutedColumn
        position={[-2.65, 0.48, 0.25]}
        height={colH}
        color={SITE_PALETTE.logoEmerald}
        ribHighlightColor="#209467"
        glowColor={SITE_PALETTE.logoEmerald}
        glowActive={leftRise > 0.7}
      />
      <LecternPlaque
        position={[-2.65, 1.24, 2.35]}
        texture={tex.plaqueMarkedsverdi}
        frameColor={SITE_PALETTE.logoEmerald}
      />

      {/* Right: 0 kr Gevinstskatt wafer + miniature NorwegianHouse */}
      <group position={[2.65, 0, 0.25]}>
        <ContactShadowPlane position={[0, 0.488, 0]} size={[4.2, 3.8]} opacity={0.78} />
        <mesh position={[0, 0.6, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.15, 0.26, 2.65]} />
          <meshStandardMaterial color={SITE_PALETTE.pineDark} roughness={0.36} metalness={0.5} />
        </mesh>
        <mesh position={[0, 0.73 + 0.1 * rightRise, 0]} scale={[2.55, 0.2 * rightRise, 2.05]} castShadow>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color={SITE_PALETTE.logoEmerald} roughness={0.26} metalness={0.35} />
        </mesh>
        <mesh position={[0, 0.73 + 0.21 * rightRise, 0]} scale={[2.62, 0.05, 2.12]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color={BRASS_COLOR} roughness={0.2} metalness={0.92} />
        </mesh>
        <group position={[0, 0.98, 0]} scale={0.32 * Math.max(0.05, rightRise)}>
          <NorwegianHouse />
        </group>

        <BrassDeltaBracket position={[1.55, 0.73, 0]} height={4.25} tickDirection="left" />

        <LecternPlaque
          position={[0, 1.24, 2.1]}
          texture={tex.plaqueGevinstskatt0}
          frameColor={SITE_PALETTE.logoEmerald}
        />
      </group>
    </group>
  );
};

/**
 * SCENE 5 — FRADRAG (TAKST, RYDDING, STYLING, MEGLER) & FORDELING MELLOM 3 ARVINGER:
 * 4 terracotta expense slabs peel off top, then 3 equal emerald heir pillars rise.
 */
export const Scene5DeductionsAndSplit3D: React.FC<{
  visible: boolean;
  localFrame: number;
  frame: number;
}> = ({ visible, localFrame, frame }) => {
  const tex = useMemo(() => getArvet15Textures(), []);
  const taxTex = useMemo(() => getTaxEditorialTextures(), []);

  if (!visible) return null;

  // 4 deduction slabs on left-center monolith sliding out sequentially (112, 160, 196, 234)
  const sliceTriggers = [112, 160, 196, 234];
  const anySlicing = localFrame >= 112 && localFrame <= 265;

  return (
    <group>
      <BrassBackplane texture={tex.deductionsBackplane} />

      {/* Left: Sales Proceeds Block with 4 peeling Terracotta Expense Slabs */}
      <group position={[-2.95, 0.48, 0.25]}>
        <ContactShadowPlane position={[0, 0.008, 0]} size={[3.8, 3.4]} opacity={0.78} />
        <mesh position={[0, 1.15, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.75, 2.3, 2.1]} />
          <meshStandardMaterial color={SITE_PALETTE.pineDeep} roughness={0.42} metalness={0.16} />
        </mesh>
        <mesh position={[0, 2.36, 0]} castShadow>
          <boxGeometry args={[2.88, 0.14, 2.22]} />
          <meshStandardMaterial map={taxTex.nordicOak.map} roughness={0.62} />
        </mesh>

        {sliceTriggers.map((trig, i) => {
          const peel = interpolate(localFrame, [trig, trig + 28], [0, 1], {
            easing: POWER4_OUT,
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          const yBase = 2.66 + i * 0.44;
          return (
            <group
              key={i}
              position={[-peel * 1.4, yBase + peel * 0.35, peel * 0.2]}
              rotation={[0, 0, peel * 0.18]}
              scale={1 - peel * 0.35}
            >
              <mesh castShadow>
                <boxGeometry args={[2.6, 0.36, 1.95]} />
                <meshStandardMaterial color={SITE_PALETTE.terracotta} roughness={0.34} />
              </mesh>
              <mesh position={[0, 0.2, 0]}>
                <boxGeometry args={[2.68, 0.06, 2.02]} />
                <meshStandardMaterial color={DARK_BRONZE} roughness={0.32} metalness={0.72} />
              </mesh>
            </group>
          );
        })}

        <LaserSparksBurst
          origin={[0, 2.8, 1.0]}
          active={anySlicing}
          frame={frame}
          color={SITE_PALETTE.terracotta}
          spreadX={2.4}
        />

        <LecternPlaque
          position={[0, 0.76, 2.1]}
          texture={tex.plaqueFradrag}
          frameColor={SITE_PALETTE.terracotta}
        />
      </group>

      {/* Right: 3 Equal Heir Pillars (Arving 1, 2, 3) */}
      {[0, 1, 2].map((idx) => {
        const startF = 312 + idx * 36;
        const rise = interpolate(localFrame, [startF, startF + 28], [0, 1], {
          easing: POWER4_OUT,
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const xPos = 0.65 + idx * 2.05;
        const h = Math.max(0.18, 2.95 * rise);
        return (
          <group key={idx} position={[xPos, 0.48, 0.25]}>
            <ContactShadowPlane position={[0, 0.008, 0]} size={[2.2, 2.4]} opacity={0.74} />
            <FlutedColumn
              height={h}
              width={1.36}
              depth={1.36}
              color={SITE_PALETTE.logoEmerald}
              ribHighlightColor="#209467"
              glowColor={SITE_PALETTE.logoEmerald}
              glowActive={rise > 0.75}
              includeBasePad={false}
            />
            <LecternPlaque
              position={[0, 0.76, 1.85]}
              width={1.85}
              height={0.86}
              texture={tex.plaqueArvinger[idx]}
              frameColor={SITE_PALETTE.logoEmerald}
            />
          </group>
        );
      })}
    </group>
  );
};
