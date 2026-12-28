/**
 * Sozni, the needlework on a Kashmiri shawl, drawn one stitch at a time.
 * `sewWord` fills lettering with satin stitch; `sewSprig` grows a flowering
 * stem. Both return stitches in the order a hand would make them.
 */
export type Stitch = { x1: number; y1: number; x2: number; y2: number; color: string; width: number };

const random = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};

/** The same yarn, a touch lighter or darker, as hand-dyed yarn is. */
function shade(hex: string, by: number) {
  const n = parseInt(hex.slice(1), 16);
  const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(Math.max(0, Math.min(255, v + by * 255))));
  return `rgb(${c.join(",")})`;
}

export function sewWord(text: string, font: string, size: number, baseline: number, color: string): { stitches: Stitch[]; width: number } {
  const probe = document.createElement("canvas");
  const g = probe.getContext("2d", { willReadFrequently: true })!;
  const setup = () => { g.font = font; g.letterSpacing = `${-size * 0.03}px`; };
  setup();
  const width = Math.ceil(g.measureText(text).width);
  probe.width = width + 4;
  probe.height = Math.ceil(baseline + size * 0.3);
  setup();
  g.fillText(text, 0, baseline);
  const { data, width: w, height: h } = g.getImageData(0, 0, probe.width, probe.height);
  const inside = (x: number, y: number) => x >= 0 && y >= 0 && x < w && y < h && data[((y | 0) * w + (x | 0)) * 4 + 3] > 120;

  const rnd = random(text.length * 977 + 13);
  const gap = Math.max(1.05, size / 88);
  const longest = size * 0.2;
  const slope = -0.34;
  const stitches: Stitch[] = [];
  // Rows of thread lie at a slant. Each run across a letter is one stitch, or a few on wide parts.
  for (let start = 0, row = 0; start < h - slope * w; start += gap, row++) {
    let from = -1;
    for (let x = 0; x <= w; x++) {
      const on = inside(x, start + slope * x);
      if (on && from < 0) from = x;
      if (on || from < 0) continue;
      const length = x - from;
      if (length > 1.5) {
        const cuts = [from];
        if (length > longest * 1.35) for (let c = from + longest * (0.45 + (row % 3) * 0.27); c < x - longest * 0.3; c += longest) cuts.push(c);
        cuts.push(x);
        for (let k = 0; k < cuts.length - 1; k++) {
          const a = cuts[k] - rnd() * 0.9, b = cuts[k + 1] + rnd() * 0.9;
          stitches.push({ x1: a, y1: start + slope * a, x2: b, y2: start + slope * b, color: shade(color, (rnd() - 0.5) * 0.11), width: gap * 1.25 });
        }
      }
      from = -1;
    }
  }
  // Sewn left to right, a finger's width at a time.
  const band = size * 0.16;
  stitches.sort((a, b) => Math.floor(a.x1 / band) - Math.floor(b.x1 / band) || a.y1 - b.y1);
  return { stitches, width };
}

type Palette = { stem: string; leaf: string; petal: string; heart: string };

