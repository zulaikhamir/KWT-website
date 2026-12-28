/**
 * Rowing in to Char Chinar. The view starts out on Dal Lake with all four trees
 * in sight, follows a shikara to the landing, and ends on the grass in the
 * middle, at a KWT carpet with one cushion free.
 */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

import { COLS, PATTERN, ROWS, YARNS } from "./carpetPattern";
import { SHARPEST, type ChinarAssets } from "./chinarTree";
import { buildForest } from "./forest";
import { buildIsland, islandHeight, TREES } from "./island";
import { tiled, type LakeAssets } from "./lakeAssets";
import { buildMountains, buildSky, buildWater, smooth } from "./lakeSetting";
import { buildLotus } from "./lotus";
import { mulberry } from "./noise";
import { buildCup, buildPot } from "./samovar";
import { buildLapLaptop, buildShikara, fleetGeometry } from "./shikara";
import { createStage } from "./stage";
import type { SceneHandle } from "./useScene";
import { buildWoman } from "./women";

export type CharChinarScene = SceneHandle & {
  /** 0: out on the lake. 1: at the carpet. */
  setProgress: (p: number) => void;
  setPointer: (x: number, y: number) => void;
  /** Lean in towards the free cushion, or sit back again. */
  setJoined: (on: boolean) => void;
};

/** The carpet woven earlier on the page, knot by knot. */
function carpetTexture() {
  const K = 6, canvas = document.createElement("canvas");
  canvas.width = COLS * K;
  canvas.height = ROWS * K;
  const c = canvas.getContext("2d")!;
  const rnd = mulberry(3);
  // The first row woven is the one nearest you.
  PATTERN.forEach((row, woven) => row.forEach((yarn, k) => {
    const r = ROWS - 1 - woven;
    c.fillStyle = YARNS[yarn].hex;
    c.fillRect(k * K, r * K, K, K);
    // Two loops of wool to a knot, each a little lighter or darker than the last
    for (const half of [0, 1]) {
      c.fillStyle = rnd() < 0.5 ? `rgb(0 0 0 / ${rnd() * 0.16})` : `rgb(255 255 255 / ${rnd() * 0.12})`;
      c.fillRect(k * K + half * (K / 2), r * K, K / 2, K);
    }
    c.fillStyle = "rgb(20 10 30 / 0.16)";
    c.fillRect(k * K, r * K + K - 2, K, 2);
  }));
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 16;
  return t;
}

/** Everything on the carpet: tea, two friends, and a place for one more. */
function buildGathering(lake: LakeAssets, reflections: THREE.Texture) {
  const group = new THREE.Group();
  const WIDTH = 5.4, LENGTH = (WIDTH * ROWS) / COLS;
  const add = (o: THREE.Object3D, x: number, y: number, z: number, turn = 0) => {
    o.position.set(x, y, z);
    o.rotation.y = turn;
    o.traverse((m) => { if (m instanceof THREE.Mesh) m.castShadow = m.receiveShadow = true; });
    group.add(o);
    return o;
  };
  const wool = new THREE.MeshStandardMaterial({ map: carpetTexture(), roughness: 1 });
  const side = new THREE.MeshStandardMaterial({ color: "#22346b", roughness: 1 });
  add(new THREE.Mesh(new THREE.BoxGeometry(WIDTH, 0.07, LENGTH), [side, side, wool, side, side, side]), 0, 0.035, 0);
  const fringe = new THREE.InstancedMesh(new THREE.BoxGeometry(0.022, 0.012, 0.24), new THREE.MeshStandardMaterial({ color: "#fdeedd", roughness: 1 }), 220);
  const m = new THREE.Matrix4(), rnd = mulberry(4);
  for (let i = 0; i < 220; i++) {
    const end = i % 2 ? 1 : -1;
    m.makeRotationY((rnd() - 0.5) * 0.5).setPosition((Math.floor(i / 2) / 109 - 0.5) * WIDTH * 0.99, 0.03, end * (LENGTH / 2 + 0.1));
    fringe.setMatrixAt(i, m);
  }
  group.add(fringe);

  const cushion = (cloth: string) => {
    const cover = new THREE.MeshStandardMaterial({ color: cloth, map: tiled(lake.crewel, 0.9, 0.9), roughness: 0.95 });
    return new THREE.Mesh(new RoundedBoxGeometry(1.35, 0.26, 1.25, 5, 0.12), cover);
  };
  const FLOOR = 0.07, SEAT = 0.3;
  add(cushion("#fff3e2"), -1.72, FLOOR + 0.13, -0.95, 0.75);
  add(cushion("#fff3e2"), 1.72, FLOOR + 0.13, -0.95, -0.75);
  const host = new THREE.Group();
  host.add(buildWoman(lake, "host"));
  const { laptop } = buildLapLaptop();
  laptop.position.set(0.05, 0.24, 0.46);
  host.add(laptop);
  add(host, -1.72, SEAT, -0.98, 0.72);
  const friend = new THREE.Group();
  friend.add(buildWoman(lake, "friend"));
  const kahwa = buildCup();
  kahwa.scale.setScalar(0.195);
  kahwa.position.set(0, 0.377, 0.41);
  friend.children[0].add(kahwa);
  add(friend, 1.72, SEAT, -0.98, -0.72);

  const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.74, 0.05, 48), new THREE.MeshStandardMaterial({ color: "#c98a4b", metalness: 0.75, roughness: 0.34, envMap: reflections, envMapIntensity: 0.9 }));
  add(tray, 0, FLOOR + 0.025, -1.75);
  const samovar = buildPot(lake);
  samovar.scale.setScalar(0.5);
  samovar.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    const silver = o.material as THREE.MeshStandardMaterial;
    silver.envMap = reflections;
    silver.color.set("#c3c6d0");
    silver.roughness = 0.34;
    silver.envMapIntensity = 0.85;
  });
  add(samovar, 0, FLOOR + 0.05, -1.85, 0.1);
  const cup = buildCup();
  cup.scale.setScalar(0.4);
  add(cup, 0.62, FLOOR, -0.55);

  // The free place: a rose cushion, with kahwa already poured
  add(cushion("#f0789f"), 0, FLOOR + 0.13, 2.35, 0.04);
  add(cup.clone(), 1.05, FLOOR, 2.05);
  const halo = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uOn: { value: 0 } },
    vertexShader: "varying vec2 vUv; void main() { vUv = uv - 0.5; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: "uniform float uOn; varying vec2 vUv; void main() { float r = length(vUv) * 2.0; gl_FragColor = vec4(vec3(1.0, 0.72, 0.42) * pow(max(0.0, 1.0 - r), 1.6) * uOn, 1.0); }",
  });
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 4.6).rotateX(-Math.PI / 2), halo);
  glow.position.set(0, FLOOR + 0.03, 2.35);
  group.add(glow);
  return { group, halo };
}

