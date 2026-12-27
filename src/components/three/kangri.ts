/**
 * Give back: a kangri, the fire pot Kashmiris carry under a pheran in winter.
 * Modelled on the one in archive/public/techmeetup_asset/kangir.jpg: a clay bowl of
 * coals inside a cane basket that is woven here strand by strand, over red and
 * green foil, with a bound handle, a cane back and rings round the skirt.
 */
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

import { canvasTexture, pts, sweep, V, type Prop } from "./propKit";
import { add, mat } from "./shikara";

const TAU = Math.PI * 2;
const rand = (n: number) => { const x = Math.sin(n * 91.7) * 24634.6345; return x - Math.floor(x); };
const around = (angle: number, r: number, y: number) => V(Math.sin(angle) * r, y, Math.cos(angle) * r);

/** Gathers canes into one mesh, each a slightly different straw colour. */
class Weave {
  private parts: THREE.BufferGeometry[] = [];

  strand(points: THREE.Vector3[], radius: number, { closed = false, steps = points.length * 2, sides = 6, tone = "" } = {}) {
    const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points, closed), steps, radius, sides, closed);
    const n = this.parts.length;
    const c = new THREE.Color(tone || ["#d2b087", "#c39d70", "#dcc09c", "#b48c60", "#cba67a"][n % 5]);
    c.multiplyScalar(0.88 + rand(n) * 0.2);
    const count = g.attributes.position.count;
    const color = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) c.toArray(color, i * 3);
    g.setAttribute("color", new THREE.BufferAttribute(color, 3));
    this.parts.push(g);
  }

  /** Canes crossing over and under each other between two edges of the basket. */
  lattice(edge: (t: number) => [number, number], count: number, lean: number, radius: number) {
    const crossings = (lean * 2) / (TAU / count);
    for (let i = 0; i < count; i++) for (const way of [1, -1]) {
      this.strand(Array.from({ length: 11 }, (_, k) => {
        const t = k / 10;
        const [r, y] = edge(t);
        return around((i / count) * TAU + way * lean * (t - 0.5), r + way * Math.cos(t * crossings * Math.PI) * radius * 0.9, y);
      }), radius);
    }
  }

  /** Canes that run out to the edge, turn, and come back: a looped border. */
  loops(edge: (t: number) => [number, number], count: number, span: number, radius: number) {
    for (let i = 0; i < count; i++) {
      this.strand(Array.from({ length: 17 }, (_, k) => {
        const s = k / 16;
        const [r, y] = edge(Math.sin(s * Math.PI) ** 0.8);
        return around((i / count) * TAU + span * (s - 0.5), r + (s - 0.5) * radius * 2.6, y - (s - 0.5) * radius * 1.4);
      }), radius);
    }
  }

  /** A three-strand plait round the basket. */
  plait(r: number, y: number, radius: number, turns: number) {
    for (let j = 0; j < 3; j++) {
      const n = turns * 9;
      this.strand(Array.from({ length: n }, (_, k) => {
        const a = (k / n) * TAU;
        const p = a * turns + (j * TAU) / 3;
        return around(a, r + Math.sin(p * 2) * radius * 0.8, y + Math.sin(p) * radius * 1.7);
      }), radius, { closed: true, steps: n * 2 });
    }
  }

  build(material: THREE.Material, parent: THREE.Object3D) {
    const mesh = add(parent, mergeGeometries(this.parts), material);
    this.parts.forEach((g) => g.dispose());
    return mesh;
  }
}

/** Crinkled foil, red and green by turns, tucked behind the cane. */
function foil() {
  const crinkle = (color: boolean) => canvasTexture(1024, 128, (g) => {
    const panels = 10;
    for (let i = 0; i < panels; i++) {
      const x = (i * 1024) / panels;
      g.fillStyle = color ? (i % 2 ? "#0f7a4a" : "#d3202f") : "#808080";
      g.fillRect(x, 0, 1024 / panels + 1, 128);
      for (let k = 0; k < 70; k++) {
        const v = rand(i * 71 + k);
        g.fillStyle = v > 0.5 ? `rgba(255,255,255,${(v - 0.5) * 0.5})` : `rgba(0,0,0,${(0.5 - v) * 0.7})`;
        const cx = x + rand(k + i * 13) * (1024 / panels), cy = rand(k * 3 + i) * 128;
        g.beginPath();
        g.moveTo(cx, cy);
        g.lineTo(cx + rand(k + 5) * 26 - 13, cy + rand(k + 6) * 30);
        g.lineTo(cx + rand(k + 7) * 30, cy + rand(k + 8) * 22 - 11);
        g.fill();
      }
    }
  }, color);
  return mat("#ffffff", 0.34, { map: crinkle(true), bumpMap: crinkle(false), bumpScale: 4, metalness: 0.6, envMapIntensity: 0.8, side: THREE.DoubleSide });
}

