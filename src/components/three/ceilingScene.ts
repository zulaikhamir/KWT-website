/**
 * A khatamband ceiling, seen from the room below it: eight-point stars and the
 * crosses between them, in walnut, fitted together without nails. The pieces
 * rise into place when the page opens. Push one with the pointer and the ones
 * around it take the strain.
 */
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

import walnutUrl from "@/assets/home/table/walnut.webp";
import { createStage } from "./stage";
import type { SceneHandle } from "./useScene";

export type CeilingScene = SceneHandle & {
  /** Pointer in -1…1, y up. `null` when it leaves. */
  setPointer: (at: { x: number; y: number } | null) => void;
};

/** One star and one cross to a cell. */
const CELL = 1.3;
const R = CELL / 2;
const COLS = 21;
const ROWS = 13;
const NEAR = 1.6;
const HEIGHT = 2.5;
const PITCH = THREE.MathUtils.degToRad(14);
const INLAY = ["#f7e6d2", "#e07a98", "#33488a"];

const tip = (cx: number, cy: number, i: number, scale = 1) => {
  const a = (i * Math.PI) / 8;
  const r = (i % 2 ? R * 0.7654 : R) * scale;
  return new THREE.Vector2(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
};
const star = (scale = 1) => Array.from({ length: 16 }, (_, i) => tip(0, 0, i, scale));
/** The gap four stars leave: the near quarter of each one's outline, joined up. */
const cross = () => [[-R, -R, 0], [R, -R, 4], [R, R, 8], [-R, R, 12]]
  .flatMap(([x, y, from]) => [4, 3, 2, 1].map((k) => tip(x, y, (from + k) % 16)));

/** Cut from a board, with a chamfer, and a hair smaller than its place. */
function piece(outline: THREE.Vector2[], depth: number, chamfer: number, gap: number) {
  const g = new THREE.ExtrudeGeometry(new THREE.Shape(outline), {
    depth, bevelEnabled: true, bevelSize: chamfer, bevelThickness: chamfer, bevelOffset: -chamfer - gap, bevelSegments: 2,
  });
  // The shape's front looks down into the room.
  g.rotateX(Math.PI / 2);
  return g;
}

/** Same scatter on every visit. */
const noise = (n: number) => {
  const s = Math.sin(n * 127.1) * 43758.5453;
  return s - Math.floor(s);
};

export async function loadCeiling() {
  const walnut = await new THREE.TextureLoader().loadAsync(walnutUrl);
  walnut.colorSpace = THREE.SRGBColorSpace;
  walnut.wrapS = walnut.wrapT = THREE.RepeatWrapping;
  walnut.repeat.set(0.55, 0.55);
  walnut.anisotropy = 8;
  return (canvas: HTMLCanvasElement) => createCeilingScene(canvas, walnut);
}

function createCeilingScene(canvas: HTMLCanvasElement, walnut: THREE.Texture): CeilingScene {
  const scene = new THREE.Scene();
  // The far end of the room dissolves into the page.
  scene.fog = new THREE.Fog("#ffffff", 5.5, 13);
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 40);

  // Morning light from the far windows, raking across the wood.
  const morning = new THREE.DirectionalLight("#fff0df", 2.1);
  morning.position.set(-6, -4.5, -8);
  const lamp = new THREE.DirectionalLight("#ffd9e2", 1.1);
  lamp.position.set(6, -5, 4);
  scene.add(morning, lamp, new THREE.HemisphereLight("#fff4ea", "#ffffff", 0.9));

  const wood = new THREE.MeshStandardMaterial({ map: walnut, roughness: 0.68, envMapIntensity: 0.5 });
  const paint = new THREE.MeshStandardMaterial({ roughness: 0.55, envMapIntensity: 0.6 });
  const count = COLS * ROWS;
  const stars = new THREE.InstancedMesh(piece(star(), 0.07, 0.045, 0.012), wood, count);
  const crosses = new THREE.InstancedMesh(piece(cross(), 0.03, 0.035, 0.012), wood, count);
  const inlays = new THREE.InstancedMesh(piece(star(0.4), 0.02, 0.018, 0), paint, count);
  const pieces = [stars, crosses, inlays];
  for (const m of pieces) {
    m.frustumCulled = false;
    scene.add(m);
  }

  // The bare boards above, there from the first frame.
  const boards = new THREE.Mesh(new THREE.PlaneGeometry(80, 60).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#2b170e" }));
  boards.position.set(0, HEIGHT + 0.26, -20);
  scene.add(boards);

  const tone = new THREE.Color();
  const cells = Array.from({ length: count }, (_, i) => {
    const col = (i % COLS) - (COLS - 1) / 2;
    const row = Math.floor(i / COLS);
    const x = col * CELL, z = -(NEAR + row * CELL);
    stars.setColorAt(i, tone.setRGB(1.75, 1.6, 1.42).multiplyScalar(0.86 + noise(i) * 0.28));
    crosses.setColorAt(i, tone.setRGB(0.62, 0.5, 0.46).multiplyScalar(0.85 + noise(i + 500) * 0.3));
    inlays.setColorAt(i, tone.set(INLAY[(((col + row * 2) % 3) + 3) % 3]));
    // The ring of arrival spreads from the middle of what the visitor can see.
    return { x, z, delay: Math.hypot(x * 0.8, z + 5) * 0.13 + noise(i + 90) * 0.28, grain: ((col + row) & 1) * (Math.PI / 2), push: 0 };
  });

  const at = new THREE.Object3D();
  const place = (mesh: THREE.InstancedMesh, i: number, x: number, z: number, start: number, seed: number, grain: number, time: number, push: number, low = 0) => {
    const t = THREE.MathUtils.clamp((time - start) / 1.15, 0, 1);
    const left = (1 - t) ** 4;
    at.position.set(x + (noise(seed) - 0.5) * 1.4 * left, HEIGHT - low - left * 1.7 + push, z + left * 1.2);
    at.rotation.set((noise(seed + 1) - 0.5) * 2.4 * left, grain + (noise(seed + 2) - 0.5) * 2 * left, (noise(seed + 3) - 0.5) * 2.4 * left);
    at.scale.setScalar(t <= 0 ? 0 : Math.min(1, t * 5));
    at.updateMatrix();
    mesh.setMatrixAt(i, at.matrix);
  };

  let pointer: { x: number; y: number } | null = null;
  let sx = 0, sy = 0;
  const ray = new THREE.Raycaster();
  const ceiling = new THREE.Plane(new THREE.Vector3(0, -1, 0), HEIGHT);
  const hit = new THREE.Vector3();
  const mouse = new THREE.Vector2();

  const stage = createStage(canvas, {
    scene,
    camera,
    onResize: (w, h) => { camera.fov = w < h ? 58 : 45; },
    onFrame: (time, dt) => {
      const ease = 1 - Math.exp(-dt * 3.5);
      sx += ((pointer?.x ?? 0) - sx) * ease;
      sy += ((pointer?.y ?? 0) - sy) * ease;
      camera.position.set(sx * 0.22, 0, 0);
      camera.rotation.set(PITCH + sy * 0.014, -sx * 0.03, 0, "YXZ");
      camera.updateMatrixWorld();

      let touching = false;
      if (pointer) {
        ray.setFromCamera(mouse.set(pointer.x, pointer.y), camera);
        touching = !!ray.ray.intersectPlane(ceiling, hit) && hit.z > -11;
      }
      const give = 1 - Math.exp(-dt * 7);
      cells.forEach((c, i) => {
        const d2 = touching ? (c.x - hit.x) ** 2 + (c.z - hit.z) ** 2 : Infinity;
        c.push += (0.2 * Math.exp(-d2 / 1.1) - c.push) * give;
        const start = 0.1 + c.delay;
        place(stars, i, c.x, c.z, start, i * 4, c.grain, time, c.push);
        place(inlays, i, c.x, c.z, start, i * 4, c.grain, time, c.push, 0.125);
        place(crosses, i, c.x + R, c.z + R, start + 0.2, i * 4 + 2000, c.grain, time, c.push * 0.55);
      });
      for (const m of pieces) m.instanceMatrix.needsUpdate = true;
    },
  });

  const pmrem = new THREE.PMREMGenerator(stage.renderer);
  const room = new RoomEnvironment();
  scene.environment = pmrem.fromScene(room, 0.04).texture;
  scene.environmentIntensity = 0.5;
  room.dispose();
  pmrem.dispose();

  return {
    setPointer: (p) => { pointer = p; },
    setActive: stage.setActive,
    dispose: stage.dispose,
  };
}
