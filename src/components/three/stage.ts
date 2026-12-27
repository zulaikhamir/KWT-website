/** The plumbing every small scene shares: renderer, resize, frame loop, teardown. */
import * as THREE from "three";

export type Stage = {
  renderer: THREE.WebGLRenderer;
  setActive: (on: boolean) => void;
  dispose: () => void;
};

type StageOptions = {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  /** Called with the canvas size in CSS pixels whenever it changes. */
  onResize: (width: number, height: number) => void;
  /** Called before each frame. `dt` is capped so a paused tab doesn't jump. */
  onFrame: (time: number, dt: number) => void;
  /** The sharpest the picture is ever drawn, in device pixels per CSS pixel. */
  maxPixelRatio?: number;
};

/**
 * Trades sharpness for smoothness on machines that can't hold a steady rate. If
 * that makes no difference the browser is capping the rate itself, to save
 * battery say, so the sharpness is given back. Feed it the time between frames.
 */
export function keepSmooth(sharpest: number, set: (ratio: number) => void) {
  let ratio = sharpest, slow = 0, sinceDrop = 0, gapBefore = 0, gap = 16, capped = false;
  const change = (next: number) => {
    ratio = next;
    slow = 0;
    set(ratio);
  };
  return (ms: number) => {
    if (capped) return;
    gap += (Math.min(100, ms) - gap) * 0.08;
    slow = gap > 26 ? slow + 1 : 0;
    if (sinceDrop) sinceDrop++;
    if (sinceDrop > 60 && gap > gapBefore * 0.9) {
      capped = true;
      change(sharpest);
    } else if (slow > 60 && ratio > 1) {
      gapBefore = gap;
      sinceDrop = 1;
      change(Math.max(1, ratio - 0.35));
    } else if (sinceDrop > 60) sinceDrop = 0;
  };
}

export function createStage(canvas: HTMLCanvasElement, { scene, camera, onResize, onFrame, maxPixelRatio = 1.75 }: StageOptions): Stage {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  const sharpest = Math.min(window.devicePixelRatio, maxPixelRatio);
  renderer.setPixelRatio(sharpest);
  const sharpness = keepSmooth(sharpest, (ratio) => renderer.setPixelRatio(ratio));
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  let raf = 0;
  let last = 0;
  let time = 0;
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    if (last) sharpness(now - last);
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
    last = now;
    time += dt;
    onFrame(time, dt);
    renderer.render(scene, camera);
  };

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    onResize(w, h);
    camera.updateProjectionMatrix();
    if (!raf) renderer.render(scene, camera);
  };
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  const setActive = (on: boolean) => {
    if (on && !raf) {
      last = 0;
      raf = requestAnimationFrame(frame);
    } else if (!on && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  };

  const dispose = () => {
    setActive(false);
    ro.disconnect();
    scene.traverse((o) => {
      const mesh = o as THREE.Mesh;
      mesh.geometry?.dispose();
      for (const m of [mesh.material].flat()) {
        if (!m) continue;
        for (const v of Object.values(m)) if (v instanceof THREE.Texture) v.dispose();
        m.dispose();
      }
      if (o instanceof THREE.InstancedMesh || o instanceof THREE.Light) o.dispose();
    });
    scene.environment?.dispose();
    renderer.dispose();
  };

  return { renderer, setActive, dispose };
}
