/**
 * Morning on the lake, from above. The boats from the opening story row in and
 * line up as a khatamband star, the eight-point star of Kashmiri ceilings.
 * One place, at the point nearest to you, is left open.
 */
import * as THREE from "three";

import { fleetGeometry } from "./shikara";
import { createStage } from "./stage";
import type { SceneHandle } from "./useScene";

export type ClosingScene = SceneHandle & {
  /** 0: boats scattered. 1: the star is complete, except for one place. */
  setProgress: (p: number) => void;
  /** Send a boat into the open place, or take it back out. */
  setJoined: (on: boolean) => void;
};

const OUTER = 40;
const INNER = 30.5;
const BOAT = 0.52;
const clamp = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (x: number) => { const t = clamp(x); return t * t * (3 - 2 * t); };

type Seat = { at: THREE.Vector2; dir: THREE.Vector2; from: THREE.Vector2; pull: THREE.Vector2; delay: number; seed: number };

/** Places along the outline of the star, `per` boats to each of its 16 sides. */
function seats(radius: number, per: number, rand: () => number): Seat[] {
  // First corner points at the viewer (+z).
  const corner = (i: number) => {
    const a = Math.PI / 2 + (i / 16) * Math.PI * 2;
    const r = i % 2 ? radius * 0.765 : radius;
    return new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r);
  };
  const out: Seat[] = [];
  for (let i = 0; i < 16; i++) {
    const a = corner(i), b = corner(i + 1);
    const dir = b.clone().sub(a).normalize();
    for (let j = 0; j < per; j++) {
      const at = a.clone().lerp(b, (j + 0.5) / per);
      const angle = Math.atan2(at.y, at.x) + (rand() - 0.9) * 0.9;
      const far = radius * (1.25 + rand() * 0.95);
      const from = new THREE.Vector2(Math.cos(angle) * far * 1.25, Math.sin(angle) * far * 0.8);
      const pull = new THREE.Vector2(rand() - 0.5, rand() - 0.5).multiplyScalar(30).addScaledVector(at.clone().sub(from), 0.8);
      out.push({ at, dir, from, pull, delay: rand() * 0.4, seed: rand() * 20 });
    }
  }
  return out;
}

