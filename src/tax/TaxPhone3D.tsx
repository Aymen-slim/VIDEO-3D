import React, { useMemo } from "react";
import * as THREE from "three";
import { SITE_PALETTE } from "./taxTheme";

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

/**
 * Deterministic High-Res 2D Canvas replicating the EXACT light editorial UI of
 * https://vurderboligen.no/verktoy/gevinstskatt -> /koble-til-megler (Step 5: phone-only, no email!).
 *
 * Progress (0..1):
 *   0.00..0.34 : Shows gevinstskatt calculator with Budaksept 14. mai -> 22% SKATT (440 000 kr, terracotta!)
 *   0.34..0.64 : User shifts date -> Budaksept 1. juni -> SKATTEFRITT SALG (0 kr i skatt, pine green!)
 *   0.64..0.82 : Stylized hand taps olive-sage button "Få gratis verdivurdering ->"
 *   0.82..1.00 : Clean slide into Step 5 lead screen ("Vi spør aldri om e-postadresse · Kun navn og mobil")
 */
function drawEditorialPhoneScreen(ctx: CanvasRenderingContext2D, progress: number) {
  const p = Math.max(0, Math.min(1, progress));
  const fixedDate = p >= 0.36;
  const tapMoment = 0.68;
  const showLeadStep = p >= 0.80;

  // 1. Crisp White Page Canvas (#FFFFFF) matching vurderboligen.no
  ctx.fillStyle = SITE_PALETTE.bgWhite;
  ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);

  // 2. iOS Status Bar (Dark ink on warm sage top bar #EDF0E7)
  drawSharpRect(ctx, 0, 0, SCREEN_W, 212, SITE_PALETTE.sageLight);
  ctx.fillStyle = SITE_PALETTE.inkBlack;
  ctx.font = "700 26px 'Albert Sans', Arial, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("09:41", 46, 62);
  ctx.textAlign = "right";
  ctx.fillText("5G  100%", SCREEN_W - 46, 62);

  // Dynamic Island
  ctx.fillStyle = "#0F1412";
  ctx.beginPath();
  ctx.roundRect(SCREEN_W / 2 - 90, 34, 180, 42, 21);
  ctx.fill();

  // Exact VurderBoligen.no Header Strip (0px sharp architectural border)
  ctx.strokeStyle = SITE_PALETTE.sageMid;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 212);
  ctx.lineTo(SCREEN_W, 212);
  ctx.stroke();

  // Exact Logo Mark (Forest house outline + upward emerald arrow)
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

  // Header Badge (0px sharp corner)
  drawSharpRect(ctx, SCREEN_W - 220, 128, 174, 52, SITE_PALETTE.bgWhite, SITE_PALETTE.pineDeep, 2);
  ctx.fillStyle = SITE_PALETTE.inkBlack;
  ctx.font = "700 22px 'Albert Sans', Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("Gratis verktøy", SCREEN_W - 133, 162);

  if (!showLeadStep) {
    // --- VIEW A: /verktoy/gevinstskatt ---
    // Eyebrow
    ctx.textAlign = "left";
    ctx.fillStyle = SITE_PALETTE.pineDeep;
    ctx.font = "700 22px 'Albert Sans', Arial, sans-serif";
    ctx.fillText("SKATTELOVEN § 9-3 · 2026", 44, 274);

    // Editorial Serif Headline
    ctx.fillStyle = SITE_PALETTE.inkBlack;
    ctx.font = "700 44px 'Source Serif 4', Georgia, serif";
    ctx.fillText("Gevinstskatt-kalkulator", 44, 332);

    ctx.fillStyle = SITE_PALETTE.inkMuted;
    ctx.font = "500 24px 'Albert Sans', Arial, sans-serif";
    ctx.fillText("Sjekk budaksept-dato før du selger bolig", 44, 376);

    // Sage Control Container (#EDF0E7, 0px corners, border #DCE2CF)
    drawSharpRect(ctx, 44, 412, SCREEN_W - 88, 305, SITE_PALETTE.sageLight, SITE_PALETTE.sageMid, 2.5);

    ctx.fillStyle = SITE_PALETTE.inkCharcoal;
    ctx.font = "700 23px 'Albert Sans', Arial, sans-serif";
    ctx.fillText("1. Dato for budaksept", 72, 462);

    // Interactive Date Box (flips cleanly at p = 0.36!)
    drawSharpRect(
      ctx,
      72,
      482,
      SCREEN_W - 144,
      74,
      SITE_PALETTE.bgWhite,
      fixedDate ? SITE_PALETTE.pineDeep : SITE_PALETTE.terracotta,
      3
    );
    ctx.fillStyle = SITE_PALETTE.inkBlack;
    ctx.font = "700 30px 'Albert Sans', Arial, sans-serif";
    ctx.fillText(fixedDate ? "01.06.2026  (12 mnd. 3 dager)" : "14.05.2026  (11 mnd. 16 dager)", 96, 530);

    // Estimated gain row
    ctx.fillStyle = SITE_PALETTE.inkCharcoal;
    ctx.font = "700 23px 'Albert Sans', Arial, sans-serif";
    ctx.fillText("2. Estimert gevinst ved salg", 72, 606);

    drawSharpRect(ctx, 72, 624, SCREEN_W - 144, 68, SITE_PALETTE.bgWhite, SITE_PALETTE.borderStrong, 2);
    ctx.fillStyle = SITE_PALETTE.inkBlack;
    ctx.font = "700 30px 'Albert Sans', Arial, sans-serif";
    ctx.fillText("2 000 000 kr", 96, 669);

    // LIVE TAX RESULT CARD (Flips dramatically from Terracotta 440 000 kr -> Pine 0 kr!)
    const resBg = fixedDate ? SITE_PALETTE.sageLight : SITE_PALETTE.terracottaBg;
    const resBorder = fixedDate ? SITE_PALETTE.logoEmerald : SITE_PALETTE.terracotta;
    drawSharpRect(ctx, 44, 748, SCREEN_W - 88, 315, resBg, resBorder, 3.5);

    // Status Eyebrow Badge
    drawSharpRect(
      ctx,
      72,
      780,
      fixedDate ? 310 : 340,
      46,
      fixedDate ? SITE_PALETTE.logoEmerald : SITE_PALETTE.terracotta
    );
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "800 23px 'Albert Sans', Arial, sans-serif";
    ctx.fillText(fixedDate ? "✓  SKATTEFRITT SALG" : "▲  22 % GEVINSTSKATT", 92, 811);

    ctx.fillStyle = SITE_PALETTE.inkMuted;
    ctx.font = "600 24px 'Albert Sans', Arial, sans-serif";
    ctx.fillText("Beregnet skatt til staten:", 72, 876);

    ctx.fillStyle = fixedDate ? SITE_PALETTE.logoForest : SITE_PALETTE.terracotta;
    ctx.font = "800 72px 'Albert Sans', Arial, sans-serif";
    ctx.fillText(fixedDate ? "0 kr" : "440 000 kr", 72, 962);

    ctx.fillStyle = SITE_PALETTE.inkCharcoal;
    ctx.font = "600 24px 'Albert Sans', Arial, sans-serif";
    ctx.fillText(
      fixedDate
        ? "Du sparer 440 000 kr ved riktig budaksept-dato!"
        : "2 uker for tidlig utløser full 22 % boligskatt.",
      72,
      1024
    );

    // Primary Editorial Sage-Action CTA Button (#B8C49E, 0px sharp corners, #000000 text, #5D726A border!)
    const tapPress =
      p >= tapMoment && p <= tapMoment + 0.08
        ? Math.sin(((p - tapMoment) / 0.08) * Math.PI)
        : 0;
    const btnX = 44;
    const btnY = 1104;
    const btnW = SCREEN_W - 88;
    const btnH = 104;

    ctx.save();
    const sc = 1 - tapPress * 0.04;
    ctx.translate(btnX + btnW / 2, btnY + btnH / 2);
    ctx.scale(sc, sc);
    ctx.translate(-(btnX + btnW / 2), -(btnY + btnH / 2));
    drawSharpRect(ctx, btnX, btnY, btnW, btnH, SITE_PALETTE.sageAction, SITE_PALETTE.pineDeep, 3);
    ctx.fillStyle = SITE_PALETTE.inkBlack;
    ctx.font = "800 32px 'Albert Sans', Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Få gratis verdivurdering →", SCREEN_W / 2, btnY + 64);
    ctx.restore();

    ctx.fillStyle = SITE_PALETTE.inkMuted;
    ctx.font = "600 22px 'Albert Sans', Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Under 60 sek · Vi spør aldri om e-postadresse", SCREEN_W / 2, 1256);

    // Expanding pine ripple ring on tap
    if (p > tapMoment) {
      const rt = Math.min(1, (p - tapMoment) / 0.14);
      ctx.strokeStyle = `rgba(20, 122, 83, ${(1 - rt) * 0.85})`;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(SCREEN_W * 0.56, btnY + btnH / 2, 20 + rt * 120, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Minimalist Stylized Hand Gliding in to Tap Button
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
    // --- VIEW B: /koble-til-megler Step 5 (No-Email Phone-Only Lead Screen!) ---
    // Progress Bar (5 av 5)
    drawSharpRect(ctx, 44, 252, SCREEN_W - 88, 12, SITE_PALETTE.sageMid);
    drawSharpRect(ctx, 44, 252, SCREEN_W - 88, 12, SITE_PALETTE.pineDeep);

    ctx.textAlign = "left";
    ctx.fillStyle = SITE_PALETTE.pineDeep;
    ctx.font = "700 22px 'Albert Sans', Arial, sans-serif";
    ctx.fillText("STEG 5 AV 5 · UNDER 60 SEKUNDER", 44, 306);

    ctx.fillStyle = SITE_PALETTE.inkBlack;
    ctx.font = "700 42px 'Source Serif 4', Georgia, serif";
    ctx.fillText("Få råd fra lokal megler", 44, 368);

    // Highlight Callout: "Vi spør aldri om e-postadresse"
    drawSharpRect(ctx, 44, 404, SCREEN_W - 88, 118, SITE_PALETTE.sageLight, SITE_PALETTE.pineDeep, 2.5);
    ctx.fillStyle = SITE_PALETTE.logoForest;
    ctx.font = "800 26px 'Albert Sans', Arial, sans-serif";
    ctx.fillText("✓ Vi spør aldri om e-postadresse", 70, 452);
    ctx.fillStyle = SITE_PALETTE.inkCharcoal;
    ctx.font = "500 22px 'Albert Sans', Arial, sans-serif";
    ctx.fillText("Skriv kun navn og mobilnummer for gratis råd.", 70, 492);

    // Name Input (#F7F7F7 sharp 0px)
    ctx.fillStyle = SITE_PALETTE.inkCharcoal;
    ctx.font = "700 24px 'Albert Sans', Arial, sans-serif";
    ctx.fillText("Ditt navn *", 44, 582);
    drawSharpRect(ctx, 44, 602, SCREEN_W - 88, 82, SITE_PALETTE.neutralLight, SITE_PALETTE.borderStrong, 2.5);
    ctx.fillStyle = SITE_PALETTE.inkBlack;
    ctx.font = "600 30px 'Albert Sans', Arial, sans-serif";
    ctx.fillText("Ola Nordmann", 70, 654);

    // Phone Input (#F7F7F7 sharp 0px)
    ctx.fillStyle = SITE_PALETTE.inkCharcoal;
    ctx.font = "700 24px 'Albert Sans', Arial, sans-serif";
    ctx.fillText("Mobilnummer *", 44, 744);
    drawSharpRect(ctx, 44, 764, SCREEN_W - 88, 82, SITE_PALETTE.neutralLight, SITE_PALETTE.pineDeep, 3);
    ctx.fillStyle = SITE_PALETTE.inkBlack;
    ctx.font = "700 32px 'Albert Sans', Arial, sans-serif";
    ctx.fillText("900 00 000", 70, 817);

    // Submit CTA (#B8C49E sharp 0px)
    drawSharpRect(ctx, 44, 896, SCREEN_W - 88, 108, SITE_PALETTE.sageAction, SITE_PALETTE.pineDeep, 3);
    ctx.fillStyle = SITE_PALETTE.inkBlack;
    ctx.font = "800 32px 'Albert Sans', Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Få gratis verdivurdering →", SCREEN_W / 2, 962);

    // Trust Blocks
    drawSharpRect(ctx, 44, 1052, SCREEN_W - 88, 178, SITE_PALETTE.sageLight, SITE_PALETTE.sageMid, 2);
    ctx.textAlign = "left";
    ctx.fillStyle = SITE_PALETTE.inkCharcoal;
    ctx.font = "700 24px 'Albert Sans', Arial, sans-serif";
    ctx.fillText("✓ 100 % gratis og uforpliktende", 72, 1106);
    ctx.fillText("✓ Lokalkjente meglere med aktive kjøpere", 72, 1152);
    ctx.fillText("✓ GDPR-trygg — vi selger aldri data", 72, 1198);
  }

  // Bottom iOS Home Indicator
  ctx.fillStyle = "rgba(41, 40, 35, 0.35)";
  ctx.beginPath();
  ctx.roundRect(SCREEN_W / 2 - 120, SCREEN_H - 36, 240, 10, 5);
  ctx.fill();
}

