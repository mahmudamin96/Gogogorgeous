"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { gsap, prefersReduced } from "@/lib/gsap";
import { useStore } from "@/lib/store";

/** Counter and logo reveal, then a staggered curtain. About six and a half seconds, once per visit. */
export default function Splash() {
  const root = useRef<HTMLDivElement>(null);
  const num = useRef<HTMLSpanElement>(null);
  const [gone, setGone] = useState(false);
  const { setReady } = useStore();
  useEffect(() => {
    let seen = false;
    try { seen = sessionStorage.getItem("ggg-splash") === "1"; } catch { /* storage unavailable */ }
    if (seen || prefersReduced()) { setReady(true); setGone(true); return; }
    const c = { v: 0 };
    const ctx = gsap.context(() => {
      gsap.timeline({ onComplete: () => setGone(true) })
        .fromTo("[data-logo]", { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 3.2, ease: "power2.inOut" }, 0.2)
        .to(c, { v: 100, duration: 3.7, ease: "power2.inOut", onUpdate: () => { if (num.current) num.current.textContent = String(Math.round(c.v)); } }, 0)
        .fromTo("[data-bar]", { scaleX: 0 }, { scaleX: 1, duration: 3.7, ease: "power2.inOut" }, 0)
        .to("[data-fade]", { autoAlpha: 0, y: -16, duration: 0.6, ease: "power2.in" }, 4.3)
        // Marked as seen only once it has played: React runs effects twice in development, and marking it at the start skipped it.
        .call(() => { try { sessionStorage.setItem("ggg-splash", "1"); } catch { /* storage unavailable */ } setReady(true); }, undefined, 4.9)
        .to("[data-curtain]", { yPercent: -101, duration: 1.4, ease: "power3.inOut", stagger: 0.1 }, 4.7);
    }, root);
    return () => ctx.revert();
  }, [setReady]);
  if (gone) return null;
  return (
    <div id="splash" ref={root} className="fixed inset-0 z-[100]" role="status" aria-label="Loading Go Go Gorgeous">
      <div className="absolute inset-0 flex">{[0, 1, 2, 3, 4].map((i) => <div key={i} data-curtain className="-mr-px h-full flex-1 bg-pink" />)}</div>
      <div className="absolute inset-0 grid place-items-center" data-fade>
        <div data-logo style={{ clipPath: "inset(0 100% 0 0)" }}><Image src="/img/logo_dark.webp" alt="" width={420} height={117} priority className="h-auto w-[min(70vw,420px)]" /></div>
      </div>
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-6 md:p-10" data-fade>
        <div className="mb-3 h-0.5 w-40 overflow-hidden rounded bg-burgundy/20"><div data-bar className="h-full origin-left bg-burgundy" style={{ transform: "scaleX(0)" }} /></div>
        <p className="display text-7xl tabular-nums leading-none text-burgundy md:text-9xl"><span ref={num}>0</span>%</p>
      </div>
    </div>
  );
}
