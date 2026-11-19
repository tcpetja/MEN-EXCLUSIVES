/**
 * The suit, cut in code.
 *
 * The jacket is described the way a cutter describes it: a body block
 * (elliptical sections stacked from hem to neck), a front edge, a lapel roll
 * line from the break point to the neck, and pieces laid on top of the body
 * (lapels, collar, pocket flaps). Front-view measurements are in metres, with
 * y = 0 at the hem and +x at the wearer's left (the viewer's right).
 */
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { ButtonsId, LapelId, Neckwear } from "./config";

/* ------------------------------------------------------------------ */
/* Interpolation                                                       */
/* ------------------------------------------------------------------ */

/** Monotone cubic interpolation, so the block never overshoots its keys. */
function pchip(xs: number[], ys: number[]) {
  const n = xs.length;
  const h: number[] = [];
  const d: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    h[i] = xs[i + 1] - xs[i];
    d[i] = (ys[i + 1] - ys[i]) / h[i];
  }
  const m: number[] = new Array(n).fill(0);
  m[0] = d[0];
  m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) {
    if (d[i - 1] * d[i] <= 0) m[i] = 0;
    else {
      const w1 = 2 * h[i] + h[i - 1];
      const w2 = h[i] + 2 * h[i - 1];
      m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]);
    }
  }
  return (x: number) => {
    if (x <= xs[0]) return ys[0];
    if (x >= xs[n - 1]) return ys[n - 1];
    let i = 0;
    while (x > xs[i + 1]) i++;
    const t = (x - xs[i]) / h[i];
    const t2 = t * t;
    const t3 = t2 * t;
    return (
      (2 * t3 - 3 * t2 + 1) * ys[i] +
      (t3 - 2 * t2 + t) * h[i] * m[i] +
      (-2 * t3 + 3 * t2) * ys[i + 1] +
      (t3 - t2) * h[i] * m[i + 1]
    );
  };
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const smoothstep = (e0: number, e1: number, x: number) => {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
};
const sgnpow = (v: number, e: number) => Math.sign(v) * Math.pow(Math.abs(v), e);

/* ------------------------------------------------------------------ */
/* The body block                                                      */
/* ------------------------------------------------------------------ */

// y, half-width, front depth, back depth, squareness of the section
const BLOCK: [number, number, number, number, number][] = [
  [-0.08, 0.196, 0.124, 0.12, 2.5],
  [0.0, 0.2, 0.128, 0.124, 2.5], // hem
  [0.14, 0.193, 0.127, 0.121, 2.5], // seat
  [0.31, 0.169, 0.118, 0.106, 2.4], // waist
  [0.42, 0.173, 0.133, 0.115, 2.5],
  [0.5, 0.179, 0.143, 0.121, 2.6], // chest, at the underarm
  [0.6, 0.199, 0.137, 0.125, 2.5],
  [0.665, 0.233, 0.115, 0.115, 2.3], // shoulder point
  [0.698, 0.192, 0.093, 0.1, 2.2],
  [0.722, 0.132, 0.078, 0.086, 2.1],
  [0.738, 0.083, 0.068, 0.075, 2.0], // neck base
  [0.76, 0.063, 0.062, 0.067, 2.0],
  [0.82, 0.06, 0.06, 0.064, 2.0],
];

const blockY = BLOCK.map((k) => k[0]);
const halfWidth = pchip(blockY, BLOCK.map((k) => k[1]));
const frontDepth = pchip(blockY, BLOCK.map((k) => k[2]));
const backDepth = pchip(blockY, BLOCK.map((k) => k[3]));
const squareness = pchip(blockY, BLOCK.map((k) => k[4]));

export const HEM_Y = 0;
export const NECK_Y = 0.738;
const SHELL_TOP_Y = 0.745;
/** Where the lapel roll line meets the neck, in front view. */
const NECK_X = 0.058;
/** How far the lapping front stands proud of the front beneath it. */
const PROUD = 0.007;
/** Shirt and form sit this far inside the jacket. */
const INSET = -0.013;

function blockPoint(phi: number, y: number, out: THREE.Vector3) {
  const s = Math.sin(phi);
  const c = Math.cos(phi);
  const e = 2 / squareness(y);
  const depth = c >= 0 ? frontDepth(y) : backDepth(y);
  return out.set(halfWidth(y) * sgnpow(s, e), y, depth * sgnpow(c, e));
}

const _a = new THREE.Vector3();
const _b = new THREE.Vector3();
const _c = new THREE.Vector3();
const _d = new THREE.Vector3();

function blockNormal(phi: number, y: number, out: THREE.Vector3) {
  const eps = 2e-3;
  blockPoint(phi + eps, y, _a);
  blockPoint(phi - eps, y, _b);
  _a.sub(_b);
  blockPoint(phi, y + eps, _c);
  blockPoint(phi, y - eps, _d);
  _c.sub(_d);
  return out.crossVectors(_a, _c).normalize();
}

const _n = new THREE.Vector3();

const TAU = Math.PI * 2;

/** Angle from the centre front, folded into -PI..PI. */
function fromFront(phi: number) {
  const p = ((phi % TAU) + TAU) % TAU;
  return p > Math.PI ? p - TAU : p;
}

/**
 * How far the cloth stands off the block because it hangs rather than clings:
 * soft folds gathering in the skirt at the sides and back, and the slight
 * unevenness of pressed cloth everywhere. The fronts stay clean.
 */
function drape(phi: number, y: number) {
  const side = smoothstep(0.55, 1.15, Math.abs(fromFront(phi)));
  const skirt = smoothstep(0.36, 0.02, y);
  const folds = Math.sin(phi * 7 + 1.4 * Math.sin(y * 11)) * 0.0036 + Math.sin(phi * 12 + 2.1) * 0.0011;
  const pressed = Math.sin(phi * 5 + y * 23) * Math.sin(y * 31 - phi * 3) * 0.0005;
  return side * skirt * folds + pressed;
}

/** A point on the body, pushed `off` metres along the surface normal. */
function surface(phi: number, y: number, off: number, out: THREE.Vector3) {
  blockPoint(phi, y, out);
  blockNormal(phi, y, _n);
  out.addScaledVector(_n, off + drape(phi, y));
  return out;
}

/** Angle around the body for a front-view x at height y. */
function phiFromX(x: number, y: number) {
  const r = clamp(x / halfWidth(y), -1, 1);
  return Math.asin(clamp(sgnpow(r, squareness(y) / 2), -1, 1));
}

/* ------------------------------------------------------------------ */
/* Front specification per button configuration                        */
/* ------------------------------------------------------------------ */

interface FrontSpec {
  /** Height where the lapel begins to roll. */
  breakY: number;
  /** Front-view x of the lapping edge at the break (negative: past centre). */
  edgeX: number;
  /** Lowest fastening button; below this the fronts cut away. */
  lowestY: number;
  /** How far the fronts open at the hem. */
  cutaway: number;
  buttons: { x: number; y: number }[];
}

const FRONTS: Record<ButtonsId, FrontSpec> = {
  one: {
    breakY: 0.372,
    edgeX: -0.015,
    lowestY: 0.372,
    cutaway: 0.06,
    buttons: [{ x: 0.004, y: 0.372 }],
  },
  two: {
    breakY: 0.405,
    edgeX: -0.015,
    lowestY: 0.298,
    cutaway: 0.055,
    buttons: [
      { x: 0.004, y: 0.405 },
      { x: 0.004, y: 0.298 },
    ],
  },
  three: {
    breakY: 0.478,
    edgeX: -0.015,
    lowestY: 0.282,
    cutaway: 0.05,
    buttons: [
      { x: 0.004, y: 0.478 },
      { x: 0.004, y: 0.38 },
      { x: 0.004, y: 0.282 },
    ],
  },
  double: {
    breakY: 0.392,
    edgeX: -0.084,
    lowestY: 0.292,
    cutaway: 0.004,
    buttons: [
      { x: -0.094, y: 0.492 },
      { x: 0.094, y: 0.492 },
      { x: -0.066, y: 0.392 },
      { x: 0.066, y: 0.392 },
      { x: -0.066, y: 0.292 },
      { x: 0.066, y: 0.292 },
    ],
  },
};