const DEG = Math.PI / 180;

export function createCharChinarScene(canvas: HTMLCanvasElement, lake: LakeAssets, chinar: ChinarAssets, labels: HTMLElement[]): CharChinarScene {
  const scene = new THREE.Scene();
  const HAZE = new THREE.Color("#f6e6df");
  const fog = new THREE.Fog(HAZE, 90, 520);
  scene.fog = fog;
  const camera = new THREE.PerspectiveCamera(34, 1, 0.3, 1200);

  // The first light in the list is the one the leaves let through.
  const sun = new THREE.DirectionalLight("#ffe6c4", 3.3);
  sun.position.set(-26, 34, 24);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.radius = 4;
  sun.shadow.normalBias = 0.06;
  Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 4, far: 95 });
  const back = new THREE.DirectionalLight("#ffd9c2", 1.1);
  back.position.set(-18, 12, -30);
  scene.add(sun, back, new THREE.HemisphereLight("#eaf2ff", "#c0a888", 1.75));

  const { sky, uniforms: air } = buildSky();
  air.zenith.value.set("#7fb0e6");
  air.mid.value.set("#dbe6f3");
  air.horizon.value.set("#ffe9d9");
  air.sun.value.set("#ffd9b0");
  scene.add(sky);

  const shore = new THREE.Group();
  const { near, far, slopeAt } = buildMountains();
  const forest = buildForest(lake.deodars, slopeAt, mulberry(23));
  forest.mesh.scale.x = 1.25;
  shore.add(near, far, forest.mesh);
  scene.add(shore);

  const pointScale = { value: 1 };
  const island = buildIsland(chinar, pointScale);
  scene.add(island.group);

  const boat = buildShikara(lake);
  boat.host.visible = boat.friend.visible = boat.laptop.visible = false;
  // Daylight: its lamps would only slow down everything else.
  boat.group.remove(boat.lamp, boat.screenLight);
  scene.add(boat.group);
  const route = new THREE.CatmullRomCurve3([[-31, 40], [-17, 33], [0, 26.5], [9.6, 21.7]].map(([x, z]) => new THREE.Vector3(x, 0, z)));

  const others = [[-46, -22, 0.4], [52, -34, -0.5], [38, 14, 0.2], [-60, 18, -0.3], [16, -58, 0.7]];
  const fleet = new THREE.InstancedMesh(fleetGeometry(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, side: THREE.DoubleSide }), others.length);
  const m = new THREE.Matrix4();
  others.forEach(([x, z, turn], i) => fleet.setMatrixAt(i, m.makeRotationY(turn).setPosition(x, 0, z)));
  fleet.frustumCulled = false;
  scene.add(fleet);
  scene.add(buildLotus(lake, [
    { x: -23.5, z: 21.5, rx: 3.2, rz: 1.8, flat: 14, raised: 3, flowers: 2 },
    { x: 24, z: 20.5, rx: 2.4, rz: 1.8, flat: 9, raised: 2, flowers: 1 },
  ], mulberry(21)));

  const { water, uniforms: waves } = buildWater();
  waves.deep.value.set("#6f97bd");
  waves.haze.value.copy(HAZE);
  scene.add(water);

  // ── Camera ──
  let progress = 0, target = 0, join = 0, joinTarget = 0;
  let wide = true, first = 92, width = 1, height = 1;
  const aim = { x: 0, y: 0 }, eased = { x: 0, y: 0 };
  const look = new THREE.Vector3(), top = new THREE.Vector3(), heading = new THREE.Vector3();

  function pose() {
    // Drift closer while the trees are named, then come in between the front two.
    const drift = smooth(0, 0.5, progress), land = smooth(0.42, 0.95, progress);
    const last = (wide ? 12.6 : 14) - join * 0.9;
    const distance = THREE.MathUtils.lerp(first * (1 - drift * 0.09), last, land);
    const round = (-30 * (1 - smooth(0.36, 0.8, progress)) + eased.x * (1.6 + land * 1.4)) * DEG;
    // The far shore turns too, so its ends never come into view.
    shore.rotation.y = round;
    camera.position.set(Math.sin(round) * distance, THREE.MathUtils.lerp(wide ? 5 : 8, wide ? 4.5 : 5.2, land) + eased.y * 0.25, Math.cos(round) * distance);
    look.set(0, THREE.MathUtils.lerp(wide ? 13.4 : 22, wide ? 4.0 : 4.6, land), THREE.MathUtils.lerp(0, -2, land));
    camera.fov = wide ? THREE.MathUtils.lerp(34, 40, land) : THREE.MathUtils.lerp(38, 52, land);
    camera.lookAt(look);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }

  const stage = createStage(canvas, {
    scene, camera, maxPixelRatio: SHARPEST,
    onResize: (w, h) => {
      [width, height] = [w, h];
      wide = w >= 768;
      // Far enough out for all four crowns to fit across
      first = Math.max(90, (wide ? 66 : 59) / (2 * Math.tan((wide ? 17 : 19) * DEG) * (w / h)));
      fog.near = first;
      fog.far = first + 430;
      const ratio = Math.min(window.devicePixelRatio, SHARPEST);
      water.getRenderTarget().setSize(Math.round(w * ratio * 0.5), Math.round(h * ratio * 0.5));
      pointScale.value = (h * ratio) / (2 * Math.tan(19 * DEG));
      pose();
    },
    onFrame: (time, dt) => {
      progress += (target - progress) * (1 - Math.exp(-dt * 5));
      join += (joinTarget - join) * (1 - Math.exp(-dt * 3.5));
      eased.x += (aim.x - eased.x) * (1 - Math.exp(-dt * 3));
      eased.y += (aim.y - eased.y) * (1 - Math.exp(-dt * 3));
      island.setTime(time);
      waves.time.value = time;
      pose();
      sky.position.copy(camera.position);

      const t = smooth(0, 0.72, progress);
      route.getPoint(t, boat.group.position);
      route.getTangent(t, heading);
      boat.group.position.y = Math.sin(time * 0.9) * 0.03;
      // She sits at the stern, which is the boat's +x end.
      boat.group.rotation.set(Math.sin(time * 0.7) * 0.012, Math.atan2(-heading.z, heading.x), 0);
      const stroke = time * 1.15, effort = t < 0.99 ? 1 : 0.3;
      boat.paddle.rotation.set(-0.34 + Math.cos(stroke) * 0.03 * effort, 0, Math.sin(stroke) * 0.07 * effort);

      gathering.halo.uniforms.uOn.value = smooth(0.8, 1, progress) * (0.3 + 0.05 * Math.sin(time * 1.6) + join * 0.42);

      const margin = wide ? 90 : 56;
      TREES.forEach((tree, i) => {
        top.set(tree.x, 14.8, tree.z).project(camera);
        const el = labels[i];
        const shown = smooth(0.15 + i * 0.05, 0.25 + i * 0.05, progress) * (1 - smooth(0.48, 0.57, progress));
        el.style.opacity = shown.toFixed(3);
        el.style.transform = `translate(${Math.min(width - margin, Math.max(margin, ((top.x + 1) / 2) * width))}px, ${((1 - top.y) / 2) * height}px)`;
      });
    },
  });

  // Silver and copper need a room to reflect.
  const pmrem = new THREE.PMREMGenerator(stage.renderer), room = new RoomEnvironment();
  const reflections = pmrem.fromScene(room, 0.04).texture;
  room.dispose();
  pmrem.dispose();
  const gathering = buildGathering(lake, reflections);
  gathering.group.position.y = islandHeight(0, 0);
  scene.add(gathering.group);

  // The mirror image only has to hold up through ripples.
  const mirror = water.onBeforeRender;
  water.onBeforeRender = (...args) => {
    island.setMirrored(true);
    gathering.group.visible = false;
    mirror.apply(water, args);
    island.setMirrored(false);
    gathering.group.visible = true;
  };

  // Nothing that casts a shadow moves far, so the shade is drawn once.
  stage.renderer.shadowMap.autoUpdate = false;
  stage.renderer.shadowMap.needsUpdate = true;

  return {
    setProgress: (p) => { target = Math.min(1, Math.max(0, p)); },
    setPointer: (x, y) => { aim.x = x; aim.y = y; },
    setJoined: (on) => { joinTarget = on ? 1 : 0; },
    setActive: stage.setActive,
    dispose: () => {
      island.dispose();
      reflections.dispose();
      water.dispose();
      stage.dispose();
    },
  };
}
