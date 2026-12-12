import React, { useMemo } from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import {
  BRASS_COLOR,
  BrassKeyOnTray,
  ContactShadowPlane,
  DaylightStudioStage,
  FlutedColumn,
  getStudioTextures,
  getTaxEditorialTextures,
  LecternPlaque,
  MiniFenceRow,
  NordicBirch,
  NorwegianHouse,
  SANS_FONT,
  ScandinavianPine,
  SITE_PALETTE,
  StudioIBL,
  StudioLights,
  StylizedNordicCar,
  SyncCamera,
  TAX_SAFE,
  TaxPostProcessing,
  type CamPose,
} from "../kit";
import { getSnittbolig09Textures } from "./snittbolig09Textures";

const COVER_POSE: CamPose = {
  pos: [4.2, 8.8, 28.0],
  lookAt: [0, 2.8, 0],
  fov: 37,
  focusDist: 28,
  focusRange: 24,
  bokehScale: 0.55,
};

const CoverDioramaWorld: React.FC = () => {
  const studioTex = useMemo(() => getStudioTextures(), []);
  const taxTex = useMemo(() => getTaxEditorialTextures(), []);
  const tex = useMemo(() => getSnittbolig09Textures(), []);

  const PLOT_HW = 2.65;
  const PLOT_HD = 3.05;
  const EDGE_Y = 0.1;

  return (
    <>
      <color attach="background" args={[SITE_PALETTE.sageLight]} />
      <fog attach="fog" args={[SITE_PALETTE.sageLight, 48, 145]} />

      <SyncCamera pose={COVER_POSE} />
      <StudioIBL />
      <StudioLights />
      <DaylightStudioStage />

      <group>
        {/* Left/Centerpiece: Classic Norwegian Detached House Diorama */}
        <ContactShadowPlane position={[-0.85, 0.488, 0.0]} size={[6.0, 6.8]} opacity={0.8} />
        <group position={[-0.85, 0.55, 0.0]}>
          <mesh receiveShadow castShadow>
            <boxGeometry args={[PLOT_HW * 2, 0.14, PLOT_HD * 2]} />
            <meshStandardMaterial
              map={taxTex.daylightLawn.map}
              bumpMap={taxTex.daylightLawn.bumpMap}
              bumpScale={0.025}
              roughness={0.88}
            />
          </mesh>
          <mesh position={[0, -0.015, 0]}>
            <boxGeometry args={[PLOT_HW * 2 + 0.16, 0.11, PLOT_HD * 2 + 0.16]} />
            <meshStandardMaterial color="#C8CEC0" roughness={0.75} />
          </mesh>

          <mesh position={[-1.82, 0.082, 1.25]} receiveShadow>
            <boxGeometry args={[1.25, 0.025, 3.0]} />
            <meshStandardMaterial
              color="#B8BBAE"
              map={studioTex.gravel.map}
              bumpMap={studioTex.gravel.bumpMap}
              bumpScale={0.03}
              roughness={0.9}
            />
          </mesh>
          <group position={[-1.82, 0.1, 1.25]} rotation={[0, 0.06, 0]} scale={0.36}>
            <StylizedNordicCar position={[0, 0, 0]} bodyColor={SITE_PALETTE.pineDeep} lightsOn={false} />
          </group>

          <MiniFenceRow position={[1.4, 0.07, 2.86]} length={1.65} />
          <MiniFenceRow position={[-PLOT_HW + 0.08, 0.07, -0.3]} length={5.2} rotationY={Math.PI / 2} />

          <NorwegianHouse
            position={[0.45, 0.08, -0.35]}
            rotation={[0, 0.12, 0]}
            scale={0.44}
            variant="hero"
            isHero
            windowGlow={0.48}
          />

          <ScandinavianPine position={[-1.95, 0.08, -2.0]} scale={0.58} rotationY={0.4} shade={0.3} />
          <NordicBirch position={[2.12, 0.08, -1.95]} scale={0.56} />

          {/* Brushed-brass perimeter trim */}
          <mesh position={[0, EDGE_Y, -PLOT_HD]} scale={[PLOT_HW * 2 + 0.12, 0.06, 0.06]}>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color={BRASS_COLOR} roughness={0.24} metalness={0.9} />
          </mesh>
          <mesh position={[-PLOT_HW, EDGE_Y, 0]} scale={[0.06, 0.06, PLOT_HD * 2]}>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color={BRASS_COLOR} roughness={0.24} metalness={0.9} />
          </mesh>
          <mesh position={[PLOT_HW, EDGE_Y, 0]} scale={[0.06, 0.06, PLOT_HD * 2]}>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color={BRASS_COLOR} roughness={0.24} metalness={0.9} />
          </mesh>
          <mesh position={[0, EDGE_Y + 0.02, PLOT_HD]} scale={[PLOT_HW * 2 + 0.12, 0.075, 0.16]}>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color={SITE_PALETTE.logoEmerald} roughness={0.28} metalness={0.25} />
          </mesh>
        </group>

        {/* Three compact ascending FlutedColumn regional price-spread towers */}
        {[
          { x: 2.05, h: 1.25, color: SITE_PALETTE.pineDark, rib: "#354942", glow: BRASS_COLOR },
          { x: 2.95, h: 2.05, color: SITE_PALETTE.logoEmerald, rib: "#209467", glow: SITE_PALETTE.logoEmerald },
          { x: 3.85, h: 2.95, color: SITE_PALETTE.terracotta, rib: SITE_PALETTE.terracottaLight, glow: SITE_PALETTE.terracotta },
        ].map((col, idx) => (
          <group key={idx} position={[col.x, 0.48, -0.3]}>
            <ContactShadowPlane position={[0, 0.008, 0]} size={[1.15, 1.15]} opacity={0.72} />
            <FlutedColumn
              height={col.h}
              width={0.72}
              depth={0.72}
              color={col.color}
              ribHighlightColor={col.rib}
              glowColor={col.glow}
              glowActive={true}
              includeBasePad={true}
            />
          </group>
        ))}

        {/* Brass key on Nordic oak/velvet tray */}
        <group position={[2.55, 0.56, 2.95]} scale={0.74}>
          <BrassKeyOnTray
            position={[0, 0, 0]}
            rotation={[0, -0.32, 0]}
            dropSpring={1}
            tagTexture={tex.keyTag}
          />
        </group>

        {/* Front engraved plaque reading 4,86 MILL. KR */}
        <LecternPlaque
          position={[-0.85, 1.24, 3.25]}
          texture={tex.plaqueHook}
          frameColor={SITE_PALETTE.logoEmerald}
        />
      </group>

      <TaxPostProcessing
        frame={0}
        focusDistance={COVER_POSE.focusDist}
        focusRange={COVER_POSE.focusRange}
        bokehScale={COVER_POSE.bokehScale}
        bloomIntensity={0.42}
        multisampling={4}
      />
    </>
  );
};

