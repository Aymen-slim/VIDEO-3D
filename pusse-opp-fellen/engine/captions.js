import { clamp, seg, ss } from "/core/lib.js";
import { PALETTE, drawChalkLine, drawSoftChalkCloud } from "./pastel.js";

const HIGHLIGHT_RE = /(\d[\d\s]*\d\s*kr|\d+\s*kr|−?\d+\s*000\s*kr|vurderboligen\.no)/i;

/**
 * Render burned-in Norwegian soft-pastel subtitles inside the bottom safe band (y ≈ 1675–1760),
 * with warm dusk-blue chalk cloud backing and horizon-gold highlights on key NOK numbers / CTA URL.
 * Intentionally NOT pushed to window.TEXTS(t) per readcheck.mjs contract.
 */
export function drawPastelCaptions(ctx, W, H, t, cues) {
  let active = null;
  for (const c of cues) {
    if (t >= c.t0 && t <= c.t1) {
      active = c;
      break;
    }
  }
  if (!active) return;

  const enter = ss(seg(t, active.t0, active.t0 + 0.18));
  const exit = 1 - ss(seg(t, active.t1 - 0.16, active.t1));
  const alpha = clamp(Math.min(enter, exit));
  if (alpha < 0.02) return;

  const yCenter = H * 0.888; // ~1705px — safely inside Instagram 9:16 crop & bottom bar
  const maxLineW = W * 0.78;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = "700 40px 'Albert Sans', sans-serif";
  ctx.textBaseline = "middle";

  // Word-wrap into <= 2 balanced lines
  const words = active.text.split(" ");
  const lines = [];
  let cur = "";
  for (const w of words) {
    const test = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(test).width > maxLineW && cur) {
      lines.push(cur);
      cur = w;
    } else {
      cur = test;
    }
  }
  if (cur) lines.push(cur);

  let widest = 0;
  for (const ln of lines) {
    widest = Math.max(widest, ctx.measureText(ln).width);
  }
  const boxW = Math.min(W * 0.90, Math.max(360, widest + 106));
  const lineH = 50;
  const boxH = lines.length * lineH + 54;

  // Soft powdery cloud backing (zero hard edges, zero pure black)
  drawSoftChalkCloud(ctx, W * 0.5, yCenter, boxW, boxH, PALETTE.duskBlue, 0.80);

  // Subtle top horizon-gold chalk thread
  drawChalkLine(
    ctx,
    W * 0.5 - widest * 0.42,
    yCenter - boxH * 0.37,
    W * 0.5 + widest * 0.42,
    yCenter - boxH * 0.37,
    PALETTE.gold,
    1.8,
    0.42,
    71,
    t
  );

  // Render text lines highlighting numbers & vurderboligen.no in horizon gold
  const startY = yCenter - ((lines.length - 1) * lineH) * 0.5;
  lines.forEach((ln, li) => {
    const ly = startY + li * lineH;
    const totalW = ctx.measureText(ln).width;
    let cursorX = W * 0.5 - totalW * 0.5;

    // Split by highlight regex while keeping spaces intact
    const parts = ln.split(/(\u2212?\d[\d\s]*kr|vurderboligen\.no)/gi).filter(Boolean);
    for (const part of parts) {
      const isHighlight = HIGHLIGHT_RE.test(part) || /\d\s+000\s*kr/i.test(part);
      ctx.font = isHighlight ? "800 41px 'Albert Sans', sans-serif" : "700 40px 'Albert Sans', sans-serif";
      ctx.fillStyle = "rgba(43, 45, 92, 0.55)";
      ctx.fillText(part, cursorX + 1.5, ly + 2);
      ctx.fillStyle = isHighlight ? PALETTE.gold : PALETTE.cream;
      ctx.fillText(part, cursorX, ly);
      cursorX += ctx.measureText(part).width;
    }
  });

  ctx.restore();
}

/**
 * Draw atmospheric upper-sky serif title & eyebrow lockup (and return exact screen box for TEXTS(t)).
 */
export function drawSkyTitleLockup(
  ctx,
  W,
  yTop,
  { eyebrow, title, subline = "", alpha = 1, titleColor = PALETTE.cream, subColor = PALETTE.gold, t = 0 }
) {
  if (alpha <= 0.02) return [];
  const cx = W * 0.5;
  ctx.save();
  ctx.globalAlpha = clamp(alpha);

  // Compute widths first for soft dusk halo behind title (ensuring readability on rose/gold sky)
  ctx.font = "600 21px 'IBM Plex Mono', monospace";
  const eyeW = eyebrow ? ctx.measureText(eyebrow).width : 0;
  ctx.font = "700 50px 'Source Serif 4', Georgia, serif";
  const titleW = title ? ctx.measureText(title).width : 0;
  ctx.font = "700 31px 'Albert Sans', sans-serif";
  const subW = subline ? ctx.measureText(subline).width : 0;

  const cloudW = Math.min(W * 0.92, Math.max(eyeW, titleW, subW, 380) + 150);
  const cloudH = subline ? 190 : 145;
  drawSoftChalkCloud(ctx, cx, yTop + (subline ? 64 : 44), cloudW, cloudH, PALETTE.duskBlue, 0.58);

  const boxes = [];

  if (eyebrow) {
    ctx.font = "600 21px 'IBM Plex Mono', monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = PALETTE.gold;
    ctx.fillText(eyebrow, cx, yTop);
    drawChalkLine(ctx, cx - eyeW * 0.48, yTop + 17, cx + eyeW * 0.48, yTop + 17, PALETTE.gold, 1.5, 0.5, 33, t);
  }

  if (title) {
    ctx.font = "700 50px 'Source Serif 4', Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const ty = yTop + 48;
    ctx.fillStyle = "rgba(43, 45, 92, 0.45)";
    ctx.fillText(title, cx + 2, ty + 2.5);
    ctx.fillStyle = titleColor;
    ctx.fillText(title, cx, ty);
    boxes.push({
      id: `title:${eyebrow || title}`,
      text: title,
      x0: cx - titleW * 0.5 - 12,
      y0: ty - 28,
      x1: cx + titleW * 0.5 + 12,
      y1: ty + 28,
    });
  }

  if (subline) {
    ctx.font = "700 31px 'Albert Sans', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const sy = yTop + 102;
    ctx.fillStyle = "rgba(43, 45, 92, 0.45)";
    ctx.fillText(subline, cx + 1.5, sy + 2);
    ctx.fillStyle = subColor;
    ctx.fillText(subline, cx, sy);
    boxes.push({
      id: `sub:${subline}`,
      text: subline,
      x0: cx - subW * 0.5 - 12,
      y0: sy - 20,
      x1: cx + subW * 0.5 + 12,
      y1: sy + 20,
    });
  }

  ctx.restore();
  return boxes;
}
