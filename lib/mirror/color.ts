/** Colour maths for shade matching. Everything here runs on the shopper's device. */
export type Undertone = "Cool" | "Neutral" | "Warm" | "Olive";
export type Depth = "Fair" | "Light" | "Medium" | "Tan" | "Deep";
export interface Lab { l: number; a: number; b: number }
export interface Tone { hex: string; lab: Lab; depth: Depth; undertone: Undertone; source: "sampled" | "chosen" }
type RGB = [number, number, number];

export const toRgb = (hex: string): RGB => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as RGB;
export const toHex = (rgb: RGB) => `#${rgb.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("")}`;

export function toLab(rgb: RGB): Lab {
  const [r, g, b] = rgb.map((v) => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }) as RGB;
  const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const x = f((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047), y = f(0.2126 * r + 0.7152 * g + 0.0722 * b), z = f((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883);
  return { l: 116 * y - 16, a: 500 * (x - y), b: 200 * (y - z) };
}
export const distance = (p: Lab, q: Lab) => Math.hypot(p.l - q.l, p.a - q.a, p.b - q.b);

/** Living skin has a flush that flat swatches don't, so a face reads redder than the chart. Found by comparing the demo faces with it; re-tune with real selfies. */
export const FLUSH = { hue: 6.5, a: 6 };
const hueOf = ({ a, b }: Lab) => (Math.atan2(b, a) * 180) / Math.PI;
/** The chart step closest in lightness. */
function depthOf(lab: Lab): Depth {
  return depths.reduce((best, d) => (Math.abs(toLab(toRgb(d.hex)).l - lab.l) < Math.abs(toLab(toRgb(best.hex)).l - lab.l) ? d : best)).name;
}
/**
 * Compares hue with the chart's neutral at the same depth, because skin gets redder as it deepens and
 * one fixed cut-off would call most deep skin cool. Lower hue is rosier, higher is more golden.
 */
function undertoneOf(lab: Lab, sampled = false): Undertone {
  const ref = depths.map((d) => toLab(toRgb(d.hex))); // light to deep
  let i = ref.findIndex((r) => r.l <= lab.l); if (i < 0) i = ref.length - 1;
  const lo = ref[i]!, hi = ref[Math.max(0, i - 1)]!, t = hi.l === lo.l ? 0 : Math.max(0, Math.min(1, (lab.l - lo.l) / (hi.l - lo.l)));
  const turn = hueOf(lab) - (hueOf(lo) + (hueOf(hi) - hueOf(lo)) * t) + (sampled ? FLUSH.hue : 0), red = lab.a - (lo.a + (hi.a - lo.a) * t) - (sampled ? FLUSH.a : 0);
  if (turn > 4 && red < -2.5) return "Olive";
  return turn < -4 ? "Cool" : turn > 3 ? "Warm" : "Neutral";
}
export const classify = (hex: string) => { const lab = toLab(toRgb(hex)); return { depth: depthOf(lab), undertone: undertoneOf(lab) }; };

/** Median colour of small patches, ignoring shine, shadow and stray hair. */
export function readSkin(ctx: CanvasRenderingContext2D, points: { x: number; y: number }[], radius: number): Tone | null {
  const pixels: RGB[] = [], r = Math.max(2, Math.round(radius));
  for (const p of points) {
    const x = Math.round(p.x - r), y = Math.round(p.y - r);
    if (x < 0 || y < 0 || x + r * 2 > ctx.canvas.width || y + r * 2 > ctx.canvas.height) continue;
    const { data } = ctx.getImageData(x, y, r * 2, r * 2);
    for (let i = 0; i < data.length; i += 4) pixels.push([data[i]!, data[i + 1]!, data[i + 2]!]);
  }
  if (pixels.length < 40) return null;
  const lum = (p: RGB) => 0.3 * p[0] + 0.59 * p[1] + 0.11 * p[2];
  pixels.sort((p, q) => lum(p) - lum(q));
  const mid = pixels.slice(Math.floor(pixels.length * 0.25), Math.ceil(pixels.length * 0.8));
  const median = [0, 1, 2].map((c) => { const v = mid.map((p) => p[c as 0 | 1 | 2]).sort((p, q) => p - q); return v[Math.floor(v.length / 2)]!; }) as RGB;
  const lab = toLab(median);
  return { hex: toHex(median), lab, depth: depthOf(lab), undertone: undertoneOf(lab, true), source: "sampled" };
}

export const depths: { name: Depth; hex: string }[] = [
  { name: "Fair", hex: "#F0D2BB" }, { name: "Light", hex: "#E2B793" }, { name: "Medium", hex: "#C99468" }, { name: "Tan", hex: "#A66F46" }, { name: "Deep", hex: "#693F28" },
];
export const undertones: { name: Undertone; hint: string; shift: RGB }[] = [
  { name: "Cool", hint: "Pink or rosy", shift: [2, -7, 5] }, { name: "Neutral", hint: "A bit of both", shift: [0, 0, 0] }, { name: "Warm", hint: "Golden or peachy", shift: [3, 1, -11] }, { name: "Olive", hint: "Golden green", shift: [-9, 1, -10] },
];
export function chosenTone(depth: Depth, undertone: Undertone): Tone {
  const base = toRgb(depths.find((d) => d.name === depth)!.hex), shift = undertones.find((u) => u.name === undertone)!.shift;
  const rgb = base.map((v, i) => v + shift[i]!) as RGB;
  return { hex: toHex(rgb), lab: toLab(rgb), depth, undertone, source: "chosen" };
}