export const Snittbolig09Cover: React.FC = () => {
  const { width, height } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: SITE_PALETTE.sageLight, overflow: "hidden" }}>
      <ThreeCanvas
        width={width}
        height={height}
        shadows="percentage"
        dpr={[1, 1]}
        gl={{
          antialias: true,
          powerPreference: "high-performance",
          preserveDrawingBuffer: true,
        }}
        camera={{ fov: COVER_POSE.fov, near: 0.2, far: 260, position: COVER_POSE.pos }}
      >
        <CoverDioramaWorld />
      </ThreeCanvas>

      {/* Upper-third Norwegian editorial typography */}
      <div
        style={{
          position: "absolute",
          top: 155,
          left: 0,
          right: 0,
          padding: `0 ${TAX_SAFE.marginX}px`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          pointerEvents: "none",
          zIndex: 20,
        }}
      >
        <div
          style={{
            backgroundColor: SITE_PALETTE.logoEmerald,
            color: "#FFFFFF",
            borderRadius: 999,
            padding: "12px 32px",
            fontFamily: SANS_FONT,
            fontSize: 28,
            fontWeight: 800,
            letterSpacing: "0.08em",
          }}
        >
          VURDERBOLIGEN.NO
        </div>

        <div
          style={{
            fontFamily: SANS_FONT,
            fontSize: 88,
            fontWeight: 800,
            lineHeight: 1.05,
            letterSpacing: "-0.025em",
            color: SITE_PALETTE.inkCharcoal,
            marginTop: 34,
          }}
        >
          <div>SNITTBOLIGEN</div>
          <div>
            <span style={{ color: SITE_PALETTE.logoEmerald }}>4,86</span> MILL. KR
          </div>
        </div>

        <div
          style={{
            fontFamily: SANS_FONT,
            fontSize: 38,
            fontWeight: 600,
            color: SITE_PALETTE.inkCharcoal,
            marginTop: 26,
          }}
        >
          Men hva er egentlig din bolig{" "}
          <span style={{ color: SITE_PALETTE.terracotta, fontWeight: 700 }}>verdt?</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
