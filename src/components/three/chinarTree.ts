/**
 * One old chinar, for any scene that needs it. The wood and the places where
 * sprigs of leaves hang were grown offline (space colonisation); what each leaf
 * does with the seasons happens on the graphics card.
 */
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";

import groundUrl from "@/assets/home/chinar/ground.webp";
import limbUrl from "@/assets/home/chinar/limb-bark.webp";
import sprigAutumnUrl from "@/assets/home/chinar/sprig-autumn.webp";
import sprigSummerUrl from "@/assets/home/chinar/sprig-summer.webp";
import sprigsUrl from "@/assets/home/chinar/sprigs.bin?url";
import woodLiteUrl from "@/assets/home/chinar/wood-lite.glb?url";
import woodUrl from "@/assets/home/chinar/wood.glb?url";
import trunkUrl from "@/assets/home/table/bark.webp";
import leafUrl from "@/assets/home/table/chinar-autumn.webp";
import deodarsUrl from "@/assets/lake/deodars.webp";

import { leafGeometry } from "./propKit";

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));

const PICTURES = {
  /** Four sprigs, about twenty leaves each. */
  summer: sprigSummerUrl,
  /** The same four in autumn. Alpha holds a number for each leaf; 1 is twig. */
  autumn: sprigAutumnUrl,
  /** A single fallen leaf. */
  leaf: leafUrl,
  /** Old bark at the foot, flaking plane-tree bark above: Bark Platanus and Japanese Sycamore by Poly Haven (CC0). */
  trunk: trunkUrl,
  limb: limbUrl,
  /** Leafy Grass by Poly Haven (CC0), evened out so each season can colour it. */
  ground: groundUrl,
  deodars: deodarsUrl,
};
export type ChinarAssets = Record<keyof typeof PICTURES, THREE.Texture> & { wood: THREE.BufferGeometry; sprigs: Int16Array };

/** `simple` is the same tree with a third of the triangles, for when it is seen from further off. */
export async function loadChinarAssets({ simple = false } = {}): Promise<ChinarAssets> {
  const loader = new THREE.TextureLoader();
  const [wood, sprigs, ...pictures] = await Promise.all([
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(simple ? woodLiteUrl : woodUrl).then((g) => {
      const mesh = g.scene.getObjectByProperty("isMesh", true) as THREE.Mesh;
      mesh.updateWorldMatrix(true, false);
      // Positions are packed as small integers; unpack them before undoing the packing's scale.
      const p = mesh.geometry.attributes.position, xyz = new Float32Array(p.count * 3), v = new THREE.Vector3();
      for (let i = 0; i < p.count; i++) v.fromBufferAttribute(p, i).applyMatrix4(mesh.matrixWorld).toArray(xyz, i * 3);
      return mesh.geometry.setAttribute("position", new THREE.BufferAttribute(xyz, 3));
    }),
    new THREE.FileLoader().setResponseType("arraybuffer").loadAsync(sprigsUrl).then((b) => new Int16Array(b as ArrayBuffer)),
    ...Object.entries(PICTURES).map(async ([name, url]) => {
      const t = await loader.loadAsync(url);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
      if (["trunk", "limb", "ground"].includes(name)) t.wrapS = t.wrapT = THREE.RepeatWrapping;
      return [name, t] as const;
    }),
  ]);
  return { ...Object.fromEntries(pictures), wood, sprigs } as ChinarAssets;
}

/**
 * Soft leaf edges are made by covering part of each pixel. The canvas itself is
 * see-through, so keep that partial cover out of it or every leaf gets a pale rim.
 */
export const SOLID = {
  alphaTest: 0.5, alphaToCoverage: true, side: THREE.DoubleSide,
  blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.ZeroFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
} as const;

/** So many small leaves cost more than they gain when drawn any sharper. */
export const SHARPEST = 1.5;

/** What the time of year means for the leaves, worked out once a frame. */
export const yearUniforms = () => ({
  uSeason: { value: 0 }, uTime: { value: 0 },
  /** How much of the foliage is out, has turned, has dropped; and how far the snow has come. */
  uOut: { value: 0 }, uTurned: { value: 0 }, uDropped: { value: 0 }, uSnow: { value: 0 },
});
export type Year = ReturnType<typeof yearUniforms>;

export const step = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export function setYear(y: Year, s: number) {
  y.uSeason.value = s;
  y.uOut.value = 0.46 + 0.56 * step(0, 0.8, s);
  y.uTurned.value = step(1.15, 1.95, s);
  y.uDropped.value = 0.2 * step(1.4, 1.9, s) + 0.82 * step(2.06, 2.72, s);
  y.uSnow.value = step(2.5, 3, s);
}

