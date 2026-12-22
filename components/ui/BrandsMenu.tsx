"use client";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type FocusEvent, type KeyboardEvent } from "react";
import { allBrands } from "@/lib/brands";
import Icon from "./Icon";

/** The navbar's "Brands" item: the word opens the all-brands page; hovering, or the arrow, shows every brand. */
export default function BrandsMenu({ linkClass }: { linkClass: string }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined), toggle = useRef<HTMLButtonElement>(null);
  useEffect(() => setOpen(false), [path]);
  useEffect(() => () => clearTimeout(timer.current), []);

  // A short pause either way, so crossing the menu bar doesn't flash the panel or lose it on a diagonal move.
  const soon = (next: boolean, ms: number) => { clearTimeout(timer.current); timer.current = setTimeout(() => setOpen(next), ms); };
  const leave = (e: FocusEvent) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOpen(false); };
  const keys = (e: KeyboardEvent) => { if (e.key === "Escape" && open) { setOpen(false); toggle.current?.focus(); } };

  return (
    <li onPointerEnter={(e) => { if (e.pointerType === "mouse") soon(true, 90); }} onPointerLeave={(e) => { if (e.pointerType === "mouse") soon(false, 180); }} onBlur={leave} onKeyDown={keys} className="-my-3.5 flex items-center gap-0.5 py-3.5">
      <Link href="/brands" onClick={() => { clearTimeout(timer.current); setOpen(false); }} className={linkClass}>Brands</Link>
      <button ref={toggle} type="button" aria-expanded={open} aria-controls="brands-menu" aria-label="Show all brands" onClick={() => { clearTimeout(timer.current); setOpen(!open); }} className="-my-1.5 grid size-7 place-items-center rounded-full hover:bg-petal"><span className={`transition-transform duration-300 ${open ? "rotate-180" : ""}`}><Icon name="down" size={14} /></span></button>
      <AnimatePresence>{open && (
        <motion.div id="brands-menu" data-brands-menu initial="shut" animate="open" exit="shut" className="wrap absolute inset-x-0 top-full z-50 pt-2">
          {/* The fade sits on the glass itself: a fading parent would switch its blur off until the fade ends. */}
          <motion.div data-panel variants={{ shut: { opacity: 0, y: -8 }, open: { opacity: 1, y: 0 } }} transition={{ duration: 0.18 }} className="glass glass-panel rounded-[28px] p-5 xl:p-6">
            <ul className="columns-4 gap-8 text-[15px] font-medium xl:columns-5">
              {allBrands.map((b) => (
                <li key={b.slug} className="break-inside-avoid"><Link href={`/brands/${b.slug}`} aria-current={path === `/brands/${b.slug}` ? "page" : undefined} onClick={() => setOpen(false)} className="flex items-baseline justify-between gap-3 rounded-[12px] px-3 py-2 text-burgundy transition-colors hover:bg-white/80 aria-[current=page]:bg-pink/60">{b.name}{b.products.length > 0 && <span className="text-[13px] font-normal tabular-nums text-burgundy/80">{b.products.length}</span>}</Link></li>
              ))}
            </ul>
            <Link href="/brands" onClick={() => setOpen(false)} className="mt-4 inline-block px-3 py-1 font-semibold text-burgundy underline decoration-pink decoration-2 underline-offset-4 hover:decoration-burgundy">See all brands</Link>
          </motion.div>
        </motion.div>
      )}</AnimatePresence>
    </li>
  );
}
