/**
 * Cloth as the renderer sees it: the woven tile from weaves.ts as colour and
 * normal maps, plus the surface settings that make each cloth answer light
 * the way it does in the hand. Wool is crisp with a dry lustre, cashmere is
 * soft and bloomy, linen is matt and open, velvet drinks light at the centre
 * and glows at the edge.
 */
import * as THREE from "three";
import type { ClothId } from "./config";
import { WEAVE_SIZE, drawMottle, drawWeave, type WeaveId } from "./weaves";

export interface ClothSurface {
  roughness: number;
  /** Strength of the mirror-like reflection. Cloth has very little. */
  specular: number;
  /** The soft glow of fibres standing off the surface, strongest at grazing angles. */
  sheen: number;
  sheenRoughness: number;
  /** How far the sheen colour is lifted from the cloth colour toward white. */
  sheenLift: number;
  /** How deep the weave reads. */
  relief: number;
  /** How much the tone drifts across the garment, 0..1. */
  mottle: number;
}

export const CLOTH_SURFACE: Record<ClothId, ClothSurface> = {
  wool: { roughness: 0.84, specular: 0.4, sheen: 0.6, sheenRoughness: 0.55, sheenLift: 0.34, relief: 1, mottle: 0.1 },
  cashmere: { roughness: 0.96, specular: 0.2, sheen: 0.9, sheenRoughness: 0.8, sheenLift: 0.28, relief: 0.8, mottle: 0.14 },
  linen: { roughness: 0.97, specular: 0.18, sheen: 0.18, sheenRoughness: 0.9, sheenLift: 0.2, relief: 1.1, mottle: 0.12 },
  velvet: { roughness: 1, specular: 0.04, sheen: 1, sheenRoughness: 0.3, sheenLift: 0.5, relief: 1.1, mottle: 0.22 },
};

export interface ClothTextures {
  map: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
}

const cache = new Map<string, ClothTextures>();

function toTexture(pixels: Uint8ClampedArray, size: number, srgb: boolean, anisotropy: number) {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  ctx.putImageData(new ImageData(pixels as Uint8ClampedArray<ArrayBuffer>, size, size), 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = anisotropy;
  texture.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  texture.needsUpdate = true;
  return texture;
}

let mottle: THREE.CanvasTexture | null = null;

/** The shared tonal-drift map (see drawMottle). */
export function getMottleTexture() {
  if (!mottle) {
    mottle = toTexture(drawMottle(256), 256, false, 1);
  }
  return mottle;
}

/** Colour and normal maps for one weave in one colour. Cached for the session. */
export function getClothTextures(weave: WeaveId, color: string, anisotropy = 8): ClothTextures {
  const key = `${weave}:${color}`;
  let entry = cache.get(key);
  if (!entry) {
    const { colour, normal } = drawWeave(weave, color, WEAVE_SIZE);
    entry = {
      map: toTexture(colour, WEAVE_SIZE, true, anisotropy),
      normalMap: toTexture(normal, WEAVE_SIZE, false, anisotropy),
    };
    cache.set(key, entry);
  }
  return entry;
}