/** Leather bound round the handle, with teal let in along the top. */
function binding() {
  const wraps = 26;
  const draw = (color: boolean) => canvasTexture(1040, 128, (g) => {
    for (let i = 0; i < wraps; i++) {
      const x = i * 40;
      const f = g.createLinearGradient(x, 0, x + 40, 0);
      f.addColorStop(0, color ? "#4c2111" : "#000");
      f.addColorStop(0.3, color ? ["#8a4522", "#7a3a19", "#96502b"][i % 3] : "#fff");
      f.addColorStop(0.75, color ? "#6f3317" : "#ddd");
      f.addColorStop(1, color ? "#451c0d" : "#000");
      g.fillStyle = f;
      g.fillRect(x, 0, 40, 128);
      if (color && i % 2) {
        g.fillStyle = "#1c5560";
        // The tube's seam falls on one of these, so it is drawn at both ends.
        for (const y of [-14, 114, 50]) g.fillRect(x + 5, y, 30, 28);
      }
    }
  }, color);
  return mat("#ffffff", 0.5, { map: draw(true), bumpMap: draw(false), bumpScale: 3, envMapIntensity: 0.6 });
}

/** A lump of charcoal: broken faces, pale ash on top. */
function coalGeometry(seed: number) {
  const g = new THREE.IcosahedronGeometry(1, 2);
  const p = g.attributes.position;
  const v = new THREE.Vector3();
  const cuts = Array.from({ length: 7 }, (_, i) => V(rand(seed + i) - 0.5, rand(seed + i + 20) - 0.5, rand(seed + i + 40) - 0.5).normalize());
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    cuts.forEach((c, k) => { const over = v.dot(c) - (0.45 + rand(seed + k + 60) * 0.25); if (over > 0) v.addScaledVector(c, -over); });
    p.setXYZ(i, v.x * 1.25, v.y * 0.8, v.z);
  }
  g.computeVertexNormals();
  const ash = new THREE.Color("#77706b"), char = new THREE.Color("#0e0b0b"), c = new THREE.Color();
  const color = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) c.lerpColors(char, ash, Math.max(0, g.attributes.normal.getY(i)) ** 2 * (0.15 + rand(seed + i) * 0.6)).toArray(color, i * 3);
  g.setAttribute("color", new THREE.BufferAttribute(color, 3));
  return g;
}

