/**
 * One old chinar through a year: young leaves in spring, full in summer, crimson
 * in autumn, bare under snow in winter. Scrolling runs the year either way.
 */
import * as THREE from "three";

import { buildCrown, buildFalling, buildWood, clamp, setYear, SHARPEST, yearUniforms, type ChinarAssets } from "./chinarTree";
import { buildForest } from "./forest";
import { growGrass } from "./grass";
import { mulberry, noise, ridged } from "./noise";
import { createStage } from "./stage";
import type { SceneHandle } from "./useScene";

export type ChinarScene = SceneHandle & {
  /** 0 spring, 1 summer, 2 autumn, 3 winter, and anything in between. */
  setSeason: (s: number) => void;
  setPointer: (x: number, y: number) => void;
};

const col = (h: string) => new THREE.Color(h);

/** Air and ground in each season. */
const YEAR = [
  { sky: col("#a9cdf0"), haze: col("#fbe9ee"), ground: col("#c3d49a"), hills: col("#c3cadb"), trees: col("#e4efdc"), sun: col("#fff0dc"), power: 2.9 },
  { sky: col("#86b9ea"), haze: col("#e8f1f4"), ground: col("#aac486"), hills: col("#b4c6d6"), trees: col("#e2ecdf"), sun: col("#fff6e4"), power: 3.3 },
  { sky: col("#efcdb0"), haze: col("#ffefdf"), ground: col("#dcbf8d"), hills: col("#dcc3bb"), trees: col("#d9c3a2"), sun: col("#ffdcb0"), power: 3.1 },
  { sky: col("#b3c4dd"), haze: col("#eef2f9"), ground: col("#eef3fb"), hills: col("#d3dcec"), trees: col("#dde6f4"), sun: col("#e9f0ff"), power: 2.2 },
];
type Tone = "sky" | "haze" | "ground" | "hills" | "trees" | "sun";

const groundAt = (x: number, z: number) => 0.55 * Math.exp(-(x * x + z * z) / 60) - 0.55 + (noise(x * 0.35 + 9, z * 0.35 + 4) - 0.5) * 0.16;

/** The slopes behind, rising from the far edge of the meadow. */
function hillAt(x: number, z: number) {
  const back = clamp((-74 - z) / 60);
  return (ridged(x * 0.017 + 3.7, z * 0.026 + 8, 6) * 29 * Math.sin(Math.PI * Math.min(0.5, back * 0.7)) - 1.2);
}

