"use client";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { btn } from "@/components/ui/Motion";
import { money } from "@/lib/data";
import { areas, type Area, type Look } from "@/lib/mirror/looks";

export default function LookTray({ look, onPick, onAdd }: { look: Look; onPick: (a: Area) => void; onAdd: () => void }) {
  const items = areas.flatMap(({ name }) => (look[name] ? [{ area: name, ...look[name] }] : []));
  const total = items.reduce((sum, i) => sum + i.product.price, 0);
  return (
    <section aria-label="Current look" className="glass flex items-center gap-3 rounded-[28px] p-2.5 pl-4 md:gap-5 md:pl-6">
      <p className="display hidden shrink-0 text-lg text-burgundy md:block">Current look</p>
      <ul className="noscroll flex min-w-0 grow items-center gap-2 overflow-x-auto py-0.5">
        <AnimatePresence initial={false} mode="popLayout">
          {items.map((i) => (
            <motion.li key={i.area} layout initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.7 }} transition={{ type: "spring", stiffness: 380, damping: 28 }} className="shrink-0">
              <button type="button" onClick={() => onPick(i.area)} aria-label={`Edit ${i.area}: ${i.product.brand} ${i.product.name}, ${i.shade.name}, ${money(i.product.price)}`} className="flex items-center gap-2.5 rounded-full bg-white p-1 pr-1 text-left transition-colors hover:bg-petal lg:pr-4">
                <span className="relative size-11 rounded-full bg-petal"><Image src={i.product.img} alt="" fill sizes="44px" className="object-contain p-1.5 mix-blend-multiply" /><span className="absolute -bottom-0.5 -right-0.5 size-4 rounded-full ring-2 ring-white" style={{ background: i.shade.hex }} /></span>
                <span className="hidden max-w-32 lg:block"><span className="block truncate text-[13px] font-semibold leading-tight">{i.shade.name}</span><span className="block text-xs tabular-nums text-muted">{money(i.product.price)}</span></span>
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
        {!items.length && <li className="py-3 text-sm text-muted">Pick a shade to start your look.</li>}
      </ul>
      <p className="shrink-0 text-right tabular-nums"><span className="block text-xs text-muted">{items.length} {items.length === 1 ? "item" : "items"}</span><span className="font-semibold">{money(total)}</span></p>
      <button type="button" disabled={!items.length} onClick={onAdd} className={btn("dark", "shrink-0 px-5! disabled:opacity-40 md:px-7!")}><span className="sm:hidden">Add look</span><span className="max-sm:hidden">Add look to bag</span></button>
    </section>
  );
}
