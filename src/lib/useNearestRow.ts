import { useEffect, useRef, useState, type RefObject } from "react";

/**
 * Which child of `list` is closest to the reading line right now.
 * `line` gives that line as a fraction of the window's height.
 */
export function useNearestRow(list: RefObject<HTMLElement | null>, line: () => number) {
  const [nearest, setNearest] = useState(0);
  const latest = useRef(line);
  useEffect(() => { latest.current = line; });

  useEffect(() => {
    const rows = [...list.current!.children];
    let raf = 0;
    const measure = () => {
      raf = 0;
      const y = window.innerHeight * latest.current();
      let best = 0, gap = Infinity;
      rows.forEach((row, i) => {
        const r = row.getBoundingClientRect();
        const d = Math.abs((r.top + r.bottom) / 2 - y);
        if (d < gap) { gap = d; best = i; }
      });
      setNearest(best);
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(measure); };
    measure();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, [list]);

  return nearest;
}