/** Front-view x of the lapping (wearer's left) front edge at height y. */
function edgeX(spec: FrontSpec, y: number) {
  if (y >= spec.breakY) {
    const t = (y - spec.breakY) / (NECK_Y - spec.breakY);
    return lerp(spec.edgeX, NECK_X, t);
  }
  if (y >= spec.lowestY) return spec.edgeX;
  const t = (spec.lowestY - y) / (spec.lowestY - HEM_Y);
  return spec.edgeX + spec.cutaway * Math.pow(t, 1.7);
}

/** Offset of the lapping front at angle phi (it stands proud near its edge). */
function proudAt(spec: FrontSpec, phi: number, y: number) {
  const phi0 = phiFromX(edgeX(spec, y), y);
  if (phi < phi0 - 1e-4 || phi > Math.PI) return 0;
  const overlap = Math.max(0, -phi0);
  return PROUD * (1 - smoothstep(overlap + 0.08, overlap + 0.55, phi));
}

/* ------------------------------------------------------------------ */
/* Mesh helpers                                                        */
/* ------------------------------------------------------------------ */

const UV_RADIUS = 0.16;

interface GridVertex {
  p: THREE.Vector3;
  u: number;
  v: number;
  /** Painted shade, 0..1: darkens cloth where another layer hangs over it. */
  c: number;
}

/** Build an indexed grid; `fn` fills position and uv for each (column,row). */
function grid(
  cols: number,
  rows: number,
  fn: (i: number, j: number, out: GridVertex) => void,
  flip = false,
  /** First and last columns coincide (a tube): weld their normals. */
  closed = false,
) {
  const positions = new Float32Array(cols * rows * 3);
  const uvs = new Float32Array(cols * rows * 2);
  const colors = new Float32Array(cols * rows * 3);
  const vert: GridVertex = { p: new THREE.Vector3(), u: 0, v: 0, c: 1 };
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      vert.c = 1;
      fn(i, j, vert);
      const k = j * cols + i;
      colors[k * 3] = colors[k * 3 + 1] = colors[k * 3 + 2] = vert.c;
      positions[k * 3] = vert.p.x;
      positions[k * 3 + 1] = vert.p.y;
      positions[k * 3 + 2] = vert.p.z;
      uvs[k * 2] = vert.u;
      uvs[k * 2 + 1] = vert.v;
    }
  }
  const index: number[] = [];
  for (let j = 0; j < rows - 1; j++) {
    for (let i = 0; i < cols - 1; i++) {
      const a = j * cols + i;
      const b = a + 1;
      const c = a + cols;
      const d = c + 1;
      if (flip) index.push(a, c, b, b, c, d);
      else index.push(a, b, c, b, d, c);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  g.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  if (closed) {
    const normal = g.getAttribute("normal") as THREE.BufferAttribute;
    for (let j = 0; j < rows; j++) {
      const a = j * cols;
      const b = a + cols - 1;
      _a.fromBufferAttribute(normal, a).add(_b.fromBufferAttribute(normal, b)).normalize();
      normal.setXYZ(a, _a.x, _a.y, _a.z);
      normal.setXYZ(b, _a.x, _a.y, _a.z);
    }
  }
  return g;
}

type PY = { phi: number; y: number };
type XY = [number, number];

const toPY = ([x, y]: XY): PY => ({ phi: phiFromX(x, y), y });

function lineXY(a: XY, b: XY, n: number): XY[] {
  const out: XY[] = [];
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    out.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t)]);
  }
  return out;
}

function bezierXY(a: XY, c: XY, b: XY, n: number, t0 = 0, t1 = 1): XY[] {
  const out: XY[] = [];
  for (let i = 0; i < n; i++) {
    const t = lerp(t0, t1, i / (n - 1));
    const u = 1 - t;
    out.push([
      u * u * a[0] + 2 * u * t * c[0] + t * t * b[0],
      u * u * a[1] + 2 * u * t * c[1] + t * t * b[1],
    ]);
  }
  return out;
}

/** Catmull-Rom through control points in (phi, y). */
function splinePY(points: PY[], perSegment: number): PY[] {
  const out: PY[] = [];
  const get = (i: number) => points[clamp(i, 0, points.length - 1)];
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = get(i - 1);
    const p1 = get(i);
    const p2 = get(i + 1);
    const p3 = get(i + 2);
    const last = i === points.length - 2;
    for (let k = 0; k < perSegment + (last ? 1 : 0); k++) {
      const t = k / perSegment;
      const t2 = t * t;
      const t3 = t2 * t;
      const f = (a: number, b: number, c: number, d: number) =>
        0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      out.push({ phi: f(p0.phi, p1.phi, p2.phi, p3.phi), y: f(p0.y, p1.y, p2.y, p3.y) });
    }
  }
  return out;
}

interface StripOptions {
  across: number;
  /** Offset from the body at rung position s (0 inner → 1 outer), sample k. */
  off: (phi: number, y: number, s: number, k: number) => number;
  /** Add a turned-under row beyond the inner edge (the roll of a lapel). */
  rollInner?: number;
  /** Turn the outer edge under in a rounded fold, so it has the thickness of cloth. */
  turnOuter?: boolean;
  /** Radius of that fold, metres (half the edge's thickness). */
  edgeR?: number;
  /** Sink a line of stitching just inside the outer edge. */
  stitch?: boolean;
  flip?: boolean;
}

/** Where the rungs of a strip sit across its width; a stitched edge gets a tight group. */
function acrossStops(across: number, stitch: boolean) {
  if (!stitch || across < 6) return Array.from({ length: across + 1 }, (_, i) => i / across);
  const plain = across - 4;
  return [...Array.from({ length: plain + 1 }, (_, i) => (i / plain) * 0.84), 0.875, 0.905, 0.935, 1];
}

/**
 * A rounded fold at a cloth edge, from the top surface round the nose to the
 * underside: [inset from the edge, drop below the top surface, shade], with
 * inset and drop in edge radii.
 */
const EDGE_FOLD: [number, number, number][] = [
  [0.29, 0.29, 0.95],
  [0, 1, 0.84],
  [0.29, 1.71, 0.66],
  [1, 2, 0.55],
];

/** A piece of cloth laid on the body between two edges. */
function strip(inner: PY[], outer: PY[], o: StripOptions) {
  const n = inner.length;
  const extraIn = o.rollInner ? 1 : 0;
  const extraOut = o.turnOuter ? EDGE_FOLD.length : 0;
  const cols = o.across + 1 + extraIn + extraOut;
  const stitched = Boolean(o.stitch) && o.across >= 6;
  const stops = acrossStops(o.across, stitched);
  const r = o.edgeR ?? 0.0015;
  return grid(
    cols,
    n,
    (i, k, vert) => {
      const a = inner[k];
      const b = outer[k];
      // the piece's width here, to turn an edge radius into a fraction of it
      const width = Math.max(0.004, Math.hypot((b.phi - a.phi) * halfWidth((a.y + b.y) / 2), b.y - a.y));
      const main = i - extraIn;
      let s: number;
      let drop = 0;
      let shade = 1;
      if (extraIn && i === 0) {
        s = -(o.rollInner ?? 0);
        drop = 0.0075;
      } else if (main > o.across) {
        const [inset, d, sh] = EDGE_FOLD[main - o.across - 1];
        s = 1 - (inset * r) / width;
        drop = d * r;
        shade = sh;
      } else {
        s = stops[main];
        // the top surface stops one radius short of the edge, where the fold begins
        if (extraOut && main === o.across) s = 1 - r / width;
        // the stitch line sits one stop in from the last three
        if (stitched && main === o.across - 2) {
          drop = 0.00045;
          shade = 0.86;
        }
      }
      const phi = lerp(a.phi, b.phi, s);
      const y = lerp(a.y, b.y, s);
      surface(phi, y, o.off(phi, y, clamp(s, 0, 1), k) - drop, vert.p);
      vert.u = (phi * UV_RADIUS) / TILE;
      vert.v = y / TILE;
      vert.c = shade;
    },
    o.flip,
  );
}

