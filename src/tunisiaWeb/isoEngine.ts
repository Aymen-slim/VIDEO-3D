import { ISO_COLORS, ISO_FONT } from "./tunisiaTheme";

/**
 * True Isometric Infographic Canvas 2D Engine
 * Faithful to lemomo-ai/lemo-opuscar/styles/iso-infographic (MIT):
 *  - Projection axes at 30°: sx = (x - y) * cos30° * k, sy = ((x + y) * 0.5 - z) * k
 *  - World: +x down-right, +y down-left, +z up
 *  - Three tones per face [top, left(+y), right(+x)] with cool-tinted shadows (#231A2C)
 *  - Zero perspective, zero outlines on solid faces, painter depth = x + y + z
 *  - Focus + Context hook (desat 0..1 with keep=true override)
 */

export const C30 = Math.cos(Math.PI / 6);
export const S30 = 0.5;
export const TAU = Math.PI * 2;

export type Vec2 = [number, number];
export type Vec3 = [number, number, number];
export type RGB = [number, number, number];
export type TriPalette = [string, string, string];

export const clamp = (x: number, a = 0, b = 1): number =>
  Math.max(a, Math.min(b, x));

export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

export const seg = (t: number, a: number, b: number): number =>
  clamp((t - a) / Math.max(1e-6, b - a));

export const ss = (t: number): number => {
  const c = clamp(t);
  return c * c * (3 - 2 * c);
};

export const eo = (t: number): number => 1 - Math.pow(1 - clamp(t), 3);

export const eio = (t: number): number => {
  const c = clamp(t);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
};

export const back = (t: number, s = 1.7): number => {
  const c = clamp(t) - 1;
  return 1 + c * c * ((s + 1) * c + s);
};

// ---------- Color & 3-Tone Generation ----------

const rgbCache: Record<string, RGB> = {};

export function parseRgb(c: string | RGB): RGB {
  if (Array.isArray(c)) return c;
  if (rgbCache[c]) return rgbCache[c];
  let h = c.replace("#", "");
  if (h.length === 3) {
    h = h
      .split("")
      .map((x) => x + x)
      .join("");
  }
  const parsed: RGB = [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16),
  ];
  rgbCache[c] = parsed;
  return parsed;
}

export function mixRgb(a: string | RGB, b: string | RGB, t: number): RGB {
  const ra = parseRgb(a);
  const rb = parseRgb(b);
  return [lerp(ra[0], rb[0], t), lerp(ra[1], rb[1], t), lerp(ra[2], rb[2], t)];
}

export function rgbToHex(r: RGB): string {
  return (
    "#" +
    r
      .map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0"))
      .join("")
  );
}

export function cssRgba(r: RGB, a = 1): string {
  if (a >= 0.999) return `rgb(${r[0] | 0},${r[1] | 0},${r[2] | 0})`;
  return `rgba(${r[0] | 0},${r[1] | 0},${r[2] | 0},${a.toFixed(3)})`;
}

/** Generate [top, left(+y), right(+x)] from a single base hex color */
export function tri(c: string, lift = 0.2, drop = 0.22): TriPalette {
  return [
    rgbToHex(mixRgb(c, "#FFF7E6", lift)),
    rgbToHex(parseRgb(c)),
    rgbToHex(mixRgb(c, "#231A2C", drop)),
  ];
}

export const ISO_PAL: Record<string, TriPalette> = {
  coral: tri(ISO_COLORS.coral, 0.2, 0.22),
  teal: tri(ISO_COLORS.teal, 0.22, 0.22),
  tealBright: tri(ISO_COLORS.tealBright, 0.22, 0.22),
  olive: tri(ISO_COLORS.olive, 0.2, 0.22),
  ochre: tri(ISO_COLORS.ochre, 0.22, 0.22),
  clay: tri(ISO_COLORS.clay, 0.18, 0.24),
  sand: tri(ISO_COLORS.sand, 0.24, 0.16),
  cream: ["#FBF6EC", "#EFE6D5", "#D7CCB8"],
  grey: tri(ISO_COLORS.mutedGrey, 0.18, 0.22),
  dark: tri("#3B424A", 0.16, 0.28),
  strata: tri(ISO_COLORS.strataBase, 0.14, 0.26),
};

// ---------- Engine ----------

interface TransformNode {
  ox: number;
  oy: number;
  oz: number;
  c: number;
  s: number;
  k: number;
  parent: TransformNode | null;
}

interface DrawState {
  T: TransformNode | null;
  keep: boolean;
  alpha: number;
}

interface QueuedItem {
  d: number;
  l: number;
  s: number;
  fn: () => void;
  st: DrawState;
}

