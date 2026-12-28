/**
 * Char Chinar, the small island in Dal Lake named after its four chinar trees:
 * a low stone-edged rectangle of grass with a tree at each corner. Here every
 * tree stands in its own season, and so does the ground beneath it.
 */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

import stoneUrl from "@/assets/home/chinar/stone.webp";

import { buildCrown, buildFalling, buildWood, clamp, PER_SPRIG, setYear, yearUniforms, type ChinarAssets, type Year } from "./chinarTree";
import { growGrass } from "./grass";
import { mulberry, noise } from "./noise";

/** Half the island's length and depth. The real one is roughly 40 metres by 30. */
const HALF_X = 21, HALF_Z = 19;
const TREE = 1.18;

/** Left to right as you row in: spring, summer, autumn, winter. */
export const TREES = [
  { x: -15, z: -13.5, season: 0.2, turn: 0.4, ground: new THREE.Color("#c6d98c") },
  { x: -14, z: 12.5, season: 1, turn: 2.3, ground: new THREE.Color("#8fb562") },
  { x: 15, z: -13.5, season: 1.93, turn: 4.1, ground: new THREE.Color("#d8a85c") },
  { x: 14, z: 12.5, season: 3, turn: 5.2, ground: new THREE.Color("#f1f5fc") },
];

/** 0 in the middle, 1 at the wall, more than 1 on the water. */
const outward = (x: number, z: number) => ((Math.abs(x) / HALF_X) ** 6 + (Math.abs(z) / HALF_Z) ** 6) ** (1 / 6);

export function islandHeight(x: number, z: number) {
  const k = outward(x, z);
  if (k > 1) return 0.03;
  // Level in the middle, where the carpet lies
  const rough = clamp((Math.hypot(x, z) - 3.5) / 4);
  return 0.82 + 0.34 * (1 - k * k) + (noise(x * 0.4 + 9, z * 0.4 + 4) - 0.5) * 0.22 * rough;
}

/** How much each tree's season has hold of a point, adding up to 1. */
function hold(x: number, z: number) {
  const wander = (noise(x * 0.45 + 3, z * 0.45 + 7) - 0.5) * 5 + (noise(x * 1.7, z * 1.7 + 2) - 0.5) * 2;
  const near = TREES.map((t, i) => Math.exp(-(Math.hypot(x - t.x, z - t.z) + (i % 2 ? wander : -wander)) / 1.5));
  const all = near.reduce((a, b) => a + b);
  return near.map((n) => n / all);
}

const colourAt = (w: number[], to = new THREE.Color()) => {
  to.setRGB(0, 0, 0);
  TREES.forEach((t, i) => { to.r += t.ground.r * w[i]; to.g += t.ground.g * w[i]; to.b += t.ground.b * w[i]; });
  return to;
};

function buildGround(turf: THREE.Texture) {
  const RINGS = 80, SPOKES = 260;
  const pos: number[] = [], tone: number[] = [], snow: number[] = [], index: number[] = [];
  const c = new THREE.Color();
  for (let i = 0; i <= RINGS; i++) {
    for (let j = 0; j <= SPOKES; j++) {
      const a = (j / SPOKES) * Math.PI * 2, dx = Math.cos(a), dz = Math.sin(a);
      const r = (Math.max(i, 0.01) / RINGS) * 0.995 / outward(dx, dz);
      const x = dx * r, z = dz * r, w = hold(x, z);
      pos.push(x, islandHeight(x, z), z);
      colourAt(w, c).multiplyScalar(0.86 + noise(x * 0.8, z * 0.8) * 0.26);
      tone.push(c.r, c.g, c.b);
      snow.push(w[3]);
      if (i < RINGS && j < SPOKES) {
        const p = i * (SPOKES + 1) + j, q = p + SPOKES + 1;
        index.push(p, p + 1, q, p + 1, q + 1, q);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(tone, 3));
  g.setAttribute("aSnow", new THREE.Float32BufferAttribute(snow, 1));
  g.setIndex(index);
  g.computeVertexNormals();
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 });
  material.onBeforeCompile = (s) => {
    s.uniforms.uTurf = { value: turf };
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nattribute float aSnow; varying float vSnow; varying vec2 vAt;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvAt = position.xz; vSnow = aSnow;");
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform sampler2D uTurf; varying float vSnow; varying vec2 vAt;")
      .replace("#include <map_fragment>", "diffuseColor.rgb *= mix(texture2D(uTurf, vAt * 0.21).rgb * texture2D(uTurf, vAt.yx * 0.047 + 0.3).rgb * 1.7, vec3(1.0), smoothstep(0.35, 0.8, vSnow));");
  };
  const mesh = new THREE.Mesh(g, material);
  mesh.receiveShadow = true;
  return mesh;
}