/** Texture tile size in metres; fabrics.ts draws one tile at this scale. */
export const TILE = 0.032;

function mirrorPY(points: PY[]): PY[] {
  return points.map((p) => ({ phi: -p.phi, y: p.y }));
}

/* ------------------------------------------------------------------ */
/* The armhole                                                         */
/* ------------------------------------------------------------------ */

/**
 * The armhole on the wearer’s left: a teardrop-shaped loop on the side of the
 * body, narrow toward the top. Its top is the shoulder point, its bottom the
 * underarm. Centre height and half-height; centre depth and half-depths
 * toward the front and the back.
 */
const ARMHOLE = { yc: 0.573, ry: 0.092, zc: -0.006, front: 0.054, back: 0.064 };
/** How much narrower the armhole is toward the shoulder point than toward the underarm. */
const ARMHOLE_TAPER = 0.2;

/** The angle round the body (wearer's left) of the point at height y and depth z. */
function phiAtDepth(y: number, z: number) {
  const e = 2 / squareness(y);
  const depth = z >= 0 ? frontDepth(y) : backDepth(y);
  return Math.acos(clamp(sgnpow(clamp(z / depth, -1, 1), 1 / e), -1, 1));
}

/**
 * A point of the armhole seam. `theta` runs round it in the sleeve's own
 * frame: 0 at the shoulder point, PI/2 at the front, PI at the underarm,
 * -PI/2 at the back.
 */
function armholePY(theta: number): PY {
  const { yc, ry, zc, front, back } = ARMHOLE;
  const c = Math.cos(theta);
  const sn = Math.sin(theta);
  const y = yc + ry * c;
  const z = zc + (sn >= 0 ? front : back) * sn * (1 - ARMHOLE_TAPER * c);
  return { phi: phiAtDepth(y, z), y };
}

/* ------------------------------------------------------------------ */
/* Jacket body                                                         */
/* ------------------------------------------------------------------ */

/** Front-view x of the front darts. */
const DART_X = 0.088;
/** Where the side seam (and above the armhole, the shoulder seam) runs. */
const seamSidePhi = (y: number) => lerp(1.74, 1.6, smoothstep(0.6, 0.7, y));
/** How deep each seam sinks, by height. */
const SEAM_DEPTH = {
  dart: (y: number) => 0.0009 * smoothstep(0.215, 0.27, y) * (1 - smoothstep(0.4, 0.49, y)),
  // the side seam runs up to the underarm; from the shoulder point it is the shoulder seam
  side: (y: number) => 0.0011 * (1 - smoothstep(0.46, 0.5, y)) + 0.001 * smoothstep(0.664, 0.674, y),
  back: (y: number) => 0.0011 + 0.0007 * smoothstep(0.2, 0.02, y),
};
/** Columns in each panel: front, side front, back, back, side front, front. */
const SHELL_PANELS = [22, 26, 40, 40, 26, 22];

/** Radius of the turned front edges and hem: half the thickness of cloth, canvas and facing. */
const EDGE_R = 0.0021;
/**
 * A turned front edge, across it: from the facing on the inside, round the
 * nose, onto the outside with a line of pick stitching 6 mm in.
 * [inset from the edge (m), offset (m), shade]
 */
const TURNED_EDGE: [number, number, number][] = [
  [0.008, -2 * EDGE_R - 0.0004, 0.42],
  [EDGE_R, -2 * EDGE_R, 0.5],
  [0.29 * EDGE_R, -1.71 * EDGE_R, 0.66],
  [0, -EDGE_R, 0.82],
  [0.29 * EDGE_R, -0.29 * EDGE_R, 0.95],
  [EDGE_R, 0, 1],
  [0.0048, 0, 1],
  [0.006, -0.00035, 0.86],
  [0.0072, 0, 1],
];
/** The hem, from the turn-up inside the jacket round the nose: [rise (m), offset (m), shade]. */
const TURNED_HEM: [number, number, number][] = [
  [0.035, -2 * EDGE_R - 0.0005, 0.36],
  [EDGE_R, -2 * EDGE_R, 0.46],
  [0.29 * EDGE_R, -1.71 * EDGE_R, 0.6],
  [0, -EDGE_R, 0.76],
  [0.29 * EDGE_R, -0.29 * EDGE_R, 0.93],
];
/**
 * A pressed-open seam, across it: a fine valley where the stitches pull the
 * cloth in, and a low ridge either side over the pressed-open allowances.
 * [offset (m), dip weight, ridge weight, shade]
 */
const PRESSED_SEAM: [number, number, number, number][] = [
  [-0.0025, 0, 1, 1],
  [-0.0008, 0.35, 0, 0.93],
  [0, 1, 0, 0.8],
  [0.0008, 0.35, 0, 0.93],
  [0.0025, 0, 1, 1],
];
/** How far either side of a seam the cloth is disturbed by it. */
const SEAM_CLEAR = 0.006;
/** Height of the allowance ridges, as a share of the seam's depth. */
const RIDGE = 0.22;

/** Metres of surface per radian of phi, at this point of the body. */
function phiSpeed(phi: number, y: number) {
  blockPoint(phi + 1e-3, y, _a);
  blockPoint(phi - 1e-3, y, _b);
  return Math.max(0.02, _a.distanceTo(_b) / 2e-3);
}

interface ShellRow {
  phi: Float32Array;
  off: Float32Array;
  shade: Float32Array;
}

/**
 * One row of the jacket body, front edge to front edge. Each seam is a group
 * of columns of its own, so it can be pressed into a real seam instead of
 * being drawn on; each front edge is a group that turns the cloth under.
 */
function shellRow(spec: FrontSpec, y: number, row: ShellRow) {
  const edge = phiFromX(edgeX(spec, y), y);
  const dart = Math.max(edge + 0.09, phiFromX(DART_X, y));
  const side = Math.max(dart + 0.09, seamSidePhi(y));
  const seams = [dart, side, Math.PI, TAU - side, TAU - dart];
  const depth = [SEAM_DEPTH.dart(y), SEAM_DEPTH.side(y), SEAM_DEPTH.back(y), SEAM_DEPTH.side(y), SEAM_DEPTH.dart(y)];
  const right = TAU - edge;
  const vLeft = phiSpeed(edge, y);
  const vRight = phiSpeed(right, y);
  const flat = TURNED_EDGE[TURNED_EDGE.length - 1][0];
  let k = 0;
  const push = (phi: number, off: number, shade: number) => {
    if (row.phi.length > k) {
      row.phi[k] = phi;
      row.off[k] = off;
      row.shade[k] = shade;
    }
    k++;
  };

  for (const [inset, off, shade] of TURNED_EDGE) push(edge + inset / vLeft, off, shade);
  const starts = [edge + flat / vLeft, ...seams.map((p) => p + SEAM_CLEAR / phiSpeed(p, y))];
  const ends = [...seams.map((p) => p - SEAM_CLEAR / phiSpeed(p, y)), right - flat / vRight];
  for (let p = 0; p < SHELL_PANELS.length; p++) {
    const n = SHELL_PANELS[p];
    const first = p === 0 ? 1 : 0;
    const last = p === SHELL_PANELS.length - 1 ? n - 1 : n;
    for (let i = first; i <= last; i++) push(lerp(starts[p], ends[p], i / n), 0, 1);
    if (p < seams.length) {
      const v = phiSpeed(seams[p], y);
      const d = depth[p];
      const strength = Math.min(1, d / 0.001);
      for (const [o, dip, ridge, shade] of PRESSED_SEAM) {
        push(seams[p] + o / v, -dip * d + ridge * RIDGE * d, 1 - (1 - shade) * strength);
      }
    }
  }
  for (let e = TURNED_EDGE.length - 1; e >= 0; e--) {
    const [inset, off, shade] = TURNED_EDGE[e];
    push(right - inset / vRight, off, shade);
  }
  return k;
}