export function sewSprig(x: number, y: number, length: number, height: number, colors: Palette, seed: number): Stitch[] {
  const rnd = random(seed * 7919 + 3);
  const out: Stitch[] = [];
  const thread = Math.max(1.1, height / 95);
  const at = (t: number) => ({ x: x + length * t, y: y - Math.sin(t * Math.PI * 2.1 + seed) * height * 0.17 - t * height * 0.12 });

  /** Satin stitches from the middle vein out to both edges. */
  const blade = (bx: number, by: number, angle: number, len: number, wide: number, color: string) => {
    const [c, s] = [Math.cos(angle), Math.sin(angle)];
    const n = Math.max(6, Math.round(len / (thread * 0.95)));
    for (const side of [1, -1]) for (let i = 0; i <= n; i++) {
      const t = i / n;
      const half = wide * Math.sin(Math.PI * Math.min(1, t * 0.94 + 0.05)) ** 0.75;
      const u = t * len, v = Math.min(len, u + half * 0.75);
      out.push({ x1: bx + c * u, y1: by + s * u, x2: bx + c * v - s * half * side, y2: by + s * v + c * half * side, color: shade(color, (side > 0 ? 0.045 : -0.045) + (rnd() - 0.5) * 0.06), width: thread * 1.2 });
    }
  };
  const flower = (fx: number, fy: number, r: number) => {
    const turn = rnd() * 6;
    for (let p = 0; p < 6; p++) blade(fx, fy, turn + (p * Math.PI) / 3, r, r * 0.27, colors.petal);
    for (let i = 0; i < 26; i++) {
      const a = i * 2.4, d = Math.sqrt(i / 26) * r * 0.24;
      out.push({ x1: fx + Math.cos(a) * d - thread * 0.6, y1: fy + Math.sin(a) * d, x2: fx + Math.cos(a) * d + thread * 0.6, y2: fy + Math.sin(a) * d - thread * 0.5, color: shade(colors.heart, (rnd() - 0.5) * 0.12), width: thread * 1.7 });
    }
  };

  const blooms = Math.max(1, Math.round(length / (height * 0.95)));
  const steps = Math.round(length / (thread * 3.2));
  let nextLeaf = 0.07, up = 1, bloomed = 0;
  for (let i = 0; i < steps; i++) {
    const t = i / steps, a = at(t), b = at(t + 1.7 / steps);
    // Stem stitch: each one starts beside the last.
    out.push({ x1: a.x, y1: a.y, x2: b.x, y2: b.y, color: shade(colors.stem, (rnd() - 0.5) * 0.08), width: thread * 1.7 });
    const due = (bloomed + 0.62) / blooms;
    if (bloomed < blooms - 1 && t > due) {
      const tip = { x: a.x + height * 0.1, y: a.y - up * height * 0.27 };
      for (let k = 0; k < 9; k++) out.push({ x1: a.x + (tip.x - a.x) * (k / 9), y1: a.y + (tip.y - a.y) * (k / 9), x2: a.x + (tip.x - a.x) * ((k + 1.4) / 9), y2: a.y + (tip.y - a.y) * ((k + 1.4) / 9), color: colors.stem, width: thread * 1.5 });
      flower(tip.x, tip.y, height * 0.17);
      bloomed++;
      up = -up;
      nextLeaf = t + 0.05;
    } else if (t > nextLeaf && t < 0.94) {
      const angle = Math.atan2(b.y - a.y, b.x - a.x) - up * (0.75 + rnd() * 0.3);
      blade(a.x, a.y, angle, height * (0.17 + rnd() * 0.06), height * 0.045, colors.leaf);
      up = -up;
      nextLeaf = t + (height * 0.15) / length;
    }
  }
  const end = at(1);
  flower(end.x, end.y, height * 0.24);
  return out;
}

/** One strand: dark where it dips into the cloth, bright where it catches the light. */
export function drawStitch(g: CanvasRenderingContext2D, s: Stitch) {
  const line = (from: number, to: number, style: string, width: number, dy = 0) => {
    g.strokeStyle = style;
    g.lineWidth = width;
    g.beginPath();
    g.moveTo(s.x1 + (s.x2 - s.x1) * from, s.y1 + (s.y2 - s.y1) * from + dy);
    g.lineTo(s.x1 + (s.x2 - s.x1) * to, s.y1 + (s.y2 - s.y1) * to + dy);
    g.stroke();
  };
  g.lineCap = "round";
  line(0, 1, "rgba(50,25,20,0.2)", s.width, s.width * 0.9);
  line(0, 1, s.color, s.width);
  line(0.22, 0.7, "rgba(255,255,255,0.2)", s.width * 0.5, -s.width * 0.2);
}
