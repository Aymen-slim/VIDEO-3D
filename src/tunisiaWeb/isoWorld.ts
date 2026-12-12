import { TimelineData } from "../theme";
import {
  back,
  clamp,
  cutLine,
  eio,
  eo,
  haloText,
  hatchSection,
  inset,
  Iso,
  ISO_PAL,
  isoIconGrid,
  lerp,
  pin,
  seg,
  TAU,
  trackingRing,
  Vec2,
  Vec3,
} from "./isoEngine";
import { ISO_COLORS, ISO_FONT, TunisiaWebProps } from "./tunisiaTheme";

interface CamKey {
  frame: number;
  x: number;
  y: number;
  z: number;
  k: number;
}

function sampleCamera(frame: number, keys: CamKey[]): { x: number; y: number; z: number; k: number } {
  if (frame <= keys[0].frame) return { ...keys[0] };
  const last = keys[keys.length - 1];
  if (frame >= last.frame) return { ...last };

  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i];
    const b = keys[i + 1];
    if (frame >= a.frame && frame <= b.frame) {
      const t = eio((frame - a.frame) / Math.max(1, b.frame - a.frame));
      // Log-interpolated zoom (STYLE.md §6)
      const k = Math.exp(lerp(Math.log(a.k), Math.log(b.k), t));
      return {
        x: lerp(a.x, b.x, t),
        y: lerp(a.y, b.y, t),
        z: lerp(a.z, b.z, t),
        k,
      };
    }
  }
  return { ...last };
}

function drawPaperGrid(iso: Iso, g: CanvasRenderingContext2D, W: number, H: number): void {
  g.fillStyle = ISO_COLORS.bgPaper;
  g.fillRect(0, 0, W, H);

  // Subtle isometric dot lattice aligned to world coordinates
  const step = iso.cam.k > 24 ? 6 : 10;
  const corners = [
    iso.unP(0, 0, 0),
    iso.unP(W, 0, 0),
    iso.unP(0, H, 0),
    iso.unP(W, H, 0),
  ];
  const xs = corners.map((c) => c[0]);
  const ys = corners.map((c) => c[1]);
  const x0 = Math.floor(Math.min(...xs) / step) * step - step;
  const x1 = Math.ceil(Math.max(...xs) / step) * step + step;
  const y0 = Math.floor(Math.min(...ys) / step) * step - step;
  const y1 = Math.ceil(Math.max(...ys) / step) * step + step;

  g.fillStyle = ISO_COLORS.gridDot;
  const maxDots = 1600;
  let count = 0;
  for (let gx = x0; gx <= x1 && count < maxDots; gx += step) {
    for (let gy = y0; gy <= y1 && count < maxDots; gy += step) {
      const [sx, sy] = iso.P(gx, gy, 0);
      if (sx >= -8 && sx <= W + 8 && sy >= -8 && sy <= H + 8) {
        g.fillRect(sx - 1.2, sy - 1.2, 2.4, 2.4);
        count++;
      }
    }
  }
}

function drawFloatingBoardShadow(
  iso: Iso,
  x0: number,
  y0: number,
  w: number,
  d: number,
  dropZ: number,
  a = 0.14
): void {
  const g = iso.g;
  const pts: Vec2[] = [
    iso.P(x0 + 1.5, y0 + 1.5, dropZ),
    iso.P(x0 + w + 1.5, y0 + 1.5, dropZ),
    iso.P(x0 + w + 1.5, y0 + d + 1.5, dropZ),
    iso.P(x0 + 1.5, y0 + d + 1.5, dropZ),
  ];
  g.save();
  g.beginPath();
  pts.forEach((p, i) => (i === 0 ? g.moveTo(p[0], p[1]) : g.lineTo(p[0], p[1])));
  g.closePath();
  g.fillStyle = `rgba(28, 35, 43, ${a.toFixed(3)})`;
  g.filter = "blur(14px)";
  g.fill();
  g.restore();
}

function drawCheckBadge(g: CanvasRenderingContext2D, cx: number, cy: number, r: number, color: string): void {
  g.save();
  g.beginPath();
  g.arc(cx, cy, r, 0, TAU);
  g.fillStyle = color;
  g.fill();
  g.strokeStyle = "#FBF6EC";
  g.lineWidth = Math.max(2, r * 0.22);
  g.lineCap = "round";
  g.lineJoin = "round";
  g.beginPath();
  g.moveTo(cx - r * 0.38, cy + r * 0.04);
  g.lineTo(cx - r * 0.08, cy + r * 0.34);
  g.lineTo(cx + r * 0.42, cy - r * 0.28);
  g.stroke();
  g.restore();
}