const SHELL_COLS = shellRow(
  { breakY: 0.4, edgeX: -0.015, lowestY: 0.3, cutaway: 0.05, buttons: [] },
  0.3,
  { phi: new Float32Array(0), off: new Float32Array(0), shade: new Float32Array(0) },
);

/** Shade painted into the body below the underarm, where the sleeves hang beside it. */
function underArm(phi: number, y: number) {
  const fromSide = (Math.abs(fromFront(phi)) - 1.62) / 0.5;
  return Math.exp(-fromSide * fromSide) * smoothstep(0.04, 0.14, y) * (1 - smoothstep(0.44, 0.5, y));
}

/** Soft shade on the body just outside the armhole seam, where the sleeve head overhangs it. */
function armholeShade(phi: number, y: number) {
  const f = Math.abs(fromFront(phi));
  if (f < 0.6 || f > 2.6) return 1;
  blockPoint(phi, y, _c);
  const { yc, ry, zc, front, back } = ARMHOLE;
  const dz = (_c.z - zc) / (_c.z >= zc ? front : back);
  const rho = Math.hypot((y - yc) / ry, dz);
  return rho < 1 ? 1 : 0.8 + 0.2 * smoothstep(1, 1.35, rho);
}

function buildShell(spec: FrontSpec) {
  const rows = 132;
  const hemRows = TURNED_HEM.length;
  const row: ShellRow = {
    phi: new Float32Array(SHELL_COLS),
    off: new Float32Array(SHELL_COLS),
    shade: new Float32Array(SHELL_COLS),
  };
  return grid(SHELL_COLS, hemRows + rows, (i, j, vert) => {
    const hem = j < hemRows ? TURNED_HEM[j] : null;
    const y = hem ? HEM_Y + hem[0] : lerp(HEM_Y + EDGE_R, SHELL_TOP_Y, (j - hemRows) / (rows - 1));
    if (i === 0) shellRow(spec, y, row);
    const phi = row.phi[i];
    const colOff = row.off[i];
    const rowOff = hem ? hem[1] : 0;
    // where the turned hem meets a turned front edge, the deeper turn wins
    const turn = colOff < 0 && rowOff < 0 ? Math.min(colOff, rowOff) : colOff + rowOff;
    surface(phi, y, proudAt(spec, phi, y) + turn, vert.p);
    vert.u = (phi * UV_RADIUS) / TILE;
    vert.v = y / TILE;
    vert.c = row.shade[i] * (hem ? hem[2] : 1) * (1 - 0.55 * underArm(phi, y)) * armholeShade(phi, y);
  });
}

/* ------------------------------------------------------------------ */
/* Lapels and collar                                                   */
/* ------------------------------------------------------------------ */

interface LapelPlan {
  inner: XY[];
  outer: XY[];
  /** Collar end, for notch and peak: gorge end C, collar point K and lapel tip T. */
  gorge?: { G: XY; C: XY; K: XY; T: XY };
  /** Shawl: where the lapel's outer edge reaches the neck. */
  outerNeck?: XY;
}

function planLapel(style: LapelId, spec: FrontSpec): LapelPlan {
  const B: XY = [spec.edgeX, spec.breakY];
  const N: XY = [NECK_X, NECK_Y];
  const fold = (y: number): XY => [edgeX(spec, y), y];
  const len = Math.hypot(N[0] - B[0], N[1] - B[1]);
  // unit vector across the lapel, pointing away from the opening
  const across: XY = [(N[1] - B[1]) / len, -(N[0] - B[0]) / len];
  const double = spec.edgeX < -0.05;

  if (style === "shawl") {
    const n = 44;
    const inner = lineXY(B, N, n);
    const neckWidth = 0.04;
    const belly = double ? 0.04 : 0.03;
    const outer = inner.map(([x, y], i): XY => {
      const t = i / (n - 1);
      const w = neckWidth * smoothstep(0, 1, t) + belly * Math.pow(Math.sin(Math.PI * t), 1.2);
      return [x + across[0] * w, y + across[1] * w];
    });
    return { inner, outer, outerNeck: outer[n - 1] };
  }

  const peak = style === "peak";
  const G = fold(peak ? 0.672 : 0.666);
  const C: XY = peak ? [G[0] + 0.05, G[1] - 0.016] : [G[0] + 0.05, G[1] - 0.02];
  const T: XY = peak
    ? [C[0] + (double ? 0.046 : 0.04), C[1] + (double ? 0.044 : 0.038)]
    : [C[0] + 0.034, C[1] - 0.013];
  const K: XY = peak
    ? [lerp(C[0], T[0], 0.6) - 0.002, lerp(C[1], T[1], 0.6) + 0.004]
    : [C[0] + 0.02, C[1] + 0.03];

  const mid: XY = [(B[0] + T[0]) / 2, (B[1] + T[1]) / 2];
  const belly = (peak ? 0.03 : 0.014) + (double ? 0.012 : 0);
  const ctrl: XY = [mid[0] + across[0] * belly, mid[1] + across[1] * belly - (peak ? 0.03 : 0)];

  const n1 = 40;
  const n2 = 9;
  const split = 0.9;
  const inner = [...lineXY(B, G, n1), ...lineXY(G, C, n2).slice(1)];
  const outer = [...bezierXY(B, ctrl, T, n1, 0, split), ...bezierXY(B, ctrl, T, n2, split, 1).slice(1)];
  return { inner, outer, gorge: { G, C, K, T } };
}

function buildLapels(style: LapelId, spec: FrontSpec) {
  const plan = planLapel(style, spec);
  const inner = plan.inner.map(toPY);
  const outer = plan.outer.map(toPY);
  const n = inner.length;

  const lapping = strip(inner, outer, {
    across: 14,
    rollInner: 0.1,
    turnOuter: true,
    stitch: true,
    off: (phi, y, s, k) => {
      // the roll fades in from the break point so the lapel grows out of the front
      const grow = smoothstep(0, 0.12, k / (n - 1));
      return proudAt(spec, phi, y) + grow * lerp(0.0075, 0.0035, Math.sqrt(s)) + 0.0006;
    },
  });
  const under = strip(mirrorPY(inner), mirrorPY(outer), {
    across: 14,
    rollInner: 0.1,
    turnOuter: true,
    stitch: true,
    flip: true,
    off: (_phi, _y, s, k) => {
      const grow = smoothstep(0, 0.12, k / (n - 1));
      return grow * lerp(0.0048, 0.0028, Math.sqrt(s)) + 0.0004;
    },
  });
  return { geometry: mergeGeometries([lapping, under])!, plan };
}

/**
 * The buttonhole worked into the wearer's-left lapel: a 22 mm slit of thread,
 * parallel to the gorge and a few centimetres below it.
 */
