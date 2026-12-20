"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useMemo, useState } from "react";
import { btn } from "@/components/ui/Motion";
import { chosenTone, depths, undertones, type Depth, type Tone, type Undertone } from "@/lib/mirror/color";
import { adviseFor, type Look, type Pick } from "@/lib/mirror/looks";

interface Props { tone: Tone | null; onTone: (t: Tone) => void; onAnalyze: () => void; busy: boolean; canAnalyze: boolean; problem: string; look: Look; onTry: (p: Pick[]) => void }

export default function ToneFinder({ tone, onTone, onAnalyze, busy, canAnalyze, problem, look, onTry }: Props) {
  const [chart, setChart] = useState(false);
  const advice = useMemo(() => (tone ? adviseFor(tone) : null), [tone]);
  const pick = (d: Depth, u: Undertone) => onTone(chosenTone(d, u));
  const row = (p: Pick, label: string) => {
    const on = look[p.area]?.product.id === p.product.id && look[p.area]?.shade.name === p.shade.name;
    return (
      <li key={p.area + p.product.id} className="flex items-center gap-3.5 py-3.5">
        <span className="size-12 shrink-0 rounded-full shadow-[inset_0_0_0_1px_rgb(63_11_35/0.12)]" style={{ background: p.shade.hex }} />
        <span className="min-w-0 grow"><span className="block text-[13px] font-semibold text-raspberry">{label}</span><span className="block text-[15px] font-semibold leading-snug">{p.shade.name}</span><span className="block text-[13px] text-muted">{p.product.brand} {p.product.name}</span><span className="mt-1 block text-[13px] leading-snug">{p.why}</span></span>
        <button type="button" aria-pressed={on} onClick={() => onTry([p])} className={`min-h-11 shrink-0 rounded-full px-4 text-sm font-semibold transition-colors ${on ? "bg-burgundy text-white" : "bg-blush text-burgundy hover:bg-pink"}`}>{on ? "On" : "Try it"}</button>
      </li>
    );
  };
  return (
    <section aria-label="Find your tone" className="rounded-[32px] bg-petal p-5 md:p-7">
      <div className="flex items-center justify-between gap-4">
        <div><h2 className="text-[26px] leading-tight">Find your tone</h2><p className="mt-1 text-sm text-muted">Soft daylight and a bare face work best.</p></div>
        {tone && <motion.span key={tone.hex} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 300, damping: 18 }} className="size-14 shrink-0 rounded-full border-4 border-white shadow-md" style={{ background: tone.hex }} aria-label={`Your tone, ${tone.hex}`} role="img" />}
      </div>
      <div className="mt-5 flex flex-wrap gap-2.5">
        <button type="button" className={btn("dark", "disabled:opacity-50")} onClick={onAnalyze} disabled={busy || !canAnalyze}>{busy ? "Reading your tone" : "Analyze my tone"}</button>
        <button type="button" className={btn("outline")} aria-expanded={chart} onClick={() => setChart(!chart)}>Choose it myself</button>
      </div>
      {problem && <p role="alert" className="mt-3 text-sm font-semibold text-raspberry">{problem}</p>}

      <AnimatePresence initial={false}>{chart && (
        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden">
          <div role="group" aria-label="Your skin depth" className="pt-6"><p className="mb-3 text-[15px] font-semibold">Your skin depth</p><div className="flex gap-2">{depths.map((d) => <button key={d.name} type="button" aria-pressed={tone?.depth === d.name} onClick={() => pick(d.name, tone?.undertone ?? "Neutral")} className="group flex-1 text-center text-[13px]"><span className={`mb-1.5 block h-12 rounded-2xl transition-shadow ${tone?.depth === d.name ? "shadow-[inset_0_0_0_3px_#5c1233]" : "group-hover:shadow-[inset_0_0_0_2px_#fff]"}`} style={{ background: d.hex }} />{d.name}</button>)}</div></div>
          <div role="group" aria-label="Your undertone" className="pt-5"><p className="mb-1 text-[15px] font-semibold">Your undertone</p><p className="mb-3 text-[13px] text-muted">Check the veins on your wrist: blue is cool, green is warm, both is neutral.</p><div className="grid grid-cols-2 gap-2">{undertones.map((u) => { const on = tone?.undertone === u.name; return <button key={u.name} type="button" aria-pressed={on} onClick={() => pick(tone?.depth ?? "Medium", u.name)} className={`flex items-center gap-3 rounded-2xl bg-white p-2.5 text-left transition-shadow ${on ? "shadow-[inset_0_0_0_2px_#5c1233]" : "hover:shadow-[inset_0_0_0_2px_#f8b5d1]"}`}><span className="size-9 shrink-0 rounded-full" style={{ background: chosenTone(tone?.depth ?? "Medium", u.name).hex }} /><span><span className="block text-sm font-semibold">{u.name}</span><span className="block text-xs text-muted">{u.hint}</span></span></button>; })}</div></div>
        </motion.div>)}</AnimatePresence>

      {tone && advice && (
        <motion.div key={tone.hex} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="mt-6 border-t border-pink pt-5" aria-live="polite">
          <p className="display text-xl text-burgundy">{tone.depth} with {tone.undertone === "Olive" ? "an olive" : `a ${tone.undertone.toLowerCase()}`} undertone</p>
          <p className="mt-1.5 text-muted">{advice.summary}</p>
          <ul className="mb-5 mt-3 divide-y divide-blush">{advice.base && row(advice.base, "Your base")}{advice.picks.map((p) => row(p, p.area === "Lips" ? "Lips for you" : "Blush for you"))}</ul>
          {!advice.base && <p className="my-3 rounded-2xl bg-white p-4 text-sm">None of the base shades here is close enough to recommend. Our team can match you in store.</p>}
          <button type="button" className={btn("pink", "w-full")} onClick={() => onTry([...(advice.base ? [advice.base] : []), advice.picks[0]!, advice.picks.at(-1)!])}>Try this whole look</button>
          <p className="mt-3 text-[13px] text-muted">{tone.source === "sampled" ? "Lighting and screens change how colours look, so treat this as a starting point." : "Screens show colours differently, so treat this as a starting point."} You can confirm it in any store.</p>
        </motion.div>
      )}
    </section>
  );
}
