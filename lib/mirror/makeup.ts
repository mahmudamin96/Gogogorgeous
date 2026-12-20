import type { Look } from "./looks";

export interface Point { x: number; y: number }
export type Face = Point[]; // 478 MediaPipe landmarks, normalised 0 to 1

const LIPS_OUT = [61, 146, 91, 181, 84, 17, 314, 405, 321, 375, 291, 409, 270, 269, 267, 0, 37, 39, 40, 185];
const LIPS_IN = [78, 95, 88, 178, 87, 14, 317, 402, 318, 324, 308, 415, 310, 311, 312, 13, 82, 81, 80, 191];
const OVAL = [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109];
const EYES = [[33, 7, 163, 144, 145, 153, 154, 155, 133, 173, 157, 158, 159, 160, 161, 246], [263, 249, 390, 373, 374, 380, 381, 382, 362, 398, 384, 385, 386, 387, 388, 466]];
const BROWS = [[46, 53, 52, 65, 55, 107, 66, 105, 63, 70], [276, 283, 282, 295, 285, 336, 296, 334, 293, 300]];
const LIDS = [{ lid: [33, 246, 161, 160, 159, 158, 157, 173, 133], brow: [46, 53, 52, 65, 55] }, { lid: [263, 466, 388, 387, 386, 385, 384, 398, 362], brow: [276, 283, 282, 295, 285] }];
/** Cheeks, forehead and chin: places that are usually clear of hair, beard and shadow. */
export const SKIN = [50, 280, 205, 425, 101, 330, 151, 199];

const mix = (a: Point, b: Point, t: number): Point => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
const dist = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
export const toPixels = (face: Face, w: number, h: number): Face => face.map((p) => ({ x: p.x * w, y: p.y * h }));
export const faceWidth = (f: Face) => dist(f[234]!, f[454]!);

type Draw = (c: CanvasRenderingContext2D) => void;
type Pass = [GlobalCompositeOperation, number];

/** Holds two scratch canvases so nothing is allocated per frame. */
export class Artist {
  private mask = document.createElement("canvas").getContext("2d")!;
  private layer = document.createElement("canvas").getContext("2d")!;
  private tiny = document.createElement("canvas").getContext("2d")!;

  private size(w: number, h: number) {
    for (const c of [this.mask, this.layer]) if (c.canvas.width !== w || c.canvas.height !== h) { c.canvas.width = w; c.canvas.height = h; }
  }
  /** Draws a soft-edged shape. The shape sits off-canvas and only its blurred shadow lands, which works in every browser. */
  private soft(draw: Draw, blur: number) {
    const c = this.mask, far = c.canvas.width * 2;
    c.save(); c.clearRect(0, 0, c.canvas.width, c.canvas.height);
    c.shadowColor = "#000"; c.shadowBlur = blur; c.shadowOffsetX = far; c.translate(-far, 0); c.fillStyle = "#000";
    draw(c); c.restore();
  }
  private paint(out: CanvasRenderingContext2D, fill: string | Draw, passes: Pass[]) {
    const c = this.layer, { width: w, height: h } = c.canvas;
    c.save(); c.globalCompositeOperation = "source-over"; c.clearRect(0, 0, w, h);
    if (typeof fill === "string") { c.fillStyle = fill; c.fillRect(0, 0, w, h); } else fill(c);
    c.globalCompositeOperation = "destination-in"; c.drawImage(this.mask.canvas, 0, 0); c.restore();
    out.save();
    for (const [mode, alpha] of passes) if (alpha > 0.004) { out.globalCompositeOperation = mode; out.globalAlpha = Math.min(1, alpha); out.drawImage(c.canvas, 0, 0); }
    out.restore();
  }

