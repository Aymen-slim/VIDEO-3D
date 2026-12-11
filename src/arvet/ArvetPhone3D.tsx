import React, { useMemo } from "react";
import * as THREE from "three";
import { SITE_PALETTE } from "../tax/taxTheme";

const SCREEN_W = 720;
const SCREEN_H = 1520;

function drawSharpRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  stroke?: string,
  lineWidth = 2
) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.strokeRect(x, y, w, h);
  }
}

/** Real iOS-style status bar: time, signal bars, 5G, battery glyph + Dynamic Island with lens. */
function drawIosStatusBar(ctx: CanvasRenderingContext2D) {
  const ink = "#111413";
  ctx.fillStyle = ink;
  ctx.font = "700 29px 'Albert Sans', -apple-system, Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("09:41", 112, 68);

  // Signal bars
  const bx = SCREEN_W - 236;
  for (let i = 0; i < 4; i++) {
    const h = 9 + i * 5;
    ctx.beginPath();
    ctx.roundRect(bx + i * 9, 66 - h, 6, h, 1.5);
    ctx.fill();
  }
  // 5G label
  ctx.font = "700 22px 'Albert Sans', -apple-system, Arial, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("5G", SCREEN_W - 192, 66);

  // Battery
  const x = SCREEN_W - 140;
  const y = 46;
  ctx.strokeStyle = "rgba(17,20,19,0.42)";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(x, y, 50, 23, 7);
  ctx.stroke();
  ctx.beginPath();
  ctx.roundRect(x + 4, y + 4, 42, 15, 4);
  ctx.fill();
  ctx.fillStyle = "rgba(17,20,19,0.42)";
  ctx.beginPath();
  ctx.roundRect(x + 53, y + 7.5, 4, 8, 2);
  ctx.fill();

  // Dynamic Island with subtle front-camera lens
  ctx.fillStyle = "#000000";
  ctx.beginPath();
  ctx.roundRect(SCREEN_W / 2 - 92, 30, 184, 52, 26);
  ctx.fill();
  const lx = SCREEN_W / 2 + 58;
  const lg = ctx.createRadialGradient(lx - 3, 53, 1, lx, 56, 12);
  lg.addColorStop(0, "#2b3540");
  lg.addColorStop(0.6, "#0b0f14");
  lg.addColorStop(1, "#000000");
  ctx.fillStyle = lg;
  ctx.beginPath();
  ctx.arc(lx, 56, 11, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * Deterministic High-Res 2D Canvas replicating https://vurderboligen.no/verktoy/arvet-bolig
 * -> /koble-til-megler Step 5 (phone-only, no email).
 *
 * Progress (0..1):
 *   0.00..0.38 : Shows inheritance calculator (7 500 000 kr, 3 arvinger selected, 1,25 % provisjon -> 2 452 317 kr/arving)
 *   0.38..0.68 : Highlights verified Skatteloven § 9-7 checkbox ("0 kr skatt · E-takst ved dødsfall")
 *   0.68..0.80 : Stylized hand taps olive-sage CTA button ("Få gratis verdivurdering ->")
 *   0.80..1.00 : Clean slide into Step 5 ("Gratis, nøytral verdivurdering for familien · Vi spør aldri om e-post")
 */
function drawArvetPhoneScreen(ctx: CanvasRenderingContext2D, progress: number) {
  const p = Math.max(0, Math.min(1, progress));
  const verifiedEtakst = p >= 0.36;
  const tapMoment = 0.68;
  const showLeadStep = p >= 0.80;

  // 1. Crisp White Page Canvas (#FFFFFF)
  ctx.fillStyle = SITE_PALETTE.bgWhite;
  ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);

  // 2. iOS Status Bar + VurderBoligen Header Strip (#EDF0E7)
  drawSharpRect(ctx, 0, 0, SCREEN_W, 212, SITE_PALETTE.sageLight);
  drawIosStatusBar(ctx);

  ctx.strokeStyle = SITE_PALETTE.sageMid;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 212);
  ctx.lineTo(SCREEN_W, 212);
  ctx.stroke();

  // Logo Mark
  ctx.strokeStyle = SITE_PALETTE.logoForest;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(46, 152);
  ctx.lineTo(70, 128);
  ctx.lineTo(94, 152);
  ctx.lineTo(94, 178);
  ctx.lineTo(46, 178);
  ctx.closePath();
  ctx.stroke();
  ctx.strokeStyle = SITE_PALETTE.logoEmerald;
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(56, 168);
  ctx.lineTo(66, 158);
  ctx.lineTo(74, 164);
  ctx.lineTo(86, 148);
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.font = "800 34px 'Albert Sans', Arial, sans-serif";
  ctx.fillStyle = SITE_PALETTE.logoForest;
  ctx.fillText("Vurder", 112, 166);
  ctx.fillStyle = SITE_PALETTE.logoEmerald;
  ctx.fillText("Boligen", 224, 166);

  drawSharpRect(ctx, SCREEN_W - 220, 128, 174, 52, SITE_PALETTE.bgWhite, SITE_PALETTE.pineDeep, 2);
  ctx.fillStyle = SITE_PALETTE.inkBlack;
  ctx.font = "700 22px 'Albert Sans', Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("Gratis verktøy", SCREEN_W - 133, 162);

  if (!showLeadStep) {
    // --- VIEW A: /verktoy/arvet-bolig ---
    ctx.textAlign = "left";
    ctx.fillStyle = SITE_PALETTE.pineDeep;
    ctx.font = "700 22px 'Albert Sans', Arial, sans-serif";
    ctx.fillText("ARVEOPPGJØR · SKATTELOVEN § 9-7", 44, 272);

    ctx.fillStyle = SITE_PALETTE.inkBlack;
    ctx.font = "700 42px 'Source Serif 4', Georgia, serif";
    ctx.fillText("Arvet bolig & dødsbo", 44, 328);

    ctx.fillStyle = SITE_PALETTE.inkMuted;
    ctx.font = "500 23px 'Albert Sans', Arial, sans-serif";
    ctx.fillText("Beregn utbetaling per arving (0 kr arveavgift)", 44, 370);

    // Sage Controls Container
    drawSharpRect(ctx, 44, 404, SCREEN_W - 88, 344, SITE_PALETTE.sageLight, SITE_PALETTE.sageMid, 2.5);

    ctx.fillStyle = SITE_PALETTE.inkCharcoal;
    ctx.font = "700 22px 'Albert Sans', Arial, sans-serif";
    ctx.fillText("1. Antatt markedsverdi på arvet bolig", 72, 448);

    drawSharpRect(ctx, 72, 466, SCREEN_W - 144, 64, SITE_PALETTE.bgWhite, SITE_PALETTE.pineDeep, 2.5);
    ctx.fillStyle = SITE_PALETTE.inkBlack;
    ctx.font = "800 30px 'Albert Sans', Arial, sans-serif";
    ctx.fillText("7 500 000 kr", 94, 510);

    ctx.fillStyle = SITE_PALETTE.inkCharcoal;
    ctx.font = "700 22px 'Albert Sans', Arial, sans-serif";
    ctx.fillText("2. Antall arvinger / søsken", 72, 574);

    // 5 heir selector buttons [2] [3*] [4] [5] [6]
    const counts = ["2", "3", "4", "5", "6"];
    const btnGap = 12;
    const totalRowW = SCREEN_W - 144;
    const chipW = (totalRowW - btnGap * 4) / 5;
    counts.forEach((lbl, idx) => {
      const bx = 72 + idx * (chipW + btnGap);
      const selected = lbl === "3";
      drawSharpRect(
        ctx,
        bx,
        590,
        chipW,
        62,
        selected ? SITE_PALETTE.pineDeep : SITE_PALETTE.bgWhite,
        selected ? SITE_PALETTE.pineDark : SITE_PALETTE.borderStrong,
        2.5
      );
      ctx.textAlign = "center";
      ctx.fillStyle = selected ? SITE_PALETTE.bgWhite : SITE_PALETTE.inkBlack;
      ctx.font = "800 26px 'Albert Sans', Arial, sans-serif";
      ctx.fillText(lbl, bx + chipW / 2, 631);
    });

    // Bo-/eiertid & E-takst toggle row
    drawSharpRect(
      ctx,
      72,
      674,
      SCREEN_W - 144,
      54,
      verifiedEtakst ? SITE_PALETTE.bgWhite : SITE_PALETTE.neutralLight,
      verifiedEtakst ? SITE_PALETTE.logoEmerald : SITE_PALETTE.borderStrong,
      2.5
    );
    ctx.textAlign = "left";
    ctx.fillStyle = verifiedEtakst ? SITE_PALETTE.logoForest : SITE_PALETTE.inkCharcoal;
    ctx.font = "700 21px 'Albert Sans', Arial, sans-serif";
    ctx.fillText(
      verifiedEtakst
        ? "✓  Avdøde oppfylte bo-/eiertid (0 kr skatt)"
        : "○  Bekreft bo-/eiertid & skriftlig E-takst",
      90,
      709
    );

    // Result Summary Card
    drawSharpRect(
      ctx,
      44,
      776,
      SCREEN_W - 88,
      298,
      verifiedEtakst ? SITE_PALETTE.sageLight : SITE_PALETTE.bgWhite,
      SITE_PALETTE.logoEmerald,
      3.5
    );

    drawSharpRect(ctx, 72, 804, 410, 42, SITE_PALETTE.logoEmerald);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "800 20px 'Albert Sans', Arial, sans-serif";
    ctx.fillText("ESTIMERT UTBETALING / ARVING", 86, 832);

    ctx.fillStyle = SITE_PALETTE.logoForest;
    ctx.font = "800 68px 'Albert Sans', Arial, sans-serif";
    ctx.fillText("2 452 317 kr", 72, 926);

    ctx.fillStyle = SITE_PALETTE.inkMuted;
    ctx.font = "600 22px 'Albert Sans', Arial, sans-serif";
    ctx.fillText("Netto til fordeling (3 søsken): 7 356 950 kr", 72, 982);
    ctx.fillStyle = SITE_PALETTE.inkCharcoal;
    ctx.font = "600 21px 'Albert Sans', Arial, sans-serif";
    ctx.fillText("Arveavgift: 0 kr · Tinglysing: 545 kr · Megler 1,25 %", 72, 1024);

    // Primary Editorial Sage-Action CTA Button (#B8C49E, 0px corners)
    const tapPress =
      p >= tapMoment && p <= tapMoment + 0.08
        ? Math.sin(((p - tapMoment) / 0.08) * Math.PI)
        : 0;
    const btnX = 44;
    const btnY = 1112;
    const btnW = SCREEN_W - 88;
    const btnH = 104;

    ctx.save();
    const sc = 1 - tapPress * 0.04;
    ctx.translate(btnX + btnW / 2, btnY + btnH / 2);
    ctx.scale(sc, sc);
    ctx.translate(-(btnX + btnW / 2), -(btnY + btnH / 2));
    drawSharpRect(ctx, btnX, btnY, btnW, btnH, SITE_PALETTE.sageAction, SITE_PALETTE.pineDeep, 3);
    ctx.fillStyle = SITE_PALETTE.inkBlack;
    ctx.font = "800 30px 'Albert Sans', Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Bestill nøytral verdivurdering →", SCREEN_W / 2, btnY + 64);
    ctx.restore();

    ctx.fillStyle = SITE_PALETTE.inkMuted;
    ctx.font = "600 22px 'Albert Sans', Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Under 60 sek · Vi spør aldri om e-postadresse", SCREEN_W / 2, 1262);

    if (p > tapMoment) {
      const rt = Math.min(1, (p - tapMoment) / 0.14);
      ctx.strokeStyle = `rgba(20, 122, 83, ${(1 - rt) * 0.85})`;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(SCREEN_W * 0.56, btnY + btnH / 2, 20 + rt * 120, 0, Math.PI * 2);
      ctx.stroke();
    }

    const handIn = Math.max(0, Math.min(1, (p - 0.52) / 0.15));
    if (handIn > 0.01) {
      const ease = 1 - Math.pow(1 - handIn, 3);
      const hx = SCREEN_W * 0.90 - ease * (SCREEN_W * 0.34);
      const hy = 1470 - ease * 310 + tapPress * 10;
      ctx.save();
      ctx.translate(hx, hy);
      ctx.fillStyle = "#f2dfd0";
      ctx.strokeStyle = SITE_PALETTE.inkCharcoal;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.roundRect(-16, -4, 32, 92, 16);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(-24, 58, 92, 86, 32);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  } else {
    // --- VIEW B: /koble-til-megler Step 5 ---
    drawSharpRect(ctx, 44, 252, SCREEN_W - 88, 12, SITE_PALETTE.sageMid);
    drawSharpRect(ctx, 44, 252, SCREEN_W - 88, 12, SITE_PALETTE.pineDeep);

    ctx.textAlign = "left";
    ctx.fillStyle = SITE_PALETTE.pineDeep;
    ctx.font = "700 22px 'Albert Sans', Arial, sans-serif";
    ctx.fillText("STEG 5 AV 5 · DØDSBO & ARV", 44, 306);

    ctx.fillStyle = SITE_PALETTE.inkBlack;
    ctx.font = "700 40px 'Source Serif 4', Georgia, serif";
    ctx.fillText("Nøytral vurdering for familien", 44, 368);

    drawSharpRect(ctx, 44, 404, SCREEN_W - 88, 118, SITE_PALETTE.sageLight, SITE_PALETTE.pineDeep, 2.5);
    ctx.fillStyle = SITE_PALETTE.logoForest;
    ctx.font = "800 26px 'Albert Sans', Arial, sans-serif";
    ctx.fillText("✓ Vi spør aldri om e-postadresse", 70, 452);
    ctx.fillStyle = SITE_PALETTE.inkCharcoal;
    ctx.font = "500 22px 'Albert Sans', Arial, sans-serif";
    ctx.fillText("Skriv kun navn og mobilnummer for uforpliktende pris.", 70, 492);

    ctx.fillStyle = SITE_PALETTE.inkCharcoal;
    ctx.font = "700 24px 'Albert Sans', Arial, sans-serif";
    ctx.fillText("Ditt navn *", 44, 582);
    drawSharpRect(ctx, 44, 602, SCREEN_W - 88, 82, SITE_PALETTE.neutralLight, SITE_PALETTE.borderStrong, 2.5);
    ctx.fillStyle = SITE_PALETTE.inkBlack;
    ctx.font = "600 30px 'Albert Sans', Arial, sans-serif";
    ctx.fillText("Ingrid Hansen", 70, 654);

    ctx.fillStyle = SITE_PALETTE.inkCharcoal;
    ctx.font = "700 24px 'Albert Sans', Arial, sans-serif";
    ctx.fillText("Mobilnummer *", 44, 744);
    drawSharpRect(ctx, 44, 764, SCREEN_W - 88, 82, SITE_PALETTE.neutralLight, SITE_PALETTE.pineDeep, 3);
    ctx.fillStyle = SITE_PALETTE.inkBlack;
    ctx.font = "700 32px 'Albert Sans', Arial, sans-serif";
    ctx.fillText("900 00 000", 70, 817);

    drawSharpRect(ctx, 44, 896, SCREEN_W - 88, 108, SITE_PALETTE.sageAction, SITE_PALETTE.pineDeep, 3);
    ctx.fillStyle = SITE_PALETTE.inkBlack;
    ctx.font = "800 31px 'Albert Sans', Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Få gratis verdivurdering →", SCREEN_W / 2, 962);

    drawSharpRect(ctx, 44, 1052, SCREEN_W - 88, 178, SITE_PALETTE.sageLight, SITE_PALETTE.sageMid, 2);
    ctx.textAlign = "left";
    ctx.fillStyle = SITE_PALETTE.inkCharcoal;
    ctx.font = "700 24px 'Albert Sans', Arial, sans-serif";
    ctx.fillText("✓ Objektiv E-takst alle søsken kan enes om", 72, 1106);
    ctx.fillText("✓ Lokale meglere med aktiv kjøperliste", 72, 1152);
    ctx.fillText("✓ GDPR-trygg — 0 kr & helt uforpliktende", 72, 1198);
  }

  ctx.fillStyle = "rgba(41, 40, 35, 0.35)";
  ctx.beginPath();
  ctx.roundRect(SCREEN_W / 2 - 120, SCREEN_H - 36, 240, 10, 5);
  ctx.fill();
}