export interface IsoCamera {
  x: number;
  y: number;
  z: number;
  k: number;
}

export class Iso {
  g: CanvasRenderingContext2D;
  W: number;
  H: number;
  cam: IsoCamera = { x: 0, y: 0, z: 0, k: 12 };
  items: QueuedItem[] = [];
  T: TransformNode | null = null;
  stack: (TransformNode | null)[] = [];
  desat = 0;
  keep = false;
  alpha = 1;
  seq = 0;

  constructor(g: CanvasRenderingContext2D, W = 1080, H = 1920) {
    this.g = g;
    this.W = W;
    this.H = H;
  }

  push(ox = 0, oy = 0, oz = 0, rot = 0, s = 1): void {
    this.stack.push(this.T);
    const p = this.T;
    this.T = {
      ox,
      oy,
      oz,
      c: Math.cos(rot),
      s: Math.sin(rot),
      k: s,
      parent: p,
    };
  }

  pop(): void {
    this.T = this.stack.pop() ?? null;
  }

  scaleFactor(): number {
    let k = 1;
    let T = this.T;
    while (T) {
      k *= T.k;
      T = T.parent;
    }
    return k;
  }

  w(x: number, y: number, z: number): Vec3 {
    let T = this.T;
    while (T) {
      const nx = (x * T.c - y * T.s) * T.k + T.ox;
      const ny = (x * T.s + y * T.c) * T.k + T.oy;
      z = z * T.k + T.oz;
      x = nx;
      y = ny;
      T = T.parent;
    }
    return [x, y, z];
  }

  wn(nx: number, ny: number, nz: number): Vec3 {
    let T = this.T;
    while (T) {
      const rx = nx * T.c - ny * T.s;
      const ry = nx * T.s + ny * T.c;
      nx = rx;
      ny = ry;
      T = T.parent;
    }
    return [nx, ny, nz];
  }

  P(x: number, y: number, z = 0): Vec2 {
    const c = this.cam;
    const k = c.k;
    const X = x - c.x;
    const Y = y - c.y;
    return [
      this.W / 2 + (X - Y) * C30 * k,
      this.H / 2 + ((X + Y) * S30 - (z - c.z)) * k,
    ];
  }

  L(x: number, y: number, z = 0): Vec2 {
    const [wx, wy, wz] = this.w(x, y, z);
    return this.P(wx, wy, wz);
  }

  unP(sx: number, sy: number, z = 0): Vec2 {
    const c = this.cam;
    const k = c.k;
    const u = (sx - this.W / 2) / (C30 * k);
    const v = (sy - this.H / 2) / k + (z - c.z);
    return [v + u / 2 + c.x, v - u / 2 + c.y];
  }

  vis(x: number, y: number, z: number, r: number): boolean {
    const [sx, sy] = this.P(x, y, z);
    const R = r * this.cam.k * 1.4 + 40;
    return sx > -R && sx < this.W + R && sy > -R && sy < this.H + R;
  }

  col(c: string | RGB, a = 1): string {
    let r = parseRgb(c);
    if (this.desat > 0 && !this.keep) {
      const lum = r[0] * 0.3 + r[1] * 0.55 + r[2] * 0.15;
      const grey = mixRgb([lum, lum, lum], "#E5DCCB", 0.42);
      r = mixRgb(r, grey, this.desat);
    }
    return cssRgba(r, a * this.alpha);
  }

  shadeN(t3: TriPalette | string, n: Vec3): RGB {
    if (typeof t3 === "string") return parseRgb(t3);
    const wt = Math.max(n[2], 0);
    const wl = Math.max(n[1], 0);
    const wr = Math.max(n[0], 0);
    const s = wt + wl + wr || 1;
    const A = parseRgb(t3[0]);
    const B = parseRgb(t3[1]);
    const C = parseRgb(t3[2]);
    return [
      (A[0] * wt + B[0] * wl + C[0] * wr) / s,
      (A[1] * wt + B[1] * wl + C[1] * wr) / s,
      (A[2] * wt + B[2] * wl + C[2] * wr) / s,
    ];
  }

  add(depth: number, fn: () => void, layer = 1): void {
    const st: DrawState = { T: this.T, keep: this.keep, alpha: this.alpha };
    this.items.push({ d: depth, l: layer, s: this.seq++, fn, st });
  }

  flush(): void {
    this.items.sort((a, b) => a.l - b.l || a.d - b.d || a.s - b.s);
    const savedT = this.T;
    const savedKeep = this.keep;
    const savedAlpha = this.alpha;
    for (const item of this.items) {
      this.T = item.st.T;
      this.keep = item.st.keep;
      this.alpha = item.st.alpha;
      item.fn();
    }
    this.T = savedT;
    this.keep = savedKeep;
    this.alpha = savedAlpha;
    this.items = [];
    this.seq = 0;
  }

