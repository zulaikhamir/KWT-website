/**
 * Grow: a young chinar in a white ceramic pot. The leaves are photographs of a real
 * chinar leaf, bent into shape; a few have already turned for autumn.
 */
import * as THREE from "three";

import { canvasTexture, leafGeometry, smooth, taper, turned, V, type Prop } from "./propKit";
import { add, mat } from "./shikara";
import type { TableAssets } from "./tableAssets";

const UP = V(0, 1, 0);

const rand = (n: number) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };

type Leaf = { at: THREE.Vector3; q: THREE.Quaternion; size: number; delay: number; autumn: boolean };

/** Turns a leaf so its midrib runs along `along` and its face looks up. */
function facing(along: THREE.Vector3, roll: number) {
  const z = UP.clone().addScaledVector(along, -UP.dot(along)).normalize();
  const x = new THREE.Vector3().crossVectors(along, z);
  return new THREE.Quaternion()
    .setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, along, z))
    .multiply(new THREE.Quaternion().setFromAxisAngle(UP, roll));
}

export function buildSapling({ green, autumn, bark: barkPhoto }: TableAssets): Prop {
  const group = new THREE.Group();

  // Glazed white: a soft foot, a rolled lip, and a saucer to catch the water.
  const glaze = new THREE.MeshPhysicalMaterial({ color: "#f3f1ec", roughness: 0.32, clearcoat: 0.8, clearcoatRoughness: 0.12, envMapIntensity: 0.75, side: THREE.DoubleSide });
  add(group, turned([[0, 0.012], [0.38, 0.01], [0.47, 0.03], [0.5, 0.075], [0.485, 0.085], [0.44, 0.05], [0, 0.045]], 80), glaze);
  add(group, turned([[0.3, 0.05], [0.35, 0.06], [0.385, 0.12], [0.43, 0.36], [0.468, 0.62], [0.488, 0.74], [0.5, 0.775], [0.488, 0.8], [0.462, 0.785], [0.448, 0.72], [0.435, 0.6]], 80), glaze);

  const earth = canvasTexture(256, 256, (g) => {
    g.fillStyle = "#3d271b";
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2600; i++) {
      g.fillStyle = ["#241610", "#573a28", "#6d4d37", "#2f1d14"][i % 4];
      const s = 1 + Math.random() * 4;
      g.fillRect(Math.random() * 256, Math.random() * 256, s, s);
    }
  });
  const soil = add(group, new THREE.SphereGeometry(0.44, 40, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat("#ffffff", 1, { map: earth, bumpMap: earth, bumpScale: 5, envMapIntensity: 0.3 }), 0, 0.62);
  soil.scale.y = 0.16;

  barkPhoto.wrapS = barkPhoto.wrapT = THREE.RepeatWrapping;
  barkPhoto.repeat.set(3, 1);
  const bark = mat("#e9d3bd", 0.95, { map: barkPhoto, bumpMap: barkPhoto, bumpScale: 2, envMapIntensity: 0.4 });
  const stalk = mat("#a9a552", 0.6);

  const leaves: Leaf[] = [];
  const grow = (from: THREE.Vector3, angle: number, size: number, droop: number, reach: number) => {
    const n = leaves.length;
    const outward = V(Math.cos(angle), 0, Math.sin(angle));
    const at = from.clone().addScaledVector(outward, reach).addScaledVector(UP, reach * 0.55);
    add(group, taper([from, from.clone().addScaledVector(outward, reach * 0.45).addScaledVector(UP, reach * 0.42), at], 0.011, 0.007, 8), stalk);
    const along = outward.multiplyScalar(Math.cos(droop)).addScaledVector(UP, -Math.sin(droop)).normalize();
    leaves.push({ at, q: facing(along, (rand(n + 20) - 0.5) * 0.7), size, delay: ((at.y - 0.9) / 1.5) * 0.45 + rand(n + 3) * 0.15, autumn: rand(n + 61) > 0.8 });
  };

  // A stem that wanders a little, with a branch every so often.
  const stem = [V(0, 0.6, 0), V(0.035, 0.98, 0.02), V(-0.035, 1.35, -0.01), V(0.03, 1.72, 0.02), V(0, 2.06, 0)];
  const spine = new THREE.CatmullRomCurve3(stem);
  add(group, taper(stem, 0.052, 0.014, 40), bark);
  const GOLDEN = 2.4;
  for (let b = 0; b < 7; b++) {
    const t = 0.3 + b * 0.093;
    const a = b * GOLDEN + 0.7;
    const root = spine.getPointAt(t);
    const reach = 0.4 - b * 0.038;
    const dir = V(Math.cos(a), 0, Math.sin(a));
    const mid = root.clone().addScaledVector(dir, reach * 0.55).addScaledVector(UP, reach * 0.28);
    const tip = root.clone().addScaledVector(dir, reach).addScaledVector(UP, reach * 0.75);
    add(group, taper([root, mid, tip], 0.021, 0.009, 12), bark);
    const size = 0.56 - b * 0.026;
    grow(mid, a + 1.15, size * 0.9, 0.75, 0.13);
    grow(mid, a - 1.15, size * 0.95, 0.85, 0.13);
    grow(tip, a + 0.75, size, 0.6, 0.12);
    grow(tip, a - 0.75, size * 0.92, 0.5, 0.12);
    grow(tip, a, size * 0.8, 0.15, 0.1);
  }
  const top = spine.getPointAt(1);
  for (let i = 0; i < 5; i++) grow(top, i * 1.257 + 0.3, 0.4 - i * 0.03, 0.35 - i * 0.16, 0.09);

  const leaf = leafGeometry();
  const tint = ["#ffffff", "#e9f2d2", "#d6e8c4", "#fff6cf"].map((c) => new THREE.Color(c));
  const beds = [false, true].map((turning) => {
    const own = leaves.filter((l) => l.autumn === turning);
    const photo = turning ? autumn : green;
    const mesh = new THREE.InstancedMesh(leaf, mat("#ffffff", 0.58, {
      map: photo,
      // Light coming through the blade.
      emissive: "#ffffff", emissiveMap: photo, emissiveIntensity: 0.07,
      side: THREE.DoubleSide, alphaTest: 0.5, alphaToCoverage: true, envMapIntensity: 0.6,
    }), own.length);
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    own.forEach((_, i) => mesh.setColorAt(i, tint[Math.floor(rand(i + 31) * tint.length)]));
    group.add(mesh);
    return { mesh, own };
  });

  // Two that have already fallen beside the pot.
  for (const [x, z, turn, size] of [[0.66, 0.42, 0.9, 0.42], [-0.5, 0.66, -2.2, 0.36]]) {
    const fallen = add(group, leaf, beds[1].mesh.material as THREE.Material, x, 0.05, z);
    fallen.rotation.set(-Math.PI / 2, 0, turn);
    fallen.scale.set(size, size, size * 0.4);
  }

  const m = new THREE.Matrix4();
  const s = new THREE.Vector3();
  const sway = new THREE.Quaternion();
  const axis = V(1, 0, 0.4).normalize();
  return {
    group,
    update: (on, time) => {
      for (const { mesh, own } of beds) {
        own.forEach((l, i) => {
          const grown = 0.62 + 0.38 * smooth((on - l.delay) / 0.35);
          sway.setFromAxisAngle(axis, Math.sin(time * 1.3 + l.delay * 20 + i) * 0.045).multiply(l.q);
          mesh.setMatrixAt(i, m.compose(l.at, sway, s.setScalar(l.size * grown)));
        });
        mesh.instanceMatrix.needsUpdate = true;
      }
    },
  };
}