  apply(out: CanvasRenderingContext2D, source: CanvasImageSource, face: Face, look: Look) {
    const { width: w, height: h } = out.canvas;
    this.size(w, h);
    const f = toPixels(face, w, h), fw = faceWidth(f), at = (i: number) => f[i]!;
    const trace = (c: CanvasRenderingContext2D, ids: number[]) => { ids.forEach((i, n) => (n ? c.lineTo(at(i).x, at(i).y) : c.moveTo(at(i).x, at(i).y))); c.closePath(); };
    const blob = (c: CanvasRenderingContext2D, p: Point, rx: number, ry: number, angle: number) => { c.beginPath(); c.ellipse(p.x, p.y, rx, ry, angle, 0, Math.PI * 2); c.fill(); };
    const tilt = Math.atan2(at(454).y - at(234).y, at(454).x - at(234).x);

    if (look.Base) {
      const k = look.Base.amount / 100;
      this.soft((c) => { c.beginPath(); trace(c, OVAL); [...EYES, ...BROWS, LIPS_OUT].forEach((ids) => trace(c, ids)); c.fill("evenodd"); }, fw * 0.055);
      const t = this.tiny, tw = Math.max(24, Math.round((w / fw) * 20)), th = Math.round((tw * h) / w);
      if (t.canvas.width !== tw || t.canvas.height !== th) { t.canvas.width = tw; t.canvas.height = th; }
      t.drawImage(source, 0, 0, tw, th);
      this.paint(out, (c) => { c.imageSmoothingQuality = "high"; c.drawImage(t.canvas, 0, 0, w, h); }, [["source-over", 0.3 * k]]); // evens texture
      this.paint(out, look.Base.shade.hex, [["color", 0.45 * k], ["source-over", 0.42 * k]]);
    }
    if (look.Blush) {
      const k = look.Blush.amount / 100;
      this.soft((c) => {
        for (const [apple, upper, side, s] of [[205, 117, 234, 1], [425, 346, 454, -1]] as const) {
          const seen = Math.min(1, dist(at(side), at(1)) / (fw * 0.42)); // the far cheek narrows as the head turns
          blob(c, mix(at(apple), at(upper), 0.5), fw * 0.135 * seen, fw * 0.082, tilt - s * 0.5);
        }
      }, fw * 0.13);
      this.paint(out, look.Blush.shade.hex, [["multiply", 0.38 * k], ["color", 0.3 * k], ["source-over", 0.3 * k]]);
    }
    if (look.Eyes) {
      const k = look.Eyes.amount / 100;
      this.soft((c) => {
        for (const { lid, brow } of LIDS) {
          const top = lid.map((id, n) => { const t = (n / (lid.length - 1)) * (brow.length - 1), i = Math.min(Math.floor(t), brow.length - 2); return mix(at(id), mix(at(brow[i]!), at(brow[i + 1]!), t - i), 0.5); });
          c.beginPath(); lid.forEach((id, n) => (n ? c.lineTo(at(id).x, at(id).y) : c.moveTo(at(id).x, at(id).y))); [...top].reverse().forEach((p) => c.lineTo(p.x, p.y)); c.closePath(); c.fill();
        }
      }, fw * 0.04);
      this.paint(out, look.Eyes.shade.hex, [["multiply", 0.75 * k], ["source-over", 0.38 * k]]);
    }
    if (look.Highlight) {
      const k = look.Highlight.amount / 100;
      this.soft((c) => {
        blob(c, mix(at(117), at(143), 0.35), fw * 0.085, fw * 0.02, tilt - 0.62); blob(c, mix(at(346), at(372), 0.35), fw * 0.085, fw * 0.02, tilt + 0.62);
        const a = at(6), b = at(4); blob(c, mix(a, b, 0.5), dist(a, b) * 0.42, fw * 0.011, Math.atan2(b.y - a.y, b.x - a.x));
        blob(c, mix(at(0), at(164), 0.3), fw * 0.026, fw * 0.008, tilt);
      }, fw * 0.045);
      this.paint(out, look.Highlight.shade.hex, [["screen", 0.62 * k], ["soft-light", 0.5 * k]]);
    }
    if (look.Lips) {
      const k = look.Lips.amount / 100, finish = look.Lips.shade.finish;
      const edge = (c: CanvasRenderingContext2D) => { c.beginPath(); trace(c, LIPS_OUT); trace(c, LIPS_IN); c.fill("evenodd"); };
      this.soft(edge, fw * 0.014);
      this.paint(out, look.Lips.shade.hex, [["color", 0.85 * k], ["multiply", 0.38 * k], ["source-over", 0.42 * k]]);
      const shine = finish === "Glossy" ? 0.62 : finish === "Satin" || finish === "Dewy" ? 0.26 : 0;
      if (shine) {
        const mouth = dist(at(61), at(291)), low = dist(at(14), at(17)), up = dist(at(0), at(13)), a = Math.atan2(at(291).y - at(61).y, at(291).x - at(61).x);
        this.soft(edge, 1);
        const l = this.layer; l.save(); l.globalCompositeOperation = "source-over"; l.clearRect(0, 0, w, h);
        const gleam = (p: Point, rx: number, ry: number) => { l.save(); l.translate(p.x, p.y); l.rotate(a); l.scale(rx, ry); const g = l.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, "rgba(255,255,255,.95)"); g.addColorStop(0.45, "rgba(255,255,255,.4)"); g.addColorStop(1, "rgba(255,255,255,0)"); l.fillStyle = g; l.fillRect(-1, -1, 2, 2); l.restore(); };
        gleam(mix(at(14), at(17), 0.45), mouth * 0.24, low * 0.3); gleam(mix(mix(at(37), at(82), 0.45), at(39), 0.2), mouth * 0.1, up * 0.24); gleam(mix(mix(at(267), at(312), 0.45), at(269), 0.2), mouth * 0.08, up * 0.2);
        l.globalCompositeOperation = "destination-in"; l.drawImage(this.mask.canvas, 0, 0); l.restore();
        out.save(); out.globalCompositeOperation = "screen"; out.globalAlpha = shine * (0.4 + 0.6 * k); out.drawImage(l.canvas, 0, 0); out.restore();
      }
    }
  }
}