  poly(pts: Vec2[], c: string | RGB, a = 1): void {
    const g = this.g;
    if (pts.length < 3) return;
    g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
    g.closePath();
    const fill = this.col(c, a);
    g.fillStyle = fill;
    g.fill();
    // Sub-pixel seam sealing without outlining shapes
    g.strokeStyle = fill;
    g.lineWidth = 0.55;
    g.lineJoin = "round";
    g.stroke();
  }

  face3(
    pts3: Vec3[],
    t3: TriPalette | string,
    o: { out?: Vec3; both?: boolean; color?: string | RGB; a?: number } = {}
  ): void {
    const W = pts3.map((p) => this.w(p[0], p[1], p[2]));
    // Newell normal
    let nx = 0;
    let ny = 0;
    let nz = 0;
    for (let i = 0; i < W.length; i++) {
      const a = W[i];
      const b = W[(i + 1) % W.length];
      nx += (a[1] - b[1]) * (a[2] + b[2]);
      ny += (a[2] - b[2]) * (a[0] + b[0]);
      nz += (a[0] - b[0]) * (a[1] + b[1]);
    }
    const len = Math.hypot(nx, ny, nz) || 1;
    nx /= len;
    ny /= len;
    nz /= len;

    if (o.out) {
      const outW = this.wn(o.out[0], o.out[1], o.out[2]);
      if (nx * outW[0] + ny * outW[1] + nz * outW[2] < 0) {
        nx = -nx;
        ny = -ny;
        nz = -nz;
      }
    }
    if (!o.both && nx + ny + nz <= 0.001) return;
    if (nz < 0 && o.both) {
      nx = -nx;
      ny = -ny;
      nz = -nz;
    }

    const col = o.color ?? this.shadeN(t3, [nx, ny, nz]);
    this.poly(
      W.map((p) => this.P(p[0], p[1], p[2])),
      col,
      o.a ?? 1
    );
  }

  box(
    x: number,
    y: number,
    z: number,
    w: number,
    d: number,
    h: number,
    t3: TriPalette | string,
    o: {
      bias?: number;
      layer?: number;
      cull?: boolean;
      skip?: number[];
      faceColor?: Record<number, string>;
      decal?: (iso: Iso) => void;
    } = {}
  ): void {
    const W = this.w(x + w / 2, y + d / 2, z + h / 2);
    const rad = Math.hypot(w, d, h) * 0.6 * this.scaleFactor();
    if (o.cull !== false && !this.vis(W[0], W[1], W[2], rad)) return;
    this.add(
      W[0] + W[1] + W[2] + (o.bias ?? 0),
      () => this.boxNow(x, y, z, w, d, h, t3, o),
      o.layer ?? 1
    );
  }

  private boxNow(
    x: number,
    y: number,
    z: number,
    w: number,
    d: number,
    h: number,
    t3: TriPalette | string,
    o: {
      skip?: number[];
      faceColor?: Record<number, string>;
      decal?: (iso: Iso) => void;
    }
  ): void {
    const pal = typeof t3 === "string" ? tri(t3) : t3;
    const X = x + w;
    const Y = y + d;
    const Z = z + h;
    const F: Vec3[][] = [
      [
        [x, y, Z],
        [X, y, Z],
        [X, Y, Z],
        [x, Y, Z],
      ], // top (0)
      [
        [x, Y, z],
        [X, Y, z],
        [X, Y, Z],
        [x, Y, Z],
      ], // +y left (1)
      [
        [X, y, z],
        [X, Y, z],
        [X, Y, Z],
        [X, y, Z],
      ], // +x right (2)
      [
        [x, y, z],
        [x, y, Z],
        [X, y, Z],
        [X, y, z],
      ], // -y (3)
      [
        [x, y, z],
        [x, Y, z],
        [x, Y, Z],
        [x, y, Z],
      ], // -x (4)
    ];
    const OUT: Vec3[] = [
      [0, 0, 1],
      [0, 1, 0],
      [1, 0, 0],
      [0, -1, 0],
      [-1, 0, 0],
    ];
    const order = F.map((f, i) => {
      const c = f.reduce<Vec3>(
        (a, p) => [a[0] + p[0] / 4, a[1] + p[1] / 4, a[2] + p[2] / 4],
        [0, 0, 0]
      );
      const cw = this.w(c[0], c[1], c[2]);
      return [cw[0] + cw[1] + cw[2], i] as [number, number];
    }).sort((a, b) => a[0] - b[0]);

    for (const [, i] of order) {
      if (o.skip && o.skip.includes(i)) continue;
      this.face3(F[i], pal, { color: o.faceColor?.[i], out: OUT[i] });
    }
    if (o.decal) o.decal(this);
  }

