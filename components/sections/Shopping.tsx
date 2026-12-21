"use client";
import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { LipstickSlot } from "@/components/motion/LipstickFlight";
import Icon from "@/components/ui/Icon";
import { ButtonLink, Heading, Rise } from "@/components/ui/Motion";
import ProductCard from "@/components/ui/ProductCard";
import { byId, categories, money, pick, videos, YOUTUBE } from "@/lib/data";
import { useStore } from "@/lib/store";

export function Categories() {
  return (
    <section id="categories" className="wrap pb-6 pt-24 md:pb-10 md:pt-36">
      <Heading title="Shop by category" link="All categories" href="/shop" />
      <ul className="noscroll -mx-5 flex gap-4 overflow-x-auto px-5 pb-2 md:mx-0 md:grid md:grid-cols-8 md:gap-5 md:overflow-visible md:px-0">
        {categories.map((c, i) => (
          <motion.li key={c.name} className="w-24 shrink-0 md:w-auto" initial={i === 0 ? false : { opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}>
            <Link href={`/shop?cat=${encodeURIComponent(c.to)}`} className="group block text-center">
              <span className={`relative block aspect-[3/4] overflow-hidden rounded-full transition-colors duration-500 group-hover:bg-pink ${i % 2 ? "bg-petal" : "bg-blush"}`}>
                {i === 0
                  ? <LipstickSlot at="card" className="absolute left-1/2 top-1/2 h-[78%] -translate-x-1/2 -translate-y-1/2" />
                  : <Image src={c.img} alt="" fill sizes="150px" className="object-contain p-1.5 mix-blend-multiply transition-transform duration-700 ease-out group-hover:-translate-y-2 group-hover:scale-110" />}
              </span>
              <span className="display mt-3 block text-[17px]">{c.name}</span>
            </Link>
          </motion.li>
        ))}
      </ul>
    </section>
  );
}

export function JustDropped() {
  const items = pick("maybelline-lifter-gel", "elf-satin-concealer", "dior-nude-bronzer", "prada-matte-lipstick", "dior-blush-stick", "ysl-lip-oil-gloss");
  return (
    <section className="wrap py-10 md:py-14">
      <Heading title="Just dropped" link="View all" href="/shop?sort=new" />
      <div className="grid gap-6 lg:grid-cols-[424px_1fr]">
        <Rise className="h-full">
          <div className="group flex h-full flex-col overflow-hidden rounded-[32px] bg-pink">
            <div className="p-7 md:p-9">
              <h3 className="text-[38px] leading-[1.06] text-burgundy md:text-[46px]">The December basket is here</h3>
              <p className="my-5">Fresh blushes, hair serums and lip colour, all newly landed.</p>
              <ButtonLink href="/shop?sort=new" tone="dark">Shop new arrivals</ButtonLink>
            </div>
            <div className="relative min-h-[320px] grow overflow-hidden">
              <Image src="/img/b2.webp" alt="A woven basket of new makeup and hair care" fill sizes="(max-width: 1024px) 100vw, 424px" className="origin-bottom scale-[1.24] object-cover object-bottom transition-transform duration-1000 group-hover:scale-[1.3]" />
            </div>
          </div>
        </Rise>
        <div className="grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 md:gap-x-6">
          {items.map((p, i) => <Rise key={p.id} delay={(i % 3) * 0.08}><ProductCard product={p} /></Rise>)}
        </div>
      </div>
    </section>
  );
}

export function Videos() {
  const { add, setQuick } = useStore();
  return (
    <section className="wrap py-10 md:py-14">
      <Heading title="Watch it, then shop it" link="More on YouTube" href={YOUTUBE} />
      <ul className="noscroll -mx-5 flex snap-x gap-4 overflow-x-auto px-5 md:mx-0 md:grid md:grid-cols-4 md:gap-6 md:overflow-visible md:px-0">
        {videos.map((v, i) => {
          const p = byId(v.id);
          if (!p) return null;
          return (
            <li key={v.title} className="w-[62vw] shrink-0 snap-center md:w-auto">
              <Rise delay={i * 0.07}>
                <a href={v.href ?? YOUTUBE} target="_blank" rel="noreferrer" data-cursor="Watch" className="group relative block aspect-[5/7] overflow-hidden rounded-[20px] bg-blush" aria-label={`${v.title}. Opens YouTube`}>
                  <Image src={v.img} alt="" fill sizes="(max-width: 768px) 62vw, 322px" style={{ objectPosition: v.pos ?? "50% 42%" }} className="object-cover transition-transform duration-1000 ease-out group-hover:scale-[1.07]" />
                  <span className="absolute inset-0 bg-gradient-to-t from-deep/90 via-deep/10 to-transparent" />
                  <span className={`glass absolute grid place-items-center rounded-full text-burgundy transition-transform duration-500 group-hover:scale-110 bottom-4 right-4 size-12`}><Icon name="play" size={20} /></span>
                  <span className="display absolute bottom-5 left-5 right-[76px] text-xl text-white md:text-2xl">{v.title}</span>
                </a>
                <div className="mt-3.5 flex items-center gap-3">
                  <button type="button" onClick={() => setQuick(p)} className="flex min-w-0 grow items-center gap-3 text-left">
                    <span className="relative size-[60px] shrink-0 overflow-hidden rounded-[14px] bg-petal"><Image src={p.img} alt="" fill sizes="60px" className="object-contain p-1 mix-blend-multiply" /></span>
                    <span className="min-w-0"><span className="block truncate text-[13px] font-semibold">{p.brand} {p.name}</span><span className="text-sm text-muted">{money(p.price)}</span></span>
                  </button>
                  <button type="button" onClick={() => add(p.id)} aria-label={`Add ${p.name} to bag`} className="liquid grid size-11 shrink-0 place-items-center rounded-full bg-pink text-burgundy transition hover:bg-burgundy hover:text-white active:scale-90"><Icon name="plus" size={20} /></button>
                </div>
              </Rise>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function Skincare() {
  const items = pick("medicube-night-mask", "medicube-lip-mask", "inkey-peptide", "imfrom-rice-sunscreen");
  return (
    <section className="wrap py-10 md:py-14">
      <Heading title="Best selling skincare" link="Shop skincare" href="/shop?cat=Skincare" />
      <div className="grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-4 md:gap-x-6">
        {items.map((p, i) => <Rise key={p.id} delay={i * 0.07}><ProductCard product={p} /></Rise>)}
      </div>
    </section>
  );
}
