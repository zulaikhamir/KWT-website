/**
 * Procedural models for the lake scene: the shikara, the women in it, and the
 * simplified boat used for the fleet. The shapes are code; the wood, carving and
 * embroidery on the hero boat are pictures from `lakeAssets`.
 */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

import { buildCanopy, EAVES } from "./canopy";
import { tiled, type LakeAssets } from "./lakeAssets";
import { canvasTexture } from "./propKit";
import { buildCup } from "./samovar";
import { buildWoman } from "./women";

export const C = {
  walnut: "#8a5232",
  walnutDark: "#5b3220",
  rose: "#e4688f",
  roseDeep: "#c23c69",
  navy: "#24386e",
  cream: "#fff3e6",
  gold: "#e9ae4b",
  teal: "#2f7f86",
};

const LENGTH = 9.6;

const halfWidth = (s: number) => 0.8 * Math.pow(Math.max(0, 1 - Math.pow(s, 2.3)), 0.8);
const sheer = (s: number) => 0.4 + 0.95 * Math.pow(s, 4.5);
const keel = (s: number) => -0.14 + 1.44 * Math.pow(s, 6);

/** `crowd` above 1 packs more of the cross-section's points near the gunwales, where it curves hardest. */
function hullGeometry(su: number, sv: number, crowd = 1): THREE.BufferGeometry {
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= su; i++) {
    const u = (i / su) * 2 - 1;
    const s = Math.abs(u);
    const top = sheer(s);
    const bot = Math.min(keel(s), top);
    const girth = [0];
    let py = 0;
    let pz = 0;
    for (let j = 0; j <= sv; j++) {
      const t = (j / sv) * 2 - 1;
      const a = Math.sign(t) * (1 - Math.pow(1 - Math.abs(t), crowd)) * (Math.PI / 2);
      const y = top + (bot - top) * Math.pow(Math.max(0, Math.cos(a)), 0.55);
      const z = halfWidth(s) * Math.sin(a);
      pos.push((u * LENGTH) / 2, y, z);
      if (j > 0) girth.push(girth[j - 1] + Math.hypot(y - py, z - pz));
      py = y;
      pz = z;
    }
    // Planks keep an even width around the hull and narrow together towards the ends.
    for (const g of girth) uv.push(i / su, g / (girth[sv] || 1));
  }
  const row = sv + 1;
  for (let i = 0; i < su; i++) {
    for (let j = 0; j < sv; j++) {
      const p = i * row + j;
      idx.push(p, p + 1, p + row, p + 1, p + row + 1, p + row);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** How far the carving reaches below the gunwale at `s`, and the hull's half-width at a given depth there. */
const bandDepth = (s: number) => Math.min(0.23, (sheer(s) - keel(s)) * 0.5);
function widthAt(s: number, depth: number) {
  const c = Math.min(1, Math.max(0, depth / (sheer(s) - keel(s))));
  return halfWidth(s) * Math.sqrt(1 - Math.pow(c, 2 / 0.55));
}

/** A strip of carving that hugs the outside of the hull. */
function carvedStrip(side: number): THREE.BufferGeometry {
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  const su = 120;
  const sv = 5;
  for (let i = 0; i <= su; i++) {
    const u = ((i / su) * 2 - 1) * 0.93;
    const s = Math.abs(u);
    for (let j = 0; j <= sv; j++) {
      const d = 0.02 + (j / sv) * (bandDepth(s) - 0.02);
      pos.push((u * LENGTH) / 2, sheer(s) - d, side * (widthAt(s, d) + 0.012));
      uv.push(side * u, 1 - j / sv);
      if (i < su && j < sv) {
        const p = i * (sv + 1) + j;
        if (side > 0) idx.push(p, p + 1, p + sv + 1, p + 1, p + sv + 2, p + sv + 1);
        else idx.push(p, p + sv + 1, p + 1, p + 1, p + sv + 1, p + sv + 2);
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

function archShape(half: number, rise: number, t: number): THREE.Shape {
  const s = new THREE.Shape();
  const n = 18;
  const y = (x: number) => rise * (1 - (x / half) ** 2);
  for (let i = 0; i <= n; i++) {
    const x = -half + (2 * half * i) / n;
    if (i === 0) s.moveTo(x, y(x) + t);
    else s.lineTo(x, y(x) + t);
  }
  for (let i = n; i >= 0; i--) {
    const x = -half + (2 * half * i) / n;
    s.lineTo(x, y(x));
  }
  return s;
}

/** The name board: a real cloud, the same kind as on Get Involved, with the full name across it. */
const SIGN = { width: 3.7, height: (3.7 * 490) / 1600 };
const signTexture = (cloud: THREE.Texture) =>
  canvasTexture(1600, 490, (g) => {
    // A trace of white everywhere keeps the cloud's soft edges from going dark.
    g.fillStyle = "rgb(255 255 255 / 0.005)";
    g.fillRect(0, 0, 1600, 490);
    g.drawImage(cloud.image as CanvasImageSource, 0, 0, 1600, 490);
    g.fillStyle = "#142c78";
    g.font = "650 95px 'Mona Sans Variable', 'Helvetica Neue', Arial, sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("Kashmiri Women in Tech", 800, 296);
  });

export const mat = (color: string, roughness = 0.75, extra: THREE.MeshStandardMaterialParameters = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness, ...extra });

export function add(parent: THREE.Object3D, geo: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(geo, m);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

export type Shikara = {
  group: THREE.Group;
  paddle: THREE.Group;
  /** Her, and the laptop on her knees. */
  host: THREE.Group;
  laptop: THREE.Group;
  /** The second passenger, who appears at night. */
  friend: THREE.Group;
  /** Emissive parts that brighten as night falls. */
  glow: THREE.MeshStandardMaterial[];
  /** The name board, whose colour follows the light. */
  cloud: THREE.MeshBasicMaterial;
  lamp: THREE.PointLight;
  screenLight: THREE.PointLight;
};

/** Her laptop, seen from the lid side, with the khatamband star lit up. */
export function buildLapLaptop() {
  const laptop = new THREE.Group();
  const alu = mat("#f0b9c6", 0.35, { metalness: 0.45 });
  add(laptop, new RoundedBoxGeometry(0.52, 0.022, 0.36, 3, 0.01), alu);
  const lid = new THREE.Group();
  lid.position.set(0, 0.01, 0.18);
  lid.rotation.x = 0.28;
  add(lid, new RoundedBoxGeometry(0.52, 0.35, 0.016, 3, 0.008), alu, 0, 0.175, 0);
  const screenMat = mat("#ffffff", 1, { emissive: new THREE.Color("#ffe3ea"), emissiveIntensity: 0.6 });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.48, 0.31), screenMat);
  screen.position.set(0, 0.178, -0.0095);
  screen.rotation.y = Math.PI;
  lid.add(screen);
  const star = new THREE.Shape();
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const r = i % 2 ? 0.0365 : 0.048;
    if (i === 0) star.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else star.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  const starMat = mat("#ffffff", 1, { emissive: new THREE.Color("#ffffff"), emissiveIntensity: 0.5 });
  const mark = new THREE.Mesh(new THREE.ShapeGeometry(star), starMat);
  mark.position.set(0, 0.178, 0.0095);
  lid.add(mark);
  laptop.add(lid);
  return { laptop, screenMat, starMat };
}

export function buildShikara(assets: LakeAssets): Shikara {
  const group = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ map: tiled(assets.walnut, 1, 1), color: "#dcab86", roughness: 0.45 });
  const woodDark = mat(C.walnutDark, 0.65);
  const rose = mat(C.roseDeep, 0.6);
  const planks = (x: number, y: number, extra: THREE.MeshStandardMaterialParameters) =>
    new THREE.MeshStandardMaterial({ map: tiled(assets.hull, x, y), bumpMap: tiled(assets.hullHeight, x, y), bumpScale: 3, roughness: 0.5, side: THREE.DoubleSide, ...extra });
  const fabric = (color: string, repeat = 3) =>
    mat(color, 0.95, { normalMap: tiled(assets.linenNormal, repeat, repeat), normalScale: new THREE.Vector2(0.7, 0.7) });

  // Planked hull and deck, a carved band under a rounded walnut gunwale, one painted line
  add(group, hullGeometry(96, 30, 1.8), planks(2, 1, {}));
  const deck = new THREE.Shape();
  for (let i = 0; i <= 40; i++) {
    const u = (i / 40) * 1.32 - 0.66;
    const p: [number, number] = [(u * LENGTH) / 2, halfWidth(Math.abs(u)) * 0.84];
    if (i === 0) deck.moveTo(...p);
    else deck.lineTo(...p);
  }
  for (let i = 40; i >= 0; i--) {
    const u = (i / 40) * 1.32 - 0.66;
    deck.lineTo((u * LENGTH) / 2, -halfWidth(Math.abs(u)) * 0.84);
  }
  add(group, new THREE.ShapeGeometry(deck), planks(1 / 4.8, 1 / 2.3, { color: "#b9a08e", roughness: 0.7 }), 0, 0.2, 0).rotation.x = -Math.PI / 2;
  const carving = new THREE.MeshStandardMaterial({
    map: tiled(assets.carving, 11.5, 1),
    normalMap: tiled(assets.carvingNormal, 11.5, 1),
    normalScale: new THREE.Vector2(2, 2),
    color: new THREE.Color(1.9, 1.75, 1.6),
    roughness: 0.42,
  });
  const gunwale = new THREE.MeshStandardMaterial({ map: tiled(assets.walnut, 5, 0.25), color: "#dcab86", roughness: 0.38 });
  for (const side of [-1, 1]) {
    const line = (depth: (s: number) => number, reach: number, out: number) =>
      new THREE.CatmullRomCurve3(
        Array.from({ length: 61 }, (_, i) => {
          const u = ((i / 60) * 2 - 1) * reach;
          const s = Math.abs(u);
          return new THREE.Vector3((u * LENGTH) / 2, sheer(s) - depth(s), side * (widthAt(s, depth(s)) + out));
        }),
      );
    add(group, new THREE.TubeGeometry(line(() => 0, 1, 0), 120, 0.036, 10), gunwale);
    add(group, carvedStrip(side), carving);
    add(group, new THREE.TubeGeometry(line(bandDepth, 0.93, 0.008), 120, 0.014, 8), rose);
  }

  group.add(buildCanopy(assets));
  const roofY = EAVES;

  // Name board: a cloud floating just above the roof. It isn't lit, only tinted by the hour.
  const cloud = new THREE.MeshBasicMaterial({ map: signTexture(assets.cloud), transparent: true, alphaTest: 0.01, depthWrite: false, toneMapped: false, fog: false });
  const board = new THREE.Mesh(new THREE.PlaneGeometry(SIGN.width, SIGN.height), cloud);
  board.position.set(0, roofY + 0.79, 0.1);
  group.add(board);

  // Mattress, bolsters
  add(group, new RoundedBoxGeometry(3.2, 0.2, 1.16, 4, 0.08), fabric(C.cream, 5), 0, 0.34, 0);
  add(group, new RoundedBoxGeometry(3.1, 0.42, 0.2, 5, 0.09), fabric(C.navy, 4), 0, 0.62, -0.5);
  for (const [x, col] of [[-1.35, C.cream], [1.35, "#f2a9bd"]] as const) {
    const cover = fabric(col);
    cover.map = tiled(assets.crewel, 0.8, 0.8);
    const c = add(group, new RoundedBoxGeometry(0.44, 0.44, 0.17, 5, 0.08), cover, x, 0.68, -0.28);
    c.rotation.set(-0.3, x > 0 ? -0.35 : 0.35, 0.15);
  }

  // Her, and the friend who joins later
  const one = buildWoman(assets, "host");
  one.position.set(-0.6, 0.43, -0.16);
  one.rotation.y = 0.12;
  const two = buildWoman(assets, "friend");
  two.position.set(0.38, 0.43, -0.18);
  two.rotation.y = -0.16;
  const kahwa = buildCup();
  kahwa.scale.setScalar(0.195);
  kahwa.position.set(0, 0.377, 0.41);
  two.add(kahwa);
  group.add(one, two);

  const { laptop, screenMat, starMat } = buildLapLaptop();
  laptop.position.set(-0.55, 0.67, 0.3);
  laptop.rotation.y = 0.12;
  group.add(laptop);

  const screenLight = new THREE.PointLight("#ffd3de", 0, 2.4, 1.6);
  screenLight.position.set(-0.5, 1.02, 0.34);
  group.add(screenLight);

  // Rower at the stern, both hands on the heart-shaped paddle (her pose was made for this spot)
  const rower = buildWoman(assets, "rower");
  rower.position.set(3.2, 0.43, -0.1);
  rower.rotation.y = -0.98;
  group.add(rower);

  const paddle = new THREE.Group();
  add(paddle, new THREE.CylinderGeometry(0.02, 0.024, 1.24, 10), wood, 0, -0.25);
  const heart = new THREE.Shape();
  heart.moveTo(0, -0.42);
  heart.bezierCurveTo(0.04, -0.3, 0.2, -0.2, 0.2, -0.04);
  heart.bezierCurveTo(0.2, 0.1, 0.05, 0.12, 0, 0.02);
  heart.bezierCurveTo(-0.05, 0.12, -0.2, 0.1, -0.2, -0.04);
  heart.bezierCurveTo(-0.2, -0.2, -0.04, -0.3, 0, -0.42);
  add(paddle, new THREE.ExtrudeGeometry(heart, { depth: 0.02, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.008, bevelSegments: 2 }), wood, 0, -0.86, -0.01);
  paddle.position.set(2.92, 0.83, 0.57);
  paddle.rotation.x = -0.34;
  group.add(paddle);

  // Hanging lamp
  const lampMat = mat("#ffe9c4", 1, { emissive: new THREE.Color("#ffb95e"), emissiveIntensity: 0.3 });
  add(group, new THREE.CylinderGeometry(0.006, 0.006, 0.22, 6), woodDark, 1.0, roofY + 0.05, 0.1);
  add(group, new THREE.SphereGeometry(0.075, 20, 14), lampMat, 1.0, roofY - 0.12, 0.1).castShadow = false;
  const lamp = new THREE.PointLight("#ffb765", 0, 7, 1.5);
  lamp.position.set(0.9, roofY - 0.18, 0.3);
  group.add(lamp);

  return { group, paddle, laptop, host: one, friend: two, glow: [screenMat, starMat, lampMat], cloud, lamp, screenLight };
}

/** One merged, vertex-coloured boat, instanced for every other member. */
export function fleetGeometry(): THREE.BufferGeometry {
  const paint = (g: THREE.BufferGeometry, color: string) => {
    const flat = g.index ? g.toNonIndexed() : g;
    for (const name of Object.keys(flat.attributes)) if (name !== "position" && name !== "normal") flat.deleteAttribute(name);
    const c = new THREE.Color(color);
    const n = flat.attributes.position.count;
    const arr = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) arr.set([c.r, c.g, c.b], i * 3);
    flat.setAttribute("color", new THREE.BufferAttribute(arr, 3));
    return flat;
  };
  const roof = new THREE.ExtrudeGeometry(archShape(0.86, 0.3, 0.08), { depth: 3.7, bevelEnabled: false });
  roof.rotateY(Math.PI / 2);
  roof.translate(-1.85, 1.75, 0);
  const seat = new THREE.BoxGeometry(3.4, 0.5, 1.1).translate(0, 0.45, 0);
  const figure = new THREE.ConeGeometry(0.34, 0.9, 10).translate(-0.3, 1.0, 0);
  const head = new THREE.SphereGeometry(0.17, 10, 8).translate(-0.3, 1.5, 0);
  const posts = [-1.7, 1.7].flatMap((x) => [-0.66, 0.66].map((z) => new THREE.BoxGeometry(0.06, 1.5, 0.06).translate(x, 1.05, z)));
  return mergeGeometries([
    paint(hullGeometry(24, 6), C.walnut),
    paint(roof, C.rose),
    paint(seat, C.cream),
    paint(figure, C.navy),
    paint(head, C.gold),
    ...posts.map((p) => paint(p, C.walnutDark)),
  ])!;
}
