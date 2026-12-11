import React, { useMemo } from "react";
import * as THREE from "three";

const SCREEN_W = 720;
const SCREEN_H = 1520;

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function formatKr(val: number): string {
  const s = Math.round(val).toString();
  return s.replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " kr";
}

/**
 * Deterministic 2D Canvas renderer for the live VurderBoligen.no smartphone UI.
 * Progress (0..1) choreographs:
 *   0.00..0.22 : Typing "vurderboligen.no" in browser URL bar
 *   0.22..0.44 : VurderBoligen.no loads & selects "Enebolig"
 *   0.44..0.68 : Valuation card animates to "11 102 939 kr" + 3 local brokers
 *   0.68..1.00 : Stylized hand glides in & taps "Start gratis prisvurdering ->"
 */
function drawPhoneScreen(ctx: CanvasRenderingContext2D, progress: number, frame: number) {
  const p = Math.max(0, Math.min(1, progress));

  // Background — sleek Nordic twilight app surface
  const bg = ctx.createLinearGradient(0, 0, 0, SCREEN_H);
  bg.addColorStop(0, "#0b1117");
  bg.addColorStop(0.55, "#0f1720");
  bg.addColorStop(1, "#090f15");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);

  // Subtle ambient emerald top glow
  const glow = ctx.createRadialGradient(SCREEN_W * 0.5, 290, 20, SCREEN_W * 0.5, 290, 460);
  glow.addColorStop(0, "rgba(52, 211, 153, 0.16)");
  glow.addColorStop(1, "rgba(52, 211, 153, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, SCREEN_W, 760);

  // iOS Status bar
  ctx.fillStyle = "#e2e8f0";
  ctx.font = "700 28px Inter, system-ui, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("09:41", 52, 68);
  ctx.textAlign = "right";
  ctx.fillText("5G  100%", SCREEN_W - 48, 68);

  // Dynamic Island pill
  roundRect(ctx, SCREEN_W / 2 - 96, 36, 192, 46, 23);
  ctx.fillStyle = "#030507";
  ctx.fill();

  // Browser URL bar
  roundRect(ctx, 42, 114, SCREEN_W - 84, 76, 24);
  ctx.fillStyle = "rgba(30, 41, 59, 0.85)";
  ctx.fill();
  ctx.strokeStyle = p < 0.24 ? "#34d399" : "rgba(148, 163, 184, 0.28)";
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Lock icon
  ctx.fillStyle = "#34d399";
  ctx.beginPath();
  ctx.arc(82, 152, 8, 0, Math.PI * 2);
  ctx.fill();

  // Typed domain string
  const fullUrl = "vurderboligen.no";
  const typeFrac = Math.min(1, p / 0.2);
  const chars = Math.max(1, Math.round(fullUrl.length * typeFrac));
  const shownUrl = fullUrl.slice(0, chars);
  const showCaret = p < 0.22 && Math.floor(frame / 10) % 2 === 0;

  ctx.fillStyle = "#f8fafc";
  ctx.font = "600 32px Inter, system-ui, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(shownUrl + (showCaret ? "|" : ""), 108, 164);

  // App content fades in crisply after URL is typed
  const pageAlpha = Math.max(0, Math.min(1, (p - 0.14) / 0.12));
  if (pageAlpha <= 0.01) return;

  ctx.save();
  ctx.globalAlpha = pageAlpha;

  // Brand Header
  // Emerald architectural house icon
  ctx.strokeStyle = "#34d399";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(52, 266);
  ctx.lineTo(78, 240);
  ctx.lineTo(104, 266);
  ctx.lineTo(104, 294);
  ctx.lineTo(52, 294);
  ctx.closePath();
  ctx.stroke();

  ctx.fillStyle = "#ffffff";
  ctx.font = "800 38px Inter, system-ui, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("Vurder", 122, 282);
  ctx.fillStyle = "#34d399";
  ctx.fillText("Boligen.no", 252, 282);

  // Badge pill on right
  roundRect(ctx, SCREEN_W - 188, 244, 146, 46, 23);
  ctx.fillStyle = "rgba(52, 211, 153, 0.16)";
  ctx.fill();
  ctx.fillStyle = "#6ee7b7";
  ctx.font = "700 22px Inter, system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("GRATIS", SCREEN_W - 115, 275);

  // Section Headline
  ctx.textAlign = "left";
  ctx.fillStyle = "#f8fafc";
  ctx.font = "800 44px Inter, system-ui, sans-serif";
  ctx.fillText("Velg boligtype", 46, 368);

  // 2x2 Property Type Selector Grid ("Enebolig" gets selected!)
  const selectProg = Math.max(0, Math.min(1, (p - 0.25) / 0.09));
  const types = [
    { label: "Enebolig", sub: "Egen tomt", selected: selectProg > 0.35 },
    { label: "Rekkehus", sub: "Fellesareal", selected: false },
    { label: "Leilighet", sub: "Sameie / BRL", selected: false },
    { label: "Tomannsbolig", sub: "Delt tomt", selected: false },
  ];

  types.forEach((item, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = 44 + col * 324;
    const y = 398 + row * 124;
    const w = 304;
    const h = 104;

    roundRect(ctx, x, y, w, h, 22);
    ctx.fillStyle = item.selected
      ? "rgba(16, 185, 129, 0.22)"
      : "rgba(30, 41, 59, 0.65)";
    ctx.fill();
    ctx.strokeStyle = item.selected ? "#34d399" : "rgba(148, 163, 184, 0.22)";
    ctx.lineWidth = item.selected ? 4 : 2;
    ctx.stroke();

    ctx.fillStyle = item.selected ? "#ffffff" : "#cbd5e1";
    ctx.font = "700 30px Inter, system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(item.label, x + 24, y + 48);

    ctx.fillStyle = item.selected ? "#6ee7b7" : "#94a3b8";
    ctx.font = "500 22px Inter, system-ui, sans-serif";
    ctx.fillText(item.sub, x + 24, y + 82);

    if (item.selected) {
      ctx.fillStyle = "#34d399";
      ctx.beginPath();
      ctx.arc(x + w - 34, y + 36, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#062016";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(x + w - 41, y + 36);
      ctx.lineTo(x + w - 36, y + 42);
      ctx.lineTo(x + w - 26, y + 30);
      ctx.stroke();
    }
  });

  // Live Valuation Result Card (animates up to 11 102 939 kr!)
  const valAlpha = Math.max(0, Math.min(1, (p - 0.36) / 0.12));
  if (valAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = pageAlpha * valAlpha;

    roundRect(ctx, 44, 676, SCREEN_W - 88, 368, 28);
    const cardGrad = ctx.createLinearGradient(44, 676, SCREEN_W - 44, 1044);
    cardGrad.addColorStop(0, "rgba(20, 34, 42, 0.96)");
    cardGrad.addColorStop(1, "rgba(13, 25, 31, 0.98)");
    ctx.fillStyle = cardGrad;
    ctx.fill();
    ctx.strokeStyle = "rgba(52, 211, 153, 0.48)";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = "#94a3b8";
    ctx.font = "600 25px Inter, system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("ESTIMERT VERDI · 10-ÅRS PROGNOSE", 78, 732);

    // Smooth rolling currency value 6 500 000 -> 11 102 939 kr
    const rollT = Math.max(0, Math.min(1, (p - 0.4) / 0.22));
    const easedRoll = 1 - Math.pow(1 - rollT, 3);
    const currentVal = 6_500_000 + 4_602_939 * easedRoll;

    ctx.fillStyle = "#ffffff";
    ctx.font = "900 64px Inter, system-ui, sans-serif";
    ctx.fillText(formatKr(currentVal), 76, 822);

    // Emerald growth pill
    roundRect(ctx, 76, 852, 390, 48, 24);
    ctx.fillStyle = "rgba(52, 211, 153, 0.18)";
    ctx.fill();
    ctx.fillStyle = "#34d399";
    ctx.font = "700 25px Inter, system-ui, sans-serif";
    ctx.fillText("▲ +4 602 939 kr (+5,5 % / år)", 98, 885);

    // Mini broker match strip inside valuation card
    ctx.fillStyle = "#cbd5e1";
    ctx.font = "600 24px Inter, system-ui, sans-serif";
    ctx.fillText("✓ 3 topprangerte lokale meglere i ditt område", 78, 956);
    ctx.fillStyle = "#94a3b8";
    ctx.font = "500 22px Inter, system-ui, sans-serif";
    ctx.fillText("1 450 m² tomt · Inkl. utviklingspotensial (+38 %)", 78, 998);

    ctx.restore();
  }

  // Prominent Glowing Emerald CTA Button: "Start gratis prisvurdering →"
  const tapMoment = 0.72;
  const tapCompression =
    p >= tapMoment && p <= tapMoment + 0.08
      ? Math.sin(((p - tapMoment) / 0.08) * Math.PI)
      : 0;
  const postTap = p > tapMoment + 0.03;

  const btnX = 44;
  const btnY = 1106;
  const btnW = SCREEN_W - 88;
  const btnH = 112;

  ctx.save();
  const btnScale = 1 - tapCompression * 0.045;
  ctx.translate(btnX + btnW / 2, btnY + btnH / 2);
  ctx.scale(btnScale, btnScale);
  ctx.translate(-(btnX + btnW / 2), -(btnY + btnH / 2));

  roundRect(ctx, btnX, btnY, btnW, btnH, 28);
  const ctaGrad = ctx.createLinearGradient(btnX, btnY, btnX + btnW, btnY + btnH);
  ctaGrad.addColorStop(0, postTap ? "#10b981" : "#34d399");
  ctaGrad.addColorStop(1, postTap ? "#34d399" : "#10b981");
  ctx.fillStyle = ctaGrad;
  ctx.fill();

  ctx.fillStyle = "#042016";
  ctx.font = "800 33px Inter, system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("Start gratis prisvurdering →", SCREEN_W / 2, btnY + 68);
  ctx.restore();

  // Trust micro-footer inside phone screen
  ctx.fillStyle = "#94a3b8";
  ctx.font = "600 23px Inter, system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("100 % gratis · Uforpliktende · GDPR-trygg", SCREEN_W / 2, 1280);

  // Expanding ripple ring on button tap!
  if (p > tapMoment) {
    const ripT = Math.min(1, (p - tapMoment) / 0.18);
    ctx.strokeStyle = `rgba(255, 255, 255, ${(1 - ripT) * 0.85})`;
    ctx.lineWidth = 6 * (1 - ripT) + 2;
    ctx.beginPath();
    ctx.arc(SCREEN_W * 0.56, btnY + btnH * 0.52, 24 + ripT * 145, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Stylized minimalist hand/finger pointer gliding in to tap CTA button
  const handIn = Math.max(0, Math.min(1, (p - 0.54) / 0.17));
  if (handIn > 0.01) {
    const easeIn = 1 - Math.pow(1 - handIn, 3);
    const hx = SCREEN_W * 0.92 - easeIn * (SCREEN_W * 0.34);
    const hy = 1480 - easeIn * 310 + tapCompression * 12;

    ctx.save();
    ctx.translate(hx, hy);
    ctx.scale(1 - tapCompression * 0.09, 1 - tapCompression * 0.09);

    // Soft drop shadow behind stylized tapping hand
    ctx.fillStyle = "rgba(0, 0, 0, 0.36)";
    ctx.beginPath();
    ctx.ellipse(18, 62, 54, 68, -0.25, 0, Math.PI * 2);
    ctx.fill();

    // Clean sleek stylized hand silhouette (pointing index finger + rounded palm)
    ctx.fillStyle = "#f4e6d8";
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 5;

    // Index finger pointing directly at tap coordinate (0, 0)
    roundRect(ctx, -18, -6, 36, 98, 18);
    ctx.fill();
    ctx.stroke();

    // Rounded palm & curled fingers
    roundRect(ctx, -28, 62, 98, 92, 36);
    ctx.fill();
    ctx.stroke();

    // Thumb accent
    ctx.save();
    ctx.rotate(-0.48);
    roundRect(ctx, -56, 48, 34, 68, 17);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Subtle touch contact indicator halo at fingertip
    if (tapCompression > 0.05) {
      ctx.fillStyle = `rgba(52, 211, 153, ${tapCompression * 0.65})`;
      ctx.beginPath();
      ctx.arc(0, 2, 24, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  // iOS Home indicator pill
  roundRect(ctx, SCREEN_W / 2 - 125, SCREEN_H - 36, 250, 10, 5);
  ctx.fillStyle = "rgba(226, 232, 240, 0.45)";
  ctx.fill();

  ctx.restore();
}

export interface Smartphone3DProps {
  position: [number, number, number];
  rotation: [number, number, number];
  scale?: number;
  /** 0..1 UI walkthrough progress */
  uiProgress: number;
  visible: boolean;
  frame: number;
}

/**
 * Sleek 3D Titanium Smartphone (Scene 5) with deterministic live-canvas VurderBoligen.no UI.
 */
export const Smartphone3D: React.FC<Smartphone3DProps> = ({
  position,
  rotation,
  scale = 1,
  uiProgress,
  visible,
  frame,
}) => {
  const { bodyGeo, screenGeo, screenTexture, canvasCtx } = useMemo(() => {
    const W = 2.68;
    const H = 5.48;
    const R = 0.36;
    const D = 0.22;

    const makeRoundedRect = (w: number, h: number, r: number) => {
      const s = new THREE.Shape();
      const hw = w / 2;
      const hh = h / 2;
      s.moveTo(-hw + r, -hh);
      s.lineTo(hw - r, -hh);
      s.quadraticCurveTo(hw, -hh, hw, -hh + r);
      s.lineTo(hw, hh - r);
      s.quadraticCurveTo(hw, hh, hw - r, hh);
      s.lineTo(-hw + r, hh);
      s.quadraticCurveTo(-hw, hh, -hw, hh - r);
      s.lineTo(-hw, -hh + r);
      s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
      return s;
    };

    const bodyShape = makeRoundedRect(W, H, R);
    const bGeo = new THREE.ExtrudeGeometry(bodyShape, {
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
    drawPhoneScreen(ctx, 0, 0);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;

    return { bodyGeo: bGeo, screenGeo: sGeo, screenTexture: tex, canvasCtx: ctx };
  }, []);

  // Deterministically redraw canvas for the exact Remotion frame before Three.js renders
  useMemo(() => {
    if (!visible) return;
    drawPhoneScreen(canvasCtx, uiProgress, frame);
    screenTexture.needsUpdate = true;
  }, [visible, uiProgress, frame, canvasCtx, screenTexture]);

  if (!visible) return null;

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Brushed Titanium Chassis */}
      <mesh geometry={bodyGeo} castShadow receiveShadow>
        <meshStandardMaterial
          color="#7e8894"
          roughness={0.26}
          metalness={0.86}
        />
      </mesh>

      {/* Deep Obsidian Glass Bezel Backing */}
      <mesh position={[0, 0, 0.145]}>
        <planeGeometry args={[2.56, 5.36]} />
        <meshStandardMaterial color="#05070a" roughness={0.1} metalness={0.5} />
      </mesh>

      {/* Crisp Self-Luminous OLED Display with Live VurderBoligen.no Canvas */}
      <mesh geometry={screenGeo} position={[0, 0, 0.158]}>
        <meshStandardMaterial
          map={screenTexture}
          emissive="#ffffff"
          emissiveMap={screenTexture}
          emissiveIntensity={0.82}
          roughness={0.14}
          metalness={0.05}
          toneMapped={false}
        />
      </mesh>

      {/* Machined Titanium Side Buttons (Power + Volume) */}
      <mesh position={[1.4, 0.55, 0]}>
        <boxGeometry args={[0.04, 0.62, 0.08]} />
        <meshStandardMaterial color="#96a0ac" roughness={0.25} metalness={0.9} />
      </mesh>
      <mesh position={[-1.4, 0.85, 0]}>
        <boxGeometry args={[0.04, 0.42, 0.08]} />
        <meshStandardMaterial color="#96a0ac" roughness={0.25} metalness={0.9} />
      </mesh>
      <mesh position={[-1.4, 0.25, 0]}>
        <boxGeometry args={[0.04, 0.42, 0.08]} />
        <meshStandardMaterial color="#96a0ac" roughness={0.25} metalness={0.9} />
      </mesh>

      {/* Subtle emerald rim light illuminating the titanium bevels */}
      <pointLight
        position={[2.4, 1.8, 3.2]}
        color="#d1fae5"
        intensity={4.5}
        distance={10}
        decay={2}
      />
      <pointLight
        position={[-2.6, -1.6, 2.8]}
        color="#a5c4e8"
        intensity={3.2}
        distance={10}
        decay={2}
      />
    </group>
  );
};
