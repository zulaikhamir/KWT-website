/**
 * The three women in the shikara. Faces, hair and hands come from MakeHuman
 * (CC0); their clothes were cut from patterns and draped with a cloth
 * simulation, then saved in `women.glb` in metres, seated on y = 0.
 */
import * as THREE from "three";

import { tiled, type LakeAssets } from "./lakeAssets";

/** Scene units per metre. */
const SCALE = 1.3;
/** A strip of stitching stores its length as a fraction of this many repeats, which packs smaller. */
const REPEATS = 32;

/** Cloth whose embroidery keeps its own thread colour: red is thread, green is weave. */
function embroidered(mask: THREE.Texture, cloth: string, thread: string) {
  const m = new THREE.MeshStandardMaterial({ color: cloth, map: mask, roughness: 0.88, side: THREE.DoubleSide, vertexColors: true });
  const colour = new THREE.Color(thread);
  m.onBeforeCompile = (shader) => {
    shader.uniforms.thread = { value: colour };
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform vec3 thread;\nfloat stitched;")
      .replace("#include <map_fragment>", `
        vec2 stitch = texture2D(map, vMapUv).rg;
        stitched = clamp(stitch.r * 1.35, 0.0, 1.0);
        diffuseColor.rgb = mix(diffuseColor.rgb * stitch.g, thread * (0.55 + 0.6 * stitch.r), stitched);`)
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor = mix(roughness, 0.5, stitched);");
  };
  return m;
}

/** What each of them wears. The two modern outfits carry their colours in the model. */
const WARDROBE = {
  /** A pheran with gold tilla, and a hijab. */
  host: (a: LakeAssets) => ({
    dress: embroidered(tiled(a.embroidery, REPEATS, 1), "#a81f4e", "#e3a63c"),
    scarf: embroidered(tiled(a.embroidery, REPEATS, 1), "#e6b7b0", "#e6b7b0"),
  }),
  /** A cream jumper and a long teal skirt. */
  friend: (a: LakeAssets) => ({ dress: embroidered(tiled(a.seams, REPEATS, 1), "#ffffff", "#ffffff") }),
  /** A long blue shirt dress, buttoned down the front. */
  rower: (a: LakeAssets) => ({ dress: embroidered(tiled(a.seams, REPEATS, 1), "#ffffff", "#f7f1e6") }),
};

export function buildWoman(assets: LakeAssets, who: keyof typeof WARDROBE): THREE.Group {
  const materials: Record<string, THREE.Material> = {
    skin: new THREE.MeshStandardMaterial({ map: assets[who], alphaTest: 0.35, alphaToCoverage: true, roughness: 0.55, vertexColors: true }),
    hair: new THREE.MeshStandardMaterial({ map: assets.hair, alphaTest: 0.35, alphaToCoverage: true, roughness: 0.5, side: THREE.DoubleSide, vertexColors: true }),
    ...WARDROBE[who](assets),
  };
  // The outer group is left at its natural size, so a scene can grow her in.
  const figure = new THREE.Group();
  const group = new THREE.Group();
  group.scale.setScalar(SCALE);
  figure.add(group);
  for (const [part, material] of Object.entries(materials)) {
    const mesh = assets.women.getObjectByName(`${who}_${part}`);
    if (!(mesh instanceof THREE.Mesh)) continue;
    const copy = mesh.clone();
    copy.material = material;
    copy.castShadow = copy.receiveShadow = true;
    group.add(copy);
  }
  return figure;
}
