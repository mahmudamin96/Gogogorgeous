"use client";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { firstShade, money, type Product } from "@/lib/data";
import { useStore } from "@/lib/store";
import Icon from "./Icon";
import { btn } from "./Motion";
import Shades from "./Shades";

function Panel({ p, close }: { p: Product; close: () => void }) {
  const { add } = useStore();
  const [shade, setShade] = useState(firstShade(p) ?? "");
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null; ref.current?.querySelector<HTMLElement>("button")?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key !== "Tab" || !ref.current) return;
      const f = [...ref.current.querySelectorAll<HTMLElement>("a,button,input")], a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z?.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a?.focus(); }
    };
    addEventListener("keydown", key); return () => { removeEventListener("keydown", key); before?.focus(); };
  }, [close]);
  return (
    <motion.div ref={ref} role="dialog" aria-modal="true" aria-label={`${p.brand} ${p.name}`} data-lenis-prevent className="absolute inset-y-0 right-0 flex w-full max-w-[480px] flex-col overflow-y-auto bg-white p-5 md:inset-y-3 md:right-3 md:rounded-[32px] md:p-7" initial={{ x: "104%" }} animate={{ x: 0 }} exit={{ x: "104%" }} transition={{ type: "spring", stiffness: 260, damping: 32 }}>
      <button type="button" onClick={close} aria-label="Close" className="absolute right-8 top-8 z-10 grid size-11 place-items-center rounded-full bg-white text-burgundy"><Icon name="close" /></button>
      <div className="relative aspect-square shrink-0 rounded-[24px] bg-petal"><Image src={p.img} alt={`${p.brand} ${p.name}`} fill sizes="480px" className="object-contain p-[8%] mix-blend-multiply" /></div>
      <p className="mt-6 font-semibold text-raspberry">{p.brand}</p><h2 className="mt-1 text-3xl">{p.name}</h2><p className="mt-3 text-2xl font-semibold">{money(p.price)}</p><p className="mt-3 text-muted">{p.note}</p>
      {p.shades && <div className="mt-6"><Shades shades={p.shades} value={shade} onChange={setShade} /></div>}
      <div className="mt-auto grid gap-3 pt-8"><button type="button" className={btn("pink")} onClick={() => { add(p.id, 1, shade || undefined); close(); }}>Add to bag</button><Link href={`/product/${p.id}`} onClick={close} className={btn("outline")}>See full details</Link></div>
    </motion.div>
  );
}
export default function Overlays() {
  const { quick, setQuick, toast } = useStore();
  const close = useRef(() => setQuick(null)).current;
  return (
    <>
      <AnimatePresence>{quick && <motion.div key="q" className="fixed inset-0 z-[70]" initial={{ opacity: 1 }} exit={{ opacity: 1 }}><motion.div className="absolute inset-0 bg-deep/45 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close} /><Panel p={quick} close={close} /></motion.div>}</AnimatePresence>
      <div className="pointer-events-none fixed inset-x-0 bottom-24 z-[80] flex justify-center px-5 md:bottom-8" role="status" aria-live="polite"><AnimatePresence>{toast && <motion.p key={toast} className="flex items-center gap-2 rounded-full bg-burgundy px-5 py-3 text-[15px] font-semibold text-white shadow-xl" initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }}><Icon name="check" size={18} />{toast}</motion.p>}</AnimatePresence></div>
    </>
  );
}