function buildLapelButtonhole(plan: LapelPlan, spec: FrontSpec) {
  if (!plan.gorge) return null;
  const { G, T } = plan.gorge;
  const len = Math.hypot(T[0] - G[0], T[1] - G[1]);
  const dir: XY = [(T[0] - G[0]) / len, (T[1] - G[1]) / len];
  const across: XY = [-dir[1], dir[0]];
  const centre: XY = [lerp(G[0], T[0], 0.6), lerp(G[1], T[1], 0.6) - 0.037];
  const half = 0.011;
  const w = 0.0014;
  const edge = (sign: number) =>
    lineXY(
      [centre[0] - dir[0] * half + across[0] * w * sign, centre[1] - dir[1] * half + across[1] * w * sign],
      [centre[0] + dir[0] * half + across[0] * w * sign, centre[1] + dir[1] * half + across[1] * w * sign],
      7,
    ).map(toPY);
  return strip(edge(1), edge(-1), {
    across: 1,
    off: (phi, y) => proudAt(spec, phi, y) + 0.0066,
  });
}

function buildCollar(plan: LapelPlan, spec: FrontSpec) {
  const S: PY = { phi: 1.05, y: 0.7225 };
  const N = toPY([NECK_X, NECK_Y]);
  let innerHalf: PY[];
  let outerHalf: PY[];
  let seam = 0; // samples that lie along the gorge seam

  if (plan.gorge) {
    const G = toPY(plan.gorge.G);
    const C = toPY(plan.gorge.C);
    const K = toPY(plan.gorge.K);
    const K1: PY = { phi: lerp(K.phi, S.phi, 0.5), y: lerp(K.y, S.y, 0.4) };
    seam = 5;
    const lead = (a: PY, b: PY) =>
      Array.from({ length: seam }, (_, i) => ({
        phi: lerp(a.phi, b.phi, i / seam),
        y: lerp(a.y, b.y, i / seam),
      }));
    innerHalf = [
      ...lead(C, G),
      ...splinePY([G, N, { phi: 1.62, y: 0.757 }, { phi: 2.4, y: 0.768 }, { phi: Math.PI, y: 0.772 }], 10),
    ];
    outerHalf = [
      ...lead(K, K1),
      ...splinePY([K1, S, { phi: 1.72, y: 0.7265 }, { phi: 2.5, y: 0.7325 }, { phi: Math.PI, y: 0.736 }], 10),
    ];
  } else {
    const O = toPY(plan.outerNeck!);
    innerHalf = splinePY([N, { phi: 1.62, y: 0.757 }, { phi: 2.4, y: 0.768 }, { phi: Math.PI, y: 0.772 }], 10);
    outerHalf = splinePY([O, { phi: 1.72, y: 0.7265 }, { phi: 2.5, y: 0.7325 }, { phi: Math.PI, y: 0.736 }], 10);
  }

  // one continuous band: wearer's left, round the back, wearer's right
  const wrap = (half: PY[]) => [
    ...half,
    ...half
      .slice(0, -1)
      .reverse()
      .map((p) => ({ phi: Math.PI * 2 - p.phi, y: p.y })),
  ];
  const inner = wrap(innerHalf);
  const outer = wrap(outerHalf);
  const half = innerHalf.length - 1;

  return strip(inner, outer, {
    across: 10,
    turnOuter: true,
    stitch: true,
    rollInner: plan.gorge ? undefined : 0.12,
    off: (phi, y, s, k) => {
      const fromEnd = Math.min(k, 2 * half - k); // 0 at either front end
      const stand = smoothstep(seam, seam + 12, fromEnd); // collar stands up behind the neck
      const lapping = phi < Math.PI ? proudAt(spec, phi, y) : 0;
      const innerLift = lerp(phi < Math.PI ? 0.0075 : 0.0048, 0.0015, stand);
      return lapping + lerp(innerLift, 0.0042, Math.pow(s, 0.8));
    },
  });
}

/* ------------------------------------------------------------------ */
/* Pockets                                                             */
/* ------------------------------------------------------------------ */

function buildPockets(spec: FrontSpec, jetted: boolean) {
  const parts: THREE.BufferGeometry[] = [];
  const height = jetted ? 0.011 : 0.052;
  for (const side of [1, -1] as const) {
    const top = lineXY([0.074, 0.212], [0.176, 0.206], 16).map(toPY);
    const bottom = lineXY([0.076, 0.212 - height], [0.178, 0.206 - height], 16).map(toPY);
    const inner = side === 1 ? top : mirrorPY(top);
    const outer = side === 1 ? bottom : mirrorPY(bottom);
    parts.push(
      strip(inner, outer, {
        across: jetted ? 2 : 8,
        turnOuter: true,
        edgeR: jetted ? 0.0009 : 0.0013,
        stitch: true,
        flip: side === -1,
        off: (phi, y, s) => (side === 1 ? proudAt(spec, phi, y) : 0) + lerp(0.0022, 0.0046, s),
      }),
    );
  }
  // breast welt on the wearer's left chest
  const weltTop = lineXY([0.072, 0.578], [0.157, 0.59], 12).map(toPY);
  const weltBottom = lineXY([0.073, 0.556], [0.158, 0.568], 12).map(toPY);
  parts.push(
    strip(weltTop, weltBottom, {
      across: 3,
      turnOuter: true,
      edgeR: 0.001,
      off: (phi, y) => proudAt(spec, phi, y) + 0.0026,
    }),
  );
  return mergeGeometries(parts)!;
}

function buildPocketSquare(spec: FrontSpec) {
  // a soft two-point fold standing 14 mm above the breast welt
  const n = 21;
  const base = lineXY([0.082, 0.5785], [0.148, 0.588], n).map(toPY);
  const top = lineXY([0.08, 0.5785], [0.15, 0.588], n).map(([x, y], i): XY => {
    const t = i / (n - 1);
    const peaks = 0.006 + 0.011 * Math.pow(Math.abs(Math.sin(Math.PI * (t * 1.5 + 0.2))), 0.7);
    return [x, y + peaks];
  });
  return strip(top.map(toPY), base, {
    across: 3,
    off: (phi, y) => proudAt(spec, phi, y) + 0.0036,
  });
}

/* ------------------------------------------------------------------ */
/* Sleeves                                                             */
/* ------------------------------------------------------------------ */

/** The arm's axis, from just under the sleeve head to the wrist. */
const sleevePath = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(0.211, 0.585, -0.006),
    new THREE.Vector3(0.218, 0.43, -0.008),
    new THREE.Vector3(0.226, 0.27, 0.006),
    new THREE.Vector3(0.231, 0.066, 0.042),
  ],
  false,
  "centripetal",
);
const SLEEVE_LENGTH = sleevePath.getLength();
const sleeveRx = pchip([0, 0.3, 0.62, 1], [0.052, 0.05, 0.046, 0.042]);
const sleeveRz = pchip([0, 0.3, 0.62, 1], [0.066, 0.064, 0.06, 0.055]);

const _t = new THREE.Vector3();
const _u = new THREE.Vector3();
const _w = new THREE.Vector3();
const X_AXIS = new THREE.Vector3(1, 0, 0);

/**
 * The folds of a hanging sleeve, as a change in radius: long soft twists down
 * its length and a few tighter creases inside the bend of the elbow.
 */
function sleeveFolds(t: number, theta: number) {
  const hang = smoothstep(0.12, 0.3, t);
  const twist = Math.sin(2 * theta + 5.5 * t + 0.6) * 0.0034 + Math.sin(3 * theta - 3 * t + 2) * 0.0016;
  const bend = Math.exp(-Math.pow((t - 0.5) / 0.1, 2));
  const inside = Math.pow(Math.max(0, Math.cos(theta - 2.1)), 1.5);
  const creases = Math.sin(40 * t + 1.2 * Math.sin(theta)) * 0.0032 * bend * inside;
  return hang * twist + creases;
}

/**
 * A point on the wearer's-left sleeve below its head; mirror x for the right.
 * `sink` pulls the cloth in toward the arm (negative lifts it).
 */