  prism(
    pts: Vec2[],
    z: number,
    h: number,
    t3: TriPalette | string,
    o: { bias?: number; layer?: number; cull?: boolean; top?: boolean } = {}
  ): void {
    let cx = 0;
    let cy = 0;
    for (const p of pts) {
      cx += p[0] / pts.length;
      cy += p[1] / pts.length;
    }
    const W = this.w(cx, cy, z + h / 2);
    const r =
      Math.max(...pts.map((p) => Math.hypot(p[0] - cx, p[1] - cy)), h) *
      this.scaleFactor();
    if (o.cull !== false && !this.vis(W[0], W[1], W[2], r)) return;
    this.add(
      W[0] + W[1] + W[2] + (o.bias ?? 0),
      () => this.prismNow(pts, z, h, t3, o),
      o.layer ?? 1
    );
  }

  private prismNow(
    pts: Vec2[],
    z: number,
    h: number,
    t3: TriPalette | string,
    o: { top?: boolean }
  ): void {
    const pal = typeof t3 === "string" ? tri(t3) : t3;
    const n = pts.length;
    const Z = z + h;
    let area = 0;
    for (let i = 0; i < n; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % n];
      area += a[0] * b[1] - b[0] * a[1];
    }
    const sg = area >= 0 ? 1 : -1;
    const sides: [number, Vec3[], Vec3][] = [];
    for (let i = 0; i < n; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % n];
      const f: Vec3[] = [
        [a[0], a[1], z],
        [b[0], b[1], z],
        [b[0], b[1], Z],
        [a[0], a[1], Z],
      ];
      const m = this.w((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z + h / 2);
      sides.push([
        m[0] + m[1] + m[2],
        f,
        [(b[1] - a[1]) * sg, -(b[0] - a[0]) * sg, 0],
      ]);
    }
    sides.sort((a, b) => a[0] - b[0]);
    if (h > 0) {
      for (const [, f, out] of sides) this.face3(f, pal, { out });
    }
    if (o.top !== false) {
      this.face3(
        pts.map((p) => [p[0], p[1], Z]),
        pal,
        { both: true, out: [0, 0, 1] }
      );
    }
  }

  cyl(
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    t3: TriPalette | string,
    o: { n?: number; bias?: number; layer?: number; cull?: boolean } = {}
  ): void {
    const n = o.n ?? 20;
    const pts: Vec2[] = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU;
      pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]);
    }
    this.prism(pts, z, h, t3, o);
  }

  cone(
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    t3: TriPalette | string,
    o: { n?: number; rot?: number; bias?: number; layer?: number } = {}
  ): void {
    const n = o.n ?? 18;
    const W = this.w(x, y, z + h / 3);
    if (!this.vis(W[0], W[1], W[2], Math.max(r, h) * this.scaleFactor())) return;
    this.add(
      W[0] + W[1] + W[2] + (o.bias ?? 0),
      () => {
        const pal = typeof t3 === "string" ? tri(t3) : t3;
        const fs: [number, Vec3[], Vec3][] = [];
        for (let i = 0; i < n; i++) {
          const a = (i / n) * TAU + (o.rot ?? 0);
          const b = ((i + 1) / n) * TAU + (o.rot ?? 0);
          const f: Vec3[] = [
            [x + Math.cos(a) * r, y + Math.sin(a) * r, z],
            [x + Math.cos(b) * r, y + Math.sin(b) * r, z],
            [x, y, z + h],
          ];
          const mid = (a + b) / 2;
          const m = this.w(
            x + Math.cos(mid) * r * 0.6,
            y + Math.sin(mid) * r * 0.6,
            z + h * 0.33
          );
          fs.push([
            m[0] + m[1] + m[2],
            f,
            [Math.cos(mid), Math.sin(mid), r / Math.max(0.01, h)],
          ]);
        }
        fs.sort((A, B) => A[0] - B[0]);
        for (const [, f, out] of fs) this.face3(f, pal, { out });
      },
      o.layer ?? 1
    );
  }

  sphere(
    x: number,
    y: number,
    z: number,
    r: number,
    t3: TriPalette | string,
    o: { bias?: number; layer?: number; squash?: number } = {}
  ): void {
    const W = this.w(x, y, z);
    if (!this.vis(W[0], W[1], W[2], r * this.scaleFactor())) return;
    this.add(
      W[0] + W[1] + W[2] + (o.bias ?? 0),
      () => {
        const pal = typeof t3 === "string" ? tri(t3) : t3;
        const g = this.g;
        const [sx, sy] = this.L(x, y, z);
        const R = r * this.cam.k * this.scaleFactor();
        if (R < 0.5) return;
        g.save();
        g.beginPath();
        g.ellipse(sx, sy, R, R * (o.squash ?? 1), 0, 0, TAU);
        g.fillStyle = this.col(pal[1]);
        g.fill();
        g.clip();
        g.beginPath();
        g.ellipse(sx + R * 0.62, sy + R * 0.28, R * 1.02, R * 1.1, 0, 0, TAU);
        g.fillStyle = this.col(pal[2]);
        g.fill();
        g.beginPath();
        g.ellipse(sx - R * 0.28, sy - R * 0.55, R * 0.9, R * 0.72, 0, 0, TAU);
        g.fillStyle = this.col(pal[0]);
        g.fill();
        if (R > 6) {
          g.beginPath();
          g.ellipse(
            sx - R * 0.36,
            sy - R * 0.5,
            R * 0.22,
            R * 0.13,
            -0.5,
            0,
            TAU
          );
          g.fillStyle = this.col("#FFF8EC", 0.72);
          g.fill();
        }
        g.restore();
      },
      o.layer ?? 1
    );
  }

  flat(
    pts: Vec2[],
    z: number,
    c: string,
    o: { a?: number; bias?: number; layer?: number; depth?: number } = {}
  ): void {
    const W = this.w(pts[0][0], pts[0][1], z);
    this.add(
      o.depth ?? W[0] + W[1] + W[2] - 1000 + (o.bias ?? 0),
      () => {
        this.poly(
          pts.map((p) => this.L(p[0], p[1], z)),
          c,
          o.a ?? 1
        );
      },
      o.layer ?? 0
    );
  }

  line3(
    pts: Vec3[],
    c: string,
    lw = 2,
    o: {
      dash?: number[];
      off?: number;
      a?: number;
      bias?: number;
      layer?: number;
      depth?: number;
    } = {}
  ): void {
    if (pts.length < 2) return;
    const mid = pts[pts.length >> 1];
    const W = this.w(mid[0], mid[1], mid[2]);
    this.add(
      o.depth ?? W[0] + W[1] + W[2] + (o.bias ?? 0),
      () => {
        const g = this.g;
        g.save();
        g.beginPath();
        pts.forEach((p, i) => {
          const s = this.L(p[0], p[1], p[2]);
          if (i === 0) g.moveTo(s[0], s[1]);
          else g.lineTo(s[0], s[1]);
        });
        g.strokeStyle = this.col(c, o.a ?? 1);
        g.lineWidth = lw;
        g.lineCap = "round";
        g.lineJoin = "round";
        if (o.dash) g.setLineDash(o.dash);
        if (o.off !== undefined) g.lineDashOffset = o.off;
        g.stroke();
        g.restore();
      },
      o.layer ?? 1
    );
  }

  bill(
    x: number,
    y: number,
    z: number,
    fn: (g: CanvasRenderingContext2D, iso: Iso, k: number) => void,
    o: { r?: number; bias?: number; layer?: number } = {}
  ): void {
    const W = this.w(x, y, z);
    if (!this.vis(W[0], W[1], W[2], (o.r ?? 3) * this.scaleFactor())) return;
    this.add(
      W[0] + W[1] + W[2] + (o.bias ?? 0),
      () => {
        const g = this.g;
        const [sx, sy] = this.L(x, y, z);
        const k = this.cam.k * this.scaleFactor();
        g.save();
        g.translate(sx, sy);
        g.scale(k, k);
        fn(g, this, k);
        g.restore();
      },
      o.layer ?? 1
    );
  }

  /** Extruded isometric text lying on 'xy' or standing on 'xz' / 'yz' plane */
  text3(
    str: string,
    x: number,
    y: number,
    z: number,
    o: {
      plane?: "xy" | "xz" | "yz";
      size?: number;
      extrude?: number;
      tri?: TriPalette | string;
      weight?: number;
      layer?: number;
      bias?: number;
    } = {}
  ): void {
    const W = this.w(x, y, z);
    this.add(
      W[0] + W[1] + W[2] + (o.bias ?? 0),
      () => {
        const g = this.g;
        const k = this.cam.k * this.scaleFactor();
        const size = o.size ?? 2.6;
        const plane = o.plane ?? "xy";
        const ex = o.extrude ?? 0;
        const pal =
          typeof o.tri === "string" ? tri(o.tri) : (o.tri ?? ISO_PAL.teal);

        let u: Vec2;
        let v: Vec2;
        let e: Vec2;
        if (plane === "xy") {
          u = [C30, -S30];
          v = [C30, S30];
          e = [0, -1];
        } else if (plane === "xz") {
          u = [C30, S30];
          v = [0, 1];
          e = [-C30, S30];
        } else {
          u = [C30, -S30];
          v = [0, 1];
          e = [C30, S30];
        }

        const [sx, sy] = this.L(x, y, z);
        const steps = ex > 0 ? Math.max(4, Math.round(ex * k * 0.45)) : 0;
        g.save();
        g.font = `${o.weight ?? 700} ${(size * k).toFixed(1)}px ${ISO_FONT}`;
        g.textAlign = "center";
        g.textBaseline = "middle";

        // Extrusion layers back-to-front
        for (let i = 0; i < steps; i++) {
          const d = (i / Math.max(1, steps)) * ex * k;
          g.save();
          g.translate(sx + e[0] * d, sy + e[1] * d);
          g.transform(u[0], u[1], v[0], v[1], 0, 0);
          g.fillStyle = this.col(pal[2]);
          g.fillText(str, 0, 0);
          g.restore();
        }
        // Top cap face
        g.save();
        const topD = ex * k;
        g.translate(sx + e[0] * topD, sy + e[1] * topD);
        g.transform(u[0], u[1], v[0], v[1], 0, 0);
        g.fillStyle = this.col(pal[0]);
        g.fillText(str, 0, 0);
        g.restore();
        g.restore();
      },
      o.layer ?? 1
    );
  }
}

