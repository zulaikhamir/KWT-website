import { useEffect, useRef, type RefObject } from "react";

export type SceneHandle = { setActive: (on: boolean) => void; dispose: () => void };

/**
 * Runs a three.js scene on a canvas, politely: the code is fetched only when
 * the visitor is about one screen away, it draws only while it can be seen,
 * and it is torn down on unmount.
 */
export function useScene<T extends SceneHandle>(
  holder: RefObject<HTMLElement | null>,
  canvas: RefObject<HTMLCanvasElement | null>,
  load: () => Promise<(el: HTMLCanvasElement) => T>,
  { onReady, onFail }: { onReady?: (scene: T) => void; onFail: () => void },
) {
  const scene = useRef<T | null>(null);
  const latest = useRef({ load, onReady, onFail });
  useEffect(() => { latest.current = { load, onReady, onFail }; });

  useEffect(() => {
    let cancelled = false;
    let requested = false;
    let onScreen = false;
    const sync = () => scene.current?.setActive(onScreen && !document.hidden);

    const near = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || requested) return;
      requested = true;
      latest.current.load()
        .then((create) => {
          if (cancelled) return;
          scene.current = create(canvas.current!);
          latest.current.onReady?.(scene.current);
          sync();
        })
        .catch(() => { if (!cancelled) latest.current.onFail(); });
    }, { rootMargin: "100% 0px" });
    const seen = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      sync();
    }, { rootMargin: "10% 0px" });
    near.observe(holder.current!);
    seen.observe(holder.current!);
    document.addEventListener("visibilitychange", sync);

    return () => {
      cancelled = true;
      near.disconnect();
      seen.disconnect();
      document.removeEventListener("visibilitychange", sync);
      scene.current?.dispose();
      scene.current = null;
    };
  }, [holder, canvas]);

  return scene;
}
