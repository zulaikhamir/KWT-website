/**
 * The conifers round Dal Lake: a thick belt along the far shore that thins out
 * as it climbs the slopes. Each tree is a flat picture of a full 3D one, which
 * from across the lake looks the same and costs almost nothing.
 */
import * as THREE from "three";

/** The photo holds this many trees side by side. */
const KINDS = 4;
/** Width of one tree's picture for every unit of its height. */
const SHAPE = 300 / 480;

type Ground = (x: number, z: number) => number;

export function buildForest(photo: THREE.Texture, ground: Ground, rnd: () => number) {
  const trees: { x: number; y: number; z: number; h: number }[] = [];
  // Copses along the water, tallest in the middle of each
  for (let x = -135; x < 135; x += 1.15) {
    const copse = 0.5 + 0.5 * Math.sin(x * 0.19 + Math.sin(x * 0.053) * 2.4);
    if (rnd() > 0.3 + copse * 0.7) continue;
    trees.push({ x: x + (rnd() - 0.5) * 2, y: -0.35, z: -100 - rnd() * 6, h: 3.2 + copse * 4.8 + rnd() * 3.4 });
  }
  // Up the slopes, fewer the higher they go
  for (let i = 0; i < 1700; i++) {
    const x = (rnd() - 0.5) * 290, z = -105 - rnd() * 38;
    const y = ground(x, z);
    if (y < -0.2 || rnd() < y / 9) continue;
    trees.push({ x, y: y - 0.6, z, h: 3.8 + rnd() * 4 });
  }
  // Furthest first, so soft edges blend over whatever stands behind them.
  trees.sort((a, b) => a.z - b.z);

  const plane = new THREE.PlaneGeometry(SHAPE, 1).translate(0, 0.5, 0);
  plane.setAttribute("kind", new THREE.InstancedBufferAttribute(new Float32Array(trees.map(() => Math.floor(rnd() * KINDS))), 1));
  const material = new THREE.MeshBasicMaterial({
    map: photo, transparent: true, alphaTest: 0.08, side: THREE.DoubleSide,
    // Mirrored trees count as back faces; drawn in their own pass they would lose their place in the queue.
    forceSinglePass: true,
  });
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = `attribute float kind;\n${shader.vertexShader}`.replace(
      "#include <uv_vertex>",
      `#include <uv_vertex>\nvMapUv.x = (vMapUv.x + kind) / ${KINDS}.0;`,
    );
  };

  const mesh = new THREE.InstancedMesh(plane, material, trees.length);
  const m = new THREE.Matrix4();
  const tint = new THREE.Color();
  trees.forEach((t, i) => {
    const w = t.h * (0.82 + rnd() * 0.3) * (rnd() > 0.5 ? 1 : -1);
    mesh.setMatrixAt(i, m.makeScale(w, t.h, 1).setPosition(t.x, t.y, t.z));
    mesh.setColorAt(i, tint.setHSL(0.3 + rnd() * 0.2, 0.18, 0.68 + rnd() * 0.28));
  });
  mesh.frustumCulled = false;
  // Before the glows and threads, which are drawn over the whole lake.
  mesh.renderOrder = -1;
  return { mesh, material };
}
