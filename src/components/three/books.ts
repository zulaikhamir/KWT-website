/** Clothbound tech books: sewn pages, a rounded spine, titles stamped in foil. */
import * as THREE from "three";
import { mergeVertices, toCreasedNormals } from "three/addons/utils/BufferGeometryUtils.js";

import { canvasTexture } from "./propKit";
import { add } from "./shikara";
import type { TableAssets } from "./tableAssets";

type Look = {
  title: string;
  author: string;
  /** Along the spine, through the book, and spine to fore edge. */
  size: [width: number, height: number, depth: number];
  cloth: string;
  foil: string;
  /** The small drawing at the head of the spine, in a 100 by 100 box. */
  mark: (g: CanvasRenderingContext2D) => void;
};

/** Thickness of the boards, and how far they stand out past the pages. */
const BOARD = 0.03;
const SQUARE = 0.028;
/** How far the spine bulges past the boards. */
const ROUND = 0.075;
const FONT = "'Mona Sans Variable', 'Helvetica Neue', sans-serif";

/** A cube, for objects. */
export const cube: Look["mark"] = (g) => {
  g.lineWidth = 6;
  g.lineJoin = "round";
  g.beginPath();
  for (const [x, y] of [[50, 6], [90, 28], [90, 72], [50, 94], [10, 72], [10, 28]]) g.lineTo(x, y);
  g.closePath();
  for (const [x, y] of [[10, 28], [90, 28], [50, 94]]) {
    g.moveTo(50, 50);
    g.lineTo(x, y);
  }
  g.stroke();
};

/** Two minds, and what they share. */
export const overlap: Look["mark"] = (g) => {
  g.lineWidth = 5;
  for (const x of [32, 68]) {
    g.beginPath();
    g.arc(x, 50, 30, 0, Math.PI * 2);
    g.stroke();
  }
  const half = Math.acos(18 / 30);
  g.beginPath();
  g.arc(32, 50, 30, -half, half);
  g.arc(68, 50, 30, Math.PI - half, Math.PI + half);
  g.fill();
};

/** Points round the back of the spine, bottom to top, as [z, y]. */
function arc(front: number, bottom: number, top: number, bulge: number, steps = 22): [number, number][] {
  const mid = (top + bottom) / 2, half = (top - bottom) / 2;
  return Array.from({ length: steps + 1 }, (_, i) => {
    const a = (i / steps - 0.5) * Math.PI;
    return [front - bulge + bulge * Math.cos(a), mid + half * Math.sign(a) * Math.abs(Math.sin(a)) ** 0.8];
  });
}

/** Pulls a [z, y] outline out along the length of the book. */
function along(outline: [number, number][], width: number, bevel: number) {
  const g = new THREE.ExtrudeGeometry(new THREE.Shape(outline.map(([z, y]) => new THREE.Vector2(z, y))), {
    depth: width - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 2,
  });
  g.translate(0, 0, -(width - bevel * 2) / 2).rotateY(-Math.PI / 2);
  g.deleteAttribute("uv");
  g.deleteAttribute("normal");
  return toCreasedNormals(mergeVertices(g, 1e-5), 0.7);
}

/** Lays a flat texture on each face from whichever side it mostly faces. */
function wrap(g: THREE.BufferGeometry, perUnit: number) {
  const p = g.attributes.position;
  const uv = new Float32Array(p.count * 2);
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  for (let i = 0; i < p.count; i += 3) {
    a.fromBufferAttribute(p, i);
    b.fromBufferAttribute(p, i + 1).sub(a);
    c.fromBufferAttribute(p, i + 2).sub(a);
    b.cross(c);
    const nx = Math.abs(b.x), ny = Math.abs(b.y), nz = Math.abs(b.z);
    for (let k = i; k < i + 3; k++) {
      const x = p.getX(k), y = p.getY(k), z = p.getZ(k);
      const end = nx > ny && nx > nz;
      uv[k * 2] = (end ? z : x) * perUnit;
      uv[k * 2 + 1] = (ny > nx && ny > nz ? z : y) * perUnit;
    }
  }
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return g;
}

/** The cut edges of a few hundred sheets, some a little proud of the rest. */
const sheets = () => canvasTexture(1024, 256, (g) => {
  g.fillStyle = "#efe4cf";
  g.fillRect(0, 0, 1024, 256);
  // A fixed sequence, so the books look the same on every visit.
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 1500; i++) {
    const x = random() * 1024 - 200, long = 120 + random() * 900;
    g.fillStyle = random() < 0.62 ? `rgba(110,82,52,${0.05 + random() * 0.2})` : `rgba(255,252,244,${0.15 + random() * 0.3})`;
    g.fillRect(x, random() * 256, long, 0.6 + random() * 0.9);
  }
  // The folded sections the book is sewn from.
  g.fillStyle = "rgba(92,66,40,0.3)";
  for (let y = 12; y < 256; y += 17) g.fillRect(0, y + random() * 3, 1024, 1.1);
});

const stripes = () => canvasTexture(8, 64, (g) => {
  g.fillStyle = "#f6ead6";
  g.fillRect(0, 0, 8, 64);
  g.fillStyle = "#b5884a";
  for (let y = 0; y < 64; y += 8) g.fillRect(0, y, 8, 4);
});

