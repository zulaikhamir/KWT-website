/** Photographs and the one ready-made model the turntable needs, loaded together. */
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";

import clothUrl from "@/assets/home/table/book-cloth.webp";
import clothNormalUrl from "@/assets/home/table/book-cloth-normal.webp";
import borderUrl from "@/assets/home/table/carve-border.webp";
import borderNormalUrl from "@/assets/home/table/carve-border-normal.webp";
import starUrl from "@/assets/home/table/carve-star.webp";
import starNormalUrl from "@/assets/home/table/carve-star-normal.webp";
import walnutUrl from "@/assets/home/table/walnut.webp";
import homepageUrl from "@/assets/home/table/homepage.webp";
import barkUrl from "@/assets/home/table/bark.webp";
import autumnUrl from "@/assets/home/table/chinar-autumn.webp";
import greenUrl from "@/assets/home/table/chinar-green.webp";
import macbookUrl from "@/assets/home/table/macbook.glb?url";
import partsUrl from "@/assets/home/table/samovar-parts.webp";
import wrapUrl from "@/assets/home/table/samovar-wrap.webp";

export type TableAssets = {
  /** Walnut grain: Black Walnut Veneer 02 by Poly Haven (CC0), darkened. */
  walnut: THREE.Texture;
  /** One wave of the carved vine; it repeats end to end. */
  border: THREE.Texture;
  borderNormal: THREE.Texture;
  /** The carved ring of leaves in the middle of the table. */
  star: THREE.Texture;
  starNormal: THREE.Texture;
  /** The top of this home page, for the laptop screen. Retake it when the hero changes. */
  homepage: THREE.Texture;
  /** The samovar's engraving, an eighth of the way round at a time, foot to finial. */
  wrap: THREE.Texture;
  /** The samovar's spout and handle, seen from the side. */
  parts: THREE.Texture;
  /** Bookbinding cloth: Book Pattern by Poly Haven (CC0), greyed so each book can dye it. */
  cloth: THREE.Texture;
  clothNormal: THREE.Texture;
  green: THREE.Texture;
  autumn: THREE.Texture;
  bark: THREE.Texture;
  /**
   * "macbook pro M3 16 inch 2024" by jackbaeten, CC BY 4.0, simplified and with
   * the lid split off. The licence asks for the credit shown in the footer.
   * https://sketchfab.com/3d-models/macbook-pro-m3-16-inch-2024-8e34fc2b303144f78490007d91ff57c4
   */
  macbook: THREE.Object3D;
};

export async function loadTableAssets(): Promise<TableAssets> {
  const loader = new THREE.TextureLoader();
  const load = async (url: string) => {
    const t = await loader.loadAsync(url);
    t.anisotropy = 8;
    return t;
  };
  const photo = async (url: string) => {
    const t = await load(url);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  const [wrap, parts, green, autumn, bark, walnut, border, borderNormal, star, starNormal, homepage, cloth, clothNormal, macbook] = await Promise.all([
    photo(wrapUrl), photo(partsUrl), photo(greenUrl), photo(autumnUrl), photo(barkUrl),
    photo(walnutUrl), photo(borderUrl), load(borderNormalUrl), photo(starUrl), load(starNormalUrl), photo(homepageUrl),
    photo(clothUrl), load(clothNormalUrl),
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(macbookUrl).then((g) => g.scene),
    // The book titles are drawn in the site's typeface, so it has to be here first.
    document.fonts.load("650 40px 'Mona Sans Variable'").catch(() => []),
  ]);
  // Mirrored, the weave runs on without a seam.
  for (const t of [cloth, clothNormal]) t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping;
  return { wrap, parts, green, autumn, bark, walnut, border, borderNormal, star, starNormal, homepage, cloth, clothNormal, macbook };
}