// ---------------------------------------------------------------------------
// Realistic phone hardware (titanium frame, black glass, rounded OLED, buttons)
// ---------------------------------------------------------------------------

const PHONE_W = 2.68;
const PHONE_H = 5.48;
const PHONE_R = 0.44;
const PHONE_D = 0.2;
const BEVEL = 0.05;
const FRONT_Z = PHONE_D / 2 + BEVEL; // front face of frame

const SCREEN_GW = 2.5;
const SCREEN_GH = SCREEN_GW * (SCREEN_H / SCREEN_W);
const SCREEN_R = 0.36;

function roundedRectShape(w: number, h: number, r: number): THREE.Shape {
  const s = new THREE.Shape();
  const hw = w / 2;
  const hh = h / 2;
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

/** ShapeGeometry with UVs normalised to 0..1 over its bounding box. */
function roundedPlane(w: number, h: number, r: number): THREE.ShapeGeometry {
  const g = new THREE.ShapeGeometry(roundedRectShape(w, h, r), 48);
  const pos = g.attributes.position;
  const uv = g.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, (pos.getX(i) + w / 2) / w, (pos.getY(i) + h / 2) / h);
  }
  uv.needsUpdate = true;
  return g;
}

/** Soft diagonal specular streak for the cover glass (deterministic, no randomness). */
function makeGlassGlareTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 512;
  const g = c.getContext("2d")!;
  g.clearRect(0, 0, 256, 512);
  const lin = g.createLinearGradient(0, 0, 256, 512);
  lin.addColorStop(0.0, "rgba(255,255,255,0.10)");
  lin.addColorStop(0.18, "rgba(255,255,255,0.03)");
  lin.addColorStop(0.3, "rgba(255,255,255,0.0)");
  lin.addColorStop(0.42, "rgba(255,255,255,0.07)");
  lin.addColorStop(0.47, "rgba(255,255,255,0.0)");
  lin.addColorStop(1.0, "rgba(255,255,255,0.0)");
  g.fillStyle = lin;
  g.fillRect(0, 0, 256, 512);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export interface ArvetPhone3DProps {
  position: [number, number, number];
  rotation: [number, number, number];
  scale?: number;
  uiProgress: number;
  visible: boolean;
}

