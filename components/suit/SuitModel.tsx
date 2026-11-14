"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import type { SuitConfig } from "./config";
import { CLOTH_SURFACE, getClothTextures, getMottleTexture, type ClothSurface } from "./fabrics";
import { weaveFor, type WeaveId } from "./weaves";
import { cutSuit, disposeCut, getStaticParts, type ButtonPlacement } from "./geometry";

const WHITE = new THREE.Color("#ffffff");

/** A woven material: colour and normal maps from the loom, shade from the painted vertex colours. */
function wovenMaterial(weave: WeaveId, color: string, surface: ClothSurface, anisotropy: number) {
  const textures = getClothTextures(weave, color, anisotropy);
  const material = new THREE.MeshPhysicalMaterial({
    map: textures.map,
    normalMap: textures.normalMap,
    normalScale: new THREE.Vector2(surface.relief, surface.relief),
    roughness: surface.roughness,
    metalness: 0,
    specularIntensity: surface.specular,
    sheen: surface.sheen,
    sheenRoughness: surface.sheenRoughness,
    sheenColor: new THREE.Color(color).lerp(WHITE, surface.sheenLift),
    vertexColors: true,
    side: THREE.DoubleSide,
  });
  // Let the tone drift slowly across the garment, at three scales the weave
  // tile does not share: it reads as cloth, and the tile's repeat disappears.
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uMottle = { value: getMottleTexture() };
    shader.uniforms.uMottleAmount = { value: surface.mottle };
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform sampler2D uMottle;\nuniform float uMottleAmount;")
      .replace(
        "#include <map_fragment>",
        `#include <map_fragment>
        {
          float broad = texture2D( uMottle, vMapUv * 0.113 ).r;
          float mid = texture2D( uMottle, vMapUv * 0.47 + 0.31 ).g;
          float fine = texture2D( uMottle, vMapUv * 1.9 + 0.67 ).b;
          float drift = broad * 0.45 + mid * 0.35 + fine * 0.2;
          diffuseColor.rgb *= 1.0 + uMottleAmount * ( drift - 0.5 ) * 2.0;
        }`,
      );
  };
  material.customProgramCacheKey = () => `woven:${surface.mottle}`;
  return material;
}

const POPLIN: ClothSurface = { roughness: 0.78, specular: 0.35, sheen: 0.25, sheenRoughness: 0.6, sheenLift: 0.5, relief: 0.5, mottle: 0.03 };
const SILK: ClothSurface = { roughness: 0.5, specular: 0.8, sheen: 0.9, sheenRoughness: 0.32, sheenLift: 0.45, relief: 0.9, mottle: 0.05 };

/** Frees a material when it is replaced or the suit unmounts. */
function useDispose(resource: { dispose(): void }) {
  useEffect(() => () => resource.dispose(), [resource]);
}

function Buttons({
  placements,
  geometry,
  material,
}: {
  placements: ButtonPlacement[];
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
}) {
  return placements.map((b, i) => (
    <mesh
      key={i}
      geometry={geometry}
      material={material}
      position={b.position}
      quaternion={b.quaternion}
      scale={[b.radius, 1, b.radius]}
      castShadow
    />
  ));
}

/**
 * The suit on its form. Lapel, button and trim choices re-cut the geometry;
 * cloth and colour swap the material. Rotate or light it from the parent.
 */
