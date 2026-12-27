/** The photographs and cloth the lake needs before its first frame. */
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";

import partsUrl from "@/assets/home/table/samovar-parts.webp";
import walnutUrl from "@/assets/home/table/walnut.webp";
import wrapUrl from "@/assets/home/table/samovar-wrap.webp";
import carvingNormalUrl from "@/assets/lake/boat/carving-normal.webp";
import carvingUrl from "@/assets/lake/boat/carving.webp";
import cloudUrl from "@/assets/lake/boat/cloud.webp";
import crewelHeightUrl from "@/assets/lake/boat/crewel-height.webp";
import crewelUrl from "@/assets/lake/boat/crewel.webp";
import hullHeightUrl from "@/assets/lake/boat/hull-height.webp";
import hullUrl from "@/assets/lake/boat/hull.webp";
import linenNormalUrl from "@/assets/lake/boat/linen-normal.webp";
import valanceUrl from "@/assets/lake/boat/valance.webp";
import deodarsUrl from "@/assets/lake/deodars.webp";
import lotusLeafUrl from "@/assets/lake/lotus/leaf.webp";
import lotusPetalUrl from "@/assets/lake/lotus/petal.webp";
import embroideryUrl from "@/assets/lake/women/embroidery.webp";
import friendUrl from "@/assets/lake/women/friend.webp";
import hairUrl from "@/assets/lake/women/hair.webp";
import hostUrl from "@/assets/lake/women/host.webp";
import rowerUrl from "@/assets/lake/women/rower.webp";
import seamsUrl from "@/assets/lake/women/seams.webp";
import womenUrl from "@/assets/lake/women/women.glb?url";

const COLOUR = {
  wrap: wrapUrl,
  parts: partsUrl,
  /** Four conifers side by side, rendered from Fir Sapling Medium by Poly Haven (CC0). */
  deodars: deodarsUrl,
  walnut: walnutUrl,
  /** Chain-stitch vines on linen. Tiles both ways. */
  crewel: crewelUrl,
  /** One scallop of the canopy's edging. Tiles sideways. */
  valance: valanceUrl,
  /** Fourteen nailed planks, from one gunwale round under the keel to the other. */
  hull: hullUrl,
  carving: carvingUrl,
  /** The name board. Transparent around the edges. */
  cloud: cloudUrl,
  /** A leaf from above, and one petal with its base at the bottom. */
  lotusLeaf: lotusLeafUrl,
  lotusPetal: lotusPetalUrl,
};

/** Height and normal maps, which hold numbers rather than colours. */
const RELIEF = {
  crewelHeight: crewelHeightUrl,
  hullHeight: hullHeightUrl,
  carvingNormal: carvingNormalUrl,
  linenNormal: linenNormalUrl,
};

/** Pictures that belong to `women.glb`, whose texture coordinates start at the top. */
const WOMEN = { host: hostUrl, friend: friendUrl, rower: rowerUrl, hair: hairUrl };
const WOMEN_MASK = { embroidery: embroideryUrl, seams: seamsUrl };

type Pictures = typeof COLOUR & typeof RELIEF & typeof WOMEN & typeof WOMEN_MASK;
export type LakeAssets = Record<keyof Pictures, THREE.Texture> & { women: THREE.Group };

export async function loadLakeAssets(): Promise<LakeAssets> {
  const loader = new THREE.TextureLoader();
  const load = (urls: Record<string, string>, colour: boolean, flipY = true) =>
    Object.entries(urls).map(async ([name, url]) => {
      const t = await loader.loadAsync(url);
      if (colour) t.colorSpace = THREE.SRGBColorSpace;
      t.flipY = flipY;
      t.anisotropy = 8;
      return [name, t] as const;
    });
  const [women, ...pictures] = await Promise.all([
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(womenUrl).then((g) => g.scene),
    ...load(COLOUR, true), ...load(RELIEF, false), ...load(WOMEN, true, false), ...load(WOMEN_MASK, false, false),
  ]);
  return { ...Object.fromEntries(pictures), women } as LakeAssets;
}

/** The same picture, repeated its own number of times. */
export function tiled(t: THREE.Texture, x: number, y: number) {
  const c = t.clone();
  c.wrapS = c.wrapT = THREE.RepeatWrapping;
  c.repeat.set(x, y);
  return c;
}
