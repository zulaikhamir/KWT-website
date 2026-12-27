/** What surrounds everything on Dal Lake: the sky, the Zabarwan mountains and the water they stand in. */
import * as THREE from "three";
import { Reflector } from "three/addons/objects/Reflector.js";

import { noise, ridged } from "./noise";

/** Eases from 0 to 1 as x goes from a to b. */
export const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * t * (t * (t * 6 - 15) + 10);
};

export function buildSky() {
  const uniforms = {
    zenith: { value: new THREE.Color() },
    mid: { value: new THREE.Color() },
    horizon: { value: new THREE.Color() },
    sun: { value: new THREE.Color() },
    sunDir: { value: new THREE.Vector3(-0.42, 0.07, -0.9).normalize() },
    glow: { value: 1 },
  };
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(600, 32, 24),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms,
      vertexShader: `varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: `
        uniform vec3 zenith, mid, horizon, sun, sunDir; uniform float glow; varying vec3 vDir;
        void main(){
          vec3 d = normalize(vDir); float h = max(d.y, 0.0);
          vec3 c = mix(horizon, mid, smoothstep(0.0, 0.17, h));
          c = mix(c, zenith, smoothstep(0.08, 0.5, h));
          float s = max(dot(d, sunDir), 0.0);
          c += sun * glow * (pow(s, 6.0) * 0.16 + pow(s, 60.0) * 0.22);
          gl_FragColor = vec4(c, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    }),
  );
  return { sky, uniforms };
}

const rise = (width: number, depth: number, height: number, seed: number) => (x: number, z: number) => {
  const t = 0.5 - z / depth; // 0 at the shore, 1 at the back
  const env = smooth(0, 0.62, t) * (0.62 + 0.38 * noise(x * 0.012 + seed, 3.1)) * (0.8 + 0.34 * Math.min(1, Math.abs(x) / (width * 0.32)));
  return env * height * (0.22 + ridged(x * 0.0165 + seed, z * 0.019 + seed, 6) * 1.25) - 0.6;
};
function range(width: number, depth: number, sx: number, sz: number, height: number, seed: number, snowline: number) {
  const heightAt = rise(width, depth, height, seed);
  const g = new THREE.PlaneGeometry(width, depth, sx, sz);
  g.rotateX(-Math.PI / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, heightAt(p.getX(i), p.getZ(i)));
  g.computeVertexNormals();
  const nrm = g.attributes.normal;
  const colors = new Float32Array(p.count * 3);
  const snow = new THREE.Color("#ffffff"), rock = new THREE.Color("#66719a"), forest = new THREE.Color("#48647a"), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i), x = p.getX(i), z = p.getZ(i);
    c.copy(forest).lerp(rock, smooth(height * 0.08, height * 0.3, y));
    const patch = (noise(x * 0.13, z * 0.13) - 0.5) * height * 0.22;
    c.lerp(snow, smooth(height * snowline, height * (snowline + 0.16), y + patch) * smooth(0.36, 0.74, nrm.getY(i)));
    colors.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  return new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }));
}

/** Two ranges, and the height of the nearer one's slopes at any point on the lake. */
export function buildMountains() {
  const near = range(560, 130, 300, 90, 31, 11.3, 0.22);
  near.position.z = -165;
  const far = range(760, 130, 220, 60, 58, 41.7, 0.14);
  far.position.z = -275;
  const slope = rise(560, 130, 31, 11.3);
  return { near, far, slopeAt: (x: number, z: number) => slope(x, z - near.position.z) };
}

/** A mirror with ripples in it. `deep` is the water's own colour, `haze` what it fades to far away. */
export function buildWater() {
  const water = new Reflector(new THREE.PlaneGeometry(1100, 1100), {
    textureWidth: 512,
    textureHeight: 512,
    clipBias: 0.001,
    shader: {
      name: "LakeWater",
      uniforms: {
        color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null },
        time: { value: 0 }, deep: { value: new THREE.Color() }, haze: { value: new THREE.Color() },
      },
      vertexShader: `
        uniform mat4 textureMatrix; varying vec4 vUv; varying vec3 vW;
        void main(){ vUv = textureMatrix * vec4(position,1.0); vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: `
        uniform sampler2D tDiffuse; uniform float time; uniform vec3 deep, haze; varying vec4 vUv; varying vec3 vW;
        float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
        float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
        float wave(vec2 p){
          float w = n(p*vec2(0.55,1.5) + vec2(time*0.22, time*0.1)) * 0.6;
          w += n(p*vec2(1.5,3.9) - vec2(time*0.3, -time*0.16)) * 0.28;
          w += n(p*vec2(4.0,9.0) + vec2(time*0.5, time*0.2)) * 0.1;
          float r = length(p * vec2(0.42, 1.0));
          w += sin(r*5.0 - time*1.6) * 0.05 * exp(-r*0.42);
          return w;
        }
        void main(){
          float dist = length(cameraPosition - vW);
          float e = 0.05 + dist*0.002;
          float a = wave(vW.xz);
          vec2 g = vec2(wave(vW.xz+vec2(e,0.0))-a, wave(vW.xz+vec2(0.0,e))-a) / e;
          float amp = 0.016 / (1.0 + dist*0.02);
          vec2 uv = vUv.xy / vUv.w + g * vec2(amp, amp*1.7);
          vec3 refl = texture2D(tDiffuse, uv).rgb;
          vec3 V = normalize(cameraPosition - vW);
          vec3 N = normalize(vec3(-g.x*0.16, 1.0, -g.y*0.16));
          float f = pow(1.0 - max(dot(V,N), 0.0), 2.6);
          vec3 c = mix(deep, refl, clamp(0.3 + f*0.68, 0.0, 0.96));
          c = mix(c, haze, smoothstep(70.0, 300.0, dist) * 0.55);
          gl_FragColor = vec4(c, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    },
  });
  water.rotation.x = -Math.PI / 2;
  water.rotation.x = -Math.PI / 2;
  return { water, uniforms: (water.material as THREE.ShaderMaterial).uniforms };
}