export const ArvetPhone3D: React.FC<ArvetPhone3DProps> = ({
  position,
  rotation,
  scale = 1,
  uiProgress,
  visible,
}) => {
  const assets = useMemo(() => {
    // Titanium frame: extruded rounded rect with a deep, smooth bevel = polished edge highlight
    const frameGeo = new THREE.ExtrudeGeometry(roundedRectShape(PHONE_W, PHONE_H, PHONE_R), {
      depth: PHONE_D,
      bevelEnabled: true,
      bevelThickness: BEVEL,
      bevelSize: BEVEL,
      bevelSegments: 12,
      curveSegments: 48,
    });
    frameGeo.translate(0, 0, -PHONE_D / 2);

    const frontGlassGeo = roundedPlane(PHONE_W - 0.04, PHONE_H - 0.04, PHONE_R - 0.02);
    const screenGeo = roundedPlane(SCREEN_GW, SCREEN_GH, SCREEN_R);
    const backGlassGeo = roundedPlane(PHONE_W - 0.04, PHONE_H - 0.04, PHONE_R - 0.02);
    const plateauGeo = roundedPlane(1.12, 1.12, 0.3);

    const canvas = document.createElement("canvas");
    canvas.width = SCREEN_W;
    canvas.height = SCREEN_H;
    const ctx = canvas.getContext("2d")!;
    drawArvetPhoneScreen(ctx, 0);

    const screenTexture = new THREE.CanvasTexture(canvas);
    screenTexture.colorSpace = THREE.SRGBColorSpace;
    screenTexture.anisotropy = 16;
    screenTexture.generateMipmaps = true;
    screenTexture.minFilter = THREE.LinearMipmapLinearFilter;
    screenTexture.magFilter = THREE.LinearFilter;

    // OLED emission: lift above 1.0 so ACES in the post chain keeps whites white (stays < bloom threshold 1.2)
    const screenColor = new THREE.Color(1.17, 1.17, 1.17);

    return {
      frameGeo,
      frontGlassGeo,
      screenGeo,
      backGlassGeo,
      plateauGeo,
      screenTexture,
      canvasCtx: ctx,
      screenColor,
      glare: makeGlassGlareTexture(),
    };
  }, []);

  useMemo(() => {
    if (!visible) return;
    drawArvetPhoneScreen(assets.canvasCtx, uiProgress);
    assets.screenTexture.needsUpdate = true;
  }, [visible, uiProgress, assets]);

  if (!visible) return null;

  const titanium = (
    <meshPhysicalMaterial
      color="#5b625e"
      metalness={1}
      roughness={0.3}
      clearcoat={0.6}
      clearcoatRoughness={0.18}
      envMapIntensity={1.15}
    />
  );
  const buttonMat = (
    <meshPhysicalMaterial color="#666d69" metalness={1} roughness={0.26} clearcoat={0.5} />
  );
  const sideX = PHONE_W / 2 + BEVEL - 0.005;

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Frame */}
      <mesh geometry={assets.frameGeo} castShadow receiveShadow>
        {titanium}
      </mesh>

      {/* Black cover glass (bezel) */}
      <mesh geometry={assets.frontGlassGeo} position={[0, 0, FRONT_Z + 0.002]}>
        <meshPhysicalMaterial
          color="#030404"
          metalness={0}
          roughness={0.05}
          clearcoat={1}
          clearcoatRoughness={0.02}
          envMapIntensity={1.4}
        />
      </mesh>

      {/* OLED display with rounded corners */}
      <mesh geometry={assets.screenGeo} position={[0, 0, FRONT_Z + 0.004]}>
        <meshBasicMaterial map={assets.screenTexture} color={assets.screenColor} toneMapped={false} />
      </mesh>

      {/* Glass glare overlay */}
      <mesh geometry={assets.frontGlassGeo} position={[0, 0, FRONT_Z + 0.007]}>
        <meshBasicMaterial
          map={assets.glare}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>

      {/* Left side: action button + volume rocker */}
      <mesh position={[-sideX, 1.62, 0]} rotation={[0, 0, 0]} scale={[1, 1, 1.5]}>
        <capsuleGeometry args={[0.03, 0.16, 6, 16]} />
        {buttonMat}
      </mesh>
      <mesh position={[-sideX, 1.08, 0]} scale={[1, 1, 1.5]}>
        <capsuleGeometry args={[0.03, 0.38, 6, 16]} />
        {buttonMat}
      </mesh>
      <mesh position={[-sideX, 0.52, 0]} scale={[1, 1, 1.5]}>
        <capsuleGeometry args={[0.03, 0.38, 6, 16]} />
        {buttonMat}
      </mesh>
      {/* Right side: power button */}
      <mesh position={[sideX, 0.9, 0]} scale={[1, 1, 1.5]}>
        <capsuleGeometry args={[0.03, 0.6, 6, 16]} />
        {buttonMat}
      </mesh>

      {/* Antenna bands */}
      {[
        [-sideX - 0.002, 2.25],
        [sideX + 0.002, 2.25],
        [-sideX - 0.002, -2.25],
        [sideX + 0.002, -2.25],
      ].map(([x, y], i) => (
        <mesh key={i} position={[x, y, 0]}>
          <boxGeometry args={[0.012, 0.04, PHONE_D * 0.9]} />
          <meshStandardMaterial color="#2c312e" roughness={0.6} />
        </mesh>
      ))}

      {/* Bottom edge: USB-C port + speaker grilles */}
      <mesh position={[0, -PHONE_H / 2 - BEVEL + 0.004, 0]} rotation={[0, 0, Math.PI / 2]}>
        <capsuleGeometry args={[0.035, 0.2, 6, 16]} />
        <meshStandardMaterial color="#0c0e0d" roughness={0.8} />
      </mesh>
      {[-0.62, -0.5, -0.38, 0.38, 0.5, 0.62].map((x) => (
        <mesh key={x} position={[x, -PHONE_H / 2 - BEVEL + 0.004, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.022, 0.022, 0.02, 16]} />
          <meshStandardMaterial color="#0c0e0d" roughness={0.8} />
        </mesh>
      ))}

      {/* Back: frosted glass + camera plateau with three lenses */}
      <mesh geometry={assets.backGlassGeo} position={[0, 0, -FRONT_Z - 0.002]} rotation={[0, Math.PI, 0]}>
        <meshPhysicalMaterial color="#4f5753" roughness={0.55} metalness={0.1} clearcoat={0.3} />
      </mesh>
      <group position={[0.62, 1.98, -FRONT_Z - 0.004]} rotation={[0, Math.PI, 0]}>
        <mesh geometry={assets.plateauGeo}>
          <meshPhysicalMaterial color="#545c58" roughness={0.12} clearcoat={1} />
        </mesh>
        {[
          [-0.24, 0.24],
          [-0.24, -0.24],
          [0.24, 0],
        ].map(([x, y], i) => (
          <group key={i} position={[x, y, 0.04]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.2, 0.2, 0.08, 40]} />
              <meshPhysicalMaterial color="#5f6662" metalness={1} roughness={0.22} />
            </mesh>
            <mesh position={[0, 0, 0.042]}>
              <circleGeometry args={[0.14, 40]} />
              <meshPhysicalMaterial color="#05070a" roughness={0.02} clearcoat={1} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
};