// ---------- Infographic Furniture Helpers ----------

export function haloText(
  g: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  o: {
    font?: string;
    color?: string;
    halo?: string;
    haloPx?: number;
    align?: CanvasTextAlign;
    baseline?: CanvasTextBaseline;
  } = {}
): void {
  g.save();
  g.font = o.font ?? `600 24px ${ISO_FONT}`;
  g.textAlign = o.align ?? "left";
  g.textBaseline = o.baseline ?? "alphabetic";
  g.lineJoin = "round";
  g.strokeStyle = o.halo ?? ISO_COLORS.bgPaper;
  g.lineWidth = o.haloPx ?? 7;
  g.strokeText(text, x, y);
  g.fillStyle = o.color ?? ISO_COLORS.ink;
  g.fillText(text, x, y);
  g.restore();
}

export function pin(
  iso: Iso,
  wx: number,
  wy: number,
  wz: number,
  o: {
    title: string;
    num?: string;
    unit?: string;
    dir?: 1 | -1;
    up?: number;
    len?: number;
    a: number;
    dotColor?: string;
    numColor?: string;
    ts?: number;
    ns?: number;
    icons?: (g: CanvasRenderingContext2D, tx: number, ty: number, dir: 1 | -1) => void;
  }
): void {
  const a = clamp(o.a);
  if (a <= 0.01) return;
  const g = iso.g;
  const [ax, ay] = iso.P(wx, wy, wz);
  const dir = o.dir ?? 1;
  const up = o.up ?? 90;
  const len = o.len ?? 52;

  const s1 = seg(a, 0, 0.25);
  const s2 = eo(seg(a, 0.12, 0.45));
  const s3 = eo(seg(a, 0.35, 0.65));
  const s4 = seg(a, 0.5, 1.0);

  g.save();
  g.strokeStyle = ISO_COLORS.ink;
  g.lineWidth = 2;
  g.lineCap = "round";
  g.lineJoin = "round";

  if (s2 > 0) {
    g.beginPath();
    g.moveTo(ax, ay);
    g.lineTo(ax, ay - up * s2);
    if (s3 > 0) {
      g.lineTo(ax + dir * len * s3, ay - up);
    }
    g.stroke();
  }

  // Anchor ring + inner dot
  const R = Math.max(0, 7 * back(s1, 2.0));
  if (R > 0.3) {
    g.beginPath();
    g.arc(ax, ay, R, 0, TAU);
    g.fillStyle = ISO_COLORS.cardPaper;
    g.fill();
    g.stroke();
    g.beginPath();
    g.arc(ax, ay, R * 0.45, 0, TAU);
    g.fillStyle = o.dotColor ?? ISO_COLORS.ink;
    g.fill();
  }

  if (s4 > 0) {
    const tx = ax + dir * (len + 12);
    const ty = ay - up;
    const revealW = 680 * ss(s4);
    g.save();
    g.beginPath();
    if (dir > 0) g.rect(tx - 8, ty - 60, revealW, 240);
    else g.rect(tx + 8 - revealW, ty - 60, revealW, 240);
    g.clip();

    const align: CanvasTextAlign = dir > 0 ? "left" : "right";
    const ts = o.ts ?? 22;
    const ns = o.ns ?? 42;

    haloText(g, o.title, tx, ty - 8, {
      font: `600 ${ts}px ${ISO_FONT}`,
      align,
      color: ISO_COLORS.ink,
    });

    if (o.num) {
      const unitFont = `500 ${Math.round(ns * 0.48)}px ${ISO_FONT}`;
      const numFont = `600 ${ns}px ${ISO_FONT}`;
      g.font = unitFont;
      const uw = o.unit ? g.measureText(o.unit).width + 8 : 0;
      g.font = numFont;
      const nw = g.measureText(o.num).width;

      haloText(g, o.num, dir > 0 ? tx : tx - uw, ty + ns + 2, {
        font: numFont,
        align,
        color: o.numColor ?? ISO_COLORS.ink,
      });
      if (o.unit) {
        haloText(g, o.unit, dir > 0 ? tx + nw + 8 : tx, ty + ns + 2, {
          font: unitFont,
          align,
          color: ISO_COLORS.inkSoft,
        });
      }
    }

    if (o.icons) {
      o.icons(g, tx, ty + (o.num ? ns + 18 : 12), dir);
    }
    g.restore();
  }
  g.restore();
}