/** Numbers stored for each sprig: where, which way (a quaternion), size, sky it sees, and which way is out of the crown. */
export const PER_SPRIG = 12;

/** The crown: every sprig is a slightly curled picture, and each leaf on it comes and goes on its own. */
export function buildCrown({ summer, autumn, sprigs }: ChinarAssets, year: Year) {
  const g = new THREE.InstancedBufferGeometry();
  const card = new THREE.PlaneGeometry(1, 1, 3, 3).translate(0, 0.5, 0);
  const p = card.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i);
    p.setZ(i, 0.1 * y - 0.24 * y * y - 0.5 * x * x);
  }
  card.computeVertexNormals();
  g.index = card.index;
  for (const k of ["position", "normal", "uv"]) g.setAttribute(k, card.attributes[k]);
  const data = new THREE.InstancedInterleavedBuffer(sprigs, PER_SPRIG);
  const part = (name: string, size: number, offset: number) => g.setAttribute(name, new THREE.InterleavedBufferAttribute(data, size, offset, true));
  part("aAt", 3, 0); part("aTurn", 4, 3); part("aSize", 2, 7); part("aOut", 3, 9);
  g.instanceCount = sprigs.length / PER_SPRIG;

  const hang = (s: THREE.WebGLProgramParametersWithUniforms) => {
    Object.assign(s.uniforms, year, { uAutumn: { value: autumn } });
    s.vertexShader = s.vertexShader
      .replace("#include <common>", /* glsl */ `#include <common>
        uniform float uTime, uOut;
        attribute vec3 aAt, aOut; attribute vec4 aTurn; attribute vec2 aSize;
        varying float vDice, vSky;
        vec3 turned(vec4 q, vec3 v) { return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
        float dice() { return fract(sin(float(gl_InstanceID) * 12.9898) * 43758.5453); }`)
      .replace("#include <uv_vertex>", `#include <uv_vertex>
        vMapUv = (vMapUv + vec2(mod(float(gl_InstanceID), 2.0), mod(floor(float(gl_InstanceID) * 0.5), 2.0))) * 0.5;`)
      // Mostly the direction out of the crown, so the light models whole boughs rather than single cards.
      .replace("#include <beginnormal_vertex>", "vec3 objectNormal = normalize(aOut + turned(aTurn, normal) * 0.42);")
      .replace("#include <begin_vertex>", /* glsl */ `
        vDice = dice(); vSky = aSize.y;
        vec3 at = aAt * 10.0;
        float gust = sin(uTime * 0.8 + at.x * 0.35 + at.z * 0.2) + 0.5 * sin(uTime * 1.9 + at.y * 0.8 + vDice * 6.0);
        vec4 q = normalize(aTurn + vec4(gust, 0.0, gust * 0.6, 0.0) * 0.022);
        vec3 transformed = at + turned(q, position) * aSize.x * (0.82 + 0.18 * uOut);
        transformed.x += gust * 0.02 * at.y * 0.12;`);
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", /* glsl */ `#include <common>
        uniform sampler2D uAutumn; uniform float uOut, uTurned, uDropped, uSnow, uSeason;
        varying float vDice, vSky;`)
      .replace("#include <map_fragment>", /* glsl */ `
        vec4 green = texture2D(map, vMapUv), gold = texture2D(uAutumn, vMapUv);
        // Far away the picture blurs; give its edges back their weight or the crown turns to lace.
        vec2 px = vMapUv * 1024.0;
        float lod = max(0.0, 0.5 * log2(max(dot(dFdx(px), dFdx(px)), dot(dFdy(px), dFdy(px)))));
        float cover = green.a * (1.0 + lod * 0.32);
        float k = fract(gold.a * 7.31 + vDice);
        bool twig = gold.a > 0.955;
        if (!twig && (k < uDropped || k > uOut)) cover = 0.0;
        vec3 young = green.rgb * vec3(2.0, 1.75, 1.25);
        vec3 live = mix(green.rgb * mix(vec3(0.95, 1.0, 0.9), vec3(1.4, 1.3, 1.05), vDice), young, 1.0 - smoothstep(0.1, 0.9, uSeason));
        vec3 tint = twig ? mix(green.rgb, vec3(0.9, 0.93, 1.0), uSnow * 0.42) : mix(live, gold.rgb * mix(vec3(0.95, 0.72, 0.8), vec3(1.1, 1.22, 1.0), fract(vDice * 5.7)), smoothstep(k * 0.55, k * 0.55 + 0.45, uTurned));
        diffuseColor *= vec4(tint, cover);`);
  };
  const material = new THREE.MeshStandardMaterial({ map: summer, roughness: 0.6, ...SOLID });
  material.onBeforeCompile = (s) => {
    hang(s);
    s.fragmentShader = s.fragmentShader
      .replace("#include <normal_fragment_begin>", "#include <normal_fragment_begin>\nnormal = normalize(vNormal);")
      .replace("#include <lights_fragment_end>", /* glsl */ `#include <lights_fragment_end>
        // Sun coming through the blades from behind, and less sky the deeper in they hang.
        float behind = max(0.0, dot(-normal, directionalLights[0].direction)) + 0.18;
        reflectedLight.directDiffuse += diffuseColor.rgb * diffuseColor.rgb * directionalLights[0].color * behind * vSky * 0.42;
        reflectedLight.indirectDiffuse *= mix(0.2, 1.25, vSky * vSky);`);
  };
  const shadow = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: summer, alphaTest: 0.5, side: THREE.DoubleSide });
  shadow.onBeforeCompile = hang;
  const mesh = new THREE.Mesh(g, material);
  mesh.customDepthMaterial = shadow;
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  return { mesh, shadow };
}

/** Trunk and branches. Bark is projected from three sides, rough at the foot and flaking pale higher up. */
export function buildWood({ wood, trunk, limb }: ChinarAssets, year: Year) {
  const material = new THREE.MeshStandardMaterial({ roughness: 0.92 });
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, year, { uTrunk: { value: trunk }, uLimb: { value: limb } });
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nattribute vec3 color; varying vec3 vAt, vFace; varying float vSky;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvAt = position; vFace = normal; vSky = color.r;");
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", /* glsl */ `#include <common>
        uniform sampler2D uTrunk, uLimb; uniform float uSnow, uDropped; varying vec3 vAt, vFace; varying float vSky;
        vec3 wrap(sampler2D t, vec3 p, vec3 w) { return texture2D(t, p.zy).rgb * w.x + texture2D(t, p.xz).rgb * w.y + texture2D(t, p.xy).rgb * w.z; }`)
      .replace("#include <map_fragment>", /* glsl */ `
        vec3 w = pow(abs(normalize(vFace)), vec3(4.0)); w /= w.x + w.y + w.z;
        vec3 old = wrap(uTrunk, vAt * vec3(0.62, 0.5, 0.62), w), pale = wrap(uLimb, vAt * vec3(0.5, 0.36, 0.5) + 0.3, w);
        float grain = dot(old, vec3(0.5)) * 2.2;
        float up = smoothstep(0.5, 3.4, vAt.y + (dot(pale, vec3(0.333)) - 0.25) * 6.0);
        float bump = mix(grain, dot(pale, vec3(0.6)), up);
        diffuseColor.rgb = mix(old * vec3(3.3, 3.2, 3.0), pale * vec3(1.35, 1.3, 1.16), up);
        diffuseColor.rgb *= mix(vec3(1.0), vec3(0.8, 0.86, 0.72), smoothstep(1.0, 0.0, vAt.y) * 0.6); // a little moss at the foot
        float settled = smoothstep(0.35, 0.72, normalize(vFace).y + (grain - 0.4) * 0.25) * smoothstep(0.4, 1.4, vAt.y) * uSnow;
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.93, 0.95, 1.0), settled);`)
      .replace("#include <normal_fragment_maps>", /* glsl */ `
        vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx);
        float det = dot(sx, r1);
        vec3 grad = sign(det) * (dFdx(bump) * r1 + dFdy(bump) * r2) * 0.045 * (1.0 - settled);
        normal = normalize(abs(det) * normal - grad);`)
      .replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\nreflectedLight.indirectDiffuse *= mix(mix(0.62, 1.25, vSky), 1.15, uDropped);");
  };
  const mesh = new THREE.Mesh(wood, material);
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

/** Single leaves: some always on their way down in autumn, the rest gathering under the tree. */
export function buildFalling({ leaf, sprigs }: ChinarAssets, year: Year, rnd: () => number, groundAt: (x: number, z: number) => number, { drifting: DRIFTING = 260, litter: LITTER = 6500 } = {}) {
  const g = new THREE.InstancedBufferGeometry();
  const blade = leafGeometry(2);
  g.index = blade.index;
  for (const k of ["position", "normal", "uv"]) g.setAttribute(k, blade.attributes[k]);
  const from: number[] = [], to: number[] = [], dice: number[] = [];
  for (let i = 0; i < DRIFTING + LITTER; i++) {
    const s = Math.floor((rnd() * sprigs.length) / PER_SPRIG) * PER_SPRIG;
    const [x, y, z] = [0, 1, 2].map((k) => (sprigs[s + k] / 32767) * 10);
    const a = rnd() * 6.283, r = Math.sqrt(rnd()) * 4.6;
    const lx = x * 0.72 + Math.cos(a) * r + 0.5, lz = z * 0.72 + Math.sin(a) * r;
    from.push(x, y, z);
    to.push(lx, groundAt(lx, lz), lz);
    dice.push(rnd(), i < DRIFTING ? -0.001 - rnd() : rnd() < 0.6 ? 1.36 + rnd() * 0.3 : 2.05 + rnd() * 0.45, rnd(), rnd());
  }
  const attr = (name: string, data: number[], n: number) => g.setAttribute(name, new THREE.InstancedBufferAttribute(new Float32Array(data), n));
  attr("aFrom", from, 3); attr("aTo", to, 3); attr("aDice", dice, 4);
  g.instanceCount = DRIFTING + LITTER;

  const material = new THREE.MeshStandardMaterial({ map: leaf, roughness: 0.75, ...SOLID });
  const move = (s: THREE.WebGLProgramParametersWithUniforms) => {
    Object.assign(s.uniforms, year);
    s.vertexShader = s.vertexShader
      .replace("#include <common>", /* glsl */ `#include <common>
        uniform float uSeason, uTime; attribute vec3 aFrom, aTo; attribute vec4 aDice; varying float vHue;
        vec3 about(vec3 v, float a) { float c = cos(a), s = sin(a); return vec3(v.x, c * v.y - s * v.z, s * v.y + c * v.z); }
        vec3 round_(vec3 v, float a) { float c = cos(a), s = sin(a); return vec3(c * v.x + s * v.z, v.y, c * v.z - s * v.x); }`)
      .replace("#include <beginnormal_vertex>", "vec3 objectNormal = vec3(0.0, 1.0, 0.0);")
      .replace("#include <begin_vertex>", /* glsl */ `
        float f = clamp((uSeason - aDice.y) / 0.3, 0.0, 1.0);
        bool drifting = aDice.y < 0.0;
        float size = drifting ? 0.17 + 0.1 * aDice.x : (0.24 + 0.1 * aDice.x) * step(0.0001, f);
        if (drifting) {
          f = fract(uTime * (0.055 + 0.04 * aDice.x) - aDice.y);
          size *= smoothstep(1.45, 1.85, uSeason) * (1.0 - smoothstep(2.5, 2.8, uSeason)) * smoothstep(0.0, 0.05, f) * (1.0 - smoothstep(0.97, 1.0, f));
        }
        if (aDice.z < 0.95) size *= 1.0 - smoothstep(2.55, 2.95, uSeason);
        float down = smoothstep(0.86, 1.0, f), air = smoothstep(0.0, 0.08, f) * (1.0 - down);
        vec3 fly = round_(about(position, f * (10.0 + aDice.w * 14.0)), aDice.w * 40.0 + f * 5.0);
        vec3 lie = round_(vec3(position.x, position.z * 0.45 + 0.1 + aDice.w * 0.14, -position.y), aDice.w * 40.0);
        vec3 at = mix(aFrom, aTo, vec3(f, pow(f, 1.25), f));
        at.xz += vec2(sin(f * 13.0 + aDice.w * 20.0), cos(f * 10.0 + aDice.w * 30.0)) * 0.6 * air;
        vec3 transformed = at + mix(fly, lie, down) * size;
        vHue = fract(aDice.w * 7.3);`);
  };
  material.onBeforeCompile = (s) => {
    move(s);
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying float vHue;")
      .replace("#include <map_fragment>", `#include <map_fragment>
        diffuseColor.rgb *= vHue < 0.5 ? mix(vec3(1.7, 3.1, 1.6), vec3(1.5, 1.7, 1.3), vHue * 2.0) : mix(vec3(1.5, 1.7, 1.3), vec3(0.95, 0.7, 0.9), vHue * 2.0 - 1.0);`)
      .replace("#include <normal_fragment_begin>", "#include <normal_fragment_begin>\nnormal = normalize(vNormal);");
  };
  const mesh = new THREE.Mesh(g, material);
  mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  return mesh;
}
