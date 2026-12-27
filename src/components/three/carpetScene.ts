/**
 * A Kashmiri carpet loom: upright timber, cotton warps, wool hanging ready in
 * balls, and the talim tucked in front of the weaver. `progress` ties the carpet
 * knot by knot. The view stays close to the row being tied, then steps back as
 * the last ones go in. The pointer brushes the pile.
 */
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

import timberNormalUrl from "@/assets/home/loom/timber-normal.webp";
import timberUrl from "@/assets/home/loom/timber.webp";

import { COLS, PATTERN, readRow, ROWS, YARNS } from "./carpetPattern";
import { mulberry } from "./noise";
import { canvasTexture } from "./propKit";
import { createStage } from "./stage";

export type CarpetScene = {
  setProgress: (p: number) => void;
  setPointer: (x: number, y: number, inside: boolean) => void;
  setActive: (active: boolean) => void;
  dispose: () => void;
};

/** The carpet's size. Its bottom edge is at y = 0 and its face looks along +z. */
const WIDTH = 60, HEIGHT = (WIDTH * ROWS) / COLS;
const LOW_BEAM = -8, HIGH_BEAM = HEIGHT + 17, FLOOR = -27;
/** How far untrimmed wool sticks out. The finished pile is cut to about half of it. */
const LONG = 1.35;

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

type Weaving = { uWoven: { value: number }; uTouch: { value: THREE.Vector3 }; uKnots: { value: THREE.Texture } };

/** One pixel a knot. Wool dyed by hand drifts a little from row to row. */
function knotTexture() {
  const t = canvasTexture(COLS, ROWS, (g) => {
    const picture = g.createImageData(COLS, ROWS), rnd = mulberry(9), c = new THREE.Color();
    let batch = 1;
    PATTERN.forEach((row, r) => {
      if (r % 23 === 0) batch = 0.95 + rnd() * 0.1;
      row.forEach((yarn, k) => {
        c.set(YARNS[yarn].hex).convertLinearToSRGB();
        const v = 255 * batch * (0.955 + rnd() * 0.09);
        picture.data.set([c.r * v, c.g * v, c.b * v, 255], ((ROWS - 1 - r) * COLS + k) * 4);
      });
    });
    g.putImageData(picture, 0, 0);
  });
  t.anisotropy = 16;
  return t;
}

/**
 * The pile: the carpet drawn as a stack of slices, each showing only the
 * strands that reach its height. Seen together they are wool.
 */