const WATER_VERT = /* glsl */ `
varying vec2 vPos;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vPos = w.xz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

const WATER_FRAG = /* glsl */ `
uniform float uTime;
uniform float uHalo;
uniform vec2 uSeat;
varying vec2 vPos;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float swell(vec2 p) {
  float t = uTime * 0.35;
  return noise(p * vec2(0.10, 0.2) + vec2(t, t * 0.6)) + 0.5 * noise(p * vec2(0.27, 0.5) - vec2(t * 1.3, 0.0)) + 0.25 * noise(p * vec2(0.7, 1.2) + t * 1.7);
}
void main() {
  float h = swell(vPos);
  float slope = swell(vPos + vec2(0.0, 0.7)) - h;
  // Sky on the water: white far off, warm where the sun comes in, blue nearby.
  float near = smoothstep(-95.0, 60.0, vPos.y);
  vec3 col = mix(vec3(1.0), vec3(0.98, 0.84, 0.86), smoothstep(0.0, 0.42, near));
  col = mix(col, vec3(0.60, 0.76, 0.90), smoothstep(0.35, 1.0, near));
  col += slope * vec3(0.30, 0.26, 0.24);
  col += smoothstep(0.17, 0.3, slope) * 0.28 * (1.0 - near * 0.4);
  // Rings spreading from the open place.
  float d = distance(vPos, uSeat);
  float ring = 0.0;
  for (int i = 0; i < 3; i++) {
    float r = fract(uTime * 0.16 + float(i) / 3.0);
    ring += smoothstep(0.55, 0.0, abs(d - r * 13.0)) * (1.0 - r) * (1.0 - r);
  }
  col = mix(col, vec3(1.0, 0.95, 0.82), ring * uHalo * 0.9);
  col = mix(col, vec3(1.0, 0.82, 0.45), exp(-d * d * 0.035) * uHalo * 0.65);
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`;

export function createClosingScene(canvas: HTMLCanvasElement): ClosingScene {
  let state = 7;
  const rand = () => { state = (state * 16807) % 2147483647; return state / 2147483647; };

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(26, 1, 20, 700);

  const sun = new THREE.DirectionalLight("#ffe9cf", 3);
  sun.position.set(-50, 62, -18);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.radius = 3;
  Object.assign(sun.shadow.camera, { left: -75, right: 75, top: 75, bottom: -75, near: 1, far: 200 });
  scene.add(sun, new THREE.HemisphereLight("#ffffff", "#c9b8cf", 1.7));

  const outer = seats(OUTER, 3, rand);
  const all = [...outer, ...seats(INNER, 2, rand)];
  // Boat 0 is the one just past the front corner: that is the open place.
  const open = all.shift()!;
  open.from.set(26, OUTER + 34);
  open.pull.set(-30, -26);

  const water = new THREE.ShaderMaterial({
    vertexShader: WATER_VERT,
    fragmentShader: WATER_FRAG,
    uniforms: { uTime: { value: 0 }, uHalo: { value: 0 }, uSeat: { value: open.at } },
  });
  const lake = new THREE.Mesh(new THREE.PlaneGeometry(700, 500), water);
  lake.rotation.x = -Math.PI / 2;
  lake.position.y = -0.05;
  scene.add(lake);
  const shade = new THREE.Mesh(new THREE.PlaneGeometry(260, 200), new THREE.ShadowMaterial({ color: "#2a3f78", opacity: 0.3 }));
  shade.rotation.x = -Math.PI / 2;
  shade.receiveShadow = true;
  scene.add(shade);

  const geometry = fleetGeometry();
  const fleet = new THREE.InstancedMesh(geometry, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, side: THREE.DoubleSide }), all.length + 1);
  fleet.castShadow = true;
  fleet.frustumCulled = false;
  scene.add(fleet);

  // The outline of the boat that isn't here yet.
  const hull = Array.from({ length: 65 }, (_, i) => {
    const a = (i / 64) * Math.PI * 2;
    return new THREE.Vector3(Math.cos(a) * 4.9, 0, Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** 1.25 * 1.45);
  });
  const ghostMat = new THREE.MeshBasicMaterial({ color: "#e08a12", transparent: true, toneMapped: false });
  const ghost = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hull, true), 96, 0.16, 6, true), ghostMat);
  ghost.position.set(open.at.x, 0.25, open.at.y);
  ghost.rotation.y = Math.atan2(-open.dir.y, open.dir.x);
  ghost.scale.setScalar(BOAT);
  scene.add(ghost);

  let target = 0, progress = 0;
  let joinTarget = 0, join = 0;
  const m = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3();
  const e = new THREE.Euler(0, 0, 0, "YXZ");
  const look = new THREE.Vector3();
  const TILT = THREE.MathUtils.degToRad(58);

  /** Moves a boat along a curve that ends exactly in line with its side of the star. */
  function place(i: number, seat: Seat, t: number, time: number) {
    const t2 = t * t, t3 = t2 * t;
    const a = 2 * t3 - 3 * t2 + 1, b = t3 - 2 * t2 + t, c = -2 * t3 + 3 * t2, d = t3 - t2;
    const da = 6 * t2 - 6 * t, db = 3 * t2 - 4 * t + 1, dd = 3 * t2 - 2 * t;
    const end = 34;
    const x = a * seat.from.x + b * seat.pull.x + c * seat.at.x + d * seat.dir.x * end;
    const z = a * seat.from.y + b * seat.pull.y + c * seat.at.y + d * seat.dir.y * end;
    const vx = da * (seat.from.x - seat.at.x) + db * seat.pull.x + dd * seat.dir.x * end;
    const vz = da * (seat.from.y - seat.at.y) + db * seat.pull.y + dd * seat.dir.y * end;
    e.set(Math.sin(time * 1.1 + seat.seed) * 0.05, Math.atan2(-vz, vx) + Math.sin(time * 0.5 + seat.seed) * 0.02, Math.sin(time * 0.8 + seat.seed * 2) * 0.02);
    p.set(x, Math.sin(time * 0.9 + seat.seed) * 0.06, z);
    // Broader than life, so they still read as boats from this height.
    fleet.setMatrixAt(i, m.compose(p, q.setFromEuler(e), s.set(BOAT, BOAT, BOAT * 1.5)));
  }

  const stage = createStage(canvas, {
    scene,
    camera,
    onResize: (w, h) => {
      const wide = w >= 768;
      // Size the star, then sit it low enough to leave the text its room.
      const width = wide ? Math.min(w * 0.86, h * 0.98) : Math.min(w * 0.94, h * 0.62);
      const perUnit = width / (OUTER * 2 + 3);
      const distance = h / (perUnit * 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
      camera.position.set(0, Math.sin(TILT) * distance, Math.cos(TILT) * distance);
      camera.lookAt(look);
      camera.far = distance * 4;
      camera.setViewOffset(w, h, 0, wide ? h * 0.004 : -h * 0.17, w, h);
    },
    onFrame: (time, dt) => {
      progress += (target - progress) * (1 - Math.exp(-dt * 5));
      join += (joinTarget - join) * (1 - Math.exp(-dt * 2.6));
      water.uniforms.uTime.value = time;
      const arrived = smooth((progress - 0.75) / 0.25);
      water.uniforms.uHalo.value = arrived * (1 - join * 0.6);
      all.forEach((seat, i) => place(i, seat, smooth((progress - seat.delay) / 0.6), time));
      place(all.length, open, smooth(join), time);
      fleet.instanceMatrix.needsUpdate = true;
      ghostMat.opacity = arrived * (1 - join) * (0.72 + 0.28 * Math.sin(time * 2.4));
    },
  });

  return {
    setProgress: (v) => { target = clamp(v); },
    setJoined: (v) => { joinTarget = v ? 1 : 0; },
    setActive: stage.setActive,
    dispose: stage.dispose,
  };
}