export interface TaxPhone3DProps {
  position: [number, number, number];
  rotation: [number, number, number];
  scale?: number;
  uiProgress: number;
  visible: boolean;
}

/**
 * Brushed Silver-Pine 3D Smartphone rendering the authentic light-editorial VurderBoligen.no UI.
 */
export const TaxPhone3D: React.FC<TaxPhone3DProps> = ({
  position,
  rotation,
  scale = 1,
  uiProgress,
  visible,
}) => {
  const { bodyGeo, screenGeo, screenTexture, canvasCtx } = useMemo(() => {
    const W = 2.68;
    const H = 5.48;
    const R = 0.36;
    const D = 0.22;

    const s = new THREE.Shape();
    const hw = W / 2;
    const hh = H / 2;
    s.moveTo(-hw + R, -hh);
    s.lineTo(hw - R, -hh);
    s.quadraticCurveTo(hw, -hh, hw, -hh + R);
    s.lineTo(hw, hh - R);
    s.quadraticCurveTo(hw, hh, hw - R, hh);
    s.lineTo(-hw + R, hh);
    s.quadraticCurveTo(-hw, hh, -hw, hh - R);
    s.lineTo(-hw, -hh + R);
    s.quadraticCurveTo(-hw, -hh, -hw + R, -hh);

    const bGeo = new THREE.ExtrudeGeometry(s, {
      depth: D,
      bevelEnabled: true,
      bevelThickness: 0.045,
      bevelSize: 0.04,
      bevelSegments: 4,
    });
    bGeo.translate(0, 0, -D / 2);

    const sGeo = new THREE.PlaneGeometry(W - 0.16, H - 0.18);

    const canvas = document.createElement("canvas");
    canvas.width = SCREEN_W;
    canvas.height = SCREEN_H;
    const ctx = canvas.getContext("2d")!;
    drawEditorialPhoneScreen(ctx, 0);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;

    return { bodyGeo: bGeo, screenGeo: sGeo, screenTexture: tex, canvasCtx: ctx };
  }, []);

  useMemo(() => {
    if (!visible) return;
    drawEditorialPhoneScreen(canvasCtx, uiProgress);
    screenTexture.needsUpdate = true;
  }, [visible, uiProgress, canvasCtx, screenTexture]);

  if (!visible) return null;

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Matte Brushed Slate-Pine Titanium Chassis (#3b4540) */}
      <mesh geometry={bodyGeo} castShadow receiveShadow>
        <meshStandardMaterial color="#3c4742" roughness={0.28} metalness={0.78} />
      </mesh>
      {/* Thin Dark Glass Front Bezel */}
      <mesh position={[0, 0, 0.145]}>
        <planeGeometry args={[2.56, 5.36]} />
        <meshStandardMaterial color="#141816" roughness={0.14} metalness={0.4} />
      </mesh>
      {/* Crisp Daylight-Calibrated Screen (no bloom blow-out on white editorial background!) */}
      <mesh geometry={screenGeo} position={[0, 0, 0.158]}>
        <meshBasicMaterial map={screenTexture} toneMapped={false} />
      </mesh>
      {/* Machined Side Buttons */}
      <mesh position={[1.4, 0.55, 0]}>
        <boxGeometry args={[0.04, 0.62, 0.08]} />
        <meshStandardMaterial color="#5D726A" roughness={0.3} metalness={0.85} />
      </mesh>
    </group>
  );
};