/** The wall that keeps the lake out, a row of flat stones along its top, and steps down to the boats. */
function buildEdge(stone: THREE.Texture, rnd: () => number) {
  const group = new THREE.Group();
  const SPOKES = 420, rim: THREE.Vector3[] = [];
  for (let j = 0; j <= SPOKES; j++) {
    const a = (j / SPOKES) * Math.PI * 2, r = 1 / outward(Math.cos(a), Math.sin(a));
    rim.push(new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r));
  }
  const pos: number[] = [], uv: number[] = [], tone: number[] = [], index: number[] = [];
  const LEVELS = [-0.5, 0.02, 0.18, 0.45, 0.84];
  let along = 0;
  rim.forEach((p, j) => {
    if (j) along += p.distanceTo(rim[j - 1]);
    LEVELS.forEach((y, k) => {
      const lean = 1 + (0.84 - y) * 0.012 + (noise(along * 0.9, y * 4) - 0.5) * 0.008;
      pos.push(p.x * lean, y, p.z * lean);
      uv.push(along / 3.1, y / 3.1);
      tone.push(...new Array(3).fill([0.35, 0.4, 0.66, 1, 1.08][k])); // dark where the water reaches
      if (j < SPOKES && k < LEVELS.length - 1) {
        const a = j * LEVELS.length + k, b = a + LEVELS.length;
        index.push(a, a + 1, b, b, a + 1, b + 1);
      }
    });
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute("color", new THREE.Float32BufferAttribute(tone, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  const masonry = new THREE.MeshStandardMaterial({ map: stone, bumpMap: stone, bumpScale: 2, color: "#f4ece0", vertexColors: true, roughness: 0.95, side: THREE.DoubleSide });
  const wall = new THREE.Mesh(g, masonry);
  wall.receiveShadow = true;
  group.add(wall);

  // Each stone shows a small, plain patch of the photo.
  const block = new RoundedBoxGeometry(1, 1, 1, 3, 0.09);
  const buv = block.attributes.uv;
  for (let i = 0; i < buv.count; i++) buv.setXY(i, 0.45 + buv.getX(i) * 0.13, 0.41 + buv.getY(i) * 0.09);
  const stones: THREE.Matrix4[] = [];
  const m = new THREE.Object3D();
  let next = 0;
  along = 0;
  rim.forEach((p, j) => {
    if (!j) return;
    along += p.distanceTo(rim[j - 1]);
    if (along < next) return;
    const length = 0.75 + rnd() * 0.85;
    next = along + length;
    const ahead = rim[Math.min(SPOKES, j + 3)];
    m.position.set((p.x + ahead.x) / 2, 0.84 + rnd() * 0.05, (p.z + ahead.z) / 2);
    if (p.z > 0 && Math.abs(m.position.x) < 2.3) return; // the landing
    m.rotation.set((rnd() - 0.5) * 0.05, -Math.atan2(ahead.z - p.z, ahead.x - p.x) + (rnd() - 0.5) * 0.06, (rnd() - 0.5) * 0.04);
    m.scale.set(length * 0.98, 0.24 + rnd() * 0.06, 0.62 + rnd() * 0.16);
    m.updateMatrix();
    stones.push(m.matrix.clone());
  });
  m.rotation.set(0, 0, 0);
  // Steps, then a few flat stones across the grass to the carpet
  for (let i = 0; i < 4; i++) {
    m.position.set((rnd() - 0.5) * 0.12, 0.72 - i * 0.24, HALF_Z + i * 0.52);
    m.scale.set(4.5, 0.3, 0.8);
    m.updateMatrix();
    stones.push(m.matrix.clone());
  }
  for (let i = 0; i < 8; i++) {
    const z = 17.6 - i * 1.4, x = Math.sin(i * 1.7) * 0.28;
    m.position.set(x, islandHeight(x, z) - 0.03, z);
    m.rotation.y = (rnd() - 0.5) * 0.5;
    m.scale.set(1.35 + rnd() * 0.4, 0.14, 0.85 + rnd() * 0.2);
    m.updateMatrix();
    stones.push(m.matrix.clone());
  }
  const cut = new THREE.InstancedMesh(block, new THREE.MeshStandardMaterial({ map: stone, bumpMap: stone, bumpScale: 1.4, roughness: 0.95 }), stones.length);
  const tint = new THREE.Color();
  stones.forEach((s, i) => {
    cut.setMatrixAt(i, s);
    cut.setColorAt(i, tint.setHSL(0.09, 0.14, 0.72 + rnd() * 0.24).multiplyScalar(1.25));
  });
  cut.castShadow = cut.receiveShadow = true;
  cut.frustumCulled = false;
  group.add(cut);
  return group;
}

/**
 * Fewer, larger sprigs than the tree that stands alone. A random third comes
 * first, so the reflection can be drawn from those only.
 */
function thin(sprigs: Int16Array, rnd: () => number, share: number) {
  const n = sprigs.length / PER_SPRIG;
  const kept = Array.from({ length: n }, (_, i) => i).filter(() => rnd() < share);
  const first = kept.filter(() => rnd() < 0.34), chosen = new Set(first);
  const order = [...first, ...kept.filter((i) => !chosen.has(i))];
  const out = new Int16Array(order.length * PER_SPRIG);
  order.forEach((from, to) => {
    out.set(sprigs.subarray(from * PER_SPRIG, (from + 1) * PER_SPRIG), to * PER_SPRIG);
    out[to * PER_SPRIG + 7] = Math.min(32767, out[to * PER_SPRIG + 7] * (1 + (1 - share) * 0.5));
  });
  return { sprigs: out, mirrored: first.length };
}

/** Petals under the spring tree and snow under the winter one. */
function buildFlurry(rnd: () => number, time: { value: number }, scale: { value: number }) {
  const PETALS = 60, FLAKES = 420, at: number[] = [], seed: number[] = [];
  for (let i = 0; i < PETALS + FLAKES; i++) {
    const t = i < PETALS ? TREES[0] : TREES[3];
    const a = rnd() * 6.283, r = Math.sqrt(rnd()) * 9.5;
    at.push(t.x + Math.cos(a) * r, rnd() * 14, t.z + Math.sin(a) * r);
    seed.push(rnd() * 0.999 + (i < PETALS ? 0 : 1));
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(at, 3));
  g.setAttribute("aSeed", new THREE.Float32BufferAttribute(seed, 1));
  const points = new THREE.Points(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { uTime: time, uScale: scale },
    vertexShader: /* glsl */ `
      uniform float uTime, uScale; attribute float aSeed; varying float vWinter, vShow;
      void main() {
        vWinter = step(1.0, aSeed);
        vec3 p = position;
        p.y = 0.9 + mod(p.y - uTime * mix(0.4, 0.75, vWinter) * (0.7 + fract(aSeed) * 0.8), 14.0);
        p.x += sin(uTime * 0.6 + aSeed * 40.0) * 0.6;
        vec4 v = modelViewMatrix * vec4(p, 1.0);
        vShow = smoothstep(5.0, 11.0, -v.z) * smoothstep(14.9, 12.5, p.y);
        gl_PointSize = uScale * mix(0.15, 0.12, vWinter) * (0.7 + fract(aSeed * 17.0) * 0.7) / -v.z;
        gl_Position = projectionMatrix * v;
      }`,
    fragmentShader: /* glsl */ `
      varying float vWinter, vShow;
      void main() {
        float d = length((gl_PointCoord - 0.5) * vec2(1.0, mix(1.5, 1.0, vWinter)));
        gl_FragColor = vec4(mix(vec3(0.93, 0.5, 0.64), vec3(1.0), vWinter), vShow * smoothstep(0.5, 0.26, d) * 0.92);
        #include <colorspace_fragment>
      }`,
  }));
  points.frustumCulled = false;
  return points;
}

export function buildIsland(assets: ChinarAssets, scale: { value: number }) {
  const group = new THREE.Group();
  const rnd = mulberry(17);
  const stone = new THREE.TextureLoader().load(stoneUrl);
  stone.colorSpace = THREE.SRGBColorSpace;
  stone.wrapS = stone.wrapT = THREE.RepeatWrapping;
  stone.anisotropy = 8;
  group.add(buildGround(assets.ground), buildEdge(stone, rnd));

  const years: Year[] = [], shadows: THREE.Material[] = [];
  const crowns: { of: THREE.InstancedBufferGeometry; all: number; mirrored: number }[] = [];
  for (const t of TREES) {
    const year = yearUniforms();
    setYear(year, t.season);
    years.push(year);
    const tree = new THREE.Group();
    tree.position.set(t.x, islandHeight(t.x, t.z) - 0.05, t.z);
    tree.rotation.y = t.turn;
    tree.scale.setScalar(TREE);
    tree.updateMatrix();
    // In winter only twigs are left, and there is no need to draw every one.
    const { sprigs, mirrored } = thin(assets.sprigs, rnd, t.season === 3 ? 0.34 : 0.45);
    const crown = buildCrown({ ...assets, sprigs }, year);
    shadows.push(crown.shadow);
    crowns.push({ of: crown.mesh.geometry as THREE.InstancedBufferGeometry, all: sprigs.length / PER_SPRIG, mirrored });
    tree.add(buildWood(assets, year), crown.mesh);
    if (t.season > 1.5 && t.season < 2.5) {
      const p = new THREE.Vector3(), back = tree.matrix.clone().invert();
      tree.add(buildFalling(assets, year, rnd, (x, z) => {
        p.set(x, 0, z).applyMatrix4(tree.matrix);
        p.y = islandHeight(p.x, p.z);
        return p.applyMatrix4(back).y;
      }, { drifting: 150, litter: 5200 }));
    }
    group.add(tree);
  }

  const summer = yearUniforms();
  setYear(summer, 1);
  years.push(summer);
  const blade = mulberry(31);
  const grass = growGrass(blade, summer, 30000, () => {
    for (;;) {
      const x = (blade() * 2 - 1) * HALF_X, z = (blade() * 2 - 1) * HALF_Z;
      // Not through the carpet, nor the stones that lead to it
      if (outward(x, z) > 0.965 || (Math.abs(x) < 3.1 && Math.abs(z) < 4.2) || (z > 4 && Math.abs(x) < 0.9 && blade() < 0.85)) continue;
      const w = hold(x, z);
      if (blade() < w[3] * 1.15) continue;
      const tint = colourAt(w).multiplyScalar(0.85);
      return { x, y: islandHeight(x, z), z, thick: clamp(noise(x * 0.5 + 40, z * 0.5) * 1.3 - 0.1) * (1 - w[2] * 0.4), tint };
    }
  });
  const flurry = buildFlurry(rnd, summer.uTime, scale);
  group.add(grass, flurry);

  return {
    group,
    setTime: (t: number) => { for (const y of years) y.uTime.value = t; },
    /** Draw less while the lake's mirror image is being made. */
    setMirrored: (on: boolean) => {
      grass.visible = flurry.visible = !on;
      for (const c of crowns) c.of.instanceCount = on ? c.mirrored : c.all;
    },
    dispose: () => {
      for (const s of shadows) s.dispose();
      for (const t of [assets.autumn, assets.trunk, assets.limb, assets.ground]) t.dispose();
    },
  };
}