export function buildKangri(): Prop {
  const group = new THREE.Group();

  const fibre = canvasTexture(256, 64, (g) => {
    g.fillStyle = "#e8e8e8";
    g.fillRect(0, 0, 256, 64);
    for (let i = 0; i < 130; i++) {
      g.fillStyle = i % 2 ? "rgba(110,70,30,0.16)" : "rgba(255,255,255,0.35)";
      g.fillRect(rand(i) * 256 - 40, rand(i + 300) * 64, 40 + rand(i + 9) * 120, 1.5);
    }
  });
  const cane = mat("#ffffff", 0.52, { map: fibre, vertexColors: true, envMapIntensity: 0.6 });

  const weave = new Weave();
  const between = (a: [number, number], b: [number, number], bulge = 0) => (t: number): [number, number] =>
    [a[0] + (b[0] - a[0]) * t + Math.sin(t * Math.PI) * bulge, a[1] + (b[1] - a[1]) * t];
  // Foot, flaring to a looped edge on the table
  weave.loops(between([0.43, 0.36], [0.55, 0.02], -0.025), 40, 0.62, 0.0125);
  weave.plait(0.44, 0.37, 0.017, 20);
  // Skirt: the wide looped tier that hangs out over the foot
  weave.loops(between([0.68, 0.75], [0.88, 0.5], 0.02), 54, 0.52, 0.0125);
  weave.loops(between([0.46, 0.4], [0.84, 0.51], 0), 40, 0.4, 0.011);
  weave.plait(0.69, 0.76, 0.021, 27);
  // Collar
  weave.lattice(between([0.68, 0.79], [0.6, 1.04], 0.012), 46, 0.36, 0.0125);
  weave.plait(0.605, 1.06, 0.019, 25);

  // The cane back: ribs from the rear rim, gathered at the top of the handle
  const apex = V(0, 1.86, -0.03);
  for (let i = 0; i < 11; i++) {
    const a = Math.PI + (i - 5) * 0.21;
    const foot = around(a, 0.6, 1.06);
    const out = around(a, 0.59 - Math.abs(i - 5) * 0.012, 1.36);
    const gather = V((i - 5) * 0.017, 1.75, -0.13);
    for (const d of [-0.011, 0.011]) weave.strand([foot, out, V(out.x * 0.62, 1.62, out.z * 0.62), gather, apex].map((p) => p.clone().add(V(d, 0, 0))), 0.011, { steps: 26 });
  }
  for (const [y, r] of [[1.2, 0.605], [1.24, 0.603]]) {
    weave.strand(Array.from({ length: 13 }, (_, k) => around(Math.PI + (k - 6) * 0.19, r + (k % 2 ? 0.012 : -0.012), y)), 0.011, { steps: 50 });
  }
  // The knot where back and handle meet
  for (let k = 0; k < 5; k++) {
    const x = (k - 2) * 0.03;
    weave.strand(Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * TAU; return V(x + Math.sin(a) * 0.012, 1.845 + Math.cos(a) * 0.075, -0.045 + Math.sin(a) * 0.1); }), 0.0135, { closed: true, steps: 30 });
  }
  // Rings that swing from the skirt, plain and teal by turns
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * TAU + 0.1;
    const centre = around(a, 0.875, 0.42);
    const face = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), a + 0.5);
    for (const twist of [0, Math.PI]) {
      weave.strand(Array.from({ length: 20 }, (_, k) => {
        const b = (k / 20) * TAU, r = 0.068 + Math.cos(b * 7 + twist) * 0.007;
        return V(Math.cos(b) * r, Math.sin(b) * r, Math.sin(b * 7 + twist) * 0.007).applyQuaternion(face).add(centre);
      }), 0.0085, { closed: true, steps: 44, sides: 5, tone: i % 2 ? "#1f6470" : "" });
    }
  }
  weave.build(cane, group);

  // Foil and clay behind the cane
  const shine = foil();
  const tier = (list: [number, number][]) => add(group, new THREE.LatheGeometry(pts(list), 72), shine);
  tier([[0.51, 0.03], [0.4, 0.35]]);
  tier([[0.79, 0.545], [0.65, 0.74]]);
  tier([[0.655, 0.78], [0.575, 1.03]]);
  const clay = mat("#9a4f33", 0.88, { side: THREE.DoubleSide, envMapIntensity: 0.4 });
  add(group, new THREE.LatheGeometry(pts([[0, 0.03], [0.42, 0.04], [0.39, 0.36], [0.6, 0.55], [0.63, 0.75], [0.56, 1.04], [0.565, 1.075], [0.535, 1.085], [0.515, 1.05], [0.54, 0.9], [0.4, 0.84], [0, 0.82]]), 64), clay);

  // The handle, bound in leather
  const arch = [V(-0.59, 0.98, 0.08), V(-0.59, 1.2, 0.07), V(-0.49, 1.53, 0.04), V(-0.27, 1.79, 0.01), V(0, 1.87, 0), V(0.27, 1.79, 0.01), V(0.49, 1.53, 0.04), V(0.59, 1.2, 0.07), V(0.59, 0.98, 0.08)];
  add(group, sweep(arch, (t) => 0.06 + 0.006 * Math.abs(Math.sin(t * 26 * Math.PI)), 156), binding());

  // Coals
  const embers = canvasTexture(128, 128, (g) => {
    g.fillStyle = "#000000";
    g.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 15; i++) {
      const x = rand(i) * 128, y = rand(i + 40) * 128, r = 5 + rand(i + 80) * 14;
      const f = g.createRadialGradient(x, y, 0, x, y, r);
      f.addColorStop(0, i % 3 ? "#ff3d00" : "#ff8a1e");
      f.addColorStop(1, "rgba(120,20,0,0)");
      g.fillStyle = f;
      g.fillRect(0, 0, 128, 128);
    }
  });
  const pile = new THREE.Object3D();
  const beds = [3, 17, 42].map((seed, kind) => {
    const material = mat("#ffffff", 0.95, { vertexColors: true, flatShading: true, envMapIntensity: 0.3, emissive: "#ffffff", emissiveMap: embers });
    const mesh = new THREE.InstancedMesh(coalGeometry(seed), material, 18);
    for (let i = 0; i < 18; i++) {
      const n = i * 3 + kind;
      const r = 0.064 * Math.sqrt(n), a = n * 2.4;
      pile.position.set(Math.cos(a) * r, 1.0 - r * 0.12 + rand(n) * 0.03, Math.sin(a) * r);
      pile.rotation.set(rand(n + 1) * 0.9 - 0.45, rand(n + 2) * TAU, rand(n + 3) * 0.9 - 0.45);
      pile.scale.setScalar(0.062 + rand(n + 4) * 0.036);
      pile.updateMatrix();
      mesh.setMatrixAt(i, pile.matrix);
    }
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
    return material;
  });
  // The heat underneath, showing between the lumps
  const heart = mat("#1a0d08", 1, { envMapIntensity: 0.2, emissive: "#ff4708" });
  add(group, new THREE.CircleGeometry(0.53, 40), heart, 0, 0.975).rotation.x = -Math.PI / 2;

  const fire = new THREE.PointLight("#ff8a3c", 0, 3, 1.8);
  fire.position.set(0, 1.4, 0);
  group.add(fire);

  return {
    group,
    update: (on, time) => {
      beds.forEach((m, i) => { m.emissiveIntensity = (0.35 + 0.95 * on) * (0.78 + 0.22 * Math.sin(time * 1.7 + i * 2.1)); });
      heart.emissiveIntensity = 0.12 + on * (1.5 + 0.3 * Math.sin(time * 1.3));
      fire.intensity = on * (0.6 + 0.3 * Math.sin(time * 5) * Math.sin(time * 2.3));
    },
  };
}
