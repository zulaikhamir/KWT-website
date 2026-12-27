/** Small modelling helpers shared by the things on the turntable. */
import * as THREE from "three";

/** `on` runs from 0 to 1 as the prop comes to the front of the table. */
export type Prop = { group: THREE.Group; update: (on: number, time: number) => void };

export const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
export const pts = (list: [number, number][]) => list.map(([x, y]) => new THREE.Vector2(x, y));
export const smooth = (x: number) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };

/** A turned shape whose outline is a smooth curve through the given points. */
export const turned = (list: [number, number][], segments = 64) =>
  new THREE.LatheGeometry(new THREE.SplineCurve(pts(list)).getPoints(list.length * 7), segments);

export function canvasTexture(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, color = true) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** A tube whose radius changes along its length. */
export function sweep(points: THREE.Vector3[], radiusAt: (t: number) => number, steps = 24) {
  const curve = new THREE.CatmullRomCurve3(points);
  const g = new THREE.TubeGeometry(curve, steps, 1, 14);
  const p = g.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i <= steps; i++) {
    const centre = curve.getPointAt(i / steps);
    const r = radiusAt(i / steps);
    for (let j = 0; j <= 14; j++) {
      const k = i * 15 + j;
      v.fromBufferAttribute(p, k).sub(centre).multiplyScalar(r).add(centre);
      p.setXYZ(k, v.x, v.y, v.z);
    }
  }
  return g;
}

/** A tube that narrows evenly from one end to the other. */
export const taper = (points: THREE.Vector3[], from: number, to: number, steps = 24) =>
  sweep(points, (t) => from + (to - from) * t, steps);

/** How far up the chinar leaf photo the stalk joins the blade. */
const JOIN = 0.031;

/** A chinar leaf with its stalk end at the origin, pointing up y and facing z. */
export function leafGeometry(detail = 12): THREE.BufferGeometry {
  const g = new THREE.PlaneGeometry(1, 1, detail, detail).translate(0, 0.5 - JOIN, 0);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i);
    // Tips droop, the two halves lift a little from the midrib, edges ripple.
    p.setZ(i, -0.3 * y * y - 0.42 * x * x + 0.16 * Math.abs(x) + 0.03 * Math.sin(x * 11 + y * 7));
  }
  g.computeVertexNormals();
  return g;
}