function sleevePoint(t: number, theta: number, scale: number, out: THREE.Vector3, sink = 0) {
  const tt = clamp(t, 0, 1);
  sleevePath.getPoint(tt, out);
  sleevePath.getTangent(tt, _t);
  _u.copy(X_AXIS).addScaledVector(_t, -X_AXIS.dot(_t)).normalize();
  _w.crossVectors(_t, _u);
  const extra = sleeveFolds(tt, theta) - sink;
  out.addScaledVector(_u, Math.cos(theta) * (sleeveRx(tt) * scale + extra));
  out.addScaledVector(_w, Math.sin(theta) * (sleeveRz(tt) * scale + extra));
  if (t > 1) out.addScaledVector(_t, (t - 1) * SLEEVE_LENGTH);
  return out;
}

/** Where the sleeve head gives way to the hanging sleeve: high on the outside of the arm, low under it. */
const headEndT = (theta: number) => 0.035 + 0.115 * (1 - Math.cos(theta));

const _h0 = new THREE.Vector3();
const _h1 = new THREE.Vector3();
const _h2 = new THREE.Vector3();
const _h3 = new THREE.Vector3();
const _ht = new THREE.Vector3();
const _hd = new THREE.Vector3();

/**
 * A point on the sleeve head: a curve that starts on the armhole seam,
 * leaves the body along the line of the shoulder, rolls over the shoulder
 * point and turns down into the sleeve. `s` runs from 0 at the seam to 1
 * where the hanging sleeve begins. Returns the length of the curve.
 */
function sleeveHeadPoint(theta: number, s: number, out: THREE.Vector3) {
  const a = armholePY(theta);
  surface(a.phi, a.y, 0.0006, _h0);
  const tEnd = headEndT(theta);
  sleevePoint(tEnd, theta, 1, _h3);
  sleevePath.getTangent(tEnd, _ht);
  const c = Math.cos(theta);
  // out along the shoulder slope at the top, straight down under the arm
  _hd.set(0.6 + 0.4 * c, -(0.7 - 0.3 * c), 0.15 * Math.sin(theta)).normalize();
  // how far the head rolls out over the shoulder point before it turns down
  const roll = 0.006 + (0.012 * (1 + c)) / 2;
  const span = _h0.distanceTo(_h3);
  _h1.copy(_h0).addScaledVector(_hd, roll);
  _h2.copy(_h3).addScaledVector(_ht, -0.42 * span);
  const u = 1 - s;
  out
    .copy(_h0)
    .multiplyScalar(u * u * u)
    .addScaledVector(_h1, 3 * u * u * s)
    .addScaledVector(_h2, 3 * u * s * s)
    .addScaledVector(_h3, s * s * s);
  return span;
}

/** The two seams of a two-piece sleeve: the hind-arm seam behind, the forearm seam in front and under. */
const HIND_SEAM = -1.25;
const FORE_SEAM = 2.35;
/** For turning millimetres round the sleeve into angle. */
const SLEEVE_R = 0.058;
const SLEEVE_SEAM_DEPTH = 0.0011;

interface SleeveColumn {
  theta: number;
  dip: number;
  ridge: number;
  shade: number;
  /** Signed distance from the hind-arm seam (m), positive on the side that carries the cuff buttons. */
  hind: number;
}

/** The columns round a sleeve, closing on the hind-arm seam, with both seams pressed open. */
function sleeveColumns(): SleeveColumn[] {
  const cols: SleeveColumn[] = [];
  const at = (seam: number, o: number) => seam + o / SLEEVE_R;
  const hindOf = (theta: number) => {
    const d = ((((theta - HIND_SEAM) % TAU) + TAU + Math.PI) % TAU) - Math.PI;
    return d * SLEEVE_R;
  };
  const seam = (centre: number, profile: typeof PRESSED_SEAM) => {
    for (const [o, dip, ridge, shade] of profile) {
      const theta = at(centre, o);
      cols.push({ theta, dip, ridge, shade, hind: o === 0 && centre > FORE_SEAM ? 0 : hindOf(theta) });
    }
  };
  const run = (a: number, b: number, n: number) => {
    for (let i = 0; i <= n; i++) {
      const theta = lerp(a, b, i / n);
      cols.push({ theta, dip: 0, ridge: 0, shade: 1, hind: hindOf(theta) });
    }
  };
  seam(HIND_SEAM, PRESSED_SEAM.slice(2));
  run(at(HIND_SEAM, SEAM_CLEAR), at(FORE_SEAM, -SEAM_CLEAR), 36);
  seam(FORE_SEAM, PRESSED_SEAM);
  run(at(FORE_SEAM, SEAM_CLEAR), at(HIND_SEAM + TAU, -SEAM_CLEAR), 26);
  seam(HIND_SEAM + TAU, PRESSED_SEAM.slice(0, 3));
  return cols;
}

/**
 * The cuff vent: for its last 9 cm the hind-arm seam opens into an overlap,
 * the button side lying over the other with a crisp edge.
 */
function ventLift(hind: number) {
  if (hind > 0.0004) return 0.0014 * (1 - smoothstep(0.004, 0.012, hind));
  return hind >= -0.0004 ? 0.0006 : 0;
}

/** The cuff, turned up inside the sleeve: [back from the end (m), sink (m), shade]. */
const CUFF_TURN: [number, number, number][] = [
  [0.29 * EDGE_R, 0.29 * EDGE_R, 0.93],
  [0, EDGE_R, 0.8],
  [0.29 * EDGE_R, 1.71 * EDGE_R, 0.6],
  [EDGE_R, 2 * EDGE_R, 0.48],
  [0.03, 2 * EDGE_R + 0.0004, 0.32],
];

/**
 * One sleeve, set into its armhole: the head, rolling over from the armhole
 * seam; the hanging sleeve with its two seams and its folds; and the cuff,
 * with its vent, turned up inside.
 */
function buildSleeve(side: 1 | -1) {
  const cols = sleeveColumns();
  const HEAD = 20;
  const TUBE = 104;
  const cuffT = 1 - EDGE_R / SLEEVE_LENGTH;
  const axisTop = sleevePath.getPoint(0);
  return grid(
    cols.length,
    HEAD + TUBE + CUFF_TURN.length,
    (i, j, vert) => {
      const col = cols[i];
      const { theta } = col;
      const tEnd = headEndT(theta);
      const seamOff = (col.ridge * RIDGE - col.dip) * SLEEVE_SEAM_DEPTH;
      const facingBody = Math.pow(Math.max(0, -Math.cos(theta)), 1.3);
      let shade = col.shade;
      let along: number;
      if (j < HEAD) {
        const s = Math.pow(j / HEAD, 1.25);
        const span = sleeveHeadPoint(theta, s, vert.p);
        // the seams run up to the armhole
        _hd.copy(vert.p).sub(axisTop).normalize();
        vert.p.addScaledVector(_hd, seamOff * smoothstep(0, 0.3, s));
        along = tEnd * SLEEVE_LENGTH - (1 - s) * span;
        // the armhole seam itself, and the shade of the armpit under the head
        shade *= (j === 0 ? 0.66 : j === 1 ? 0.86 : 1) * (1 - 0.45 * facingBody * s);
      } else {
        let t: number;
        let sink: number;
        if (j < HEAD + TUBE) {
          t = lerp(tEnd, cuffT, (j - HEAD) / (TUBE - 1));
          sink = 0;
        } else {
          const [back, depth, sh] = CUFF_TURN[j - HEAD - TUBE];
          t = 1 - back / SLEEVE_LENGTH;
          sink = depth;
          shade *= sh;
        }
        const vent = col.hind > -0.008 && col.hind < 0.014 ? smoothstep(0.82, 0.86, t) : 0;
        const lift = lerp(seamOff, ventLift(col.hind), vent);
        if (vent > 0 && Math.abs(col.hind) <= 0.0009) shade *= lerp(1, 0.62 / col.shade, vent);
        sleevePoint(t, theta, 1, vert.p, sink - lift);
        along = t * SLEEVE_LENGTH;
        shade *= 1 - 0.45 * facingBody;
      }
      vert.p.x *= side;
      vert.u = (theta * 0.062) / TILE;
      vert.v = along / TILE;
      vert.c = shade;
    },
    side === -1,
    true,
  );
}