export function inset(
  iso: Iso,
  ax: number,
  ay: number,
  cx: number,
  cy: number,
  r: number,
  a: number,
  drawIn: (g: CanvasRenderingContext2D, cx: number, cy: number, r: number, c: number) => void
): void {
  const prog = clamp(a);
  if (prog <= 0.01) return;
  const g = iso.g;
  const l = eo(seg(prog, 0, 0.35));
  const c = back(seg(prog, 0.2, 0.78), 1.35);
  const R = Math.max(0, r * c);
  const ang = Math.atan2(cy - ay, cx - ax);
  const ex = cx - Math.cos(ang) * R;
  const ey = cy - Math.sin(ang) * R;

  g.save();
  g.strokeStyle = ISO_COLORS.ink;
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(ax, ay);
  g.lineTo(lerp(ax, ex, l), lerp(ay, ey, l));
  g.stroke();

  g.beginPath();
  g.arc(ax, ay, 6, 0, TAU);
  g.fillStyle = ISO_COLORS.cardPaper;
  g.fill();
  g.stroke();
  g.beginPath();
  g.arc(ax, ay, 2.5, 0, TAU);
  g.fillStyle = ISO_COLORS.ink;
  g.fill();

  if (R > 2) {
    g.beginPath();
    g.arc(cx + 6, cy + 10, R, 0, TAU);
    g.fillStyle = ISO_COLORS.shadow;
    g.fill();

    g.save();
    g.beginPath();
    g.arc(cx, cy, R, 0, TAU);
    g.clip();
    g.fillStyle = ISO_COLORS.cardPaper;
    g.fillRect(cx - R, cy - R, R * 2, R * 2);
    drawIn(g, cx, cy, R, c);
    g.restore();

    g.beginPath();
    g.arc(cx, cy, R, 0, TAU);
    g.lineWidth = 3;
    g.strokeStyle = ISO_COLORS.ink;
    g.stroke();

    g.beginPath();
    g.arc(cx, cy, R + 8, 0, TAU);
    g.lineWidth = 1.25;
    g.setLineDash([4, 6]);
    g.stroke();
    g.setLineDash([]);
  }
  g.restore();
}

