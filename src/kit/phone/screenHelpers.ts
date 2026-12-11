import { drawSharpRect } from "../textures";
import { SITE_PALETTE } from "../tokens";

export const PHONE_SCREEN_W = 720;
export const PHONE_SCREEN_H = 1520;

/**
 * Draws the iOS status bar: 09:41, signal bars, 5G badge, battery glyph,
 * and Dynamic Island with subtle front-camera lens gradient.
 */
export function drawIosStatusBar(ctx: CanvasRenderingContext2D): void {
  const ink = "#111413";
  ctx.fillStyle = ink;
  ctx.font = "700 29px 'Albert Sans', -apple-system, Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("09:41", 112, 68);

  const bx = PHONE_SCREEN_W - 236;
  for (let i = 0; i < 4; i++) {
    const h = 9 + i * 5;
    ctx.beginPath();
    ctx.roundRect(bx + i * 9, 66 - h, 6, h, 1.5);
    ctx.fill();
  }
  ctx.font = "700 22px 'Albert Sans', -apple-system, Arial, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("5G", PHONE_SCREEN_W - 192, 66);

  const x = PHONE_SCREEN_W - 140;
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

  ctx.fillStyle = "#000000";
  ctx.beginPath();
  ctx.roundRect(PHONE_SCREEN_W / 2 - 92, 30, 184, 52, 26);
  ctx.fill();
  const lx = PHONE_SCREEN_W / 2 + 58;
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
 * Draws the VurderBoligen.no smartphone page background, status bar, and sage header strip.
 */
export function drawVurderBoligenPhoneHeader(
  ctx: CanvasRenderingContext2D,
  badgeText = "Gratis verktøy"
): void {
  ctx.fillStyle = SITE_PALETTE.bgWhite;
  ctx.fillRect(0, 0, PHONE_SCREEN_W, PHONE_SCREEN_H);

  drawSharpRect(ctx, 0, 0, PHONE_SCREEN_W, 212, SITE_PALETTE.sageLight);
  drawIosStatusBar(ctx);

  ctx.strokeStyle = SITE_PALETTE.sageMid;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 212);
  ctx.lineTo(PHONE_SCREEN_W, 212);
  ctx.stroke();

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

  drawSharpRect(
    ctx,
    PHONE_SCREEN_W - 220,
    128,
    174,
    52,
    SITE_PALETTE.bgWhite,
    SITE_PALETTE.pineDeep,
    2
  );
  ctx.fillStyle = SITE_PALETTE.inkBlack;
  ctx.font = "700 22px 'Albert Sans', Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(badgeText, PHONE_SCREEN_W - 133, 162);
}

export interface PhoneCtaOptions {
  label: string;
  sublabel?: string;
  y?: number;
  progress: number;
  tapMoment?: number;
}

/**
 * Draws the olive-sage #B8C49E 0px-corner CTA button with deterministic tap compression & emerald ripple.
 */
export function drawPhoneCtaButton(
  ctx: CanvasRenderingContext2D,
  opts: PhoneCtaOptions
): void {
  const {
    label,
    sublabel = "Under 60 sek · Vi spør aldri om e-postadresse",
    y = 1112,
    progress,
    tapMoment = 0.68,
  } = opts;
  const tapPress =
    progress >= tapMoment && progress <= tapMoment + 0.08
      ? Math.sin(((progress - tapMoment) / 0.08) * Math.PI)
      : 0;
  const btnX = 44;
  const btnW = PHONE_SCREEN_W - 88;
  const btnH = 104;

  ctx.save();
  const sc = 1 - tapPress * 0.04;
  ctx.translate(btnX + btnW / 2, y + btnH / 2);
  ctx.scale(sc, sc);
  ctx.translate(-(btnX + btnW / 2), -(y + btnH / 2));
  drawSharpRect(ctx, btnX, y, btnW, btnH, SITE_PALETTE.sageAction, SITE_PALETTE.pineDeep, 3);
  ctx.fillStyle = SITE_PALETTE.inkBlack;
  ctx.font = "800 30px 'Albert Sans', Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(label, PHONE_SCREEN_W / 2, y + 64);
  ctx.restore();

  if (sublabel) {
    ctx.fillStyle = SITE_PALETTE.inkMuted;
    ctx.font = "600 22px 'Albert Sans', Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(sublabel, PHONE_SCREEN_W / 2, y + 150);
  }

  if (progress > tapMoment) {
    const rt = Math.min(1, (progress - tapMoment) / 0.14);
    ctx.strokeStyle = `rgba(20, 122, 83, ${(1 - rt) * 0.85})`;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(PHONE_SCREEN_W * 0.56, y + btnH / 2, 20 + rt * 120, 0, Math.PI * 2);
    ctx.stroke();
  }
}

export interface PhoneTapHandOptions {
  progress: number;
  tapMoment?: number;
  targetY?: number;
}

/**
 * Draws the stylized finger sliding in to tap the phone CTA at `tapMoment`.
 */
