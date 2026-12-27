/**
 * The shikara's canopy: turned walnut posts and ribs, a crewel-embroidered
 * linen roof, a scalloped edging with tassels, and curtains tied to the posts.
 */
import * as THREE from "three";

import { tiled, type LakeAssets } from "./lakeAssets";
import { canvasTexture, turned, V } from "./propKit";

const HALF_LENGTH = 1.95;
const HALF_WIDTH = 0.87;
const RISE = 0.3;
const POSTS = [-1.8, 0, 1.8];
/** Height of the eaves above the waterline. */
export const EAVES = 1.92;

const arch = (z: number) => RISE * (1 - (z / HALF_WIDTH) ** 2);

/** A sheet of cloth from a function of (across, down), both 0 to 1. */
function sheet(nx: number, ny: number, at: (u: number, v: number) => THREE.Vector3, tileU = 1) {
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  for (let j = 0; j <= ny; j++) {
    for (let i = 0; i <= nx; i++) {
      pos.push(...at(i / nx, j / ny).toArray());
      uv.push((i / nx) * tileU, 1 - j / ny);
      if (i < nx && j < ny) {
        const p = j * (nx + 1) + i;
        idx.push(p, p + nx + 1, p + 1, p + 1, p + nx + 1, p + nx + 2);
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

/** Linen pulled over the ribs, dipping a little between them. */
function roofCloth() {
  return sheet(72, 28, (u, v) => {
    const x = (u * 2 - 1) * HALF_LENGTH;
    const z = (v * 2 - 1) * HALF_WIDTH;
    const between = Math.sin((Math.PI * x) / 1.8) ** 2;
    const edge = (z / HALF_WIDTH) ** 2;
    return V(x, EAVES + 0.05 + arch(z) - between * (0.045 - 0.03 * edge), z);
  });
}

const SCALLOP = 0.3;
const DROP = SCALLOP * 0.75;

/** Edging hung from `top`, a path along the eaves; `out` points away from the boat. */
function edging(scallops: number, top: (t: number) => THREE.Vector3, out: THREE.Vector3) {
  const wave = (t: number, down: number) =>
    down * (0.012 + 0.016 * Math.sin(t * scallops * Math.PI * 2) + 0.009 * Math.sin(t * scallops * 2.7 + 1));
  const at = (t: number, down: number) => top(t).addScaledVector(out, wave(t, down)).add(V(0, -DROP * down, 0));
  const tassels = Array.from({ length: scallops }, (_, i) => at((i + 0.5) / scallops, 0.94));
  return { cloth: sheet(scallops * 10, 6, at, scallops), tassels };
}

/** A gathered curtain: deep pleats, pulled in where it is tied. */
function curtainGeometry() {
  const outline = new THREE.SplineCurve([
    [0.17, 1.52], [0.165, 1.36], [0.115, 1.06], [0.05, 0.82], [0.085, 0.62], [0.135, 0.3], [0.15, 0],
  ].map(([x, y]) => new THREE.Vector2(x, y)));
  return sheet(110, 34, (u, v) => {
    const { x: r, y } = outline.getPoint(v);
    const a = u * Math.PI * 2;
    const loose = Math.min(1, Math.max(0.25, Math.abs(y - 0.82) * 2.6));
    const pleat = r * (1 + loose * (0.17 * Math.cos(a * 9 + v * 0.8) + 0.05 * Math.cos(a * 5 + 2)));
    return V(Math.cos(a) * pleat, y, Math.sin(a) * pleat * 0.62);
  });
}

function curtainCloth() {
  return canvasTexture(8, 256, (g) => {
    g.fillStyle = "#d24a78";
    g.fillRect(0, 0, 8, 256);
    g.fillStyle = "#e0a545";
    g.fillRect(0, 226, 8, 9);
    g.fillRect(0, 246, 8, 4);
  });
}

export function buildCanopy(assets: LakeAssets): THREE.Group {
  const group = new THREE.Group();
  const put = (geo: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0) => {
    const mesh = new THREE.Mesh(geo, m);
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };
  const cloth = (extra: THREE.MeshStandardMaterialParameters) =>
    new THREE.MeshStandardMaterial({ roughness: 0.92, side: THREE.DoubleSide, ...extra });
  const post = new THREE.MeshStandardMaterial({ map: tiled(assets.walnut, 0.3, 1.2), color: "#d9a57f", roughness: 0.42 });
  const rail = new THREE.MeshStandardMaterial({ map: tiled(assets.walnut, 2, 0.2), color: "#c99470", roughness: 0.5 });
  const thread = new THREE.MeshStandardMaterial({ color: "#dba03f", roughness: 0.6, metalness: 0.15 });

  // Posts: square foot, turned vase and rings, slim shaft, capital
  const shaft = turned([
    [0.05, 0.28], [0.05, 0.4], [0.034, 0.43], [0.05, 0.47], [0.036, 0.51], [0.054, 0.62], [0.046, 0.72], [0.029, 0.82], [0.042, 0.86], [0.03, 0.9],
    [0.028, 1.2], [0.026, 1.56], [0.04, 1.61], [0.028, 1.65], [0.036, 1.74], [0.052, 1.82], [0.052, 1.95],
  ], 22);
  for (const x of POSTS) {
    // The middle post stands at the back only, so it never crosses the women.
    for (const z of x === 0 ? [-0.7] : [-0.7, 0.7]) put(shaft, post, x, 0, z);
    const rib = new THREE.CatmullRomCurve3(Array.from({ length: 13 }, (_, i) => {
      const z = (i / 6 - 1) * (HALF_WIDTH - 0.02);
      return V(x, EAVES + 0.012 + arch(z), z);
    }));
    put(new THREE.TubeGeometry(rib, 30, 0.024, 8), rail);
  }
  for (const z of [-0.74, 0.74]) put(new THREE.BoxGeometry(HALF_LENGTH * 2 - 0.04, 0.06, 0.05), rail, 0, EAVES - 0.005, z);

  put(roofCloth(), cloth({
    map: tiled(assets.crewel, 3, 1.5),
    bumpMap: tiled(assets.crewelHeight, 3, 1.5),
    bumpScale: 2.2,
  }));

  // Scalloped edging on all four sides, with a tassel on every scallop
  const edge = cloth({ map: tiled(assets.valance, 1, 1), alphaTest: 0.5 });
  const long = Math.round((HALF_LENGTH * 2) / SCALLOP);
  const sides = [
    ...[-1, 1].map((s) => edging(long, (t) => V((t * 2 - 1) * HALF_LENGTH, EAVES + 0.065, s * (HALF_WIDTH + 0.004)), V(0, 0, s))),
    ...[-1, 1].map((s) => edging(6, (t) => V(s * (HALF_LENGTH + 0.004), EAVES + 0.065 + arch((t * 2 - 1) * HALF_WIDTH), (t * 2 - 1) * HALF_WIDTH), V(s, 0, 0))),
  ];
  for (const s of sides) put(s.cloth, edge);
  const hang = sides.flatMap((s) => s.tassels);
  const tassels = new THREE.InstancedMesh(turned([[0.001, 0.012], [0.013, 0.004], [0.013, -0.01], [0.007, -0.017], [0.013, -0.03], [0.018, -0.075], [0.001, -0.077]], 10), thread, hang.length);
  hang.forEach((p, i) => tassels.setMatrixAt(i, new THREE.Matrix4().setPosition(p)));
  group.add(tassels);

  // Gold cord where the roof meets the edging
  const cord = [-1, 1].flatMap((s) => [
    new THREE.LineCurve3(V(-HALF_LENGTH, EAVES + 0.066, s * HALF_WIDTH), V(HALF_LENGTH, EAVES + 0.066, s * HALF_WIDTH)),
    new THREE.CatmullRomCurve3(Array.from({ length: 13 }, (_, i) => V(s * HALF_LENGTH, EAVES + 0.066 + arch((i / 6 - 1) * HALF_WIDTH), (i / 6 - 1) * HALF_WIDTH))),
  ]);
  for (const c of cord) put(new THREE.TubeGeometry(c, 32, 0.013, 8), thread);

  const curtain = curtainGeometry();
  const drape = cloth({ map: curtainCloth(), normalMap: tiled(assets.linenNormal, 5, 6), normalScale: new THREE.Vector2(0.6, 0.6) });
  const knot = new THREE.TorusGeometry(0.056, 0.014, 8, 24);
  for (const x of [POSTS[0], POSTS[2]]) for (const z of [-0.72, 0.72]) {
    put(curtain, drape, x, 0.36, z).rotation.y = x * z;
    for (const dy of [-0.012, 0.012]) {
      const tie = put(knot, thread, x, 1.18 + dy, z);
      tie.rotation.x = Math.PI / 2;
      tie.scale.set(1.05, 0.72, 1);
    }
  }
  return group;
}
