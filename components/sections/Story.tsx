"use client";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import Icon from "@/components/ui/Icon";
import { Heading, Rise, Words } from "@/components/ui/Motion";
import { brandHref } from "@/lib/brands";
import { brands, EMAIL, faqs, stores } from "@/lib/data";
import { gsap, prefersReduced } from "@/lib/gsap";

export function Brands() {
  const rows = [brands.slice(0, 9), brands.slice(9)];
  return (
    <section id="brands" className="my-10 overflow-hidden bg-blush py-14 md:py-16">
      <div className="wrap"><Heading title="Brands you already love" link="All brands" href="/brands" /></div>
      <div className="grid gap-3">
        {rows.map((r, i) => (
          <div key={i} className="marquee" style={i ? { animationDirection: "reverse" } : undefined}>
            {[0, 1, 2, 3].map((k) => (
              <ul key={k} aria-hidden={k > 0 || undefined} className="flex gap-3 pr-3">
                {r.map((b) => (
                  <li key={b}><Link tabIndex={k ? -1 : undefined} href={brandHref(b)} className="glass display block whitespace-nowrap rounded-full px-7 py-4 text-xl text-burgundy transition-colors duration-300 hover:bg-none hover:bg-burgundy hover:text-white md:text-2xl">{b}</Link></li>
                ))}
              </ul>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}

export function Collections() {
  const small = [
    { t: "Sun protection", d: "Sunscreens for face and body, for every day.", img: "/img/c1.webp", bg: "bg-blush", cta: "Shop now", href: "/shop?cat=Sunscreen" },
    { t: "Pamper your baby", d: "Gentle care for delicate skin.", img: "/img/c4.webp", bg: "bg-petal", cta: "Find it in store", href: "/#stores" },
  ];
  return (
    <section id="dala" className="wrap py-10 md:py-14">
      <Heading title="Made for the moment" />
      <div className="grid gap-6 lg:grid-cols-2">
        <Rise className="h-full">
          <div className="group grid h-full overflow-hidden rounded-[32px] bg-pink sm:grid-cols-2">
            <div className="flex flex-col items-start justify-between gap-8 p-7 md:p-10">
              <div>
                <h3 className="text-[34px] leading-[1.08] text-burgundy md:text-[38px]">Makeup bouquet & wedding dala</h3>
                <p className="mt-4">Choose her favourite products and we arrange them to suit your budget.</p>
              </div>
              <a href={`mailto:${EMAIL}?subject=Wedding%20dala`} className="liquid inline-flex min-h-12 items-center rounded-full bg-burgundy px-7 text-[15px] font-semibold text-white transition-colors hover:bg-deep">Build a dala</a>
            </div>
            <div className="relative min-h-[320px] overflow-hidden">
              <Image src="/img/b1.webp" alt="A bouquet of makeup wrapped in burgundy paper" fill sizes="(max-width: 1024px) 200vw, 900px" className="origin-top scale-[1.28] object-cover transition-transform duration-1000 group-hover:scale-[1.34]" style={{ objectPosition: "86% 0%" }} />
            </div>
          </div>
        </Rise>
        <div className="grid gap-6">
          {small.map((s, i) => (
            <Rise key={s.t} delay={0.1 + i * 0.08}>
              <Link href={s.href} className={`group grid h-full min-h-[220px] grid-cols-2 overflow-hidden rounded-[32px] ${s.bg}`}>
                <span className="flex flex-col justify-between gap-6 p-6 md:p-8">
                  <span><span className="display block text-2xl text-burgundy">{s.t}</span><span className="mt-2 block">{s.d}</span></span>
                  <span className="font-semibold text-burgundy">{s.cta} <span aria-hidden className="inline-block transition-transform group-hover:translate-x-1">→</span></span>
                </span>
                <span className="relative overflow-hidden"><Image src={s.img} alt="" fill sizes="500px" className="origin-bottom scale-[1.35] object-cover object-bottom transition-transform duration-1000 group-hover:scale-[1.45]" /></span>
              </Link>
            </Rise>
          ))}
        </div>
      </div>
    </section>
  );
}

const quote = "“I will never sell anything I wouldn’t use myself, because your skin deserves care, not compromise.”";
const facts = [["2014", "Started on Facebook"], ["4", "Stores in two cities"], ["1,200+", "Products to explore"]] as const;

export function Founder() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    if (prefersReduced()) return;
    const c = gsap.context(() => {
      gsap.fromTo("[data-w]", { opacity: 0.16 }, { opacity: 1, stagger: 0.08, ease: "none", scrollTrigger: { trigger: "[data-quote]", start: "top 82%", end: "bottom 46%", scrub: 0.5 } });
      gsap.fromTo("[data-por]", { yPercent: -4 }, { yPercent: 4, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } });
    }, root);
    return () => c.revert();
  }, []);
  return (
    <section ref={root} id="story" className="mt-12 bg-petal py-16 md:py-24">
      <div className="wrap grid items-center gap-10 lg:grid-cols-[440px_1fr] lg:gap-20">
        <div className="relative aspect-[44/50] overflow-hidden rounded-[32px]">
          <div data-por className="absolute inset-x-0 -inset-y-[6%]"><Image src="/img/founder.webp" alt="Mim Mahmud, founder of Go Go Gorgeous, in a pink and black saree" fill sizes="(max-width: 1024px) 100vw, 440px" className="object-cover object-[50%_20%]" /></div>
        </div>
        <div>
          <blockquote data-quote className="display text-[32px] leading-[1.14] md:text-[50px] md:leading-[1.08]">
            <span className="sr-only">{quote}</span>
            <span aria-hidden>{quote.split(" ").map((w, i) => <span key={i} data-w>{w} </span>)}</span>
          </blockquote>
          <p className="mt-6 max-w-[620px] text-lg leading-relaxed text-muted">What began in 2014 as a Facebook page is now a trusted beauty destination with outlets in Dhaka and Chittagong.</p>
          <p className="display mt-6 text-lg">Mim Mahmud</p>
          <p className="text-muted">Founder & CEO, Go Go Gorgeous</p>
          <dl className="mt-9 grid max-w-[560px] grid-cols-3 gap-4 border-t border-pink pt-7">
            {facts.map(([a, b]) => <div key={a} className="flex flex-col-reverse justify-end"><dt className="text-sm text-muted">{b}</dt><dd className="display text-3xl text-burgundy md:text-[40px]">{a}</dd></div>)}
          </dl>
        </div>
      </div>
    </section>
  );
}

const samples = [
  ["Sample text. Add a real review here about finding the right shade, in two or three sentences, in the customer’s own words.", "foundation"],
  ["Sample text. Add a real review here about the product being genuine and arriving safely, in the customer’s own words.", "skincare"],
  ["Sample text. Add a real review here about a wedding dala or makeup bouquet, and how she reacted when she opened it.", "wedding dala"],
] as const;

export function Testimonials() {
  return (
    <section className="wrap pt-16 md:pt-24">
      <Heading title="What our customers say" link="Share your review" href="/#contact" />
      <div className="grid gap-4 md:grid-cols-3 md:gap-6">
        {samples.map(([q, b], i) => (
          <Rise key={b} delay={i * 0.08} className="h-full">
            <figure className="flex h-full flex-col rounded-[32px] bg-petal p-7 transition-colors duration-500 hover:bg-blush md:p-8">
              <span aria-hidden className="display h-9 text-7xl leading-none text-raspberry">“</span>
              <blockquote className="mt-4 text-lg leading-relaxed">{q}</blockquote>
              <figcaption className="mt-auto flex items-center gap-3.5 pt-9">
                <span className="grid size-12 place-items-center rounded-full bg-pink text-burgundy"><Icon name="user" /></span>
                <span><span className="block text-[15px] font-semibold">Customer name</span><span className="text-sm text-muted">Bought: {b}</span></span>
              </figcaption>
            </figure>
          </Rise>
        ))}
      </div>
    </section>
  );
}

export function Faq() {
  const [open, setOpen] = useState(0);
  return (
    <section id="faq" className="wrap grid gap-8 pt-20 md:pt-28 lg:grid-cols-[1fr_1.6fr]">
      <div><Words text="Good to know" className="text-[38px] md:text-[48px]" /><p className="mt-4 max-w-[320px] text-muted">The questions we hear most, answered plainly.</p></div>
      <ul className="border-t border-line">
        {faqs.map((f, i) => {
          const on = open === i;
          return (
            <li key={f.q} className="border-b border-line">
              <h3>
                <button type="button" aria-expanded={on} aria-controls={`faq-${i}`} onClick={() => setOpen(on ? -1 : i)} className="flex w-full items-center justify-between gap-6 py-6 text-left text-xl transition-colors hover:text-raspberry md:text-2xl">
                  {f.q}
                  <motion.span initial={false} animate={{ rotate: on ? 45 : 0 }} className={`grid size-11 shrink-0 place-items-center liquid rounded-full transition-colors ${on ? "bg-burgundy text-white" : "bg-pink text-burgundy"}`}><Icon name="plus" size={20} /></motion.span>
                </button>
              </h3>
              <div id={`faq-${i}`}>
                <AnimatePresence initial={false}>
                  {on && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden">
                      <p className="max-w-[620px] pb-7 text-lg leading-relaxed text-muted">{f.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function Stores() {
  const mapLink = (address: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Go Go Gorgeous ${address}`)}`;
  return (
    <section id="stores" className="wrap py-20 md:py-28">
      <Heading title="Visit our stores" />
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
        {stores.map((s, i) => (
          <li key={s.name} className="min-w-0">
            <Rise delay={i * 0.07} className="h-full">
              <div className="flex h-full flex-col rounded-[20px] border-[1.5px] border-line p-7 transition duration-500 hover:-translate-y-1.5 hover:border-pink hover:bg-petal">
                <h3 className="text-2xl">{s.name}</h3>
                <p className="mb-5 mt-2 text-muted">{s.address}</p>
                <div className="mt-auto grid grid-cols-1 gap-1 text-[15px] font-semibold">
                  <a href={s.phone ? `tel:${s.phone}` : `mailto:${EMAIL}`} className="flex items-center gap-2 py-1 hover:text-raspberry"><span className="text-raspberry"><Icon name={s.phone ? "phone" : "chat"} size={18} /></span><span className="truncate">{s.phone || EMAIL}</span></a>
                  <a target="_blank" rel="noreferrer" href={mapLink(s.address)} className="flex items-center gap-2 py-1 hover:text-raspberry"><span className="text-raspberry"><Icon name="pin" size={18} /></span>Get directions</a>
                </div>
              </div>
            </Rise>
          </li>
        ))}
      </ul>
    </section>
  );
}