export function renderTunisiaIsoFrame(
  g: CanvasRenderingContext2D,
  frame: number,
  fps: number,
  timeline: TimelineData,
  props: TunisiaWebProps
): void {
  const W = 1080;
  const H = 1920;
  const [b1, b2, b3, b4, b5, b6] = timeline.scenes;

  const t1 = clamp((frame - b1.startFrame) / b1.durationFrames);
  const t2 = clamp((frame - b2.startFrame) / b2.durationFrames);
  const t3 = clamp((frame - b3.startFrame) / b3.durationFrames);
  const t4 = clamp((frame - b4.startFrame) / b4.durationFrames);
  const t5 = clamp((frame - b5.startFrame) / b5.durationFrames);
  const t6 = clamp((frame - b6.startFrame) / b6.durationFrames);

  // Focus + Context desaturation during Beat 4
  const desatIn = eio(seg(frame, b4.startFrame + 10, b4.startFrame + 48));
  const desatOut = eio(seg(frame, b5.startFrame - 12, b5.startFrame + 28));
  const desat = clamp(desatIn - desatOut);

  // Camera path across the two boards (log-interpolated zoom, framed for 9:16)
  const camKeys: CamKey[] = [
    { frame: b1.startFrame, x: -42, y: 0.5, z: 2.2, k: 26 },
    { frame: b1.startFrame + Math.round(b1.durationFrames * 0.55), x: -41, y: 0.5, z: 2.2, k: 24 },
    { frame: b1.endFrame - 10, x: -39, y: 0.5, z: 2.0, k: 21.0 },
    { frame: b2.startFrame + Math.round(b2.durationFrames * 0.55), x: 32, y: 0, z: 2.5, k: 16.5 },
    { frame: b3.startFrame + Math.round(b3.durationFrames * 0.2), x: 24, y: -6, z: 3.5, k: 23.0 },
    { frame: b3.startFrame + Math.round(b3.durationFrames * 0.58), x: 25, y: 7, z: 3.2, k: 22.0 },
    { frame: b3.endFrame - 10, x: 42, y: 0, z: 3.0, k: 21.5 },
    { frame: b4.startFrame + 28, x: 22, y: 0, z: 2.2, k: 23.5 },
    { frame: b4.endFrame - 18, x: 43, y: 0, z: 2.5, k: 23.5 },
    { frame: b5.startFrame + 35, x: 0, y: 0, z: 2.2, k: 7.7 },
    { frame: b5.endFrame - 10, x: 0, y: 0, z: 2.2, k: 7.6 },
    { frame: b6.startFrame + 42, x: 0, y: 1, z: 1.5, k: 7.6 },
    { frame: timeline.totalFrames, x: 0, y: 1, z: 1.5, k: 7.6 },
  ];

  const iso = new Iso(g, W, H);
  iso.cam = sampleCamera(frame, camKeys);
  iso.desat = desat;

  // 1. Paper ground + drifting isometric dot lattice
  drawPaperGrid(iso, g, W, H);

  // 2. Floating board drop shadows (behind geometry)
  drawFloatingBoardShadow(iso, -54, -12, 24, 24, -4.6, 0.13);
  drawFloatingBoardShadow(iso, 14, -20, 40, 40, -6.2, 0.15);

  // ============================================================================
  // BOARD A: "Site 500 DT" (x: -54..-30, y: -12..12)
  // ============================================================================
  const boardAX = -54;
  const boardAY = -12;
  iso.box(boardAX, boardAY, -2.2, 24, 24, 2.2, ISO_PAL.sand, { layer: 0 });
  iso.flat(
    [
      [boardAX + 2, boardAY + 2],
      [boardAX + 22, boardAY + 2],
      [boardAX + 22, boardAY + 22],
      [boardAX + 2, boardAY + 22],
    ],
    0.04,
    ISO_COLORS.sandWarm,
    { layer: 0 }
  );

  // Entry dashed route onto Board A
  iso.line3(
    [
      [-54, 0, 0.08],
      [-47, 0, 0.08],
    ],
    ISO_COLORS.ink,
    2.2,
    { dash: [8, 6], layer: 0 }
  );

  // Cheap 500 DT template block with cutaway wall revealing clogged gears
  const cutAProg = eo(seg(t1, 0.08, 0.25));
  const slideAProg = eo(seg(t1, 0.24, 0.44));
  const wallOffset = slideAProg * 4.5;

  // Core template container: solid before slice, real 2-wall cutaway room after slice
  if (slideAProg <= 0.02) {
    iso.box(-47, -5, 0, 9.5, 9.5, 5.2, ISO_PAL.grey, { layer: 1 });
  } else {
    // Floor slab + thick -y and -x cutaway walls
    iso.box(-47, -5, 0, 9.5, 9.5, 0.55, ISO_PAL.dark, { layer: 1 });
    iso.box(-47, -5, 0.55, 9.5, 0.9, 4.65, ISO_PAL.grey, { layer: 1 });
    iso.box(-47, -4.1, 0.55, 0.9, 8.6, 4.65, ISO_PAL.grey, { layer: 1 });
  }

  // Interior red clogged gears & slow bar exposed inside cutaway
  if (slideAProg > 0.02) {
    const gearAngle = (frame / fps) * 0.45;
    iso.cyl(-43.2, -1.0, 0.6, 1.75, 1.15, ISO_PAL.clay, { n: 8, layer: 1 });
    iso.cyl(-40.4, 1.7, 0.6, 1.35, 1.15, ISO_PAL.clay, { n: 8, layer: 1 });
    // Tiny slow loading bar inside
    iso.box(-45.2, 2.2, 2.1, 5.2, 0.85, 0.95, ISO_PAL.grey, { layer: 1 });
    iso.box(-45.2, 2.2, 2.1, 1.6 + 0.45 * Math.sin(gearAngle), 0.9, 1.0, ISO_PAL.clay, {
      layer: 1,
      bias: 0.25,
    });
  }

  // Sliding front facade wall of the 500 DT box
  if (slideAProg < 0.98) {
    iso.alpha = 1 - slideAProg * 0.92;
    iso.box(-47 + wallOffset, -5 + wallOffset, 0, 9.5, 9.5, 5.2, ISO_PAL.clay, {
      layer: 1,
      skip: [0, 3, 4],
      bias: 3.0,
    });
    iso.alpha = 1;
  }

  // Bouncing coral leads (10 leads enter, 8 bounce off Board A edge)
  if (frame < b2.startFrame + 30) {
    const leadEnter = seg(t1, 0.28, 0.92);
    for (let i = 0; i < 8; i++) {
      const localL = clamp((leadEnter * 1.45 - i * 0.085) * 1.25);
      if (localL <= 0.01) continue;
      const laneY = -3.2 + (i % 4) * 2.1;
      if (localL < 0.45) {
        // Approaching the slow box
        const p = localL / 0.45;
        const lx = lerp(-53.5, -47.2, p);
        iso.sphere(lx, laneY, 0.85, 0.68, ISO_PAL.coral, { layer: 1, bias: 1.5 });
      } else {
        // Bouncing backward/sideways off Board A edge
        const p = (localL - 0.45) / 0.55;
        const bx = lerp(-47.2, -31.5 + i * 0.6, p);
        const by = laneY + p * (i % 2 === 0 ? 7.5 : -6.2);
        const bounceArc = Math.abs(Math.sin(p * Math.PI * 2)) * (1 - p) * 2.8;
        const fallZ = p > 0.72 ? -Math.pow((p - 0.72) / 0.28, 2) * 5.2 : 0;
        const squash = bounceArc < 0.18 && p < 0.72 ? 0.8 : 1.0;
        if (fallZ > -4.8) {
          iso.sphere(bx, by, 0.75 + bounceArc + fallZ, 0.65, ISO_PAL.coral, {
            layer: 1,
            squash,
            bias: 2.0,
          });
        }
      }
    }
  }

  // Beat 5: 0 clients clay marker on Board A
  if (frame >= b5.startFrame - 20) {
    const p5 = back(seg(t5, 0.05, 0.35), 1.4);
    if (p5 > 0.01) {
      iso.box(-44, -2, 0, 4.4, 4.4, 1.1 * p5, ISO_PAL.clay, { layer: 1 });
    }
  }

  // ============================================================================
  // INTER-BOARD DASHED ROUTE (Board A -> Board B)
  // ============================================================================
  const routeDraw = eo(seg(frame, b1.endFrame - 15, b2.startFrame + Math.round(b2.durationFrames * 0.42)));
  if (routeDraw > 0.01) {
    const rx1 = lerp(-30, 14, routeDraw);
    iso.line3(
      [
        [-30, 0, 0.12],
        [rx1, 0, 0.12],
      ],
      ISO_COLORS.ink,
      2.6,
      { dash: [12, 8], off: -(frame / fps) * 18, layer: 0 }
    );
  }

  // ============================================================================
  // BOARD B: "Système > 2 000 DT" (x: 14..54, y: -20..20)
  // ============================================================================
  const boardBX = 14;
  const boardBY = -20;

  // 4 Visible Colored Strata Layers along front cut edges (STYLE.md §2 & §8)
  iso.box(boardBX, boardBY, -4.0, 40, 40, 1.0, ISO_PAL.ochre, { layer: 0 }); // Conversion
  iso.box(boardBX, boardBY, -3.0, 40, 40, 1.0, ISO_PAL.olive, { layer: 0 }); // SEO
  iso.box(boardBX, boardBY, -2.0, 40, 40, 1.0, ISO_PAL.teal, { layer: 0 });  // Speed
  iso.box(boardBX, boardBY, -1.0, 40, 40, 1.0, ISO_PAL.sand, { layer: 0 });  // UX Top slab

  // Clean recessed surface plate
  iso.flat(
    [
      [16, -18],
      [52, -18],
      [52, 18],
      [16, 18],
    ],
    0.04,
    ISO_COLORS.cardPaper,
    { layer: 0 }
  );

  // Dashed station route connecting 1 (Vitesse) -> 2 (Design) -> 3 (SEO/Pixel)
  const routeBProg = eo(seg(frame, b2.startFrame + 35, b3.startFrame + Math.round(b3.durationFrames * 0.72)));
  const seg1 = clamp(routeBProg * 2.2);
  const seg2 = clamp((routeBProg - 0.45) * 2.2);
  if (seg1 > 0.01) {
    iso.line3(
      [
        [14, 0, 0.12],
        [lerp(14, 22, seg1), lerp(0, -9, seg1), 0.12],
      ],
      ISO_COLORS.teal,
      3.0,
      { dash: [9, 6], layer: 0 }
    );
  }
  if (seg2 > 0.01) {
    iso.line3(
      [
        [22, -9, 0.12],
        [lerp(22, 23, seg2), lerp(-9, 9, seg2), 0.12],
      ],
      ISO_COLORS.teal,
      3.0,
      { dash: [9, 6], layer: 0 }
    );
  }
  const seg3 = clamp((routeBProg - 0.72) * 3.6);
  if (seg3 > 0.01) {
    iso.line3(
      [
        [23, 9, 0.12],
        [lerp(23, 44, seg3), lerp(9, 0, seg3), 0.12],
      ],
      ISO_COLORS.olive,
      3.0,
      { dash: [9, 6], layer: 0 }
    );
  }

  // Beat 2 Extruded Isometric Title "2 000+ DT" standing on Board B center
  const titlePop = eo(seg(frame, b2.startFrame + 28, b2.startFrame + 80));
  const titleFade = 1 - eio(seg(frame, b3.startFrame - 12, b3.startFrame + 20));
  if (titlePop > 0.02 && titleFade > 0.02) {
    iso.alpha = titleFade;
    const priceDisplay = props.startingPrice.includes("+")
      ? props.startingPrice
      : props.startingPrice.replace(" DT", "+ DT");
    iso.text3(priceDisplay, 34, 0, 0.25, {
      plane: "xy",
      size: 3.9,
      extrude: 1.35 * titlePop,
      tri: ISO_PAL.teal,
      layer: 1,
      bias: 1.0,
    });
    iso.alpha = 1;
  }

  // --- STATION 1: VITESSE (< 1.2s) at (22, -9) ---
  const st1Lit = eo(seg(frame, b2.startFrame + 55, b3.startFrame + 35));
  const st1Cut = eo(seg(frame, b3.startFrame + 10, b3.startFrame + 75));
  iso.flat(
    [
      [17.5, -13.5],
      [26.5, -13.5],
      [26.5, -4.5],
      [17.5, -4.5],
    ],
    0.08,
    "#E7F1F2",
    { layer: 0 }
  );
  // Server tower body (solid before cutaway, thick 2-wall cabinet during cutaway)
  const st1H = 7.4 * Math.max(0.25, st1Lit);
  if (st1Cut <= 0.05) {
    iso.box(19.5, -11.5, 0, 5.2, 5.2, st1H, ISO_PAL.teal, { layer: 1 });
  } else {
    iso.box(19.5, -11.5, 0, 5.2, 5.2, 0.45, ISO_PAL.dark, { layer: 1 });
    iso.box(19.5, -11.5, 0.45, 5.2, 0.65, Math.max(0.4, st1H - 0.45), ISO_PAL.teal, { layer: 1 });
    iso.box(19.5, -10.85, 0.45, 0.65, 4.55, Math.max(0.4, st1H - 0.45), ISO_PAL.teal, { layer: 1 });
    // 3 internal speed blade racks
    for (let r = 0; r < 3; r++) {
      iso.box(20.4, -10.6, 0.7 + r * 2.1, 3.8, 3.8, 1.3, ISO_PAL.cream, { layer: 1 });
      iso.box(20.7, -10.3, 1.0 + r * 2.1, 3.4, 0.5, 0.55, ISO_PAL.tealBright, {
        layer: 1,
        bias: 0.4,
      });
    }
    if (st1Cut < 0.96) {
      iso.alpha = 1 - st1Cut * 0.92;
      iso.box(19.5 + st1Cut * 3.8, -11.5 + st1Cut * 3.8, 0, 5.2, 5.2, st1H, ISO_PAL.teal, {
        layer: 1,
        skip: [0, 3, 4],
        bias: 2.5,
      });
      iso.alpha = 1;
    }
  }

  // --- STATION 2: DESIGN SUR-MESURE at (23, 9) ---
  const st2Rise = back(seg(frame, b2.startFrame + 70, b3.startFrame + Math.round(b3.durationFrames * 0.45)), 1.35);
  iso.flat(
    [
      [17.5, 4.0],
      [28.5, 4.0],
      [28.5, 14.5],
      [17.5, 14.5],
    ],
    0.08,
    "#F2ECE0",
    { layer: 0 }
  );
  if (st2Rise > 0.05) {
    // Isometric smartphone + desktop UI blocks
    const hPhone = 7.6 * clamp(st2Rise);
    iso.box(19.5, 6.2, 0, 1.4, 4.6, hPhone, ISO_PAL.dark, { layer: 1 });
    iso.box(20.9, 6.7, 0.6, 0.25, 3.6, Math.max(0.5, hPhone - 1.2), ISO_PAL.cream, {
      layer: 1,
      bias: 0.3,
    });
    // Companion desktop display slab
    iso.box(23.5, 6.0, 0, 1.2, 6.2, 5.2 * clamp(st2Rise), ISO_PAL.teal, { layer: 1 });
    iso.box(24.7, 6.5, 0.8, 0.22, 5.2, 3.6 * clamp(st2Rise), ISO_PAL.cream, {
      layer: 1,
      bias: 0.3,
    });
  }

  // --- STATION 3: SEO GOOGLE & META PIXEL at (44, 0) ---
  iso.flat(
    [
      [38.5, -5.5],
      [49.5, -5.5],
      [49.5, 5.5],
      [38.5, 5.5],
    ],
    0.08,
    "#E9F2EB",
    { layer: 0 }
  );
  // Olive-mint hub + radar cone
  const st3Active = frame >= b3.startFrame + Math.round(b3.durationFrames * 0.6);
  const pulse = st3Active ? 0.5 + 0.5 * Math.sin((frame / fps) * 4.5) : 0;
  iso.box(41.5, -2.5, 0, 5.0, 5.0, 3.2, ISO_PAL.olive, { layer: 1 });
  iso.cyl(44, 0, 3.2, 0.55, 2.2, ISO_PAL.cream, { layer: 1 });
  iso.cone(44, 0, 5.4, 2.3 + pulse * 0.25, 1.6, ISO_PAL.olive, { layer: 1 });

  // Beat 4 WhatsApp / Devis Hub (lights up in Olive when tracked client arrives!)
  const clientArrive = eio(seg(t4, 0.65, 0.88));
  if (frame >= b4.startFrame) {
    iso.keep = true; // Keep WhatsApp destination vivid during Focus+Context
    iso.cyl(44, 0, 0.1, 3.2 * (0.4 + 0.6 * clientArrive), 0.35, ISO_PAL.olive, {
      layer: 0,
      bias: 0.2,
    });
    iso.keep = false;
  }

  // --- BEAT 4: TRACKED SUBJECT (1 CORAL CLIENT LEAD) ---
  let trackedLeadWorld: Vec3 | null = null;
  if (frame >= b4.startFrame - 8 && frame <= b5.startFrame + 24) {
    const pMove = eio(seg(t4, 0.12, 0.80));
    // Path: Meta Entry (15.5, 0) -> Site -> Front pad of WhatsApp/Devis hub (41.2, 4.2)
    const lx = lerp(15.5, 41.2, pMove);
    const ly = lerp(0, 4.2, pMove) + Math.sin(pMove * Math.PI) * -2.0;
    const lz = 1.45 + Math.abs(Math.sin(pMove * Math.PI * 3)) * 0.55;
    trackedLeadWorld = [lx, ly, lz];

    // Illuminated path behind the tracked lead
    iso.keep = true;
    iso.line3(
      [
        [15.5, 0, 0.24],
        [lx, ly, 0.24],
      ],
      ISO_COLORS.coral,
      4.0,
      { layer: 0, bias: 0.8 }
    );
    iso.sphere(lx, ly, lz, 1.42, ISO_PAL.coral, { layer: 2, bias: 12.0 });
    iso.keep = false;
  }

  // --- BEAT 5: OCHRE ISOTYPE ROI STACKS (2 500 DT vs 6 000+ DT) ---
  if (frame >= b5.startFrame - 10) {
    const roiProg = seg(t5, 0.14, 0.86);
    // Investment column (5 blocks = 2 500 DT)
    const invBlocks = 5;
    for (let i = 0; i < invBlocks; i++) {
      const bProg = back(clamp(roiProg * 2.2 - i * 0.14), 1.45);
      if (bProg > 0.02) {
        iso.box(29, 7, i * 1.45, 4.2, 4.2, 1.22 * clamp(bProg, 0.1, 1.05), ISO_PAL.teal, {
          layer: 1,
        });
      }
    }
    // Revenue column (10 blocks = 6 000+ DT from 2-3 clients)
    const revBlocks = 10;
    for (let i = 0; i < revBlocks; i++) {
      const bProg = back(clamp((roiProg - 0.2) * 2.0 - i * 0.08), 1.45);
      if (bProg > 0.02) {
        iso.box(36, 7, i * 1.45, 4.6, 4.6, 1.22 * clamp(bProg, 0.1, 1.05), ISO_PAL.ochre, {
          layer: 1,
        });
      }
    }
  }

  // Flush all sorted isometric geometry!
  iso.flush();

  // ============================================================================
  // 2D INFOGRAPHIC FURNITURE LAYER (Labels, Cut lines, Hatching, Inset, Rings)
  // ============================================================================

  // Beat 1 Cut line & hatched rims on Board A
  if (frame < b2.startFrame + 18) {
    if (cutAProg > 0.02 && slideAProg < 0.25) {
      cutLine(
        g,
        [iso.P(-37.5, -5, 5.2), iso.P(-37.5, 4.5, 5.2), iso.P(-37.5, 4.5, 0)],
        cutAProg,
        ISO_COLORS.ink
      );
    }
    if (slideAProg > 0.08) {
      // Clean hatched section end-caps on the two sliced wall faces (+x end of -y wall, +y end of -x wall)
      hatchSection(
        g,
        [
          iso.P(-37.5, -5, 5.2),
          iso.P(-37.5, -4.1, 5.2),
          iso.P(-37.5, -4.1, 0.55),
          iso.P(-37.5, -5, 0.55),
        ],
        slideAProg
      );
      hatchSection(
        g,
        [
          iso.P(-47, 4.5, 5.2),
          iso.P(-46.1, 4.5, 5.2),
          iso.P(-46.1, 4.5, 0.55),
          iso.P(-47, 4.5, 0.55),
        ],
        slideAProg
      );
    }

    // Beat 1 Label Pin + Isotype 10-icon loss counter (anchored cleanly above back corner)
    const pin1A = clamp(seg(t1, 0.16, 0.34)) * (1 - seg(t1, 0.88, 1.0));
    const lostCount = lerp(0, 8.0, eo(seg(t1, 0.35, 0.85)));
    pin(iso, -44, -5, 5.2, {
      title: "SITE TEMPLATE · 500 DT",
      num: `${Math.round(lostCount)} / 10`,
      unit: "PERDUS",
      dir: 1,
      up: 145,
      len: 44,
      a: pin1A,
      dotColor: ISO_COLORS.clay,
      numColor: ISO_COLORS.clay,
      icons: (ctx, tx, ty, dir) => {
        isoIconGrid(ctx, tx, ty, 10, lostCount, 5, 34, ISO_PAL.clay, ISO_PAL.grey, dir);
      },
    });
  }

  // Beat 2 Label Pin on Board B (floating cleanly above the whole board)
  if (frame >= b2.startFrame && frame <= b2.endFrame + 10) {
    const pin2A = seg(t2, 0.24, 0.45) * (1 - seg(t2, 0.88, 1.0));
    pin(iso, 24, -14, 0.2, {
      title: "ARCHITECTURE SUR-MESURE",
      num: props.startingPrice,
      unit: "SYSTÈME",
      dir: 1,
      up: 185,
      len: 44,
      a: pin2A,
      dotColor: ISO_COLORS.teal,
      numColor: ISO_COLORS.teal,
    });
  }

  // Beat 3 Stations: Circular Inset (< 1.2s), Design Pin (+3x Confiance), SEO Pulse Rings
  if (frame >= b3.startFrame - 5 && frame <= b3.endFrame + 15) {
    // 3A. Circular detail inset for Speed < 1.2s
    const insetA = seg(t3, 0.05, 0.22) * (1 - seg(t3, 0.38, 0.48));
    if (insetA > 0.01) {
      const [ax, ay] = iso.P(22, -9, 5.0);
      inset(iso, ax, ay, 310, 515, 168, insetA, (ctx, cx, cy, r) => {
        haloText(ctx, "VITESSE MOBILE", cx, cy - r * 0.42, {
          font: `600 22px ${ISO_FONT}`,
          align: "center",
          halo: ISO_COLORS.cardPaper,
        });
        haloText(ctx, "< 1.2 s", cx, cy + 12, {
          font: `700 64px ${ISO_FONT}`,
          align: "center",
          color: ISO_COLORS.teal,
          halo: ISO_COLORS.cardPaper,
        });
        // Progress bar inside circular inset
        const bw = r * 1.28;
        const bh = 18;
        const fillW = bw * eo(seg(t3, 0.14, 0.34));
        ctx.fillStyle = "#E1DDD4";
        ctx.fillRect(cx - bw / 2, cy + 44, bw, bh);
        ctx.fillStyle = ISO_COLORS.olive;
        ctx.fillRect(cx - bw / 2, cy + 44, fillW, bh);
        haloText(ctx, "100 / 100 CORE VITALS", cx, cy + 92, {
          font: `600 18px ${ISO_FONT}`,
          align: "center",
          color: ISO_COLORS.olive,
          halo: ISO_COLORS.cardPaper,
        });
      });
    }

    // 3B. Sur-mesure UI Pin
    const pin3b = seg(t3, 0.36, 0.52) * (1 - seg(t3, 0.70, 0.80));
    pin(iso, 23, 9, 7.6, {
      title: "DESIGN SUR-MESURE",
      num: "+3×",
      unit: "CONFIANCE",
      dir: 1,
      up: 112,
      len: 46,
      a: pin3b,
      dotColor: ISO_COLORS.teal,
      numColor: ISO_COLORS.teal,
    });

    // 3C. SEO & Meta Pixel Concentric Rings + Pin
    const pin3c = seg(t3, 0.64, 0.80) * (1 - seg(t3, 0.94, 1.0));
    if (pin3c > 0.01) {
      const [rx, ry] = iso.P(44, 0, 7.2);
      for (let ringI = 0; ringI < 2; ringI++) {
        const phase = ((frame / fps) * 0.9 + ringI * 0.5) % 1;
        g.save();
        g.globalAlpha = (1 - phase) * pin3c * 0.85;
        g.strokeStyle = ISO_COLORS.olive;
        g.lineWidth = 2.5;
        g.setLineDash([7, 5]);
        g.beginPath();
        g.ellipse(rx, ry, 28 + phase * 68, 16 + phase * 40, 0, 0, TAU);
        g.stroke();
        g.restore();
      }
      pin(iso, 44, 0, 7.2, {
        title: "GOOGLE SEO & PIXEL META",
        num: "100%",
        unit: "INTÉGRÉS",
        dir: -1,
        up: 118,
        len: 42,
        a: pin3c,
        dotColor: ISO_COLORS.olive,
        numColor: ISO_COLORS.olive,
      });
    }
  }

  // Beat 4: Tracking Ring ("1 CLIENT") + WhatsApp Check Confirmation
  if (trackedLeadWorld && frame >= b4.startFrame && frame <= b4.endFrame + 10) {
    const [sx, sy] = iso.P(trackedLeadWorld[0], trackedLeadWorld[1], trackedLeadWorld[2]);
    const ringA = seg(t4, 0.04, 0.18) * (1 - seg(t4, 0.90, 1.0));
    trackingRing(g, sx, sy, 52, ringA, frame / fps, "1 CLIENT", ISO_COLORS.coral);

    if (clientArrive > 0.15) {
      const [wx, wy] = iso.P(44, 0, 8.6);
      drawCheckBadge(g, wx, wy, 28 * back(clientArrive, 1.4), ISO_COLORS.olive);
      pin(iso, 44, 0, 9.6, {
        title: "WHATSAPP & DEVIS",
        num: "3 s",
        unit: "CONVERSION",
        dir: -1,
        up: 96,
        len: 42,
        a: seg(t4, 0.68, 0.85) * (1 - seg(t4, 0.94, 1.0)),
        dotColor: ISO_COLORS.olive,
        numColor: ISO_COLORS.olive,
      });
    }
  }

  // Beat 5: Side-by-side ROI Pins
  if (frame >= b5.startFrame && frame <= b5.endFrame + 12) {
    const pin5A = seg(t5, 0.12, 0.30) * (1 - seg(t5, 0.90, 1.0));
    const pin5B = seg(t5, 0.28, 0.48) * (1 - seg(t5, 0.90, 1.0));
    pin(iso, -42, 0, 1.4, {
      title: "SITE 500 DT",
      num: "0",
      unit: "CLIENTS",
      dir: 1,
      up: 120,
      len: 36,
      a: pin5A,
      dotColor: ISO_COLORS.clay,
      numColor: ISO_COLORS.clay,
    });
    pin(iso, 38, 9, 15.2, {
      title: "2–3 CLIENTS SIGNÉS",
      num: "6 000+",
      unit: "DT / RENTABILISÉ",
      dir: -1,
      up: 170,
      len: 44,
      a: pin5B,
      dotColor: ISO_COLORS.ochre,
      numColor: ISO_COLORS.ochre,
    });
  }

  // Beat 6: Scale Reveal Station Pins + Editorial Header + Legend + Meta Ad CTA Card
  if (frame >= b6.startFrame - 8) {
    const revA = eo(seg(t6, 0.08, 0.35));
    const stPin1 = seg(t6, 0.12, 0.28);
    const stPin2 = seg(t6, 0.22, 0.38);
    const stPin3 = seg(t6, 0.32, 0.48);

    pin(iso, 22, -9, 7.6, {
      title: "VITESSE",
      num: "< 1.2s",
      dir: -1,
      up: 115,
      len: 32,
      a: stPin1,
      ts: 18,
      ns: 32,
      dotColor: ISO_COLORS.teal,
      numColor: ISO_COLORS.teal,
    });
    pin(iso, 23, 9, 7.8, {
      title: "SUR-MESURE",
      dir: -1,
      up: 140,
      len: 32,
      a: stPin2,
      ts: 18,
      dotColor: ISO_COLORS.teal,
    });
    pin(iso, 44, 0, 7.4, {
      title: "SEO + PIXEL",
      dir: 1,
      up: 110,
      len: 30,
      a: stPin3,
      ts: 18,
      dotColor: ISO_COLORS.olive,
    });

    // Top Editorial Title & Color Legend Card
    g.save();
    g.globalAlpha = revA;
    const headY = lerp(82, 118, revA);
    haloText(g, props.brandName.toUpperCase(), W / 2, headY, {
      font: `600 22px ${ISO_FONT}`,
      align: "center",
      color: ISO_COLORS.teal,
    });
    haloText(g, "SITE WEB SUR-MESURE", W / 2, headY + 62, {
      font: `700 54px ${ISO_FONT}`,
      align: "center",
      color: ISO_COLORS.ink,
    });
    haloText(g, `TUNISIE · À PARTIR DE ${props.startingPrice}`, W / 2, headY + 112, {
      font: `600 28px ${ISO_FONT}`,
      align: "center",
      color: ISO_COLORS.ochre,
    });

    // 4-item Color Legend Strip
    const legendItems = [
      { label: "UX", color: ISO_COLORS.teal },
      { label: "< 1.2s", color: ISO_COLORS.tealBright },
      { label: "SEO & META", color: ISO_COLORS.olive },
      { label: "CLIENT", color: ISO_COLORS.coral },
    ];
    const stripW = 680;
    const stripX = (W - stripW) / 2;
    const stripY = headY + 140;
    g.fillStyle = ISO_COLORS.cardPaper;
    g.strokeStyle = ISO_COLORS.ink;
    g.lineWidth = 2;
    g.beginPath();
    g.roundRect(stripX, stripY, stripW, 50, 4);
    g.fill();
    g.stroke();
    legendItems.forEach((item, idx) => {
      const ix = stripX + 36 + idx * 168;
      const iy = stripY + 16;
      g.fillStyle = item.color;
      g.fillRect(ix, iy, 18, 18);
      g.fillStyle = ISO_COLORS.ink;
      g.font = `600 20px ${ISO_FONT}`;
      g.textAlign = "left";
      g.textBaseline = "middle";
      g.fillText(item.label, ix + 26, iy + 10);
    });
    g.restore();

    // Bottom Meta Ad CTA Card (slides in smoothly after subtitle card exits)
    const ctaProg = eo(seg(t6, 0.35, 0.62));
    if (ctaProg > 0.01) {
      g.save();
      g.globalAlpha = ctaProg;
      const cardW = 900;
      const cardH = 196;
      const cardX = (W - cardW) / 2;
      const cardY = 1600 + (1 - ctaProg) * 44;

      // Crisp isometric hard offset shadow
      g.fillStyle = ISO_COLORS.ink;
      g.beginPath();
      g.roundRect(cardX + 8, cardY + 10, cardW, cardH, 6);
      g.fill();

      // Main card
      g.fillStyle = ISO_COLORS.cardPaper;
      g.strokeStyle = ISO_COLORS.ink;
      g.lineWidth = 2.8;
      g.beginPath();
      g.roundRect(cardX, cardY, cardW, cardH, 6);
      g.fill();
      g.stroke();

      // CTA Button pill inside card
      const btnW = 790;
      const btnH = 84;
      const btnX = cardX + (cardW - btnW) / 2;
      const btnY = cardY + 28;
      g.fillStyle = ISO_COLORS.teal;
      g.beginPath();
      g.roundRect(btnX, btnY, btnW, btnH, 4);
      g.fill();
      g.strokeStyle = ISO_COLORS.ink;
      g.lineWidth = 2;
      g.stroke();

      g.fillStyle = "#FBF6EC";
      g.font = `700 32px ${ISO_FONT}`;
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(`${props.ctaText}  →`, W / 2, btnY + btnH / 2 + 1);

      g.fillStyle = ISO_COLORS.inkSoft;
      g.font = `600 24px ${ISO_FONT}`;
      g.fillText(props.ctaSubtext, W / 2, cardY + 148);
      g.restore();
    }
  }
}
