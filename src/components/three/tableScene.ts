/**
 * A carved walnut turntable with four things on it, one for each thing KWT does:
 * a laptop (learn), a samovar with noon chai (connect), a chinar sapling
 * (grow) and a kangri, the fire pot Kashmiris hand to each other in winter
 * (give back). `setItem` turns the table to bring one to the front.
 */
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

import { buildKangri } from "./kangri";
import { buildLaptop } from "./laptop";
import { smooth } from "./propKit";
import { buildSamovar } from "./samovar";
import { buildSapling } from "./sapling";
import { createStage } from "./stage";
import { buildTable, FLOOR, RADIUS } from "./table";
import type { TableAssets } from "./tableAssets";
import type { SceneHandle } from "./useScene";

export type TableScene = SceneHandle & {
  setItem: (index: number) => void;
  setPointer: (x: number, y: number) => void;
};

const SEAT = 1.72;

export function createTableScene(canvas: HTMLCanvasElement, assets: TableAssets): TableScene {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 1, 1, 60);

  const sun = new THREE.DirectionalLight("#fff1e2", 2.5);
  sun.position.set(-4.5, 8, 4.5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.radius = 5;
  sun.shadow.normalBias = 0.02;
  Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 22 });
  scene.add(sun, new THREE.HemisphereLight("#fff6f4", "#d8d2d6", 0.8));

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ color: "#1b2a52", opacity: 0.13 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = FLOOR;
  floor.receiveShadow = true;
  scene.add(floor);

  const table = buildTable(assets);
  scene.add(table);
  const props = [buildLaptop(assets), buildSamovar(assets), buildSapling(assets), buildKangri()];
  props.forEach((p, i) => {
    const a = (i * Math.PI) / 2;
    p.group.position.set(Math.sin(a) * SEAT, 0, Math.cos(a) * SEAT);
    p.group.rotation.y = a;
    table.add(p.group);
  });

  let item = 0;
  let turn = 0, speed = 0;
  let px = 0, py = 0, sx = 0, sy = 0;
  const on = props.map((_, i) => (i === 0 ? 1 : 0));
  const look = new THREE.Vector3(0, 0.42, 0.3);
  let distance = 12;

  const stage = createStage(canvas, {
    scene,
    camera,
    onResize: (w, h) => {
      // Beside the text on wide screens; across the full width on narrow ones.
      const wide = w >= 1024;
      const tableWidth = wide ? Math.min(w * 0.56, h * 1.12, 960) : Math.min(w * 1.02, h * 1.06);
      const perUnit = tableWidth / (RADIUS * 2 + 0.7);
      distance = h / (perUnit * 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
      if (wide) camera.setViewOffset(w, h, -Math.min(w * 0.22, 380), -h * 0.03, w, h);
      else camera.setViewOffset(w, h, 0, h * 0.015, w, h);
    },
    onFrame: (time, dt) => {
      const target = -(item * Math.PI) / 2;
      speed += ((target - turn) * 26 - speed * 9.4) * dt;
      turn += speed * dt;
      const ease = 1 - Math.exp(-dt * 4);
      sx += (px - sx) * ease;
      sy += (py - sy) * ease;
      table.rotation.y = turn + sx * 0.09;
      props.forEach((p, i) => {
        on[i] += ((i === item ? 1 : 0) - on[i]) * (1 - Math.exp(-dt * 3.4));
        p.group.scale.setScalar(0.8 + 0.4 * smooth(on[i]));
        p.update(on[i], time);
      });
      camera.position.set(sx * 0.5, 0.36 + sy * 0.03, 1).normalize().multiplyScalar(distance).add(look);
      camera.lookAt(look);
    },
  });

  const pmrem = new THREE.PMREMGenerator(stage.renderer);
  const room = new RoomEnvironment();
  scene.environment = pmrem.fromScene(room, 0.04).texture;
  scene.environmentIntensity = 0.55;
  room.dispose();
  pmrem.dispose();

  return {
    setItem: (i) => { item = i; },
    setPointer: (x, y) => { px = x; py = y; },
    setActive: stage.setActive,
    dispose: stage.dispose,
  };
}