export function trackingRing(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  a: number,
  timeSec: number,
  tag?: string,
  color: string = ISO_COLORS.coral
): void {
  if (a <= 0.01) return;
  g.save();
  g.globalAlpha = clamp(a);
  g.strokeStyle = color;
  g.lineWidth = 3;
  g.setLineDash([r * 0.36, r * 0.22]);
  g.lineDashOffset = -timeSec * r * 0.7;
  g.beginPath();
  g.arc(x, y, r * eo(seg(a, 0, 0.7)), 0, TAU);
  g.stroke();
  g.setLineDash([]);

  if (tag) {
    const ang = -0.82;
    const px = x + Math.cos(ang) * r;
    const py = y + Math.sin(ang) * r;
    const qx = px + 26;
    const qy = py - 28;
    g.strokeStyle = ISO_COLORS.ink;
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(px, py);
    g.lineTo(qx, qy);
    g.lineTo(qx + 22, qy);
    g.stroke();
    haloText(g, tag, qx + 28, qy + 8, {
      font: `700 24px ${ISO_FONT}`,
      color: ISO_COLORS.coral,
    });
  }
  g.restore();
}

export function cutLine(
  g: CanvasRenderingContext2D,
  pts: Vec2[],
  a: number,
  color: string = ISO_COLORS.ink
): void {
  const prog = clamp(a);
  if (prog <= 0.01 || pts.length < 2) return;
  let totalL = 0;
  const segL: number[] = [];
  for (let i = 1; i < pts.length; i++) {
    const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    segL.push(d);
    totalL += d;
  }
  let rem = totalL * prog;
  g.save();
  g.strokeStyle = color;
  g.lineWidth = 2.6;
  g.setLineDash([10, 7]);
  g.beginPath();
  g.moveTo(pts[0][0], pts[0][1]);
  let hx = pts[0][0];
  let hy = pts[0][1];
  for (let i = 1; i < pts.length && rem > 0; i++) {
    const f = Math.min(1, rem / Math.max(1e-6, segL[i - 1]));
    hx = lerp(pts[i - 1][0], pts[i][0], f);
    hy = lerp(pts[i - 1][1], pts[i][1], f);
    g.lineTo(hx, hy);
    rem -= segL[i - 1];
  }
  g.stroke();
  g.setLineDash([]);
  if (prog < 0.99) {
    g.beginPath();
    g.arc(hx, hy, 5.5, 0, TAU);
    g.fillStyle = color;
    g.fill();
  }
  g.restore();
}

