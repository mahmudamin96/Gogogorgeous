"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { btn, ButtonLink, Rise, Words } from "@/components/ui/Motion";
import ProductCard from "@/components/ui/ProductCard";
import { pick, tones } from "@/lib/data";
import { useStore } from "@/lib/store";

export default function TrueMatch() {
  const [selected, setSelected] = useState(3);
  const { add } = useStore();
  const shade = tones[selected]?.shade ?? null;
  return (
    <section id="true-match" className="wrap py-10 md:py-12">
      <div className="grid items-center gap-10 rounded-[32px] bg-petal p-6 md:p-12 lg:grid-cols-[1fr_560px] lg:gap-16 lg:p-14">
        <div>
          <Words text="Find your true match" className="text-[38px] md:text-[48px]" />
          <p className="mt-5 max-w-[520px] text-lg leading-relaxed text-muted">Pick the tone closest to your skin and see the shade that suits it.</p>
          <fieldset className="mt-8">
            <legend className="sr-only">Skin tone, from fair to deep</legend>
            <div className="flex h-32 items-end gap-[7px] md:gap-2.5">
              {tones.map((t, i) => (
                <label key={t.hex} className="relative flex-1 cursor-pointer md:max-w-12">
                  <input type="radio" name="tone" className="peer sr-only" checked={i === selected} onChange={() => setSelected(i)} aria-label={`Tone ${i + 1} of 10`} />
                  <motion.span className="block w-full rounded-full peer-focus-visible:outline-3 peer-focus-visible:outline-offset-8 peer-focus-visible:outline-raspberry" style={{ background: t.hex }} initial={false}
                    animate={{ height: i === selected ? 120 : 88, boxShadow: i === selected ? "0 0 0 2px #fff1f6, 0 0 0 4.5px #5c1233" : "0 0 0 0px #fff1f6, 0 0 0 0px #5c1233" }}
                    whileHover={{ height: i === selected ? 120 : 100 }} transition={{ type: "spring", stiffness: 320, damping: 22 }} />
                </label>
              ))}
            </div>
          </fieldset>
          <div className="mt-7"><ButtonLink href="/mirror?product=tirtir-red-cushion" tone="dark">Try it in the virtual mirror</ButtonLink></div>
          <div className="mt-6 min-h-[150px] sm:min-h-[104px]" aria-live="polite">
            <AnimatePresence mode="wait">
              <motion.div key={selected} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.22 }}>
                {shade ? (
                  <>
                    <p className="text-muted">Closest TIRTIR cushion shade</p>
                    <div className="mt-2 flex flex-wrap items-center gap-x-6 gap-y-3">
                      <p className="display text-2xl text-burgundy">{shade}</p>
                      <button type="button" className={btn("pink")} onClick={() => add("tirtir-red-cushion", 1, shade)}>Add this shade</button>
                    </div>
                  </>
                ) : (
                  <>
                    <p className="max-w-[460px]">This tone is deeper than the cushion’s nine shades. Our experts will find you a base that fits.</p>
                    <a href="#stores" className="mt-3 inline-block font-semibold text-raspberry underline underline-offset-4">Ask in store</a>
                  </>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 md:gap-5">
          {pick("tirtir-red-cushion", "elf-satin-concealer").map((p, i) => <Rise key={p.id} delay={i * 0.1}><ProductCard product={p} plate="bg-white" /></Rise>)}
        </div>
      </div>
    </section>
  );
}
