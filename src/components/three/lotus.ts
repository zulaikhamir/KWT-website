/**
 * The lotus beds of Dal Lake (Nelumbo nucifera): round leaves with no notch,
 * some flat on the water and some held up on stems, with flowers at every
 * stage from bud to seed pod.
 */
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

import type { LakeAssets } from "./lakeAssets";

/** A bed: its middle, how far it reaches each way, and how much grows there. */
type Bed = { x: number; z: number; rx: number; rz: number; flat: number; raised: number; flowers: number; low?: boolean };

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function surface(nu: number, nv: number, at: (u: number, v: number) => { p: THREE.Vector3; uv: [number, number] }) {
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let i = 0; i <= nu; i++) {
    for (let j = 0; j <= nv; j++) {
      const s = at(i / nu, j / nv);
      pos.push(s.p.x, s.p.y, s.p.z);
      uv.push(...s.uv);
      if (i < nu && j < nv) {
        const a = i * (nv + 1) + j, b = a + nv + 1;
        idx.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** A leaf of radius 1. `lift` cups it round its stem and ruffles the rim. */
function leaf(lift: number) {
  return surface(56, 12, (u, v) => {
    const a = u * Math.PI * 2, r = Math.max(v, 0.001);
    const ruffle = Math.sin(a * 3 + 0.6) * 0.5 + Math.sin(a * 5 + 2.1) * 0.32 + Math.sin(a * 8) * 0.16;
    const rim = r * r * r;
    const cup = lift * (0.4 * r - 0.5 * rim * r) + 0.05 * smooth(0, 0.35, r);
    const y = cup + rim * ruffle * (0.025 + lift * 0.17) + Math.cos(a * 21) * 0.006 * r;
    const out = r * (1 + 0.025 * ruffle);
    return { p: new THREE.Vector3(Math.cos(a) * out, y, Math.sin(a) * out), uv: [0.5 + Math.cos(a) * r * 0.468, 0.5 + Math.sin(a) * r * 0.468] };
  });
}

/** One petal, growing from the origin. `tilt` is how far it leans out from upright. */
function petal(turn: number, tilt: number, length: number, width: number) {
  const STEPS = 10;
  const out = new THREE.Vector3(Math.cos(turn), 0, Math.sin(turn));
  const side = new THREE.Vector3(-Math.sin(turn), 0, Math.cos(turn));
  // The middle line leans out at the base and curls back in towards the tip, like a spoon.
  const line: { p: THREE.Vector3; inward: THREE.Vector3 }[] = [];
  const p = out.clone().multiplyScalar(0.1);
  for (let j = 0; j <= STEPS; j++) {
    const a = tilt * (1.28 - 0.62 * (j / STEPS)) + 0.1;
    line.push({ p: p.clone(), inward: out.clone().multiplyScalar(-Math.cos(a)).setY(Math.sin(a)) });
    p.addScaledVector(out, (Math.sin(a) * length) / STEPS);
    p.y += (Math.cos(a) * length) / STEPS;
  }
  return surface(6, STEPS, (u, v) => {
    const s = u * 2 - 1, m = line[Math.round(v * STEPS)];
    const w = width * (0.3 + 0.7 * smooth(0, 0.55, v)) * Math.pow(Math.max(0, 1 - Math.pow(v, 3.4)), 0.72);
    const at = m.p.clone().addScaledVector(side, s * w * (1 - 0.12 * s * s)).addScaledVector(m.inward, s * s * w * 0.42);
    return { p: at, uv: [u, v] };
  });
}

/** Whorls of petals from the outside in; `open` runs from a closed bud (0) to a full flower (1). */
function petals(open: number, seed: number) {
  const WHORLS = [
    { n: 5, tilt: 1.32, length: 0.92, width: 0.27 },
    { n: 6, tilt: 1.02, length: 1, width: 0.3 },
    { n: 6, tilt: 0.7, length: 0.96, width: 0.29 },
    { n: 5, tilt: 0.42, length: 0.84, width: 0.25 },
  ];
  const wobble = (i: number, k: number) => Math.sin(i * 12.99 + k * 78.2 + seed) * 0.5;
  return mergeGeometries(WHORLS.flatMap(({ n, tilt, length, width }, w) =>
    Array.from({ length: n }, (_, i) => {
      const lean = 0.14 + (tilt - 0.14) * open + wobble(i, w) * 0.16 * open;
      return petal(((i + w * 0.45 + wobble(i, w + 9) * 0.22) / n) * Math.PI * 2, lean, length * (1 + wobble(i, w + 4) * 0.08), width * (0.72 + 0.28 * open));
    })))!;
}

function tinted(g: THREE.BufferGeometry, colour: string) {
  const c = new THREE.Color(colour), n = g.attributes.position.count;
  const a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) c.toArray(a, i * 3);
  g.setAttribute("color", new THREE.BufferAttribute(a, 3));
  return g.index ? g.toNonIndexed() : g;
}

/** The flat-topped seed pod, and the ring of stamens round it while the flower is open. */
function heart(top: string, body: string, stamens: boolean) {
  const parts = [
    tinted(new THREE.CylinderGeometry(0.2, 0.08, 0.26, 18, 1, true).translate(0, 0.2, 0), body),
    tinted(new THREE.CircleGeometry(0.2, 18).rotateX(-Math.PI / 2).translate(0, 0.33, 0), top),
  ];
  for (let i = 0; i < 13; i++) {
    const r = 0.16 * Math.sqrt((i + 0.4) / 13), a = i * 2.4;
    parts.push(tinted(new THREE.SphereGeometry(0.023, 6, 5).translate(Math.cos(a) * r, 0.335, Math.sin(a) * r), body));
  }
  for (let i = 0; stamens && i < 54; i++) {
    const a = i * 2.4, lean = 0.42 + (i % 5) * 0.1;
    const place = (g: THREE.BufferGeometry) => g.rotateZ(-lean).translate(0.09, 0.05, 0).rotateY(a);
    parts.push(tinted(place(new THREE.CylinderGeometry(0.008, 0.006, 0.3, 4, 1, true).translate(0, 0.15, 0)), "#f6dc8a"));
    parts.push(tinted(place(new THREE.CylinderGeometry(0.013, 0.013, 0.09, 4).translate(0, 0.33, 0)), "#eda81f"));
  }
  return mergeGeometries(parts)!;
}

/** Light passes through petals and leaves, so their far side is never dark. */
function thin(material: THREE.MeshStandardMaterial, amount: number, underside: string) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.underside = { value: new THREE.Color(underside) };
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform vec3 underside;")
      .replace("#include <color_fragment>", "#include <color_fragment>\nif (!gl_FrontFacing) diffuseColor.rgb *= underside;")
      .replace("#include <lights_fragment_end>", `#include <lights_fragment_end>
        #if NUM_DIR_LIGHTS > 0
          reflectedLight.directDiffuse += diffuseColor.rgb * directionalLights[0].color * ${amount.toFixed(2)} * max(0.0, dot(-normal, directionalLights[0].direction)) * RECIPROCAL_PI;
        #endif`);
  };
  return material;
}

