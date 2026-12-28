/** Learn: a MacBook on two tech books, open on this website. */
import * as THREE from "three";

import { buildBook, cube, overlap } from "./books";
import type { Prop } from "./propKit";
import type { TableAssets } from "./tableAssets";

/** The model is in centimetres; this makes it a little wider than the books. */
const SCALE = 0.0535;
/** Where the lid turns, in the model's own units. */
const HINGE = [0, -0.1, -12.4] as const;

export function buildLaptop(assets: TableAssets): Prop {
  const { macbook, homepage } = assets;
  const group = new THREE.Group();
  // Real books: Kak was born in Srinagar. The covers here are our own design.
  const lower = buildBook({
    title: "Programming with Objects", author: "Avinash Kak", size: [1.8, 0.27, 1.36], cloth: "#2a3d70", foil: "#f0cf93", mark: cube,
  }, assets);
  lower.position.z = 0.06;
  lower.rotation.y = 0.2;
  const upper = buildBook({
    title: "Co-Intelligence", author: "Ethan Mollick", size: [1.66, 0.23, 1.26], cloth: "#93304f", foil: "#fbeede", mark: overlap,
  }, assets);
  upper.position.set(-0.01, 0.27, 0.09);
  upper.rotation.y = -0.1;
  group.add(lower, upper);

  macbook.scale.setScalar(SCALE);
  macbook.position.set(0, 0.5 + 0.96 * SCALE, 0);
  group.add(macbook);

  const glow = new THREE.MeshBasicMaterial({ map: homepage, toneMapped: false });
  macbook.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    o.castShadow = o.receiveShadow = true;
    const name = (o.material as THREE.Material).name;
    if (name === "legend") o.castShadow = false;
    if (name !== "screen") return;
    // Stretch the picture from edge to edge of the display.
    const p = o.geometry.attributes.position;
    const box = new THREE.Box3().setFromBufferAttribute(p);
    const uv = new Float32Array(p.count * 2);
    for (let i = 0; i < p.count; i++) {
      uv[i * 2] = (p.getX(i) - box.min.x) / (box.max.x - box.min.x);
      uv[i * 2 + 1] = (p.getY(i) - box.min.y) / (box.max.y - box.min.y);
    }
    o.geometry.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    o.material = glow;
  });

  const lid = new THREE.Group();
  lid.position.set(...HINGE);
  macbook.add(lid);
  macbook.updateMatrixWorld(true);
  lid.attach(macbook.getObjectByName("lid")!);

  return {
    group,
    update: (on) => {
      // Modelled open; at the back of the table it is nearly shut.
      lid.rotation.x = 1.35 * (1 - on);
      glow.color.setScalar(0.45 + 0.55 * on);
    },
  };
}
