/** Grass that moves in the wind. It lies down as autumn ends. */
import * as THREE from "three";

import type { Year } from "./chinarTree";

/** Blades of grass. Each spot says where a blade stands, how thick the grass is there (0 to 1), and its own colour if it has one. */
export function growGrass(rnd: () => number, year: Year, count: number, spot: () => { x: number; y: number; z: number; thick: number; tint?: THREE.Color }) {
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, -0.6, 0.55, 0, 0.6, 0.55, 0, 0, 1, 0], 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(Array.from({ length: 15 }, (_, i) => (i % 3 === 1 ? 1 : 0)), 3));
  g.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4]);
  const root = new Float32Array(count * 4), dice = new Float32Array(count * 2), tint = new Float32Array(count * 3).fill(1);
  for (let i = 0; i < count; i++) {
    const s = spot();
    root.set([s.x, s.y - 0.02, s.z, rnd() * 6.283], i * 4);
    dice.set([rnd(), s.thick], i * 2);
    s.tint?.toArray(tint, i * 3);
  }
  g.setAttribute("aTint", new THREE.InstancedBufferAttribute(tint, 3));
  g.setAttribute("aRoot", new THREE.InstancedBufferAttribute(root, 4));
  g.setAttribute("aDice", new THREE.InstancedBufferAttribute(dice, 2));
  g.instanceCount = count;
  const material = new THREE.MeshStandardMaterial({ roughness: 0.9, side: THREE.DoubleSide });
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, year);
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nuniform float uSeason, uTime; attribute vec4 aRoot; attribute vec2 aDice; attribute vec3 aTint; varying float vTip, vDry; varying vec3 vTint;")
      .replace("#include <begin_vertex>", `
        float tall = (0.09 + 0.17 * aDice.x) * (0.45 + aDice.y) * mix(0.75, 1.0, smoothstep(0.0, 1.0, uSeason)) * (1.0 - smoothstep(2.3, 2.85, uSeason));
        float bend = position.y * position.y * (0.35 + 0.25 * sin(uTime * 1.5 + aRoot.x * 0.7 + aRoot.z * 0.5) + aDice.x * 0.4);
        vec3 transformed = vec3(position.x * 0.017, position.y * tall, bend * tall);
        transformed.xz = mat2(cos(aRoot.w), -sin(aRoot.w), sin(aRoot.w), cos(aRoot.w)) * transformed.xz;
        transformed += aRoot.xyz;
        vTip = position.y;
        vTint = aTint;
        vDry = aDice.x;`);
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying float vTip, vDry; varying vec3 vTint;")
      .replace("#include <color_fragment>", "diffuseColor.rgb *= vTint * mix(0.72, 1.22, vTip) * mix(vec3(1.0), vec3(1.16, 1.06, 0.78), vDry);")
      .replace("#include <normal_fragment_begin>", "#include <normal_fragment_begin>\nnormal = normalize(vNormal);");
  };
  const mesh = new THREE.Mesh(g, material);
  mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  return mesh;
}