export function hatchSection(
  g: CanvasRenderingContext2D,
  pts: Vec2[],
  a = 1
): void {
  if (a <= 0.01 || pts.length < 3) return;
  g.save();
  g.globalAlpha = clamp(a);
  g.beginPath();
  pts.forEach((p, i) => (i === 0 ? g.moveTo(p[0], p[1]) : g.lineTo(p[0], p[1])));
  g.closePath();
  g.fillStyle = ISO_COLORS.cardPaper;
  g.fill();
  g.clip();

  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const x0 = Math.min(...xs);
  const x1 = Math.max(...xs);
  const y0 = Math.min(...ys);
  const y1 = Math.max(...ys);
  g.strokeStyle = "rgba(28, 35, 43, 0.55)";
  g.lineWidth = 1.4;
  g.beginPath();
  for (let s = x0 - (y1 - y0); s < x1; s += 7) {
    g.moveTo(s, y1);
    g.lineTo(s + (y1 - y0), y0);
  }
  g.stroke();
  g.restore();

  g.save();
  g.globalAlpha = clamp(a);
  g.beginPath();
  pts.forEach((p, i) => (i === 0 ? g.moveTo(p[0], p[1]) : g.lineTo(p[0], p[1])));
  g.closePath();
  g.strokeStyle = ISO_COLORS.ink;
  g.lineWidth = 2;
  g.stroke();
  g.restore();
}

/** Isotype repeated 3-tone mini isometric cubes or person dots */
export function isoIconGrid(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  count: number,
  litCount: number,
  cols: number,
  gap: number,
  litColor: TriPalette,
  dimColor: TriPalette,
  dir: 1 | -1 = 1
): void {
  const size = gap * 0.34;
  for (let i = 0; i < count; i++) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const px = x + (dir > 0 ? col * gap : -(cols - 1 - col) * gap) + size;
    const py = y + row * (gap * 0.92) + size;
    const isLit = i < Math.floor(litCount);
    const pop = i === Math.floor(litCount) ? back(litCount - Math.floor(litCount), 1.6) : 1;
    const pal = isLit ? litColor : dimColor;
    const r = size * clamp(pop, 0.1, 1.15);

    // Draw mini 3-tone isometric cube
    const dx = r * C30;
    const dy = r * S30;
    g.save();
    // Top
    g.beginPath();
    g.moveTo(px, py - r);
    g.lineTo(px + dx, py - dy);
    g.lineTo(px, py);
    g.lineTo(px - dx, py - dy);
    g.closePath();
    g.fillStyle = pal[0];
    g.fill();
    // Left
    g.beginPath();
    g.moveTo(px - dx, py - dy);
    g.lineTo(px, py);
    g.lineTo(px, py + r);
    g.lineTo(px - dx, py + dy);
    g.closePath();
    g.fillStyle = pal[1];
    g.fill();
    // Right
    g.beginPath();
    g.moveTo(px + dx, py - dy);
    g.lineTo(px, py);
    g.lineTo(px, py + r);
    g.lineTo(px + dx, py + dy);
    g.closePath();
    g.fillStyle = pal[2];
    g.fill();
    g.restore();
  }
}
