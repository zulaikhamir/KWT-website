/** Connect: an engraved silver samovar and three cups of noon chai. */
import * as THREE from "three";

import { canvasTexture, pts, sweep, V, type Prop } from "./propKit";
import { HANDLE, PARTS_BOX, PROFILE, SPOUT } from "./samovarShape";
import { add, mat } from "./shikara";
import type { TableAssets } from "./tableAssets";

/** Lays the side-on photo over a shape, so each point gets the colour it had. */
function projectPhoto(g: THREE.BufferGeometry) {
  const [left, bottom, right, top] = PARTS_BOX;
  const p = g.attributes.position;
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    uv[i * 2] = (p.getX(i) - left) / (right - left);
    uv[i * 2 + 1] = (p.getY(i) - bottom) / (top - bottom);
  }
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return g;
}

/** The samovar on its own, 2.35 units tall, spout to the left. */
export function buildPot({ wrap, parts }: Pick<TableAssets, "wrap" | "parts">): THREE.Group {
  const pot = new THREE.Group();
  // The photo shows a quarter of the way round; mirrored four times it closes.
  wrap.wrapS = THREE.MirroredRepeatWrapping;
  wrap.repeat.set(4, 1);
  const silver = mat("#ffffff", 0.23, { map: wrap, bumpMap: wrap, bumpScale: 1.1, metalness: 1, envMapIntensity: 2.3, side: THREE.DoubleSide });
  const cast = mat("#ffffff", 0.24, { map: parts, bumpMap: parts, bumpScale: 0.9, metalness: 1, envMapIntensity: 2.3 });

  add(pot, new THREE.LatheGeometry(pts(PROFILE), 112, -Math.PI / 4), silver);

  const last = SPOUT.length - 1;
  const radius = (t: number) => {
    const i = Math.min(last - 1, Math.floor(t * last));
    return THREE.MathUtils.lerp(SPOUT[i][2], SPOUT[i + 1][2], t * last - i);
  };
  // Even spacing along the points keeps each radius beside its own point.
  const path = new THREE.CatmullRomCurve3(SPOUT.map(([x, y]) => V(x, y, 0)));
  const lengths = path.getLengths(last * 20);
  const total = lengths[lengths.length - 1];
  const atLength = (s: number) => {
    const k = lengths.findIndex((l) => l >= s * total);
    return Math.max(0, k) / (last * 20);
  };
  add(pot, projectPhoto(sweep(SPOUT.map(([x, y]) => V(x, y, 0)), (s) => radius(atLength(s)), 60)), cast);

  const handle = new THREE.ExtrudeGeometry(new THREE.Shape(pts(HANDLE)), { depth: 0.05, bevelThickness: 0.022, bevelSize: 0.02, bevelOffset: -0.02, bevelSegments: 4 });
  handle.translate(0, 0, -0.025);
  add(pot, projectPhoto(handle), cast);
  return pot;
}

/** A small china cup of noon chai. */
export function buildCup(): THREE.Group {
  const cup = new THREE.Group();
  add(cup, new THREE.LatheGeometry(pts([[0, 0.02], [0.1, 0.01], [0.11, 0.03], [0.17, 0.09], [0.225, 0.2], [0.24, 0.29], [0.222, 0.29], [0.2, 0.2]]), 40), mat("#ffffff", 0.22));
  add(cup, new THREE.TorusGeometry(0.231, 0.011, 8, 40), mat("#3551a4", 0.4), 0, 0.285).rotation.x = Math.PI / 2;
  const tea = add(cup, new THREE.CircleGeometry(0.212, 32), mat("#e59aa9", 0.3), 0, 0.245);
  tea.rotation.x = -Math.PI / 2;
  tea.castShadow = false;
  return cup;
}

const CUPS = [[-0.6, 0.72, 1], [0.06, 0.88, 1], [-1.1, 0.36, 0.94]];

export function buildSamovar(assets: TableAssets): Prop {
  const group = new THREE.Group();
  const pot = buildPot(assets);
  pot.position.set(0.16, 0, -0.2);
  pot.rotation.y = 0.16;
  group.add(pot);

  const cup = buildCup();
  for (const [x, z, s] of CUPS) {
    const c = cup.clone();
    c.position.set(x, 0, z);
    c.scale.setScalar(s);
    group.add(c);
  }

  const puff = canvasTexture(64, 64, (g) => {
    const f = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    f.addColorStop(0, "rgba(255,255,255,0.75)");
    f.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = f;
    g.fillRect(0, 0, 64, 64);
  });
  const sources = [V(-0.7, 1.64, -0.05), V(CUPS[0][0], 0.32, CUPS[0][1]), V(CUPS[1][0], 0.32, CUPS[1][1])];
  const steam = Array.from({ length: 9 }, (_, i) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff, transparent: true, depthWrite: false }));
    group.add(s);
    return { s, seed: i / 9, from: sources[i % 3] };
  });

  return {
    group,
    update: (on, time) => {
      for (const p of steam) {
        const life = (time * 0.24 + p.seed * 2.7) % 1;
        p.s.position.copy(p.from);
        p.s.position.x += Math.sin(time + p.seed * 20) * 0.05 * life;
        p.s.position.y += life * 0.7;
        p.s.scale.setScalar(0.12 + life * 0.34);
        p.s.material.opacity = Math.sin(life * Math.PI) * 0.5 * on;
      }
    },
  };
}