function buildSleeves() {
  return mergeGeometries([buildSleeve(1), buildSleeve(-1)])!;
}

/** A plain tube round the sleeve's axis: the shirt cuff showing below the jacket's. */
function buildTube(side: 1 | -1, t0: number, t1: number, scale: number, rows: number) {
  const cols = 48;
  return grid(
    cols + 1,
    rows + 1,
    (i, j, vert) => {
      const theta = (i / cols) * TAU;
      const t = lerp(t0, t1, j / rows);
      sleevePoint(t, theta, scale, vert.p);
      vert.p.x *= side;
      vert.u = (theta * 0.05) / TILE;
      vert.v = (t * SLEEVE_LENGTH) / TILE;
    },
    side === -1,
    true,
  );
}

function buildShirtCuffs() {
  return mergeGeometries([buildTube(1, 0.95, 1.025, 0.86, 4), buildTube(-1, 0.95, 1.025, 0.86, 4)])!;
}

function buildCuffEnds() {
  // a dark disc inside each cuff so the sleeve does not read as hollow
  const parts: THREE.BufferGeometry[] = [];
  for (const side of [1, -1] as const) {
    const centre = sleevePath.getPoint(0.99);
    const disc = grid(
      25,
      2,
      (i, j, vert) => {
        if (j === 0) vert.p.copy(centre);
        else sleevePoint(0.99, (i / 24) * TAU, 0.84, vert.p);
        vert.p.x *= side;
        vert.u = 0;
        vert.v = 0;
      },
      side === 1,
    );
    parts.push(disc);
  }
  return mergeGeometries(parts)!;
}

/* ------------------------------------------------------------------ */
/* Shirt, form, neckwear                                               */
/* ------------------------------------------------------------------ */

function buildBody(
  y0: number,
  y1: number,
  off: number,
  rows: number,
  shade?: (x: number, y: number, phi: number) => number,
) {
  const cols = 120;
  return grid(cols + 1, rows + 1, (i, j, vert) => {
    const phi = (i / cols) * Math.PI * 2;
    const y = lerp(y0, y1, j / rows);
    surface(phi, y, off, vert.p);
    vert.u = (phi * UV_RADIUS) / TILE;
    vert.v = y / TILE;
    if (shade) vert.c = shade(vert.p.x, y, phi);
  }, false, true);
}

/** The shirt, shaded where the jacket fronts overhang it. */
function buildShirt(spec: FrontSpec) {
  return buildBody(0.262, 0.742, INSET, 72, (x, y, phi) => {
    if (Math.cos(phi) < 0) return 0.5;
    const insideOpening = edgeX(spec, y) - Math.abs(x);
    return lerp(0.42, 1, smoothstep(-0.002, 0.03, insideOpening));
  });
}

function buildShirtCollar() {
  const parts: THREE.BufferGeometry[] = [];
  // the band round the neck, open at the throat
  const cols = 72;
  parts.push(
    grid(cols + 1, 5, (i, j, vert) => {
      const phi = lerp(0.03, Math.PI * 2 - 0.03, i / cols);
      const top = 0.772 + 0.007 * (1 - Math.cos(phi)) * 0.5;
      const y = lerp(0.736, top, j / 4);
      surface(phi, y, INSET + 0.0075 - 0.002 * (j / 4), vert.p);
      vert.u = phi;
      vert.v = y * 10;
    }),
  );
  // the two leaves turning down to the collar points
  for (const side of [1, -1] as const) {
    const front = bezierXY([0.007, 0.7665], [0.016, 0.74], [0.043, 0.7105], 12).map(toPY);
    const back = lineXY([0.03, 0.771], [0.068, 0.742], 12).map(toPY);
    const inner = side === 1 ? front : mirrorPY(front);
    const outer = side === 1 ? back : mirrorPY(back);
    parts.push(
      strip(inner, outer, {
        across: 5,
        flip: side === 1,
        off: (_p, _y, s) => INSET + lerp(0.0075, 0.005, s),
      }),
    );
  }
  return mergeGeometries(parts)!;
}

function buildNeckwear(kind: Neckwear, spec: FrontSpec) {
  if (kind === "open") return null;
  const parts: THREE.BufferGeometry[] = [];
  const p = new THREE.Vector3();
  const throatZ = (y: number) => surface(0, y, INSET, p).z;

  if (kind === "tie") {
    const n = 30;
    const bottom = Math.max(0.22, spec.breakY - 0.12);
    const left: PY[] = [];
    const right: PY[] = [];
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      const y = lerp(0.728, bottom, t);
      const w = lerp(0.0135, 0.041, Math.pow(t, 0.85));
      left.push(toPY([-w, y]));
      right.push(toPY([w, y]));
    }
    parts.push(
      strip(left, right, {
        across: 10,
        flip: true,
        off: (_p, _y, s, k) => {
          // the blade bows forward, with a dimple pinched in under the knot
          const dimple = Math.exp(-Math.pow((s - 0.5) / 0.17, 2)) * smoothstep(0.32, 0, k / (n - 1));
          return INSET + 0.004 + 0.005 * Math.sin(Math.PI * s) - 0.0038 * dimple;
        },
      }),
    );
    // the knot
    const knotRows = 8;
    parts.push(
      grid(9, knotRows + 1, (i, j, vert) => {
        const s = i / 8;
        const t = j / knotRows;
        const y = lerp(0.76, 0.7235, t);
        const w = lerp(0.0215, 0.014, Math.pow(t, 1.3));
        const bulge = Math.sin(Math.PI * s) * (0.0125 - 0.004 * t) + 0.005;
        vert.p.set(lerp(-w, w, s), y, throatZ(y) + bulge);
        vert.u = s;
        vert.v = t;
      }, true),
    );
  } else {
    // bow tie: two pinched wings and a centre knot, standing proud of the throat
    const z = throatZ(0.752) + 0.012;
    for (const side of [1, -1] as const) {
      parts.push(
        grid(
          9,
          7,
          (i, j, vert) => {
            const s = i / 8; // centre → tip
            const t = j / 6; // top → bottom
            const half = lerp(0.008, 0.0215, Math.pow(s, 0.7)) * (1 - 0.12 * Math.pow(s, 6));
            const x = lerp(0.006, 0.058, s);
            const fold = Math.sin(Math.PI * t) * 0.006 * (0.4 + s);
            vert.p.set(side * x, 0.752 + lerp(half, -half, t), z + fold - 0.012 * s * s);
            vert.u = s;
            vert.v = t;
          },
          side === 1,
        ),
      );
    }
    parts.push(
      grid(7, 7, (i, j, vert) => {
        const s = i / 6;
        const t = j / 6;
        vert.p.set(
          lerp(-0.0085, 0.0085, s),
          0.752 + lerp(0.0105, -0.0105, t),
          z + 0.004 + Math.sin(Math.PI * s) * 0.007,
        );
        vert.u = s;
        vert.v = t;
      }, true),
    );
  }
  return mergeGeometries(parts)!;
}

/* ------------------------------------------------------------------ */
/* Buttons                                                             */
/* ------------------------------------------------------------------ */

export interface ButtonPlacement {
  position: THREE.Vector3;
  quaternion: THREE.Quaternion;
  radius: number;
}

