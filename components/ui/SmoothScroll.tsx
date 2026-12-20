"use client";
import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { gsap, prefersReduced, ScrollTrigger } from "@/lib/gsap";
import { useStore } from "@/lib/store";

/** Lenis drives the scroll, GSAP's ticker drives Lenis, and ScrollTrigger follows both. */
export default function SmoothScroll() {
  const lenis = useRef<Lenis | null>(null);
  const path = usePathname();
  const { ready, quick } = useStore();
  useEffect(() => {
    if (prefersReduced()) return;
    const l = new Lenis({ lerp: 0.11, anchors: { offset: -96 } });
    lenis.current = l;
    l.on("scroll", ScrollTrigger.update);
    const tick = (t: number) => l.raf(t * 1000);
    gsap.ticker.add(tick); gsap.ticker.lagSmoothing(0);
    return () => { gsap.ticker.remove(tick); l.destroy(); lenis.current = null; };
  }, []);
  useEffect(() => { if (!ready || quick) lenis.current?.stop(); else lenis.current?.start(); }, [ready, quick]);
  useEffect(() => {
    if (!window.location.hash) { lenis.current?.scrollTo(0, { immediate: true, force: true }); window.scrollTo(0, 0); }
    const t = setTimeout(() => ScrollTrigger.refresh(), 350);
    return () => clearTimeout(t);
  }, [path]);
  return null;
}