export function SuitModel({ config, stand = true }: { config: SuitConfig; stand?: boolean }) {
  const parts = getStaticParts();
  const maxAnisotropy = useThree((s) => s.gl.capabilities.getMaxAnisotropy());

  const cut = useMemo(
    () =>
      cutSuit({
        lapel: config.lapel,
        buttons: config.buttons,
        jetted: config.jetted,
        neckwear: config.neckwear,
      }),
    [config.lapel, config.buttons, config.jetted, config.neckwear],
  );
  useEffect(() => () => disposeCut(cut), [cut]);

  const anisotropy = Math.min(8, maxAnisotropy);

  const cloth = useMemo(
    () =>
      wovenMaterial(weaveFor(config.cloth, config.pattern), config.color, CLOTH_SURFACE[config.cloth], anisotropy),
    [config.cloth, config.color, config.pattern, anisotropy],
  );

  // satin facings of a dinner jacket: smooth, with a long soft highlight
  const satin = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(config.color).multiplyScalar(0.5),
        roughness: 0.32,
        metalness: 0,
        specularIntensity: 0.9,
        anisotropy: 0.55,
        sheen: 0.5,
        sheenRoughness: 0.3,
        sheenColor: new THREE.Color("#8a8f9c"),
        side: THREE.DoubleSide,
      }),
    [config.color],
  );

  const shirt = useMemo(() => wovenMaterial("poplin", "#ece8de", POPLIN, anisotropy), [anisotropy]);

  const silk = useMemo(
    () => wovenMaterial("repp", config.neckwearColor, SILK, anisotropy),
    [config.neckwearColor, anisotropy],
  );

  // thread, for the lapel buttonhole: a tone darker than the cloth
  const thread = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color(config.color).multiplyScalar(0.5),
        roughness: 0.6,
        side: THREE.DoubleSide,
      }),
    [config.color],
  );

  const buttonMaterial = useMemo(
    () =>
      config.buttonFinish === "gold"
        ? new THREE.MeshStandardMaterial({ color: "#c9a45a", metalness: 1, roughness: 0.42 })
        : new THREE.MeshPhysicalMaterial({
            color: "#1d1814",
            roughness: 0.38,
            clearcoat: 0.6,
            clearcoatRoughness: 0.3,
          }),
    [config.buttonFinish],
  );

  const brass = useMemo(
    () => new THREE.MeshStandardMaterial({ color: "#b8975a", metalness: 1, roughness: 0.4 }),
    [],
  );
  // the neck of the form, covered in natural linen as a tailor's bust is
  const neck = useMemo(
    () => {
      const textures = getClothTextures("canvas", "#b9a988", anisotropy);
      return new THREE.MeshStandardMaterial({
        map: textures.map,
        normalMap: textures.normalMap,
        roughness: 0.95,
      });
    },
    [anisotropy],
  );
  const dark = useMemo(() => new THREE.MeshBasicMaterial({ color: "#030303" }), []);

  useDispose(cloth);
  useDispose(satin);
  useDispose(shirt);
  useDispose(silk);
  useDispose(thread);
  useDispose(buttonMaterial);
  useDispose(brass);
  useDispose(neck);
  useDispose(dark);

  const facing = config.satinLapel ? satin : cloth;
  const frontButtonMaterial = config.satinLapel ? satin : buttonMaterial;

  return (
    <group>
      {/* jacket */}
      <mesh geometry={cut.shell} material={cloth} castShadow receiveShadow />
      <mesh geometry={parts.sleeves} material={cloth} castShadow receiveShadow />
      <mesh geometry={cut.lapels} material={facing} castShadow receiveShadow />
      <mesh geometry={cut.collar} material={cloth} castShadow receiveShadow />
      <mesh geometry={cut.pockets} material={config.satinLapel ? satin : cloth} castShadow receiveShadow />
      {config.pocketSquare && <mesh geometry={cut.pocketSquare} material={shirt} castShadow />}
      {cut.buttonhole && <mesh geometry={cut.buttonhole} material={thread} />}
      <Buttons placements={cut.frontButtons} geometry={parts.button} material={frontButtonMaterial} />
      <Buttons placements={parts.cuffButtons} geometry={parts.button} material={frontButtonMaterial} />

      {/* shirt, neckwear, trousers */}
      <mesh geometry={cut.shirt} material={shirt} receiveShadow />
      <mesh geometry={parts.shirtCollar} material={shirt} castShadow receiveShadow />
      <mesh geometry={parts.shirtCuffs} material={shirt} />
      <mesh geometry={parts.cuffEnds} material={dark} />
      {cut.neckwear && <mesh geometry={cut.neckwear} material={silk} castShadow receiveShadow />}
      <mesh geometry={parts.trousers} material={cloth} receiveShadow />
      <mesh geometry={parts.formBase} material={dark} />

      {/* the form */}
      <mesh geometry={parts.neck} material={neck} />
      <mesh geometry={parts.neckCap} material={brass} castShadow />
      {stand && <mesh geometry={parts.stand} material={brass} />}
    </group>
  );
}