export function buildLotus(assets: LakeAssets, beds: Bed[], rnd: () => number): THREE.Group {
  const group = new THREE.Group();
  const flat: THREE.Matrix4[] = [], raised: THREE.Matrix4[] = [], stems: THREE.Matrix4[] = [];
  const blooms: THREE.Matrix4[][] = [[], [], [], []];
  const place = (x: number, y: number, z: number, lean: number, size: number, tall = size) =>
    new THREE.Matrix4().compose(
      new THREE.Vector3(x, y, z),
      new THREE.Quaternion().setFromEuler(new THREE.Euler((rnd() - 0.5) * lean, rnd() * 6.283, (rnd() - 0.5) * lean)),
      new THREE.Vector3(size, tall, size));
  const stem = (x: number, z: number, height: number, thick: number) =>
    stems.push(new THREE.Matrix4().makeScale(thick, height, thick).setPosition(x, 0, z));

  for (const bed of beds) {
    const spot = () => {
      const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd());
      return [bed.x + Math.cos(a) * r * bed.rx, bed.z + Math.sin(a) * r * bed.rz] as const;
    };
    // Leaves on the water crowd together but hardly overlap.
    const taken: [number, number, number][] = [];
    for (let tries = 0; taken.length < bed.flat && tries < bed.flat * 30; tries++) {
      const [x, z] = spot(), r = 0.24 + rnd() * 0.26;
      if (taken.some(([a, b, c]) => Math.hypot(a - x, b - z) < (c + r) * 0.88)) continue;
      taken.push([x, z, r]);
      flat.push(place(x, 0.012 + (taken.length % 5) * 0.004, z, 0.03, r));
    }
    for (let i = 0; i < bed.raised; i++) {
      const [x, z] = spot(), h = 0.22 + rnd() * 0.36;
      stem(x, z, h, 0.013);
      raised.push(place(x, h, z, 0.5, 0.3 + rnd() * 0.16));
    }
    for (let i = 0; i < bed.flowers; i++) {
      const [x, z] = spot(), kind = [0, 1, 0, 2, 3][i % 5];
      const h = bed.low ? 0.1 + rnd() * 0.08 : 0.36 + rnd() * 0.36, size = [0.29, 0.29, 0.25, 0.4][kind] * (0.9 + rnd() * 0.2);
      stem(x, z, h + 0.02, 0.012);
      blooms[kind].push(place(x, h, z, kind === 2 ? 0.2 : 0.36, size));
    }
  }

  const tint = new THREE.Color();
  const instances = (g: THREE.BufferGeometry, m: THREE.Material, at: THREE.Matrix4[], vary = 0) => {
    if (!at.length) return;
    const mesh = new THREE.InstancedMesh(g, m, at.length);
    at.forEach((matrix, i) => {
      mesh.setMatrixAt(i, matrix);
      if (vary) mesh.setColorAt(i, tint.setRGB(1 - rnd() * vary, 1 - rnd() * vary * 0.5, 1 - rnd() * vary));
    });
    group.add(mesh);
  };

  const green = thin(new THREE.MeshStandardMaterial({ map: assets.lotusLeaf, roughness: 0.5, side: THREE.DoubleSide }), 0.7, "#dfe8b8");
  const pink = thin(new THREE.MeshStandardMaterial({ map: assets.lotusPetal, roughness: 0.55, side: THREE.DoubleSide }), 0.85, "#fff0f4");
  const painted = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, side: THREE.DoubleSide });
  instances(leaf(0), green, flat, 0.3);
  instances(leaf(1), green, raised, 0.24);
  instances(new THREE.CylinderGeometry(1, 1.15, 1, 7, 1, true).translate(0, 0.5, 0), new THREE.MeshStandardMaterial({ color: "#6d8d52", roughness: 0.8 }), stems);
  [1, 0.6, 0.02].forEach((open, k) => instances(petals(open, k * 3.1), pink, blooms[k], 0.08));
  const fresh = heart("#dfd36a", "#c9c555", true);
  instances(fresh, painted, blooms[0]);
  instances(fresh, painted, blooms[1]);
  instances(heart("#7d8f4c", "#5f7a42", false), painted, blooms[3]);
  return group;
}
