"use client";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { money } from "@/lib/data";
import { areas, defaultAmount, productsFor, type Area, type Look } from "@/lib/mirror/looks";

interface Props { area: Area; onArea: (a: Area) => void; look: Look; productId: string; onProduct: (id: string) => void; onApply: (a: Area, look: Look[Area]) => void }

export default function ShadeControls({ area, onArea, look, productId, onProduct, onApply }: Props) {
  const items = productsFor(area), product = items.find((p) => p.id === productId) ?? items[0]!;
  const on = look[area], amount = on?.amount ?? defaultAmount(area);
  return (
    <section aria-label="Try on makeup">
      <div className="noscroll -mx-5 flex gap-1 overflow-x-auto px-5 lg:mx-0 lg:px-0" role="tablist" aria-label="Makeup type">
        {areas.map(({ name }) => (
          <button key={name} type="button" role="tab" aria-selected={name === area} onClick={() => onArea(name)} className={`relative shrink-0 rounded-full px-4 py-2.5 text-[15px] font-semibold transition-colors ${name === area ? "text-burgundy" : "text-muted hover:text-burgundy"}`}>
            {name === area && <motion.span layoutId="mirror-tab" className="absolute inset-0 rounded-full bg-pink" transition={{ type: "spring", stiffness: 400, damping: 34 }} />}
            <span className="relative flex items-center gap-2">{name}{look[name] && <span aria-label="applied" className="size-3 rounded-full ring-2 ring-white" style={{ background: look[name].shade.hex }} />}</span>
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={area} role="tabpanel" aria-label={area} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>
          <div className="noscroll -mx-5 mt-3 flex gap-2.5 lg:mt-5 overflow-x-auto px-5 py-0.5 lg:mx-0 lg:px-0.5">
            {items.map((p) => (
              <button key={p.id} type="button" aria-pressed={p.id === product.id} onClick={() => onProduct(p.id)} className={`flex w-[218px] shrink-0 items-center gap-3 rounded-[20px] p-2 pr-3 text-left transition-all ${p.id === product.id ? "bg-petal shadow-[inset_0_0_0_2px_#5c1233]" : "shadow-[inset_0_0_0_1.5px_#f1dce5] hover:bg-petal"}`}>
                <span className="relative size-14 shrink-0 rounded-[14px] bg-white"><Image src={p.img} alt="" fill sizes="56px" className="object-contain p-1 mix-blend-multiply" /></span>
                <span className="min-w-0"><span className="block text-xs font-semibold text-raspberry">{p.brand}</span><span className="line-clamp-1 text-[13px] leading-snug">{p.name}</span><span className="text-[13px] font-semibold tabular-nums">{money(p.price)}</span></span>
              </button>
            ))}
          </div>

          <div className="mt-4 flex min-h-7 lg:mt-6 items-center justify-between gap-3">
            <p className="display text-lg" aria-live="polite">{on && on.product.id === product.id ? on.shade.name : "Pick a shade"}</p>
            <span className="rounded-full bg-blush px-3 py-1 text-[13px] font-semibold text-burgundy">{product.shades?.[0]?.finish}</span>
          </div>
          <div className="mt-3 flex flex-wrap gap-3" role="group" aria-label={`${product.name} shades`}>
            {product.shades!.map((s) => { const active = on?.product.id === product.id && on.shade.name === s.name; return (
              <button key={s.name} type="button" aria-pressed={active} aria-label={`${s.name}, ${s.finish}`} title={s.name} onClick={() => onApply(area, { product, shade: s, amount })} className={`size-11 rounded-full transition-all duration-300 hover:scale-110 ${active ? "shadow-[0_0_0_3px_#fff,0_0_0_5.5px_#5c1233]" : "shadow-[inset_0_0_0_1px_rgb(63_11_35/0.12)]"}`} style={{ background: s.finish === "Glossy" || s.finish === "Shimmer" ? `radial-gradient(circle at 32% 28%, rgb(255 255 255 / .75), transparent 42%), ${s.hex}` : s.hex }} />); })}
          </div>
          <div className={`mt-4 flex items-center gap-4 transition-opacity lg:mt-6 ${on ? "" : "pointer-events-none opacity-40"}`}>
            <label htmlFor="amount" className="text-sm text-muted">Sheer</label>
            <input id="amount" type="range" min={10} max={100} value={amount} disabled={!on} aria-label="Intensity" aria-valuetext={`${amount}%`} onChange={(e) => { if (on) onApply(area, { ...on, amount: Number(e.target.value) }); }} className="h-11 min-w-0 grow accent-burgundy" />
            <span className="text-sm text-muted">Full</span>
            <button type="button" disabled={!on} onClick={() => onApply(area, undefined)} className="py-2 text-sm font-semibold text-raspberry underline underline-offset-4">Remove</button>
          </div>
          {area === "Eyes" && <p className="mt-2 text-sm text-muted">Shows one main colour from each palette.</p>}
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
