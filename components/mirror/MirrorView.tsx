"use client";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { useRef, type KeyboardEvent, type PointerEvent, type RefObject } from "react";
import Icon from "@/components/ui/Icon";
import { demos, type Source, type Status } from "./useMirror";

interface Props {
  canvas: RefObject<HTMLCanvasElement | null>; source: Source; live: boolean; status: Status; notice: string; scanning: boolean;
  small: boolean; split: number | null; onSplit: (v: number | null) => void; onSource: (s: Source) => void; onNotice: (m: string) => void;
}
const words: Partial<Record<Status, string>> = { loading: "Getting your mirror ready", asking: "Waiting for your camera", "no-face": "Bring your face into the frame", unsupported: "Try-on can’t run in this browser. You can still pick your tone and shop shades." };

export default function MirrorView({ canvas, source, live, status, notice, scanning, small, split, onSplit, onSource, onNotice }: Props) {
  const frame = useRef<HTMLDivElement>(null), file = useRef<HTMLInputElement>(null), dragging = useRef(false);
  const set = (x: number) => onSplit(Math.max(0.04, Math.min(0.96, x)));
  const drag = (e: PointerEvent) => { const r = frame.current?.getBoundingClientRect(); if (r && dragging.current) set((e.clientX - r.left) / r.width); };
  const keys = (e: KeyboardEvent) => { if (split === null) return; const d = { ArrowLeft: -0.04, ArrowRight: 0.04, Home: -1, End: 1 }[e.key]; if (d) { e.preventDefault(); set(split + d); } };
  const chip = (on: boolean) => `flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold transition-colors ${on ? "bg-none bg-burgundy text-white" : "text-burgundy hover:bg-white/70"}`;
  const message = words[status];

  return (
    <div ref={frame} className="relative h-full w-full overflow-hidden bg-blush lg:rounded-[40px]">
      <canvas ref={canvas} role="img" aria-label={live ? "Your live mirror with makeup applied" : "Face with makeup applied"} className={`absolute inset-0 h-full w-full object-cover object-[50%_38%] max-lg:[@media(max-height:740px)]:object-[50%_62%] ${live ? "-scale-x-100" : ""}`} />

      <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2 md:inset-x-5 md:top-5">
        <div className="glass flex rounded-full p-1" role="group" aria-label="Choose what to try makeup on">
          <button type="button" aria-pressed={live} onClick={() => onSource({ kind: "camera" })} className={chip(live)}><svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round"><path d="M4 8h3.500L9 5.500h6L16.500 8H20v11H4V8Z" /><circle cx="12" cy="13" r="3.500" /></svg>Camera</button>
          <button type="button" aria-pressed={source.kind === "photo"} onClick={() => file.current?.click()} className={chip(source.kind === "photo")}>Upload selfie</button>
          <input ref={file} type="file" accept="image/*" className="hidden" aria-label="Upload a selfie" onChange={(e) => { const f = e.target.files?.[0]; if (f) onSource({ kind: "photo", file: f }); e.target.value = ""; }} />
        </div>
        <button type="button" aria-pressed={split !== null} onClick={() => onSplit(split === null ? 0.5 : null)} className={`glass ${chip(split !== null)} shrink-0`}>{split === null ? "Compare" : "Hide before"}</button>
      </div>

      {split !== null && status === "ready" && (
        <div role="slider" tabIndex={0} aria-label="Before and after" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(split * 100)} aria-valuetext={`${Math.round(split * 100)}% before`} onKeyDown={keys} onPointerDown={(e) => { dragging.current = true; e.currentTarget.setPointerCapture(e.pointerId); drag(e); }} onPointerMove={drag} onLostPointerCapture={() => { dragging.current = false; }}
          className="absolute inset-y-0 z-10 -ml-6 w-12 cursor-ew-resize touch-none focus-visible:outline-none [&:focus-visible>i]:ring-4 [&:focus-visible>i]:ring-raspberry" style={{ left: `${split * 100}%` }}>
          <span className="absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 bg-white shadow-[0_0_12px_rgb(63_11_35/0.35)]" />
          <i className="absolute left-1/2 top-[max(26%,104px)] grid size-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-burgundy shadow-lg"><svg aria-hidden width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 7-5 5 5 5M15 7l5 5-5 5" /></svg></i>
          <span className="pointer-events-none absolute right-full top-[max(26%,104px)] mr-1.5 -translate-y-1/2 rounded-full bg-white/85 px-3 py-1 text-xs font-semibold text-burgundy">Before</span><span className="pointer-events-none absolute left-full top-[max(26%,104px)] ml-1.5 -translate-y-1/2 rounded-full bg-white/85 px-3 py-1 text-xs font-semibold text-burgundy">After</span>
        </div>
      )}
      <AnimatePresence>{scanning && <motion.div aria-hidden className="absolute inset-x-0 h-28 bg-gradient-to-b from-transparent to-white/70" initial={{ top: "8%", opacity: 0 }} animate={{ top: ["8%", "66%", "20%"], opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1.3, ease: "easeInOut" }}><span className="absolute inset-x-0 bottom-0 h-0.5 bg-white" /></motion.div>}</AnimatePresence>
      <div aria-live="polite" className="pointer-events-none absolute inset-x-4 top-[76px] flex flex-col items-center gap-2 md:top-24">
        {message && <p className="glass rounded-full px-5 py-2.5 text-center text-sm font-semibold text-burgundy">{message}</p>}
        {notice && <p className="glass pointer-events-auto flex max-w-md items-center gap-3 rounded-[20px] py-2 pl-5 pr-2 text-sm font-semibold text-burgundy">{notice}<button type="button" aria-label="Dismiss" onClick={() => onNotice("")} className="grid size-10 shrink-0 place-items-center rounded-full bg-white"><Icon name="close" size={18} /></button></p>}
      </div>

      <div className={`absolute inset-x-3 bottom-10 max-lg:pr-14 max-lg:[@media(max-height:740px)]:bottom-8 max-lg:[@media(max-height:740px)]:gap-1.5 flex flex-col items-center gap-2.5 transition-opacity duration-300 lg:inset-x-5 lg:bottom-5 ${small ? "max-lg:invisible max-lg:opacity-0" : ""}`}>
        <div className="glass flex gap-1.5 rounded-full p-1.5" role="group" aria-label="Demo faces">
          {demos.map((d, i) => { const on = source.kind === "demo" && source.index === i; return (
            <button key={d.name} type="button" aria-pressed={on} aria-label={`${d.name} skin demo face`} title={d.name} onClick={() => onSource({ kind: "demo", index: i })} className={`relative size-11 max-lg:[@media(max-height:740px)]:size-9 overflow-hidden rounded-full transition-all duration-300 md:size-14 ${on ? "shadow-[0_0_0_3px_#5c1233]" : "opacity-90 hover:opacity-100"}`}><Image src={d.img} alt="" fill sizes="56px" className="scale-[1.35] object-cover object-[50%_42%]" /></button>); })}
        </div>
        <p className="glass flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-burgundy"><Icon name="shield" size={15} />{source.kind === "photo" ? "Your photo stays on your device." : "Your camera feed stays on your device."}</p>
      </div>
    </div>
  );
}