function stamp({ title, author, mark }: Look, width: number, height: number) {
  const W = Math.round(width * 1000), H = Math.round(height * 1000);
  return canvasTexture(W, H, (g) => {
    g.fillStyle = "#000";
    g.fillRect(0, 0, W, H);
    g.fillStyle = g.strokeStyle = "#fff";
    for (const x of [70, 84, W - 74, W - 88]) g.fillRect(x, 0, x === 70 || x === W - 74 ? 7 : 3, H);
    const s = H * 0.52;
    g.save();
    g.translate(134, (H - s) / 2);
    g.scale(s / 100, s / 100);
    mark(g);
    g.restore();
    g.textBaseline = "middle";
    const from = 134 + s + 46, to = W - 134;
    g.font = `600 ${H * 0.19}px ${FONT}`;
    g.textAlign = "right";
    g.fillText(author, to, H * 0.52);
    const room = to - g.measureText(author).width - 50 - from;
    g.textAlign = "left";
    let size = H * 0.4;
    g.font = `650 ${size}px ${FONT}`;
    size *= Math.min(1, room / g.measureText(title).width);
    g.font = `650 ${size}px ${FONT}`;
    g.fillText(title, from, H * 0.52);
  }, false);
}

/** Lies face up with its spine to the front, resting on y = 0. */
export function buildBook(look: Look, { cloth, clothNormal }: TableAssets): THREE.Group {
  const book = new THREE.Group();
  const [w, h, d] = look.size;
  const front = d / 2, back = -d / 2;
  const shoulder = front - ROUND;

  const covers = new THREE.MeshStandardMaterial({
    color: look.cloth, map: cloth, normalMap: clothNormal, normalScale: new THREE.Vector2(1.4, 1.4), roughness: 0.88,
  });
  const outside = arc(front, 0.004, h - 0.004, ROUND);
  const inside = arc(front - 0.022, BOARD, h - BOARD, ROUND).reverse();
  // Bottom board, its hinge groove, round the spine, and back along the top.
  add(book, wrap(along([
    [back, 0], [shoulder - 0.085, 0], [shoulder - 0.06, 0.013], [shoulder - 0.035, 0.013], ...outside,
    [shoulder - 0.035, h - 0.013], [shoulder - 0.06, h - 0.013], [shoulder - 0.085, h], [back, h],
    [back, h - BOARD], ...inside, [back, BOARD],
  ], w, 0.006), 1.25), covers);

  const paper = new THREE.MeshStandardMaterial({ map: sheets(), roughness: 0.95 });
  const top = h - BOARD, spine = arc(front - 0.03, BOARD, top, ROUND);
  // The fore edge is hollow, as a rounded spine always makes it.
  const fore = arc(0, BOARD, top, 0.035, 12).map(([z, y]): [number, number] => [back + SQUARE + z + 0.035, y]).reverse();
  const pages = along([...spine, ...fore], w - SQUARE * 2, 0.002);
  const p = pages.attributes.position;
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    uv[i * 2] = (p.getX(i) + p.getZ(i)) * 0.6;
    uv[i * 2 + 1] = (p.getY(i) - BOARD) / (top - BOARD);
  }
  pages.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  paper.map!.wrapS = THREE.RepeatWrapping;
  add(book, pages, paper);

  const band = stripes();
  band.wrapS = band.wrapT = THREE.RepeatWrapping;
  band.repeat.set(3, 1);
  // A tube's u runs along it, so the stripes are turned to cross it.
  band.rotation = Math.PI / 2;
  const thread = new THREE.MeshStandardMaterial({ map: band, roughness: 0.6 });
  const path = new THREE.CatmullRomCurve3(arc(front - 0.034, BOARD + 0.006, top - 0.006, ROUND).map(([z, y]) => new THREE.Vector3(0, y, z)));
  for (const side of [-1, 1]) add(book, new THREE.TubeGeometry(path, 24, 0.009, 6), thread, side * (w / 2 - SQUARE + 0.004));

  // The stamping is its own thin skin, so it can shine where the cloth does not.
  const skin = new THREE.PlaneGeometry(w - 0.02, 1, 1, 22);
  const lift = arc(front + 0.0025, 0.004, h - 0.004, ROUND);
  const s = skin.attributes.position;
  let length = 0;
  const run = lift.map(([z, y], i) => (length += i ? Math.hypot(z - lift[i - 1][0], y - lift[i - 1][1]) : 0));
  for (let row = 0; row <= 22; row++) {
    for (let k = 0; k < 2; k++) {
      const i = (22 - row) * 2 + k;
      s.setXYZ(i, s.getX(i), lift[row][1], lift[row][0]);
      skin.attributes.uv.setY(i, run[row] / length);
    }
  }
  skin.computeVertexNormals();
  const foil = add(book, skin, new THREE.MeshStandardMaterial({
    color: look.foil, alphaMap: stamp(look, w - 0.02, length), transparent: true, depthWrite: false,
    metalness: 0.55, roughness: 0.38, normalMap: clothNormal, normalScale: new THREE.Vector2(0.5, 0.5),
  }));
  foil.castShadow = false;
  return book;
}
