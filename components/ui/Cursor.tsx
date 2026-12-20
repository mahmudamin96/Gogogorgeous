"use client";
import { AnimatePresence, motion, useMotionValue, useSpring } from "framer-motion";
import { useEffect, useState } from "react";
import { prefersReduced } from "@/lib/gsap";

/** A soft companion to the real cursor. It grows and shows a label over [data-cursor] elements. */
export default function Cursor() {
  const x = useMotionValue(-100), y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 500, damping: 40, mass: 0.5 }), sy = useSpring(y, { stiffness: 500, damping: 40, mass: 0.5 });
  const [on, setOn] = useState(false);
  const [label, setLabel] = useState("");
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches || prefersReduced()) return;
    const move = (e: PointerEvent) => { x.set(e.clientX); y.set(e.clientY); setOn(true); setLabel((e.target as Element | null)?.closest?.<HTMLElement>("[data-cursor]")?.dataset.cursor ?? ""); };
    const leave = () => setOn(false);
    window.addEventListener("pointermove", move, { passive: true }); document.documentElement.addEventListener("pointerleave", leave);
    return () => { window.removeEventListener("pointermove", move); document.documentElement.removeEventListener("pointerleave", leave); };
  }, [x, y]);
  return (
    <AnimatePresence>
      {on && (
        <motion.div aria-hidden className="pointer-events-none fixed left-0 top-0 z-[90]" style={{ x: sx, y: sy }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <motion.div className="-ml-10 -mt-10 grid size-20 place-items-center rounded-full text-sm font-semibold text-white" animate={{ scale: label ? 1 : 0.16, backgroundColor: label ? "rgba(92,18,51,0.92)" : "rgba(194,48,95,0.55)" }} transition={{ type: "spring", stiffness: 380, damping: 28 }}>{label}</motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
