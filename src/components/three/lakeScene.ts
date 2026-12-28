/**
 * Dal Lake in real time. One shikara at dawn; as `progress` goes from 0 to 1
 * the light turns to dusk, then night, and a boat lights up for every member.
 * `morning` then brings the day back, with everyone still there.
 *
 * Loaded with a dynamic import from LakeStory, so three.js is never part of
 * the main bundle and never runs during prerendering.
 */
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

import { buildForest } from "./forest";
import type { LakeAssets } from "./lakeAssets";
import { buildMountains, buildSky, buildWater, smooth } from "./lakeSetting";
import { buildLotus } from "./lotus";
import { mulberry } from "./noise";
import { buildCup, buildPot } from "./samovar";
import { buildShikara, fleetGeometry } from "./shikara";
import { keepSmooth } from "./stage";

export type LakeScene = {
  setProgress: (p: number) => void;
  /** 0: still night. 1: the next morning, with mist coming off the water. */
  setMorning: (m: number) => void;
  setPointer: (x: number, y: number) => void;
  setActive: (active: boolean) => void;
  dispose: () => void;
};

// ─── Light at three moments ──────────────────────────────────────────────────
const col = (h: string) => new THREE.Color(h);
const LIGHT = [
  { zenith: col("#7fb0ee"), mid: col("#e9dbea"), horizon: col("#ffe6d2"), fog: col("#efd9de"), deep: col("#5f86b4"), trees: col("#ffffff"), sun: col("#ffe0bd"), sunI: 3.1, hemiI: 1.7, expo: 1.0 },
  { zenith: col("#39407f"), mid: col("#c0749c"), horizon: col("#ffab7d"), fog: col("#c98698"), deep: col("#2c3368"), trees: col("#b58a9c"), sun: col("#ff9d6e"), sunI: 2.3, hemiI: 1.25, expo: 1.0 },
  { zenith: col("#080d26"), mid: col("#17244f"), horizon: col("#3a4b8a"), fog: col("#22305f"), deep: col("#080e28"), trees: col("#4a5a8c"), sun: col("#a8beff"), sunI: 0.9, hemiI: 0.62, expo: 1.05 },
];

/** What the hour does to the white of the cloud above the boat. */
const CLOUD = [col("#ffffff"), col("#ffe6ea"), col("#c9d3f7")];

type Shot = { pos: [number, number, number]; look: [number, number, number]; fov: number };
const SHOTS: Record<"wide" | "tall", [Shot, Shot, Shot]> = {
  wide: [
    { pos: [0, 1.7, 18.5], look: [0, 4.0, 0], fov: 34 },
    { pos: [-2.2, 1.7, 8.2], look: [-1.75, 1.72, 0], fov: 34 },
    { pos: [0, 14.5, 37], look: [0, 6.2, -22], fov: 40 },
  ],
  tall: [
    { pos: [0, 2.0, 21], look: [0, 4.2, 0], fov: 46 },
    { pos: [0.35, 2.2, 9.6], look: [0.0, 2.45, 0], fov: 44 },
    { pos: [0, 17, 38], look: [0, 6.5, -20], fov: 58 },
  ],
};

