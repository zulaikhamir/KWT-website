/**
 * The turntable: a round table in carved Kashmiri walnut. Chinar leaves on a
 * winding vine run round the top and the apron, cut in relief from a stippled
 * ground, with a ring of eight leaves in the middle.
 */
import * as THREE from "three";

import { pts, sweep, V } from "./propKit";
import { add, mat } from "./shikara";
import type { TableAssets } from "./tableAssets";

export const RADIUS = 2.9;
/** How far the floor is below the table top. */
export const FLOOR = -1.32;

const FIELD = RADIUS * 0.735;
const LIP = RADIUS * 0.968;
const LEGS = 6;

/**
 * A band of the carving bent round the table. `at` gives a point on the band:
 * `u` once round, `v` from its lower edge to its upper one.
 */
function carvedBand(repeats: number, rows: number, at: (u: number, v: number) => THREE.Vector3) {
  const steps = repeats * 16;
  const position: number[] = [], uv: number[] = [], index: number[] = [];
  for (let i = 0; i <= steps; i++) for (let j = 0; j <= rows; j++) {
    const u = i / steps, v = j / rows;
    position.push(...at(u, v).toArray());
    uv.push(u * repeats, v);
    if (i === steps || j === rows) continue;
    const k = i * (rows + 1) + j, next = k + rows + 1;
    index.push(k, next, k + 1, next, next + 1, k + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

export function buildTable({ walnut, border, borderNormal, star, starNormal }: TableAssets): THREE.Group {
  const table = new THREE.Group();
  for (const t of [border, borderNormal]) t.wrapS = THREE.RepeatWrapping;
  walnut.wrapS = walnut.wrapT = THREE.RepeatWrapping;

  // Rubbed with oil and walnut skin: a low sheen, never glossy.
  const polish = { roughness: 0.46, envMapIntensity: 0.7 };
  const plain = mat("#ffffff", polish.roughness, { map: walnut, shadowSide: THREE.DoubleSide, envMapIntensity: polish.envMapIntensity });
  const relief = new THREE.Vector2(1.5, 1.5);
  const carved = mat("#ffffff", 0.5, { map: border, normalMap: borderNormal, normalScale: relief, side: THREE.DoubleSide, envMapIntensity: 0.8 });

  const field = add(table, new THREE.CircleGeometry(FIELD, 96), plain);
  field.rotation.x = -Math.PI / 2;
  field.castShadow = false;
  const centre = add(table, new THREE.CircleGeometry(RADIUS * 0.34, 96), mat("#ffffff", 0.5, {
    map: star, normalMap: starNormal, normalScale: relief, alphaTest: 0.5, alphaToCoverage: true, envMapIntensity: 0.8,
    polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
  }), 0, 0.002);
  centre.rotation.x = -Math.PI / 2;
  centre.castShadow = false;

  // Seen from above the band runs the other way, so the angle is reversed.
  add(table, carvedBand(13, 1, (u, v) => {
    const a = u * Math.PI * 2, r = FIELD + (LIP - FIELD) * (1 - v);
    return V(Math.sin(a) * r, 0, Math.cos(a) * r);
  }), carved).castShadow = false;

  // The moulded edge, with a cut rope under it
  add(table, new THREE.LatheGeometry(pts([[RADIUS - 0.14, -0.2], [RADIUS - 0.02, -0.19], [RADIUS + 0.05, -0.12], [RADIUS + 0.07, -0.06], [RADIUS + 0.05, -0.005], [RADIUS, 0.018], [LIP + 0.02, 0.018], [LIP, 0]]), 144), plain);
  const count = 168;
  const rope = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 8), plain, count);
  const twist = new THREE.Object3D();
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    twist.position.set(Math.sin(a) * (RADIUS - 0.01), -0.2, Math.cos(a) * (RADIUS - 0.01));
    twist.rotation.set(0, a, 0.6, "YXZ");
    twist.scale.set(0.075, 0.04, 0.045);
    twist.updateMatrix();
    rope.setMatrixAt(i, twist.matrix);
  }
  rope.castShadow = rope.receiveShadow = true;
  table.add(rope);

  // The apron, scalloped along the bottom
  const scallops = 24;
  add(table, carvedBand(scallops, 4, (u, v) => {
    const a = u * Math.PI * 2;
    const drop = 0.6 + 0.1 * Math.abs(Math.sin(u * scallops * Math.PI));
    const y = -0.2 - (drop - 0.2) * (1 - v);
    const r = RADIUS - 0.09 - 0.05 * (1 - v);
    return V(Math.sin(a) * r, y, Math.cos(a) * r);
  }), carved);

  // Bowed legs on turned feet
  const leg = sweep([V(0, -0.18, -0.24), V(0, -0.42, -0.1), V(0, -0.68, -0.06), V(0, -0.98, -0.2), V(0, FLOOR + 0.1, -0.06)],
    (t) => 0.1 + 0.13 * Math.cos(Math.min(1, t * 1.25) * Math.PI / 2) ** 0.8, 40);
  const foot = new THREE.LatheGeometry(pts([[0, 0], [0.13, 0], [0.165, 0.05], [0.15, 0.11], [0.1, 0.15], [0.12, 0.18], [0.1, 0.21], [0, 0.22]]), 32);
  for (let i = 0; i < LEGS; i++) {
    const g = new THREE.Group();
    // Offset, so no leg stands directly under the object at the front.
    const a = ((i + 0.5) / LEGS) * Math.PI * 2;
    g.position.set(Math.sin(a) * RADIUS, 0, Math.cos(a) * RADIUS);
    g.rotation.y = a;
    add(g, leg, plain);
    add(g, foot, plain, 0, FLOOR, -0.06);
    table.add(g);
  }
  return table;
}