export function drawPhoneTapHand(
  ctx: CanvasRenderingContext2D,
  opts: PhoneTapHandOptions
): void {
  const { progress, tapMoment = 0.68, targetY = 1160 } = opts;
  const tapPress =
    progress >= tapMoment && progress <= tapMoment + 0.08
      ? Math.sin(((progress - tapMoment) / 0.08) * Math.PI)
      : 0;
  const handIn = Math.max(0, Math.min(1, (progress - 0.52) / 0.15));
  if (handIn <= 0.01) return;

  const ease = 1 - Math.pow(1 - handIn, 3);
  const hx = PHONE_SCREEN_W * 0.9 - ease * (PHONE_SCREEN_W * 0.34);
  const hy = targetY + 310 - ease * 310 + tapPress * 10;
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

export interface KobleTilMeglerStep5Options {
  eyebrow: string;
  headline: string;
  sampleName?: string;
  samplePhone?: string;
  ctaLabel?: string;
  bullets: [string, string, string];
}

/**
 * Standard `/koble-til-megler` Step 5 screen ("0 kr · Under 60 sek · Vi spør aldri om e-post").
 */
export function drawKobleTilMeglerStep5(
  ctx: CanvasRenderingContext2D,
  opts: KobleTilMeglerStep5Options
): void {
  const {
    eyebrow,
    headline,
    sampleName = "Henrik Solberg",
    samplePhone = "900 00 000",
    ctaLabel = "Få gratis verdivurdering →",
    bullets,
  } = opts;

  drawSharpRect(ctx, 44, 252, PHONE_SCREEN_W - 88, 12, SITE_PALETTE.sageMid);
  drawSharpRect(ctx, 44, 252, PHONE_SCREEN_W - 88, 12, SITE_PALETTE.pineDeep);

  ctx.textAlign = "left";
  ctx.fillStyle = SITE_PALETTE.pineDeep;
  ctx.font = "700 22px 'Albert Sans', Arial, sans-serif";
  ctx.fillText(eyebrow, 44, 306);

  ctx.fillStyle = SITE_PALETTE.inkBlack;
  ctx.font = "700 40px 'Source Serif 4', Georgia, serif";
  ctx.fillText(headline, 44, 368);

  drawSharpRect(ctx, 44, 404, PHONE_SCREEN_W - 88, 118, SITE_PALETTE.sageLight, SITE_PALETTE.pineDeep, 2.5);
  ctx.fillStyle = SITE_PALETTE.logoForest;
  ctx.font = "800 26px 'Albert Sans', Arial, sans-serif";
  ctx.fillText("✓ Vi spør aldri om e-postadresse", 70, 452);
  ctx.fillStyle = SITE_PALETTE.inkCharcoal;
  ctx.font = "500 22px 'Albert Sans', Arial, sans-serif";
  ctx.fillText("Skriv kun navn og mobilnummer · 0 kr & under 60 sek.", 70, 492);

  ctx.fillStyle = SITE_PALETTE.inkCharcoal;
  ctx.font = "700 24px 'Albert Sans', Arial, sans-serif";
  ctx.fillText("Ditt navn *", 44, 582);
  drawSharpRect(ctx, 44, 602, PHONE_SCREEN_W - 88, 82, SITE_PALETTE.neutralLight, SITE_PALETTE.borderStrong, 2.5);
  ctx.fillStyle = SITE_PALETTE.inkBlack;
  ctx.font = "600 30px 'Albert Sans', Arial, sans-serif";
  ctx.fillText(sampleName, 70, 654);

  ctx.fillStyle = SITE_PALETTE.inkCharcoal;
  ctx.font = "700 24px 'Albert Sans', Arial, sans-serif";
  ctx.fillText("Mobilnummer *", 44, 744);
  drawSharpRect(ctx, 44, 764, PHONE_SCREEN_W - 88, 82, SITE_PALETTE.neutralLight, SITE_PALETTE.pineDeep, 3);
  ctx.fillStyle = SITE_PALETTE.inkBlack;
  ctx.font = "700 32px 'Albert Sans', Arial, sans-serif";
  ctx.fillText(samplePhone, 70, 817);

  drawSharpRect(ctx, 44, 896, PHONE_SCREEN_W - 88, 108, SITE_PALETTE.sageAction, SITE_PALETTE.pineDeep, 3);
  ctx.fillStyle = SITE_PALETTE.inkBlack;
  ctx.font = "800 31px 'Albert Sans', Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(ctaLabel, PHONE_SCREEN_W / 2, 962);

  drawSharpRect(ctx, 44, 1052, PHONE_SCREEN_W - 88, 178, SITE_PALETTE.sageLight, SITE_PALETTE.sageMid, 2);
  ctx.textAlign = "left";
  ctx.fillStyle = SITE_PALETTE.inkCharcoal;
  ctx.font = "700 24px 'Albert Sans', Arial, sans-serif";
  ctx.fillText(bullets[0], 72, 1106);
  ctx.fillText(bullets[1], 72, 1152);
  ctx.fillText(bullets[2], 72, 1198);
}

/**
 * Draws the subtle iOS bottom home indicator bar.
 */
export function drawHomeIndicator(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = "rgba(41, 40, 35, 0.35)";
  ctx.beginPath();
  ctx.roundRect(PHONE_SCREEN_W / 2 - 120, PHONE_SCREEN_H - 36, 240, 10, 5);
  ctx.fill();
}