export function createChinarScene(canvas: HTMLCanvasElement, assets: ChinarAssets): ChinarScene {
  const rnd = mulberry(11);
  const scene = new THREE.Scene();
  const fog = new THREE.Fog("#ffffff", 26, 120);
  scene.fog = fog;
  const camera = new THREE.PerspectiveCamera(30, 1, 0.5, 400);
  const year = yearUniforms();

  const sun = new THREE.DirectionalLight("#fff", 3);
  sun.position.set(-12, 14, 8);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.radius = 4;
  sun.shadow.normalBias = 0.04;
  Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -10, near: 1, far: 44 });
  const sky = new THREE.HemisphereLight("#f3f7ff", "#b8a488", 1.6);
  scene.add(sun, sky);

  // ── Sky ──
  const air = { top: { value: new THREE.Color() }, low: { value: new THREE.Color() } };
  const dome = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: air, depthTest: false, depthWrite: false,
    vertexShader: "varying float vY; void main() { vY = uv.y; gl_Position = vec4(position.xy, 1.0, 1.0); }",
    fragmentShader: "uniform vec3 top, low; varying float vY; void main() { gl_FragColor = vec4(mix(low, top, smoothstep(0.34, 1.05, vY)), 1.0);\n#include <colorspace_fragment>\n}",
  }));
  dome.frustumCulled = false;
  dome.renderOrder = -1;
  scene.add(dome);

  // ── Mountains, always with snow on them, and the forest below ──
  const range = new THREE.PlaneGeometry(360, 60, 260, 48).rotateX(-Math.PI / 2).translate(0, 0, -104);
  const rp = range.attributes.position, shade = new Float32Array(rp.count * 3);
  for (let i = 0; i < rp.count; i++) {
    const x = rp.getX(i), z = rp.getZ(i), h = hillAt(x, z);
    rp.setY(i, h);
    const snow = clamp((h - 5 + noise(x * 0.3, z * 0.3) * 6) / 5);
    shade.fill(0.6 + snow * 0.65, i * 3, i * 3 + 3);
  }
  range.setAttribute("color", new THREE.BufferAttribute(shade, 3));
  range.computeVertexNormals();
  const hills = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 });
  scene.add(new THREE.Mesh(range, hills));
  const NEARER = 30;
  const forest = buildForest(assets.deodars, (x, z) => hillAt(x, z + NEARER), mulberry(5));
  forest.mesh.position.z = NEARER;
  scene.add(forest.mesh);

  // ── Meadow ──
  const land = new THREE.PlaneGeometry(260, 150, 240, 140).rotateX(-Math.PI / 2).translate(0, 0, -5);
  const lp = land.attributes.position, tone = new Float32Array(lp.count * 3);
  for (let i = 0; i < lp.count; i++) {
    const x = lp.getX(i), z = lp.getZ(i);
    lp.setY(i, groundAt(x, z));
    tone.fill(0.84 + noise(x * 0.8, z * 0.8) * 0.18 + noise(x * 0.17 + 5, z * 0.17) * 0.14, i * 3, i * 3 + 3);
  }
  land.setAttribute("color", new THREE.BufferAttribute(tone, 3));
  land.computeVertexNormals();
  const soil = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 });
  soil.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, year, { uTurf: { value: assets.ground } });
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vAt;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvAt = position.xz;");
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform sampler2D uTurf; uniform float uSnow; varying vec2 vAt;")
      // Two sizes of the same turf, so it never shows a repeat.
      .replace("#include <map_fragment>", "diffuseColor.rgb *= mix(texture2D(uTurf, vAt * 0.21).rgb * texture2D(uTurf, vAt.yx * 0.047 + 0.3).rgb * 1.55, vec3(1.0), uSnow);");
  };
  const ground = new THREE.Mesh(land, soil);
  ground.receiveShadow = true;
  scene.add(ground);
  const seed = mulberry(31);
  const grass = growGrass(seed, year, 26000, () => {
    const x = (seed() - 0.5) * 40, z = -14 + Math.pow(seed(), 0.8) * 34;
    return { x, y: groundAt(x, z), z, thick: clamp(noise(x * 0.5 + 40, z * 0.5) * 1.3 - 0.1) };
  });
  scene.add(grass);

  // ── The tree ──
  const crown = buildCrown(assets, year);
  scene.add(buildWood(assets, year), crown.mesh, buildFalling(assets, year, rnd, groundAt));

  // ── Blossom on the wind in spring, snow in winter ──
  const flakes = new THREE.BufferGeometry();
  const FLAKES = 900;
  flakes.setAttribute("position", new THREE.Float32BufferAttribute(Array.from({ length: FLAKES * 3 }, (_, i) => (i % 3 === 1 ? rnd() * 16 : (rnd() - 0.5) * 34)), 3));
  flakes.setAttribute("aSeed", new THREE.Float32BufferAttribute(Array.from({ length: FLAKES }, rnd), 1));
  const scale = { value: 1 };
  const specks = new THREE.Points(flakes, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uSeason: year.uSeason, uTime: year.uTime, uScale: scale },
    vertexShader: /* glsl */ `
      uniform float uSeason, uTime, uScale; attribute float aSeed; varying float vShow, vWinter;
      void main() {
        vWinter = step(1.5, uSeason);
        float spring = (1.0 - smoothstep(0.25, 0.75, uSeason)) * step(aSeed, 0.13);
        vShow = max(spring, smoothstep(2.45, 2.9, uSeason));
        vec3 p = position;
        p.y = mod(p.y - uTime * mix(0.35, 0.8, vWinter) * (0.7 + aSeed * 0.8), 16.0) - 0.5;
        p.x += sin(uTime * 0.6 + aSeed * 40.0) * 0.7;
        vec4 v = modelViewMatrix * vec4(p, 1.0);
        vShow *= smoothstep(6.0, 12.0, -v.z); // none right against the lens
        gl_PointSize = uScale * mix(0.12, 0.075, vWinter) * (0.7 + fract(aSeed * 17.0) * 0.8) / -v.z;
        gl_Position = projectionMatrix * v;
      }`,
    fragmentShader: /* glsl */ `
      varying float vShow, vWinter;
      void main() {
        float d = length((gl_PointCoord - 0.5) * vec2(1.0, mix(1.5, 1.0, vWinter)));
        gl_FragColor = vec4(mix(vec3(0.93, 0.5, 0.64), vec3(1.0), vWinter), vShow * smoothstep(0.5, 0.28, d) * 0.92);
        #include <colorspace_fragment>
      }`,
  }));
  specks.frustumCulled = false;
  scene.add(specks);

  let target = 0, now = 0;
  const aim = { x: 0, y: 0 }, eased = { x: 0, y: 0 };
  let distance = 24;
  const mix = (k: Tone, to: THREE.Color) => {
    const i = Math.min(2, Math.floor(now));
    return to.copy(YEAR[i][k]).lerp(YEAR[i + 1][k], now - i);
  };

  let shaded = -1, frame = 0;
  const stage = createStage(canvas, {
    scene, camera, maxPixelRatio: SHARPEST,
    onResize: (w, h) => {
      const wide = w >= 1024;
      const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      // Room for the whole crown; on a phone it sits between the heading and the text.
      distance = Math.max(wide ? 25 : 31, 14.6 / (2 * tan * (w / h) * (wide ? 0.6 : 1.2)));
      camera.setViewOffset(w, h, wide ? -w * 0.195 : 0, wide ? -h * 0.01 : h * 0.02, w, h);
      scale.value = (h * Math.min(window.devicePixelRatio, SHARPEST)) / (2 * tan);
      fog.near = distance + 12;
      fog.far = distance + 190;
    },
    onFrame: (time, dt) => {
      now += (target - now) * (1 - Math.exp(-dt * 4));
      setYear(year, now);
      year.uTime.value = time;
      // The shade only needs redrawing as the leaves come and go, and now and then for the breeze.
      if (Math.abs(now - shaded) > 0.004 || ++frame % 8 === 0) {
        stage.renderer.shadowMap.needsUpdate = true;
        shaded = now;
      }
      eased.x += (aim.x - eased.x) * (1 - Math.exp(-dt * 3));
      eased.y += (aim.y - eased.y) * (1 - Math.exp(-dt * 3));
      const a = -0.34 + now * 0.2 + eased.x * 0.05;
      camera.position.set(Math.sin(a) * distance, 3.4 + eased.y * 0.3, Math.cos(a) * distance);
      camera.lookAt(0, 4.95, 0);
      mix("sky", air.top.value);
      mix("haze", air.low.value);
      mix("haze", fog.color);
      mix("ground", soil.color);
      mix("hills", hills.color);
      mix("trees", forest.material.color);
      (grass.material as THREE.MeshStandardMaterial).color.copy(soil.color);
      mix("sun", sun.color);
      const i = Math.min(2, Math.floor(now));
      sun.intensity = YEAR[i].power + (YEAR[i + 1].power - YEAR[i].power) * (now - i);
    },
  });

  stage.renderer.shadowMap.autoUpdate = false;
  stage.renderer.shadowMap.needsUpdate = true;

  return {
    setSeason: (s) => { target = clamp(s, 0, 3); },
    setPointer: (x, y) => { aim.x = x; aim.y = y; },
    setActive: stage.setActive,
    dispose: () => {
      stage.dispose();
      crown.shadow.dispose();
      // Held by shaders rather than materials, so the stage can't find them.
      for (const t of [assets.autumn, assets.trunk, assets.limb, assets.ground]) t.dispose();
    },
  };
}
