"use client";
import { animate, motion, useMotionValue, useMotionValueEvent } from "framer-motion";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type FocusEvent, type ReactNode } from "react";
import Icon from "@/components/ui/Icon";
import { ButtonLink, Words } from "@/components/ui/Motion";

const cover = (src: string, position: string) => (
  <Image src={src} alt="" fill draggable={false} sizes="(max-width: 768px) 85vw, 600px" className="object-cover transition-transform duration-1000 ease-out group-hover:scale-105" style={{ objectPosition: position }} />
);

const paletteArt = (
  <>
    <div className="absolute left-[5%] top-1/2 grid aspect-square w-[41%] -translate-y-1/2 place-content-center rounded-full bg-burgundy text-center text-white transition-transform duration-700 group-hover:-rotate-6 group-hover:scale-105">
      <span className="text-sm font-semibold md:text-lg">Get</span>
      <span className="display text-[44px] leading-none md:text-[78px]">15%</span>
      <span className="text-sm font-semibold md:text-lg">off</span>
    </div>
    <div className="absolute inset-y-[6%] right-[5%] w-[43%] overflow-hidden rounded-3xl bg-white transition-transform duration-700 group-hover:rotate-2">
      <Image src="/img/p23.webp" alt="" fill draggable={false} sizes="400px" className="scale-[1.6] object-contain" />
    </div>
  </>
);
const launchArt = (
  <>
    <div className="absolute inset-y-0 left-0 w-1/2 overflow-hidden">
      <Image src="/img/model.webp" alt="" fill draggable={false} sizes="900px" className="origin-[0%_38%] scale-[1.62] object-cover object-left transition-transform duration-1000 group-hover:scale-[1.68]" />
    </div>
    <div className="absolute inset-y-0 right-0 w-1/2 bg-petal">
      <Image src="/img/p15.webp" alt="" fill draggable={false} sizes="300px" className="object-contain p-4 mix-blend-multiply transition-transform duration-700 group-hover:-rotate-3 group-hover:scale-110" />
    </div>
    <span className="absolute right-5 top-5 rounded-full bg-burgundy px-4 py-1.5 text-sm font-semibold text-white">New</span>
  </>
);

interface Offer { title: string; body: ReactNode; cta: string; href: string; art: ReactNode; dark?: boolean }
const offers: Offer[] = [
  { title: "15% off the Revolution XX Cloud palette", body: <>Now ৳ 3,357, was <s>৳ 3,950</s>. A full rainbow of colour in one palette.</>, cta: "Shop the offer", href: "/product/revolution-xx-cloud", art: paletteArt },
  { title: "Big deals from ৳ 1,050", body: "Lip balms, blushes, foundations and skincare, all in one place.", cta: "Shop big deals", href: "/shop?cat=Offers", art: cover("/img/deals.webp", "60% 45%") },
  { title: "New: Prada Monochrome Lipstick", body: "Soft matte colour in a case you’ll want to show off. ৳ 9,550.", cta: "Shop the launch", href: "/product/prada-matte-lipstick", art: launchArt },
  { title: "Wedding dala, made to your budget", body: "Tell us her favourites and we’ll arrange the rest.", cta: "Build a dala", href: "/#dala", dark: true, art: cover("/img/dala.webp", "60% 62%") },
];

export default function Offers() {
  const box = useRef<HTMLDivElement>(null);
  const row = useRef<HTMLUListElement>(null);
  const x = useMotionValue(0);
  const [max, setMax] = useState(0);
  const [at, setAt] = useState(0);
  useMotionValueEvent(x, "change", setAt);

  useEffect(() => {
    const measure = () => { if (box.current && row.current) setMax(Math.max(0, row.current.scrollWidth - box.current.clientWidth)); };
    const ro = new ResizeObserver(measure);
    if (row.current) ro.observe(row.current);
    if (box.current) ro.observe(box.current);
    return () => ro.disconnect();
  }, []);

  const step = useCallback((dir: 1 | -1) => {
    const width = ((row.current?.firstElementChild as HTMLElement | null)?.offsetWidth ?? 600) + 20;
    animate(x, Math.max(-max, Math.min(0, x.get() - dir * width)), { type: "spring", stiffness: 180, damping: 28 });
  }, [max, x]);

  const follow = (e: FocusEvent<HTMLUListElement>) => {
    const el = e.target as HTMLElement, li = el.closest("li");
    if (li && el.matches(":focus-visible")) animate(x, Math.max(-max, -(li as HTMLElement).offsetLeft + (row.current?.offsetLeft ?? 0)), { duration: 0.4 });
  };
  const arrow = "grid size-12 place-items-center rounded-full bg-burgundy text-white transition hover:scale-105 active:scale-90 disabled:bg-petal disabled:text-burgundy/50";

  return (
    <section id="offers" className="wrap overflow-hidden py-12 md:py-16">
      <div className="mb-8 flex items-center justify-between gap-4">
        <Words text="Offers and best deals" className="text-[28px] md:text-[38px]" />
        <div className="flex gap-2.5">
          <button type="button" aria-label="Previous offer" onClick={() => step(-1)} disabled={at > -4} className={`${arrow} [&>svg]:rotate-180`}><Icon name="arrow" /></button>
          <button type="button" aria-label="Next offer" onClick={() => step(1)} disabled={max > 0 && at < -max + 4} className={arrow}><Icon name="arrow" /></button>
        </div>
      </div>
      <div ref={box} data-cursor="Drag">
        <motion.ul ref={row} style={{ x }} drag="x" dragConstraints={{ left: -max, right: 0 }} dragElastic={0.08} onFocusCapture={follow} className="flex w-max cursor-grab touch-pan-y gap-5 active:cursor-grabbing">
          {offers.map((o) => (
            <li key={o.title} className={`group flex w-[min(84vw,600px)] flex-col overflow-hidden rounded-[32px] ${o.dark ? "bg-burgundy text-white" : "bg-pink"}`}>
              <div className={`relative aspect-[3/2] overflow-hidden ${o.dark ? "" : "bg-blush"}`}>{o.art}</div>
              <div className="flex grow flex-col items-start p-6 md:px-8 md:py-7">
                <h3 className={`text-xl md:text-2xl ${o.dark ? "" : "text-burgundy"}`}>{o.title}</h3>
                <p className={`mb-6 mt-2 ${o.dark ? "text-blush" : ""}`}>{o.body}</p>
                <div className="mt-auto"><ButtonLink href={o.href} tone={o.dark ? "pink" : "dark"}>{o.cta}</ButtonLink></div>
              </div>
            </li>
          ))}
        </motion.ul>
      </div>
    </section>
  );
}