function buildPile(weaving: Weaving, slices: number) {
  const material = new THREE.MeshStandardMaterial({ roughness: 1, envMapIntensity: 0.35 });
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, weaving);
    s.vertexShader = s.vertexShader
      .replace("#include <common>", /* glsl */ `#include <common>
        uniform vec3 uTouch; varying vec2 vKnot; varying float vH; varying vec2 vPush;`)
      .replace("#include <begin_vertex>", /* glsl */ `
        vH = 1.0 - float(gl_InstanceID) / ${(slices - 1).toFixed(1)};
        vKnot = uv * vec2(${COLS}.0, ${ROWS}.0);
        vec3 transformed = position;
        vec2 away = position.xy - uTouch.xy;
        vPush = away / (length(away) + 1.5) * exp(-dot(away, away) / 34.0) * uTouch.z;
        transformed.z += vH * ${LONG} * (1.0 - 0.3 * length(vPush));`);
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", /* glsl */ `#include <common>
        uniform sampler2D uKnots; uniform float uWoven; varying vec2 vKnot; varying float vH; varying vec2 vPush;
        float dice(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }`)
      .replace("#include <map_fragment>", /* glsl */ `
        // Every strand lies down a little, away from a hand that strokes it.
        // The newest tails are uncut, and hang over the rows below them.
        float fresh = 1.0 - smoothstep(3.0, 11.0, uWoven - vKnot.y - (vKnot.x / ${COLS}.0) * 0.95);
        vec2 lean = vec2(0.12 + fresh * (dice(floor(vKnot * vec2(1.0, 0.5))) - 0.5) * 2.4, 0.55 + fresh * 3.2) - vPush * 2.6;
        vec2 knot = vKnot + lean * vH * vH;
        vec2 cell = floor(knot);
        // The row in hand goes across from the left.
        float age = uWoven - cell.y - (cell.x / ${COLS}.0) * 0.95;
        if (age < 0.0 || cell.x < 0.0 || cell.x >= ${COLS}.0 || cell.y < 0.0) discard;
        float shaggy = 1.0 - smoothstep(4.0, 13.0, age - dice(vec2(cell.x * 0.13, 4.0)) * 3.0);

        vec2 fine = knot * vec2(3.0, 2.0);
        fine.x += sin(knot.y * 2.1 + cell.x) * 0.16;
        vec2 strand = floor(fine);
        float a = dice(strand), b = dice(strand + 71.3);
        vec2 f = fract(fine) - 0.5 + (vec2(a, b) - 0.5) * 0.5;
        float far = smoothstep(0.45, 1.1, max(length(dFdx(fine)), length(dFdy(fine))));
        float reach = mix(0.5, 0.55 + 0.45 * b, shaggy);
        float tip = reach * mix(0.78 + 0.22 * a - dot(f, f) * 0.95, 0.88, far);
        if (vH > max(tip, 0.02)) discard;

        // Crisp knots close up, a smooth picture from further away
        vec2 seam = floor(knot + 0.5);
        vec2 crisp = seam + clamp((knot - seam) / max(fwidth(knot), 1e-4), -0.5, 0.5);
        vec3 wool = texture2D(uKnots, crisp / vec2(${COLS}.0, ${ROWS}.0)).rgb;
        wool = mix(vec3(dot(wool, vec3(0.3, 0.55, 0.15))), wool, 0.9) * 0.84; // dyed wool, not paint
        float deep = clamp(vH / max(tip, 0.02), 0.0, 1.0);
        wool *= mix(0.34, 1.06, mix(deep, 0.94, far * 0.8));
        wool *= 0.9 + 0.2 * mix(a, 0.5, far);
        diffuseColor.rgb = wool * (1.0 + 0.55 * dot(vPush, vec2(-0.6, 0.8)));`)
      .replace("#include <normal_fragment_begin>", /* glsl */ `
        vec3 normal = normalize(normalMatrix * normalize(vec3(f * mat2(1.0, 0.0, 0.0, 1.0) * 1.1 * (1.0 - far) + vPush * 0.7, 1.0)));
        vec3 nonPerturbedNormal = normal;`)
      // Wool catches the light along its edges.
      .replace("#include <lights_fragment_end>", /* glsl */ `#include <lights_fragment_end>
        reflectedLight.directDiffuse += diffuseColor.rgb * 0.22 * pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 2.0);`);
    s.fragmentShader = s.fragmentShader.replace("varying vec2 vPush;", "varying vec2 vPush;\nuniform mat3 normalMatrix;");
  };
  const mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(WIDTH, HEIGHT).translate(0, HEIGHT / 2, 0), material, slices);
  for (let i = 0; i < slices; i++) mesh.setMatrixAt(i, new THREE.Matrix4());
  mesh.frustumCulled = false;
  mesh.receiveShadow = true;
  return mesh;
}

/** Two cotton warps for every knot, half of them set back by the heddle. */
function buildWarps() {
  const material = new THREE.MeshStandardMaterial({ color: "#ecdcc0", roughness: 1, transparent: true, depthWrite: false, envMapIntensity: 0.4 });
  material.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vAt;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvAt = position.xy;");
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec2 vAt; uniform mat3 normalMatrix;")
      .replace("#include <map_fragment>", /* glsl */ `
        float across = vAt.x / ${WIDTH.toFixed(1)} * ${COLS}.0;
        float w = fwidth(across), f = fract(across) - 0.5;
        float far = smoothstep(0.35, 0.9, w);
        diffuseColor.a = mix(1.0 - smoothstep(0.27 - w * 0.5, 0.27 + w * 0.5, abs(f)), 0.52, far);
        float ply = sin((vAt.y * 2.6 + f * 1.7) * 6.283);
        diffuseColor.rgb *= mix((0.84 + 0.12 * ply * (1.0 - smoothstep(0.1, 0.35, fwidth(vAt.y) * 2.6))) * (1.0 - f * f * 8.0), 0.8, far);`)
      .replace("#include <normal_fragment_begin>", "vec3 normal = normalize(normalMatrix * vec3(f * 2.6 * (1.0 - far), 0.0, 1.0));\nvec3 nonPerturbedNormal = normal;");
  };
  const tall = HIGH_BEAM - LOW_BEAM;
  const group = new THREE.Group();
  for (const [z, shift] of [[-1.5, 0.5], [-0.12, 0]]) {
    const layer = new THREE.Mesh(new THREE.PlaneGeometry(WIDTH, tall), material);
    layer.position.set((shift * WIDTH) / COLS, (HIGH_BEAM + LOW_BEAM) / 2, z);
    layer.receiveShadow = true;
    layer.renderOrder = z < -1 ? 1 : 2;
    group.add(layer);
  }
  return group;
}

/** A ball of yarn, wound round and round at a slowly turning angle. */
function ballGeometry(turns: number, radius: number) {
  const points: THREE.Vector3[] = [], axis = new THREE.Vector3(), q = new THREE.Quaternion(), rnd = mulberry(5);
  const STEPS = turns * 15;
  for (let i = 0; i <= STEPS; i++) {
    const t = i / STEPS, spin = t * turns * Math.PI * 2, wind = t * turns * 0.42;
    axis.set(Math.sin(wind) * 0.9, Math.cos(wind * 0.63), Math.sin(wind * 0.38 + 1)).normalize();
    q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), axis);
    points.push(new THREE.Vector3(Math.cos(spin), Math.sin(spin * 0.5) * 0.16, Math.sin(spin)).normalize().multiplyScalar(radius * (0.95 + t * 0.05 + rnd() * 0.012)).applyQuaternion(q));
  }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), STEPS * 2, radius * 0.062, 5);
}

/** A slip of talim: each line is one row, each mark says how many knots and of which yarn. */
const talimTexture = () => canvasTexture(420, 620, (g) => {
  const rnd = mulberry(12);
  g.fillStyle = "#e9d6ae";
  g.fillRect(0, 0, 420, 620);
  for (let i = 0; i < 2200; i++) {
    g.fillStyle = rnd() < 0.5 ? `rgb(120 80 30 / ${rnd() * 0.07})` : `rgb(255 246 220 / ${rnd() * 0.12})`;
    g.fillRect(rnd() * 420, rnd() * 620, 1 + rnd() * 26, 1 + rnd() * 2);
  }
  for (const y of [208, 412]) { // folds
    g.fillStyle = "rgb(110 75 30 / 0.2)";
    g.fillRect(0, y, 420, 2);
    g.fillStyle = "rgb(255 250 230 / 0.4)";
    g.fillRect(0, y + 2, 420, 2);
  }
  g.strokeStyle = g.fillStyle = "#2a2233";
  g.lineCap = "round";
  for (let line = 0; line < 13; line++) {
    let x = 30;
    const y = 44 + line * 44;
    for (const { count, yarn } of readRow(100 + line).slice(6 + (line * 5) % 9)) {
      if (x > 382) break;
      g.lineWidth = 2.6 + rnd();
      g.beginPath();
      // The yarn is a hook above the line, the count strokes and dots below it.
      const tip = rnd() * 3;
      if (yarn === 0) { g.moveTo(x, y); g.quadraticCurveTo(x + 9, y + 4, x + 12, y - 9 - tip); }
      else if (yarn === 1) { g.arc(x + 6, y - 4, 4.5, 0, Math.PI * 1.7); g.lineTo(x + 14, y - 1); }
      else if (yarn === 2) { g.moveTo(x, y - 9); g.lineTo(x + 5, y); g.lineTo(x + 13, y - 11 - tip); }
      else if (yarn === 3) { g.moveTo(x + 1, y - 12 - tip); g.quadraticCurveTo(x - 1, y + 3, x + 12, y - 1); }
      else if (yarn === 4) { g.arc(x + 7, y - 7, 6, Math.PI * 0.1, Math.PI * 1.1); g.moveTo(x + 7, y - 9); g.lineTo(x + 7.5, y - 8); }
      else if (yarn === 5) { g.moveTo(x, y - 2); g.bezierCurveTo(x + 4, y - 14, x + 8, y + 5, x + 14, y - 7); }
      else { g.moveTo(x + 2, y); g.lineTo(x + 5, y - 13 - tip); g.moveTo(x + 8, y - 1); g.lineTo(x + 11, y - 10); }
      g.stroke();
      for (let k = 0; k < Math.min(3, count); k++) {
        g.beginPath();
        g.moveTo(x + k * 5, y + 7);
        g.lineTo(x + 2 + k * 5, y + 13 + rnd() * 3);
        g.stroke();
      }
      if (count > 3) g.fillRect(x + 4, y + 18, 3.4, 3.4);
      x += 21 + Math.min(3, count) * 3 + rnd() * 5;
    }
  }
});

function buildFrame(timber: THREE.Texture, relief: THREE.Texture) {
  const group = new THREE.Group();
  const wood = (tint = "#ffffff") => new THREE.MeshStandardMaterial({ map: timber, normalMap: relief, normalScale: new THREE.Vector2(1.1, 1.1), color: tint, roughness: 0.82, envMapIntensity: 0.55 });
  const old = wood(), worn = wood("#e8c6a4");
  const put = (g: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number) => {
    const mesh = new THREE.Mesh(g, m);
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };
  /** A squared beam whose grain runs along it, `size` thick. Each one shows a different part of the photo. */
  let cut = 0;
  const beam = (length: number, across: number, deep: number) => {
    const g = new RoundedBoxGeometry(across, length, deep, 4, 0.55);
    const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv;
    cut += 0.37;
    for (let i = 0; i < p.count; i++) uv.setXY(i, (Math.abs(n.getX(i)) > 0.7 ? p.getZ(i) : p.getX(i)) / 26 + cut, p.getY(i) / 40 + cut * 1.7);
    return g;
  };
  const round = (length: number, r: number) => {
    const g = new THREE.CylinderGeometry(r, r, length, 40, 1);
    const uv = g.attributes.uv;
    cut += 0.29;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * Math.max(1, Math.round((r * 6.28) / 20)), (uv.getY(i) * length) / 40 + cut);
    return g.rotateZ(Math.PI / 2);
  };

  const REACH = WIDTH / 2 + 9, BACK = -3.6;
  for (const x of [-REACH, REACH]) {
    put(beam(HIGH_BEAM + 11 - FLOOR, 6, 6.4), old, x, (HIGH_BEAM + 11 + FLOOR) / 2, BACK - 3);
    put(beam(44, 7, 6).rotateX(Math.PI / 2), old, x, FLOOR + 3, BACK + 4);
    // Pegs that hold the beams in their slots
    for (const y of [LOW_BEAM + 5.2, HIGH_BEAM - 5.2]) put(beam(4.6, 1.5, 1.5).rotateX(Math.PI / 2), worn, x, y, BACK + 1.2);
  }
  // The beams turn, so they are round, and the cotton is wound on them.
  const cotton = canvasTexture(512, 32, (g) => {
    for (let i = 0; i < 512; i++) {
      const v = 200 + 42 * Math.sin((i / 512) * Math.PI * 2 * 64) + (i % 7);
      g.fillStyle = `rgb(${v + 6} ${v - 6} ${v - 30})`;
      g.fillRect(i, 0, 1, 32);
    }
  });
  cotton.wrapS = THREE.RepeatWrapping;
  for (const y of [LOW_BEAM, HIGH_BEAM]) {
    put(round(REACH * 2 + 17, 3.3), worn, 0, y, BACK);
    const wound = new THREE.CylinderGeometry(3.5, 3.5, WIDTH, 48, 1, true);
    const uv = wound.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getY(i) * 3, uv.getX(i));
    put(wound.rotateZ(Math.PI / 2), new THREE.MeshStandardMaterial({ map: cotton, roughness: 1 }), 0, y, BACK);
  }
  // The heddle rod lies across the warps, and the wool hangs from a pole in front.
  const pole = put(round(REACH * 2 + 6, 0.95), worn, 0, HIGH_BEAM + 7, 5.4);
  for (const x of [-REACH, REACH]) put(beam(12, 2, 2).rotateX(Math.PI / 2), old, x, HIGH_BEAM + 5.2, 1.6);
  return { group, wood: worn, put, beam, round, pole };
}

/** The weaver's bench, with the comb that beats down each row and the hooked knife. */
function buildBench({ put, beam, wood }: ReturnType<typeof buildFrame>, ball: THREE.BufferGeometry, wool: (yarn: number) => THREE.Material) {
  const TOP = -12, Z = 27;
  put(beam(82, 11, 2).rotateZ(Math.PI / 2).rotateX(Math.PI / 2), wood, 0, TOP - 1, Z);
  for (const x of [-34, 34]) put(beam(TOP - 2 - FLOOR, 9, 3).rotateY(Math.PI / 2), wood, x, (TOP - 2 + FLOOR) / 2, Z);
  const steel = new THREE.MeshStandardMaterial({ color: "#aab0b8", metalness: 0.9, roughness: 0.36 });
  // Comb: a wooden grip and a head of steel teeth
  put(beam(9, 1.5, 1.4).rotateZ(Math.PI / 2 + 0.12), wood, 12, TOP + 0.75, Z + 1);
  put(new RoundedBoxGeometry(1.6, 1.3, 4.6, 3, 0.25), steel, 17, TOP + 0.75, Z + 1);
  for (let i = 0; i < 11; i++) put(new THREE.BoxGeometry(3.4, 0.9, 0.14), steel, 19.2, TOP + 0.6, Z - 1 + i * 0.4);
  // Knife: a short blade that ends in a hook
  const blade = new THREE.Shape();
  blade.moveTo(0, 0);
  blade.bezierCurveTo(3, 0.5, 6, 0.6, 7.2, -0.9);
  blade.bezierCurveTo(7.3, 0.6, 6.4, 1.5, 4.6, 1.5);
  blade.bezierCurveTo(3, 1.5, 1.4, 1.2, 0, 1);
  const knife = put(new THREE.ExtrudeGeometry(blade, { depth: 0.14, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.05, bevelSegments: 1 }).rotateX(-Math.PI / 2), steel, -4, TOP + 0.4, Z + 2.4);
  knife.rotation.y = 0.35;
  put(beam(5, 1.2, 1.1).rotateZ(Math.PI / 2).rotateY(0.35), wood, -6.2, TOP + 0.6, Z + 2.8);
  for (const [x, z, yarn, r] of [[-24, 0, 4, 1], [-18.6, 1.6, 1, 0.8], [-20.5, -2.6, 0, 0.86]]) {
    const b = put(ball, wool(yarn), x, TOP + 3 * r, Z + z);
    b.scale.setScalar(r);
    b.rotation.set(yarn, yarn * 2, 1);
  }
}

export function createCarpetScene(canvas: HTMLCanvasElement, onReady?: () => void): CarpetScene {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(26, 1, 5, 900);
  const weaving: Weaving = { uWoven: { value: 0 }, uTouch: { value: new THREE.Vector3() }, uKnots: { value: knotTexture() } };

  const sun = new THREE.DirectionalLight("#fff1dc", 2.3);
  sun.position.set(-70, 120, 110);
  sun.target.position.set(0, 40, 0);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.radius = 5;
  sun.shadow.normalBias = 0.12;
  Object.assign(sun.shadow.camera, { left: -75, right: 75, top: 85, bottom: -85, near: 20, far: 320 });
  const fill = new THREE.DirectionalLight("#ffdfe6", 0.7);
  fill.position.set(80, 30, 60);
  scene.add(sun, sun.target, fill, new THREE.HemisphereLight("#ffffff", "#e6d2c4", 1.25));

  const loader = new THREE.TextureLoader();
  const photo = (url: string, colour: boolean) => {
    const t = loader.load(url);
    if (colour) t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 8;
    return t;
  };
  const frame = buildFrame(photo(timberUrl, true), photo(timberNormalUrl, false));
  const pile = buildPile(weaving, canvas.clientWidth < 560 ? 12 : 18);
  scene.add(frame.group, pile, buildWarps());

  // Flat-woven ends, and a bound edge up each side
  const plain = canvasTexture(256, 32, (g) => {
    for (let y = 0; y < 8; y++) for (let x = 0; x < 64; x++) {
      const v = (x + y) % 2 ? 236 : 206;
      g.fillStyle = `rgb(${v} ${v - 12} ${v - 36})`;
      g.fillRect(x * 4, y * 4, 4, 4);
    }
  });
  plain.wrapS = plain.wrapT = THREE.RepeatWrapping;
  plain.repeat.set(3, 1);
  const flat = new THREE.MeshStandardMaterial({ map: plain, roughness: 1 });
  const hem = [0, HEIGHT].map((y) => {
    const strip = new THREE.Mesh(new THREE.PlaneGeometry(WIDTH, 1.7).translate(0, y ? 0.85 : -0.85, 0), flat);
    strip.position.set(0, y, 0.12);
    strip.receiveShadow = true;
    scene.add(strip);
    return strip;
  });
  const wool = (yarn: number) => new THREE.MeshStandardMaterial({ color: YARNS[yarn].hex, roughness: 1, envMapIntensity: 0.4 });
  /** The same wool as a single strand, close enough to see its two plies turning round each other. */
  const strandOf = (yarn: number) => {
    const m = wool(yarn);
    m.onBeforeCompile = (s) => {
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vPly;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvPly = vec2(uv.x, (modelMatrix * vec4(position, 1.0)).y);");
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec2 vPly;").replace("#include <map_fragment>", `
        float ply = abs(sin((vPly.y * 0.85 + vPly.x) * 6.283));
        float hair = fract(sin(dot(floor(vec2(vPly.x * 14.0 + vPly.y * 9.0, vPly.y * 5.0)), vec2(12.99, 78.23))) * 43758.5);
        diffuseColor.rgb *= mix(0.5, 1.06, pow(ply, 0.55)) * (0.88 + 0.2 * hair);`);
    };
    return m;
  };
  // The last pass of cotton weft, beaten down on top of the newest row
  const weft = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, WIDTH, 8).rotateZ(Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#efe0c4", roughness: 1 }));
  weft.position.z = 0.12;
  scene.add(weft);
  const edges = [-1, 1].map((side) => {
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1, 10).translate(0, 0.5, 0), wool(7));
    cord.position.set((side * WIDTH) / 2, 0, 0.2);
    scene.add(cord);
    return cord;
  });

  // ── The wool, a ball of each yarn on the pole and a strand down to the work ──
  const ball = ballGeometry(74, 3);
  const POLE = HIGH_BEAM + 7, HANG_Z = 6.4;
  const strands = YARNS.map((_, i) => {
    const x = (i - 3.5) * 7.6 + ((i * 5) % 3) - 1, y = POLE - 6.4 - ((i * 7) % 5) * 0.9;
    const m = wool(i), single = strandOf(i);
    const hung = new THREE.Mesh(ball, m);
    hung.position.set(x, y, HANG_Z);
    hung.rotation.set(i * 1.3, i * 0.7, i);
    hung.scale.setScalar(0.92 + ((i * 3) % 4) * 0.05);
    const string = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, POLE - y - 1.5, 8), single);
    string.position.set(x, (POLE + y) / 2 + 1, HANG_Z);
    const strand = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1, 9).translate(0, -0.5, 0), single);
    strand.position.set(x, y - 2, HANG_Z);
    for (const o of [hung, string, strand]) o.castShadow = o.receiveShadow = true;
    scene.add(hung, string, strand);
    return { strand, from: strand.position, end: new THREE.Vector3(x, 0, LONG) };
  });
  buildBench(frame, ball, wool);

  const paper = new THREE.PlaneGeometry(9.4, 13.9, 1, 24);
  const pp = paper.attributes.position;
  for (let i = 0; i < pp.count; i++) { const v = pp.getY(i) / 13.9; pp.setZ(i, 0.3 + v * v * 2.6 + Math.sin(v * 9.4) * 0.12); }
  paper.computeVertexNormals();
  const talim = new THREE.Mesh(paper, new THREE.MeshStandardMaterial({ map: talimTexture(), roughness: 0.95, side: THREE.DoubleSide }));
  talim.rotation.z = 0.035;
  talim.castShadow = talim.receiveShadow = true;
  scene.add(talim);

  // Only its shadow shows, so the loom stands on the page itself.
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(420, 260).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ color: "#3a2440", opacity: 0.2 }));
  ground.position.y = FLOOR;
  ground.receiveShadow = true;
  scene.add(ground);

  // ── Loop ──
  let target = 0, current = 0, started = false, ready = false, wide = true;
  let mx = 0, my = 0, rx = 0, ry = 0, inside = false, far = 330, shaded = -1;
  const look = new THREE.Vector3(), ray = new THREE.Raycaster(), face = new THREE.Plane(new THREE.Vector3(0, 0, 1), -LONG / 2);
  const hit = new THREE.Vector3(), pointer = new THREE.Vector2(), down = new THREE.Vector3(0, -1, 0), way = new THREE.Vector3();

  function pose() {
    const fell = current * HEIGHT, out = smooth(0.56, 1, current);
    const near = wide ? 88 : 104;
    const distance = THREE.MathUtils.lerp(near, far, out);
    const turn = THREE.MathUtils.lerp(-0.34, -0.3, out) + rx * 0.05 + current * 0.06;
    look.set(THREE.MathUtils.lerp(-5, 1, out), THREE.MathUtils.lerp(Math.max(7, fell + 1.5), (HIGH_BEAM + 12 + FLOOR) / 2 + 1, out), 0);
    const rise = THREE.MathUtils.lerp(0.13, 0.1, out) + ry * 0.03;
    camera.position.set(look.x + Math.sin(turn) * distance, look.y + Math.sin(rise) * distance, Math.cos(turn) * Math.cos(rise) * distance);
    camera.lookAt(look);
    camera.updateMatrixWorld();
  }

  const stage = createStage(canvas, {
    scene, camera,
    onResize: (w, h) => {
      wide = w >= 560;
      const besideText = window.innerWidth >= 1024;
      const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      // Room for the whole loom, and air around it
      far = Math.max((HIGH_BEAM + 12 - FLOOR) * (besideText ? 1.31 : 1.38) / (2 * tan), 112 / (2 * tan * (w / h)));
      // The finished loom stands clear of the menu above it, or of the line of code below it.
      camera.setViewOffset(w, h, 0, besideText ? -h * 0.03 : h * 0.05, w, h);
      pose();
    },
    onFrame: (_, dt) => {
      if (!started) current = target;
      started = true;
      current += (target - current) * (1 - Math.exp(-dt * 6));
      rx += (mx - rx) * (1 - Math.exp(-dt * 4));
      ry += (my - ry) * (1 - Math.exp(-dt * 4));
      const woven = current * (ROWS + 1);
      weaving.uWoven.value = current > 0.998 ? ROWS + 40 : woven;
      pose();

      const row = Math.min(ROWS - 1, Math.floor(woven)), col = Math.min(COLS - 1, Math.floor((woven % 1) * COLS));
      const fell = Math.min(HEIGHT, (woven / ROWS) * HEIGHT), done = smooth(0.985, 1, current);
      for (const e of edges) e.scale.y = Math.max(0.01, fell);
      weft.position.y = fell + 0.1;
      hem[1].scale.y = Math.max(0.001, done);
      talim.position.set(-14, Math.min(fell + 12, HEIGHT + 9.2), 0.2);
      // The yarn being tied leads to its knot; the others wait beside it.
      const busy = PATTERN[row][col];
      strands.forEach(({ strand, from, end }, i) => {
        const x = i === busy && !done ? ((col + 0.5) / COLS - 0.5) * WIDTH : from.x;
        end.x += (x - end.x) * (1 - Math.exp(-dt * 9));
        end.y = fell - 0.2;
        way.copy(end).sub(from);
        strand.scale.y = way.length() * (1 - done * 0.7);
        strand.quaternion.setFromUnitVectors(down, way.normalize());
      });

      ray.setFromCamera(pointer.set(mx, my), camera);
      const t = weaving.uTouch.value;
      if (inside && ray.ray.intersectPlane(face, hit)) {
        const k = 1 - Math.exp(-dt * 10);
        t.x += (hit.x - t.x) * k;
        t.y += (hit.y - t.y) * k;
      }
      t.z += ((inside ? 1 : 0) - t.z) * (1 - Math.exp(-dt * 5));

      if (Math.abs(current - shaded) > 0.0005) {
        shaded = current;
        stage.renderer.shadowMap.needsUpdate = true;
      }
      if (!ready) {
        ready = true;
        onReady?.();
      }
    },
  });
  stage.renderer.shadowMap.autoUpdate = false;
  const pmrem = new THREE.PMREMGenerator(stage.renderer), room = new RoomEnvironment();
  scene.environment = pmrem.fromScene(room, 0.04).texture;
  scene.environmentIntensity = 0.5;
  room.dispose();
  pmrem.dispose();

  return {
    setProgress: (p) => { target = p; },
    setPointer: (x, y, isIn) => { mx = isIn ? x : 0; my = isIn ? y : 0; inside = isIn; },
    setActive: stage.setActive,
    dispose: () => {
      weaving.uKnots.value.dispose();
      stage.dispose();
    },
  };
}