const UP = new THREE.Vector3(0, 1, 0);

function placeFrontButtons(spec: FrontSpec): ButtonPlacement[] {
  return spec.buttons.map(({ x, y }) => {
    const phi = phiFromX(x, y);
    const off = proudAt(spec, phi, y) + 0.0015;
    const position = surface(phi, y, off, new THREE.Vector3());
    const normal = blockNormal(phi, y, new THREE.Vector3());
    return {
      position,
      quaternion: new THREE.Quaternion().setFromUnitVectors(UP, normal),
      radius: 0.0108,
    };
  });
}

function placeCuffButtons(): ButtonPlacement[] {
  const out: ButtonPlacement[] = [];
  const theta = -1.0;
  for (const side of [1, -1] as const) {
    for (let i = 0; i < 4; i++) {
      const t = 0.905 + i * 0.0235;
      const position = sleevePoint(t, theta, 1.02, new THREE.Vector3());
      const centre = sleevePath.getPoint(t);
      const normal = position.clone().sub(centre).normalize();
      position.x *= side;
      normal.x *= side;
      out.push({
        position,
        quaternion: new THREE.Quaternion().setFromUnitVectors(UP, normal),
        radius: 0.0072,
      });
    }
  }
  return out;
}

/** A shallow dished button, modelled lying flat with +y as its face. */
export function buildButtonGeometry() {
  // rim first, centre last: revolved in this order the faces point outward
  const profile = [
    [0.9, 0],
    [1, 0.0004],
    [1, 0.0026],
    [0.9, 0.0036],
    [0.78, 0.0024],
    [0.5, 0.0031],
    [0, 0.0034],
  ].map(([r, h]) => new THREE.Vector2(r, h));
  const g = new THREE.LatheGeometry(profile, 28);
  return g;
}

/* ------------------------------------------------------------------ */
/* Dress form hardware                                                 */
/* ------------------------------------------------------------------ */

function buildNeckCap() {
  const parts: THREE.BufferGeometry[] = [];
  const cols = 48;
  // collar of the cap, a shallow dome and a finial
  parts.push(
    grid(cols + 1, 8, (i, j, vert) => {
      const phi = (i / cols) * Math.PI * 2;
      const t = j / 7;
      // rises 20 mm, then closes over the top
      const rise = [0, 0.004, 0.016, 0.02, 0.0225, 0.0238, 0.0245, 0.0248][j];
      const shrink = [1.06, 1.08, 1.08, 1.04, 0.86, 0.6, 0.3, 0.0][j];
      blockPoint(phi, 0.79, vert.p);
      vert.p.x *= shrink;
      vert.p.z *= shrink;
      vert.p.y = 0.787 + rise;
      vert.u = i / cols;
      vert.v = t;
    }),
  );
  const finial = new THREE.SphereGeometry(0.0105, 20, 14);
  finial.translate(0, 0.787 + 0.0248 + 0.012, 0);
  parts.push(finial);
  const stem = new THREE.CylinderGeometry(0.004, 0.006, 0.008, 12);
  stem.translate(0, 0.787 + 0.0248 + 0.003, 0);
  parts.push(stem);
  // the dome comes from the grid builder and carries a shade channel the turned parts lack
  parts[0].deleteAttribute("color");
  return mergeGeometries(parts.map((g) => g.toNonIndexed()))!.deleteAttribute("uv");
}

const STAND_FLOOR_Y = -0.86;
/** The form stops just inside the hem, so nothing shows beneath the jacket. */
const FORM_BOTTOM_Y = 0.012;

function buildStand() {
  const parts: THREE.BufferGeometry[] = [];
  const top = FORM_BOTTOM_Y;
  const pole = new THREE.CylinderGeometry(0.011, 0.011, top - STAND_FLOOR_Y, 20);
  pole.translate(0, (top + STAND_FLOOR_Y) / 2, 0);
  parts.push(pole);
  const foot = new THREE.CylinderGeometry(0.035, 0.17, 0.035, 48);
  foot.translate(0, STAND_FLOOR_Y + 0.0175, 0);
  parts.push(foot);
  return mergeGeometries(parts.map((g) => g.toNonIndexed()))!;
}

function buildFormBase() {
  // closes the underside of the form
  return grid(
    49,
    2,
    (i, j, vert) => {
      if (j === 0) vert.p.set(0, FORM_BOTTOM_Y, 0);
      else surface((i / 48) * Math.PI * 2, FORM_BOTTOM_Y, INSET, vert.p);
      vert.u = 0;
      vert.v = 0;
    },
  );
}

/* ------------------------------------------------------------------ */
/* Assembly                                                            */
/* ------------------------------------------------------------------ */

/** Parts that never change with the configuration. */
export interface StaticParts {
  sleeves: THREE.BufferGeometry;
  shirtCuffs: THREE.BufferGeometry;
  cuffEnds: THREE.BufferGeometry;
  shirtCollar: THREE.BufferGeometry;
  trousers: THREE.BufferGeometry;
  formBase: THREE.BufferGeometry;
  neck: THREE.BufferGeometry;
  neckCap: THREE.BufferGeometry;
  stand: THREE.BufferGeometry;
  button: THREE.BufferGeometry;
  cuffButtons: ButtonPlacement[];
}

let staticParts: StaticParts | null = null;

export function getStaticParts(): StaticParts {
  staticParts ??= {
    sleeves: buildSleeves(),
    shirtCuffs: buildShirtCuffs(),
    cuffEnds: buildCuffEnds(),
    shirtCollar: buildShirtCollar(),
    // under the jacket skirt, so it sits in shade
    trousers: buildBody(FORM_BOTTOM_Y, 0.262, INSET, 24, () => 0.4),
    formBase: buildFormBase(),
    neck: buildBody(0.74, 0.79, INSET - 0.002, 6),
    neckCap: buildNeckCap(),
    stand: buildStand(),
    button: buildButtonGeometry(),
    cuffButtons: placeCuffButtons(),
  };
  return staticParts;
}

/** Parts that are re-cut when lapel, buttons or trim change. */
export interface CutParts {
  shell: THREE.BufferGeometry;
  lapels: THREE.BufferGeometry;
  collar: THREE.BufferGeometry;
  pockets: THREE.BufferGeometry;
  pocketSquare: THREE.BufferGeometry;
  /** Thread detail on the jacket: the lapel buttonhole. */
  buttonhole: THREE.BufferGeometry | null;
  shirt: THREE.BufferGeometry;
  neckwear: THREE.BufferGeometry | null;
  frontButtons: ButtonPlacement[];
}

export interface CutOptions {
  lapel: LapelId;
  buttons: ButtonsId;
  jetted: boolean;
  neckwear: Neckwear;
}

export function cutSuit(o: CutOptions): CutParts {
  const spec = FRONTS[o.buttons];
  const { geometry: lapels, plan } = buildLapels(o.lapel, spec);
  return {
    shell: buildShell(spec),
    lapels,
    collar: buildCollar(plan, spec),
    pockets: buildPockets(spec, o.jetted),
    pocketSquare: buildPocketSquare(spec),
    buttonhole: buildLapelButtonhole(plan, spec),
    shirt: buildShirt(spec),
    neckwear: buildNeckwear(o.neckwear, spec),
    frontButtons: placeFrontButtons(spec),
  };
}

export function disposeCut(parts: CutParts) {
  parts.shell.dispose();
  parts.lapels.dispose();
  parts.collar.dispose();
  parts.pockets.dispose();
  parts.pocketSquare.dispose();
  parts.buttonhole?.dispose();
  parts.shirt.dispose();
  parts.neckwear?.dispose();
}

/** Vertical centre of the jacket, for framing. */
export const SUIT_CENTRE_Y = 0.39;
export const FLOOR_Y = STAND_FLOOR_Y;
