"use client";
import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { readSkin, type Tone } from "@/lib/mirror/color";
import type { Look } from "@/lib/mirror/looks";
import { Artist, faceWidth, SKIN, toPixels, type Face } from "@/lib/mirror/makeup";
import { findFace, followFace, loadTracker } from "@/lib/mirror/tracker";

export const demos = [
  { name: "Fair", img: "/img/mirror/m1.webp" }, { name: "Light", img: "/img/mirror/m2.webp" }, { name: "Medium", img: "/img/mirror/m3.webp" }, { name: "Tan", img: "/img/mirror/m4.webp" }, { name: "Deep", img: "/img/mirror/m5.webp" },
] as const;
export type Source = { kind: "demo"; index: number } | { kind: "photo"; file: File } | { kind: "camera" };
export type Status = "loading" | "ready" | "asking" | "no-face" | "unsupported";
const DEMO: Source = { kind: "demo", index: 2 };
const MAX = 1100;

/** Draws the source and makeup to one canvas. Photos and camera frames never leave this function's canvases. */
export function useMirror(canvas: RefObject<HTMLCanvasElement | null>, look: Look, split: number | null) {
  const [source, setSource] = useState<Source>(DEMO);
  const [status, setStatus] = useState<Status>("loading");
  const [notice, setNotice] = useState("");
  const state = useRef({ look, split });
  const picture = useRef<HTMLCanvasElement | HTMLVideoElement | null>(null);
  const face = useRef<Face | null>(null);
  const artist = useRef<Artist | null>(null);
  const live = source.kind === "camera";

  const draw = useCallback(() => {
    const c = canvas.current, pic = picture.current; if (!c || !pic) return;
    const w = pic instanceof HTMLVideoElement ? pic.videoWidth : pic.width, h = pic instanceof HTMLVideoElement ? pic.videoHeight : pic.height; if (!w || !h) return;
    const k = Math.min(1, (pic instanceof HTMLVideoElement ? 800 : MAX) / w), cw = Math.round(w * k), ch = Math.round(h * k);
    if (c.width !== cw || c.height !== ch) { c.width = cw; c.height = ch; }
    const ctx = c.getContext("2d")!, { look: now, split: at } = state.current;
    ctx.drawImage(pic, 0, 0, cw, ch);
    if (!face.current) return;
    (artist.current ??= new Artist()).apply(ctx, pic, face.current, now);
    if (at === null) return;
    // The canvas is cropped to fill its frame, so convert the slider from frame to canvas position.
    const box = c.getBoundingClientRect(), shown = Math.min(1, (box.width / box.height) * (ch / cw)), x = ((1 - shown) / 2 + at * shown) * cw;
    const mirrored = pic instanceof HTMLVideoElement;
    ctx.save(); ctx.beginPath(); ctx.rect(mirrored ? cw - x : 0, 0, x, ch); ctx.clip(); ctx.drawImage(pic, 0, 0, cw, ch); ctx.restore();
  }, [canvas]);

  useEffect(() => { state.current = { look, split }; if (!live) draw(); }, [look, split, live, draw]);
  useEffect(() => { const c = canvas.current; if (!c) return; const ro = new ResizeObserver(() => draw()); ro.observe(c); return () => ro.disconnect(); }, [canvas, draw]);

  useEffect(() => {
    let stop = false, frame = 0, stream: MediaStream | null = null, video: HTMLVideoElement | null = null;
    const back = (message: string) => { if (stop) return; setNotice(message); setSource(DEMO); };

    const showStill = async (load: () => Promise<ImageBitmap | HTMLImageElement>) => {
      setStatus("loading");
      const img = await load(); if (stop) return;
      const k = Math.min(1, MAX / Math.max(img.width, img.height)), c = document.createElement("canvas");
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
      picture.current = c; face.current = null; draw();
      try { const found = await findFace(c); if (stop) return; face.current = found; setStatus(found ? "ready" : "no-face"); draw(); }
      catch (e) { console.error("[mirror]", e); if (!stop) setStatus("unsupported"); }
    };

    const startCamera = async () => {
      setStatus("asking");
      if (!navigator.mediaDevices?.getUserMedia) return back("This browser can’t open a camera here. Try a demo face or upload a selfie.");
      try { stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 960 } } }); }
      catch (e) {
        const name = e instanceof DOMException ? e.name : "";
        return back(name === "NotAllowedError" ? "No problem, the camera stays off. Try a demo face or upload a selfie." : name === "NotFoundError" ? "We couldn’t find a camera. Try a demo face or upload a selfie." : "The camera is busy or unavailable. Try a demo face or upload a selfie.");
      }
      if (stop) { stream.getTracks().forEach((t) => t.stop()); return; }
      stream.getVideoTracks()[0]?.addEventListener("ended", () => back("The camera was turned off. Here’s a demo face instead."));
      video = document.createElement("video"); video.muted = true; video.playsInline = true; video.srcObject = stream;
      try { await video.play(); } catch { return back("The camera didn’t start. Try a demo face or upload a selfie."); }
      if (stop) return;
      picture.current = video; face.current = null;
      let track: Awaited<ReturnType<typeof followFace>>;
      try { track = await followFace(); } catch (e) { console.error("[mirror]", e); if (!stop) setStatus("unsupported"); return; }
      let missed = 0, seen = -1;
      const loop = () => {
        if (stop || !video) return;
        frame = requestAnimationFrame(loop);
        if (video.currentTime === seen || document.hidden) return;
        seen = video.currentTime;
        const found = track(video, performance.now());
        if (found) {
          const last = face.current;
          // Steady small jitters, but follow quick moves straight away.
          face.current = last ? found.map((p, i) => { const q = last[i]!, t = Math.min(1, 0.45 + Math.hypot(p.x - q.x, p.y - q.y) * 40); return { x: q.x + (p.x - q.x) * t, y: q.y + (p.y - q.y) * t }; }) : found;
          missed = 0;
        } else if (++missed > 8) face.current = null;
        setStatus(face.current ? "ready" : "no-face");
        draw();
      };
      loop();
    };

    if (source.kind === "camera") void startCamera();
    else if (source.kind === "photo") void showStill(() => createImageBitmap(source.file, { imageOrientation: "from-image" })).catch(() => back("We couldn’t open that photo. Please choose a JPG, PNG or WebP."));
    else void showStill(async () => { const i = new Image(); i.src = demos[source.index]!.img; await i.decode(); return i; }).catch(() => { if (!stop) setStatus("unsupported"); });

    return () => { stop = true; cancelAnimationFrame(frame); stream?.getTracks().forEach((t) => t.stop()); if (video) video.srcObject = null; };
  }, [source, draw]);

  useEffect(() => { void loadTracker().catch(() => undefined); }, []);

  const choose = useCallback((s: Source) => { setNotice(""); setSource(s); }, []);
  /** Reads bare skin, from the original picture rather than the made-up one. */
  const sample = useCallback((): Tone | null => {
    const pic = picture.current, f = face.current; if (!pic || !f) return null;
    const w = pic instanceof HTMLVideoElement ? pic.videoWidth : pic.width, h = pic instanceof HTMLVideoElement ? pic.videoHeight : pic.height;
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    const ctx = c.getContext("2d", { willReadFrequently: true })!; ctx.drawImage(pic, 0, 0);
    const p = toPixels(f, w, h);
    return readSkin(ctx, SKIN.map((i) => p[i]!), faceWidth(p) * 0.028);
  }, []);
  return { source, choose, status, notice, setNotice, sample, live };
}
