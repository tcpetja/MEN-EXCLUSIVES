/**
 * Procedural cloth, woven thread by thread.
 *
 * Each cloth is one seamless tile covering 32 mm. A woven cloth is built from
 * its actual structure: warp and weft yarns with round cross-sections that
 * pass over and under each other in the cloth's own pattern (2/2 twill for
 * worsted wool, plain weave for linen). Every yarn takes a slightly different
 * shade, as dyed yarn does. From that come three maps: colour, height, and a
 * normal map so the weave catches light the way the real surface would.
 *
 * No renderer is needed, so 2D interface pieces (cloth swatches) use the same
 * cloth the 3D suit wears.
 */
import type { ClothId, ClothPattern } from "./config";

const SIZE = 512;

export type WeaveId = ClothId | "chalkstripe" | "poplin" | "repp" | "canvas";

/* ---------- seamless noise ---------- */

function hash(x: number, y: number, seed: number) {
  let h = (x * 374761393 + y * 668265263 + seed * 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967295;
}

/** Value noise that tiles every `px` cells across and `py` cells down (integers). */
function tileNoise(x: number, y: number, px: number, py: number, seed: number) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const wx = (v: number) => ((v % px) + px) % px;
  const wy = (v: number) => ((v % py) + py) % py;
  const a = hash(wx(xi), wy(yi), seed);
  const b = hash(wx(xi + 1), wy(yi), seed);
  const c = hash(wx(xi), wy(yi + 1), seed);
  const d = hash(wx(xi + 1), wy(yi + 1), seed);
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

function fbm(x: number, y: number, px: number, py: number, seed: number, octaves = 3) {
  let sum = 0;
  let amp = 0.5;
  let f = 1;
  for (let o = 0; o < octaves; o++) {
    sum += amp * tileNoise(x * f, y * f, px * f, py * f, seed + o * 17);
    amp *= 0.5;
    f *= 2;
  }
  return sum / (1 - Math.pow(0.5, octaves));
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => t * t * (3 - 2 * t);

/* ---------- the loom ---------- */

interface Crossing {
  /** Height of the cloth surface here, 0..1. */
  h: number;
  /** True where a warp (vertical) yarn is on top. */
  warp: boolean;
  /** Index of the yarn on top. */
  yarn: number;
}

const crossing: Crossing = { h: 0, warp: true, yarn: 0 };

/**
 * A woven structure with `n` warp and `n` weft yarns across the tile.
 * `over(i, j)` says whether warp `i` passes over weft `j`.
 * `width(index, isWarp, along)` is each yarn's half-width, 0.5 meaning it
 * touches its neighbours.
 */
function weave(
  px: number,
  py: number,
  n: number,
  over: (i: number, j: number) => boolean,
  width: (index: number, isWarp: boolean, along: number) => number,
  crown = 0.5,
): Crossing {
  const u = (px / SIZE) * n;
  const v = (py / SIZE) * n;
  const iu = Math.floor(u);
  const iv = Math.floor(v);
  const fu = u - iu;
  const fv = v - iv;
  const w = (i: number) => ((i % n) + n) % n;

  // how far up each yarn rides here, eased along its length so floats rise and dip
  const j0 = fv < 0.5 ? iv - 1 : iv;
  const warpUp = mix(
    over(w(iu), w(j0)) ? 1 : 0,
    over(w(iu), w(j0 + 1)) ? 1 : 0,
    ease(fv < 0.5 ? fv + 0.5 : fv - 0.5),
  );
  const i0 = fu < 0.5 ? iu - 1 : iu;
  const weftUp = mix(
    over(w(i0), w(iv)) ? 0 : 1,
    over(w(i0 + 1), w(iv)) ? 0 : 1,
    ease(fu < 0.5 ? fu + 0.5 : fu - 0.5),
  );

  // round cross-sections
  const rw = width(w(iu), true, v);
  const rf = width(w(iv), false, u);
  const dw = (fu - 0.5) / rw;
  const df = (fv - 0.5) / rf;
  // `crown` flattens the top of each yarn: pressed cloth shows its floats
  // (the diagonal of a twill) more than the gutters between yarns
  const hWarp = dw * dw < 1 ? Math.pow(1 - dw * dw, crown) * (0.14 + 0.86 * warpUp) : 0;
  const hWeft = df * df < 1 ? Math.pow(1 - df * df, crown) * (0.14 + 0.86 * weftUp) : 0;

  crossing.warp = hWarp >= hWeft;
  crossing.h = crossing.warp ? hWarp : hWeft;
  crossing.yarn = crossing.warp ? w(iu) : w(iv);
  return crossing;
}

const twill22 = (i: number, j: number) => ((i + j) & 3) < 2;
const twill13 = (i: number, j: number) => ((i + j) & 3) < 1;
const plain = (i: number, j: number) => ((i + j) & 1) === 0;
const snug = () => 0.58;

/* ---------- cloths: height 0..1, a tint multiplier, and an optional overlay ---------- */

interface Texel {
  h: number;
  tint: number;
  /** How much chalk-coloured overlay to blend in (the chalk stripe). */
  chalk?: number;
}

type Cloth = (px: number, py: number) => Texel;

/** Worsted wool: a 2/2 twill at about 35 threads per centimetre, every yarn a shade apart. */
const wool: Cloth = (px, py) => {
  const c = weave(px, py, 112, twill22, snug, 0.22);
  const yarn = hash(c.yarn, c.warp ? 1 : 2, 7) - 0.5;
  const fibre = tileNoise(px / 2, py / 2, SIZE / 2, SIZE / 2, 3) - 0.5;
  // the odd paler fibre lying across the surface
  const fleck = hash(Math.floor(px / 2), Math.floor(py / 6), 11) > 0.982 ? 0.22 : 0;
  const h = Math.pow(c.h, 0.85) * 0.9 + fibre * 0.1;
  return { h, tint: 0.8 + 0.3 * c.h + yarn * 0.1 + fibre * 0.06 + fleck + (c.warp ? 0.02 : -0.02) };
};

const chalkStripe: Cloth = (px, py) => {
  const base = wool(px, py);
  // one stripe every 16 mm, chalked rather than drawn: soft and a little broken
  const spacing = SIZE / 2;
  const dx = Math.abs(((px + spacing / 2) % spacing) - spacing / 2);
  const line = Math.exp(-(dx * dx) / 10);
  const broken = 0.5 + 0.5 * fbm(px / 4, py / 8, SIZE / 4, SIZE / 8, 11, 2);
  return { ...base, chalk: line * broken * 0.62 };
};

/** Cashmere: a twill under a brushed nap, so the weave is felt more than seen. */
const cashmere: Cloth = (px, py) => {
  const c = weave(px, py, 80, twill22, snug, 0.22);
  const nap = fbm(px / 4, py / 16, SIZE / 4, SIZE / 16, 5, 3);
  const cloud = fbm(px / 64, py / 64, SIZE / 64, SIZE / 64, 9, 2);
  const hair = hash(Math.floor(px / 2), Math.floor(py / 9), 13) > 0.975 ? 0.16 : 0;
  const h = c.h * 0.28 + nap * 0.62 + cloud * 0.1;
  return { h, tint: 0.9 + 0.14 * (nap - 0.5) + 0.07 * c.h + 0.03 * (cloud - 0.5) + hair };
};

/** Linen: an open plain weave of uneven, slubby yarn with daylight between the threads. */
const linen: Cloth = (px, py) => {
  const n = 28;
  const c = weave(px, py, n, plain, (index, isWarp, along) => {
    const base = 0.36 + 0.1 * hash(index, isWarp ? 21 : 22, 0);
    const slub = Math.pow(tileNoise(index, along / 4, n, n / 4, isWarp ? 31 : 32), 4);
    return base + 0.16 * slub;
  });
  const yarn = hash(c.yarn, c.warp ? 51 : 52, 0) - 0.5;
  const fibre = tileNoise(px / 2, py / 2, SIZE / 2, SIZE / 2, 41) - 0.5;
  const h = clamp01(c.h * 0.92 + fibre * 0.08);
  // the gaps between yarns fall dark
  return { h, tint: 0.62 + 0.42 * Math.pow(c.h, 0.6) + yarn * 0.16 + fibre * 0.08 };
};

/** Velvet: no weave at the surface, only pile. Fine grain, and soft marks where the pile lies over. */
const velvet: Cloth = (px, py) => {
  const grain = tileNoise(px / 2, py / 2, SIZE / 2, SIZE / 2, 61);
  const tuft = tileNoise(px / 4, py / 8, SIZE / 4, SIZE / 8, 62);
  const crush = fbm(px / 64, py / 128, SIZE / 64, SIZE / 128, 63, 2);
  // seen straight on, pile swallows light: the base runs dark and the sheen does the rest
  return { h: grain * 0.6 + tuft * 0.3 + crush * 0.1, tint: 0.62 + 0.14 * (tuft - 0.5) + 0.06 * (crush - 0.5) };
};

/** Shirting poplin: a very fine, tight plain weave. */
const poplin: Cloth = (px, py) => {
  const c = weave(px, py, 128, plain, snug);
  return { h: c.h, tint: 0.95 + 0.06 * c.h };
};

/** Silk repp, for ties: a weft-faced twill with a firm diagonal rib and a soft lustre. */
const repp: Cloth = (px, py) => {
  const c = weave(px, py, 44, twill13, snug);
  const yarn = hash(c.yarn, c.warp ? 71 : 72, 0) - 0.5;
  return { h: c.h, tint: 0.82 + 0.26 * c.h + yarn * 0.05 };
};

const CLOTHS: Record<WeaveId, Cloth> = {
  wool,
  chalkstripe: chalkStripe,
  cashmere,
  linen,
  velvet,
  poplin,
  repp,
  canvas: linen,
};

/** How strongly each weave's height turns into surface relief in the normal map. */
const RELIEF: Record<WeaveId, number> = {
  wool: 2.2,
  chalkstripe: 2.2,
  cashmere: 1.5,
  linen: 3,
  velvet: 1.1,
  poplin: 1,
  repp: 2.2,
  canvas: 3,
};

export function weaveFor(cloth: ClothId, pattern: ClothPattern): WeaveId {
  return cloth === "wool" && pattern === "chalkstripe" ? "chalkstripe" : cloth;
}

/* ---------- drawing ---------- */

const toLinear = (v: number) => (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
const toSRGB = (v: number) => (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055);

function hexToLinear(hex: string): [number, number, number] {
  const n = parseInt(hex.replace("#", ""), 16);
  return [toLinear(((n >> 16) & 255) / 255), toLinear(((n >> 8) & 255) / 255), toLinear((n & 255) / 255)];
}

const CHALK = hexToLinear("#d9d2c2");

/**
 * One seamless tile as RGBA pixels: sRGB colour, greyscale height, and a
 * tangent-space normal map derived from the height.
 */
export function drawWeave(id: WeaveId, color: string, size: number) {
  const cloth = CLOTHS[id];
  const base = hexToLinear(color);
  const colour = new Uint8ClampedArray(size * size * 4);
  const height = new Uint8ClampedArray(size * size * 4);
  const normal = new Uint8ClampedArray(size * size * 4);
  const heights = new Float32Array(size * size);
  const k = SIZE / size;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const { h, tint, chalk = 0 } = cloth(x * k, y * k);
      const i = (y * size + x) * 4;
      for (let c = 0; c < 3; c++) {
        const lit = base[c] * tint;
        colour[i + c] = toSRGB(clamp01(lit + (CHALK[c] - lit) * chalk)) * 255;
      }
      colour[i + 3] = 255;
      const hv = clamp01(h);
      heights[y * size + x] = hv;
      height[i] = height[i + 1] = height[i + 2] = hv * 255;
      height[i + 3] = 255;
    }
  }

  // slopes of the height field, wrapping at the edges so the tile stays seamless
  const relief = RELIEF[id] * (size / 256);
  for (let y = 0; y < size; y++) {
    const up = ((y - 1 + size) % size) * size;
    const down = ((y + 1) % size) * size;
    for (let x = 0; x < size; x++) {
      const left = (x - 1 + size) % size;
      const right = (x + 1) % size;
      const dx = (heights[y * size + right] - heights[y * size + left]) * relief;
      // canvas rows run downward while texture v runs upward
      const dy = (heights[up + x] - heights[down + x]) * relief;
      const inv = 1 / Math.sqrt(dx * dx + dy * dy + 1);
      const i = (y * size + x) * 4;
      normal[i] = (-dx * inv * 0.5 + 0.5) * 255;
      normal[i + 1] = (-dy * inv * 0.5 + 0.5) * 255;
      normal[i + 2] = (inv * 0.5 + 0.5) * 255;
      normal[i + 3] = 255;
    }
  }
  return { colour, height, normal };
}

const swatches = new Map<string, string>();

/** A small flat swatch (data URL) of the weave, lit from its own height map. */
export function swatchDataURL(cloth: ClothId, color: string, pattern: ClothPattern, size = 128) {
  const key = `${cloth}:${color}:${pattern}:${size}`;
  const cached = swatches.get(key);
  if (cached) return cached;
  const { colour, height } = drawWeave(weaveFor(cloth, pattern), color, size);
  for (let i = 0; i < colour.length; i += 4) {
    const shade = 0.8 + 0.4 * (height[i] / 255);
    colour[i] *= shade;
    colour[i + 1] *= shade;
    colour[i + 2] *= shade;
  }
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  canvas
    .getContext("2d")!
    .putImageData(new ImageData(colour as Uint8ClampedArray<ArrayBuffer>, size, size), 0, 0);
  const url = canvas.toDataURL("image/png");
  swatches.set(key, url);
  return url;
}

export const WEAVE_SIZE = SIZE;

/**
 * Three channels of soft, seamless noise. Sampled at scales the weave tile
 * does not share, it gives cloth the slow tonal drift real cloth has across a
 * garment, and hides the repeat of the tile.
 */
export function drawMottle(size: number) {
  const pixels = new Uint8ClampedArray(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4;
      pixels[i] = fbm((x / size) * 4, (y / size) * 4, 4, 4, 101, 4) * 255;
      pixels[i + 1] = fbm((x / size) * 6, (y / size) * 6, 6, 6, 202, 4) * 255;
      pixels[i + 2] = fbm((x / size) * 8, (y / size) * 8, 8, 8, 303, 3) * 255;
      pixels[i + 3] = 255;
    }
  }
  return pixels;
}