export function createLakeScene(canvas: HTMLCanvasElement, assets: LakeAssets, opts: { lights: number; onReady?: () => void }): LakeScene {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  let dpr = Math.min(window.devicePixelRatio || 1, 1.75);
  renderer.setPixelRatio(dpr);
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const fog = new THREE.Fog(LIGHT[0].fog.clone(), 45, 330);
  scene.fog = fog;
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 1200);

  // ── Sky ────────────────────────────────────────────────────────────────
  const sunDir = new THREE.Vector3(-0.55, 0.32, -0.55).normalize();
  const { sky, uniforms: skyU } = buildSky();
  scene.add(sky);

  const rnd = mulberry(7);
  const starPos: number[] = [];
  for (let i = 0; i < 900; i++) {
    const a = rnd() * Math.PI * 2, y = 0.08 + rnd() * 0.92, r = Math.sqrt(1 - y * y);
    starPos.push(Math.cos(a) * r * 560, y * 560, Math.sin(a) * r * 560);
  }
  const starGeo = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({ color: "#dfe6ff", size: 1.7, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false });
  scene.add(new THREE.Points(starGeo, starMat));

  // ── Mountains ──────────────────────────────────────────────────────────
  const { near, far, slopeAt } = buildMountains();
  scene.add(near, far);

  const forest = buildForest(assets.deodars, slopeAt, mulberry(23));
  scene.add(forest.mesh);
  const m4 = new THREE.Matrix4();

  // ── Lights ─────────────────────────────────────────────────────────────
  const hemi = new THREE.HemisphereLight("#dfe9ff", "#b08f94", 1.6);
  const sun = new THREE.DirectionalLight("#fff", 3);
  sun.position.set(-7, 8, 8);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.radius = 5;
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.02;
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -4, near: 1, far: 30 });
  const rim = new THREE.DirectionalLight("#ffd2c0", 1.4);
  rim.position.copy(sunDir).multiplyScalar(30);
  scene.add(hemi, sun, rim);

  // ── Shikara ────────────────────────────────────────────────────────────
  const boat = buildShikara(assets);
  scene.add(boat.group);

  // A samovar and two cups beside her, because there is always tea
  const tea = new THREE.Group();
  boat.group.add(tea);
  const samovar = buildPot(assets);
  samovar.scale.setScalar(0.33);
  samovar.position.set(0.73, 0.44, 0.1);
  samovar.rotation.y = 0.12;
  tea.add(samovar);
  const cup = buildCup();
  cup.scale.setScalar(0.26);
  for (const [x, z] of [[0.26, 0.46], [0.42, 0.54]]) {
    const c = cup.clone();
    c.position.set(x, 0.44, z);
    tea.add(c);
  }
  // Silver needs something to reflect; nothing else in the scene does.
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const reflections = pmrem.fromScene(room, 0.04).texture;
  room.dispose();
  pmrem.dispose();
  const silver = new Set<THREE.MeshStandardMaterial>();
  samovar.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    const m = o.material as THREE.MeshStandardMaterial;
    m.envMap = reflections;
    m.color.set("#c3c6d0");
    m.roughness = 0.34;
    silver.add(m);
  });

  // ── Lotus beds ─────────────────────────────────────────────────────────
  const beds = [
    { x: -5.4, z: 7.0, rx: 2.1, rz: 1.3, flat: 13, raised: 3, flowers: 3 },
    { x: 5.1, z: 6.6, rx: 2, rz: 1.3, flat: 11, raised: 3, flowers: 2 },
    { x: -11, z: -3, rx: 3.6, rz: 2, flat: 14, raised: 3, flowers: 2 },
    { x: 12, z: -5, rx: 4, rz: 2.2, flat: 14, raised: 3, flowers: 2 },
    // Nearer and lower: only the tall phone view looks down far enough to see these.
    { x: -1.3, z: 12.2, rx: 0.8, rz: 0.9, flat: 6, raised: 0, flowers: 1, low: true },
    { x: 1.45, z: 12, rx: 0.7, rz: 0.8, flat: 4, raised: 0, flowers: 1, low: true },
  ];
  scene.add(buildLotus(assets, beds, mulberry(21)));
  const q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), s3 = new THREE.Vector3();

  // ── The other boats: one light per member ──────────────────────────────
  const count = Math.max(1, opts.lights - 1);
  const boats: { x: number; z: number; d: number }[] = [];
  let guard = 0;
  while (boats.length < count && guard++ < 20000) {
    const z = 13 - Math.pow(rnd(), 0.82) * 104;
    const x = (rnd() - 0.5) * 2 * (17 + (13 - z) * 0.66);
    if (Math.hypot(x, z) < 8 || beds.some((b) => Math.hypot((x - b.x) / (b.rx + 1.8), (z - b.z) / (b.rz + 1.2)) < 1)) continue;
    const gapNeeded = 3.4 + (13 - z) * 0.022;
    if (boats.some((b) => Math.hypot(b.x - x, b.z - z) < gapNeeded)) continue;
    boats.push({ x, z, d: Math.hypot(x, z) });
  }
  const maxD = Math.max(...boats.map((b) => b.d));
  const fleet = new THREE.InstancedMesh(fleetGeometry(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, side: THREE.DoubleSide }), boats.length);
  const yaw = boats.map(() => (rnd() - 0.5) * 2.2);
  fleet.frustumCulled = false;
  scene.add(fleet);

  const glowPos: number[] = [0.9, 1.7, 0.3], glowAt: number[] = [-0.3], glowSeed: number[] = [0];
  for (const b of boats) {
    glowPos.push(b.x, 1.05, b.z);
    glowAt.push(b.d / maxD);
    glowSeed.push(rnd() * 6.28);
  }
  const glowGeo = new THREE.BufferGeometry();
  glowGeo.setAttribute("position", new THREE.Float32BufferAttribute(glowPos, 3));
  glowGeo.setAttribute("at", new THREE.Float32BufferAttribute(glowAt, 1));
  glowGeo.setAttribute("seed", new THREE.Float32BufferAttribute(glowSeed, 1));
  const glowU = { reveal: { value: -0.4 }, time: { value: 0 }, px: { value: 800 }, own: { value: 0 }, day: { value: 0 } };
  const glows = new THREE.Points(glowGeo, new THREE.ShaderMaterial({
    uniforms: glowU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `
      attribute float at, seed; uniform float reveal, time, px, own, day; varying float vA; varying float vS;
      void main(){
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        float on = at < 0.0 ? own : smoothstep(at, at + 0.1, reveal);
        vA = on * (0.86 + 0.14 * sin(time * 1.7 + seed)) * (1.0 - day); vS = seed;
        gl_PointSize = min(px * 3.1 / -mv.z, px * 0.3) * on;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      varying float vA; varying float vS;
      void main(){
        float r = length(gl_PointCoord - 0.5) * 2.0;
        float core = smoothstep(0.13, 0.0, r);
        float halo = pow(max(0.0, 1.0 - r), 2.6);
        vec3 warm = mix(vec3(1.0,0.66,0.28), vec3(1.0,0.5,0.62), step(4.9, vS));
        gl_FragColor = vec4(warm * halo * 0.75 + vec3(1.0,0.92,0.78) * core, 1.0) * vA;
        #include <colorspace_fragment>
      }`,
  }));
  glows.frustumCulled = false;
  scene.add(glows);

  // Threads between neighbours
  const nodes = [{ x: 0, z: 0, d: 0 }, ...boats];
  const linePos: number[] = [], lineAt: number[] = [];
  const seen = new Set<string>();
  nodes.forEach((a, i) => {
    nodes
      .map((b, j) => ({ j, d: Math.hypot(a.x - b.x, a.z - b.z) }))
      .filter((n) => n.j !== i)
      .sort((p, r) => p.d - r.d)
      .slice(0, i === 0 ? 5 : 2)
      .forEach(({ j }) => {
        const key = i < j ? `${i}-${j}` : `${j}-${i}`;
        if (seen.has(key)) return;
        seen.add(key);
        const b = nodes[j];
        linePos.push(a.x, 1.05, a.z, b.x, 1.05, b.z);
        lineAt.push(a.d / maxD, b.d / maxD);
      });
  });
  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute("position", new THREE.Float32BufferAttribute(linePos, 3));
  lineGeo.setAttribute("at", new THREE.Float32BufferAttribute(lineAt, 1));
  const threads = new THREE.LineSegments(lineGeo, new THREE.ShaderMaterial({
    uniforms: glowU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute float at; uniform float reveal, day; varying float vA; void main(){ vA = smoothstep(at + 0.06, at + 0.24, reveal) * (1.0 - day); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `varying float vA; void main(){ gl_FragColor = vec4(vec3(1.0,0.76,0.56) * 0.34 * vA, 1.0); }`,
  }));
  threads.frustumCulled = false;
  scene.add(threads);

  // ── Water ──────────────────────────────────────────────────────────────
  const { water, uniforms: waterU } = buildWater();
  scene.add(water);

  // ── State ──────────────────────────────────────────────────────────────
  let target = 0, current = 0, morningTarget = 0, morning = 0, tx = 0, ty = 0, px = 0, py = 0;
  let active = false, raf = 0, last = 0, time = 0, ready = false, disposed = false;
  let aspect = 1, lastReveal = -1;
  const camPos = new THREE.Vector3(), camLook = new THREE.Vector3(), tmp = new THREE.Vector3();
  const mixed = new THREE.Color(), WHITE = new THREE.Color("#ffffff");

  function resize() {
    const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1;
    renderer.setSize(w, h, false);
    aspect = w / h;
    camera.aspect = aspect;
    water.getRenderTarget().setSize(Math.round(w * dpr * 0.6), Math.round(h * dpr * 0.6));
    glowU.px.value = h * dpr;
  }

  function apply(p: number) {
    // Shots: hold on the first, close in at dusk, hold, then rise into the night.
    const a = smooth(0.1, 0.42, p), b = smooth(0.54, 0.86, p);
    const shots = aspect < 0.85 ? SHOTS.tall : SHOTS.wide;
    const set = (key: "pos" | "look", out: THREE.Vector3) =>
      out.fromArray(shots[0][key]).lerp(tmp.fromArray(shots[1][key]), a).lerp(tmp.fromArray(shots[2][key]), b);
    set("pos", camPos);
    set("look", camLook);
    let fov = THREE.MathUtils.lerp(THREE.MathUtils.lerp(shots[0].fov, shots[1].fov, a), shots[2].fov, b);
    // In-between shapes (tablets, narrow windows) widen slightly to keep the boat whole.
    if (aspect >= 0.85 && aspect < 1.45) fov *= 1 + (1.45 - aspect) * 0.75;
    camera.fov = fov;
    const drift = 1 - a * 0.6 + b * 1.5;
    camera.position.set(camPos.x + px * 0.7 * drift, camPos.y + Math.max(-0.4, py * 0.28 * drift), camPos.z);
    camera.lookAt(camLook);
    camera.updateProjectionMatrix();

    // Night first, then the last of the pink: the same way round as a real sunrise.
    const dusk = smooth(0.12, 0.42, p) * (1 - smooth(0.3, 0.95, morning)), night = smooth(0.48, 0.74, p) * (1 - smooth(0, 0.6, morning));
    const colour = (k: "zenith" | "mid" | "horizon" | "fog" | "deep" | "sun" | "trees", out: THREE.Color) =>
      out.copy(mixed.copy(LIGHT[0][k]).lerp(LIGHT[1][k], dusk).lerp(LIGHT[2][k], night));
    const num = (k: "sunI" | "hemiI" | "expo") => THREE.MathUtils.lerp(THREE.MathUtils.lerp(LIGHT[0][k], LIGHT[1][k], dusk), LIGHT[2][k], night);
    colour("zenith", skyU.zenith.value);
    colour("mid", skyU.mid.value);
    colour("horizon", skyU.horizon.value);
    colour("sun", skyU.sun.value);
    skyU.glow.value = 1 - night * 0.85;
    const mist = smooth(0.35, 1, morning);
    colour("fog", fog.color).lerp(WHITE, mist * 0.55);
    fog.near = 45 - mist * 20;
    fog.far = 330 - mist * 110;
    waterU.haze.value.copy(fog.color);
    glowU.day.value = smooth(0.05, 0.55, morning);
    colour("deep", waterU.deep.value);
    colour("sun", sun.color);
    colour("trees", forest.material.color);
    silver.forEach((m) => { m.envMapIntensity = 0.8 - dusk * 0.15 - night * 0.3; });
    sun.intensity = num("sunI");
    hemi.intensity = num("hemiI");
    rim.intensity = 1.4 - night * 0.9;
    renderer.toneMappingExposure = num("expo");
    starMat.opacity = night * 0.85;

    const lit = Math.max(dusk * 0.55, night);
    boat.cloud.color.copy(CLOUD[0]).lerp(CLOUD[1], dusk).lerp(CLOUD[2], night);
    boat.lamp.intensity = lit * 7;
    boat.screenLight.intensity = 0.4 + lit * 0.5;
    boat.glow[0].emissiveIntensity = 0.6 + lit * 1.2;
    boat.glow[1].emissiveIntensity = 0.5 + lit * 1.6;
    boat.glow[2].emissiveIntensity = 0.3 + lit * 2.4;
    glowU.own.value = night * 0.55;
    // Someone joins her once the lights come on.
    const joined = smooth(0.66, 0.78, p);
    boat.friend.visible = joined > 0.01;
    tea.position.x = joined * 0.42;
    boat.friend.scale.setScalar(Math.max(joined, 0.001));

    const reveal = -0.3 + smooth(0.6, 0.93, p) * 1.6;
    glowU.reveal.value = reveal;
    fleet.visible = threads.visible = reveal > 0;
    if (fleet.visible && reveal !== lastReveal) {
      lastReveal = reveal;
      boats.forEach((bt, i) => {
        const s = 0.62 * smooth(bt.d / maxD - 0.05, bt.d / maxD + 0.08, reveal);
        e.set(0, yaw[i], 0);
        m4.compose(v.set(bt.x, 0, bt.z), q.setFromEuler(e), s3.setScalar(Math.max(s, 0.0001)));
        fleet.setMatrixAt(i, m4);
      });
      fleet.instanceMatrix.needsUpdate = true;
    }
  }

  const sharpness = keepSmooth(dpr, (ratio) => {
    dpr = ratio;
    renderer.setPixelRatio(dpr);
    resize();
  });
  function frame(now: number) {
    if (!active || disposed) return;
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    if (ready) sharpness(now - last);
    last = now;
    time += dt;
    current += (target - current) * (1 - Math.exp(-dt * 7));
    morning += (morningTarget - morning) * (1 - Math.exp(-dt * 7));
    px += (tx - px) * (1 - Math.exp(-dt * 3));
    py += (ty - py) * (1 - Math.exp(-dt * 3));

    waterU.time.value = glowU.time.value = time;
    boat.group.position.y = Math.sin(time * 0.9) * 0.028;
    boat.group.rotation.set(Math.sin(time * 0.7) * 0.012, 0, Math.sin(time * 0.55) * 0.008);
    const stroke = time * 1.15;
    // Small enough that the shaft never leaves her hands.
    boat.paddle.rotation.set(-0.34 + Math.cos(stroke) * 0.03, 0, Math.sin(stroke) * 0.07);
    boat.paddle.position.y = 0.83 + Math.cos(stroke) * 0.02;

    apply(current);
    sky.position.copy(camera.position);
    renderer.render(scene, camera);
    if (!ready) {
      ready = true;
      opts.onReady?.();
    }
  }

  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  return {
    setProgress: (p) => {
      // First call places the camera directly, so a reload mid-page doesn't fly in.
      if (!ready) current = p;
      target = p;
    },
    setMorning: (m) => {
      if (!ready) morning = m;
      morningTarget = m;
    },
    setPointer: (x, y) => { tx = x; ty = y; },
    setActive: (on) => {
      if (on === active) return;
      active = on;
      cancelAnimationFrame(raf);
      if (on) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    },
    dispose: () => {
      disposed = true;
      active = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      scene.traverse((o) => {
        const mesh = o as THREE.Mesh;
        mesh.geometry?.dispose();
        const mats = Array.isArray(mesh.material) ? mesh.material : mesh.material ? [mesh.material] : [];
        for (const mt of mats) {
          (mt as THREE.MeshStandardMaterial).map?.dispose();
          mt.dispose();
        }
      });
      reflections.dispose();
      water.dispose();
      renderer.dispose();
    },
  };
}
