"use client";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { btn, ButtonLink } from "@/components/ui/Motion";
import ProductCard from "@/components/ui/ProductCard";
import { allBrands, countLabel, type Brand } from "@/lib/brands";
import { money, type Category } from "@/lib/data";
import { useStore } from "@/lib/store";

export default function BrandClient({ brand }: { brand: Brand }) {
  const { setChat } = useStore();
  const [cat, setCat] = useState<Category | "All">("All");
  const { name, products, categories } = brand;
  const list = cat === "All" ? products : products.filter((p) => p.cat === cat);
  const from = Math.min(...products.map((p) => p.price));
  const others = allBrands.filter((b) => b.products.length && b.slug !== brand.slug);
  const shots = products.slice(0, 3);

  return (
    <div className="wrap pb-24 pt-6">
      <nav aria-label="Breadcrumb" className="text-sm text-muted"><Link href="/" className="hover:text-raspberry">Home</Link> / <Link href="/brands" className="hover:text-raspberry">Brands</Link> / <span aria-current="page">{name}</span></nav>

      <header className="mt-5 grid items-center gap-6 overflow-hidden rounded-[32px] bg-pink p-7 md:p-12 lg:min-h-[340px] lg:grid-cols-[1fr_1.1fr]">
        <div className="min-w-0">
          <h1 className="break-words text-[46px] text-burgundy md:text-[72px]">{name}</h1>
          {products.length ? (
            <p className="mt-4 text-lg">{countLabel(products.length)} in {categories.join(", ")}, {products.length === 1 ? "at" : "from"} {money(from)}</p>
          ) : (
            <><p className="mt-4 max-w-md text-lg">We don’t have {name} products on this site yet. Tell us what you’re looking for and our team will check for you.</p>
              <div className="mt-7 flex flex-wrap gap-3"><button type="button" onClick={() => setChat(true)} className={btn("dark")}>Ask on WhatsApp</button><ButtonLink href="/#stores" tone="outline">Visit a store</ButtonLink></div></>
          )}
        </div>
        {shots.length > 0 && (
          <ul aria-hidden className={`grid gap-3 md:gap-4 ${shots.length === 1 ? "mx-auto w-full max-w-[280px]" : shots.length === 2 ? "grid-cols-2" : "grid-cols-3"}`}>
            {shots.map((p, i) => (
              <motion.li key={p.id} initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.08 * i, ease: [0.22, 1, 0.36, 1] }} className="relative aspect-[4/5] overflow-hidden rounded-[20px] bg-white">
                <Image src={p.img} alt="" fill priority sizes="(max-width: 1024px) 30vw, 220px" className="object-contain p-[7%]" />
              </motion.li>
            ))}
          </ul>
        )}
      </header>

      {products.length > 0 && (
        <section aria-label={`${name} products`} className="mt-10">
          {categories.length > 1 && (
            <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label="Category">
              {(["All", ...categories] as const).map((c) => (
                <button key={c} type="button" aria-pressed={c === cat} onClick={() => setCat(c)} className={`relative rounded-full px-5 py-2.5 text-[15px] font-semibold transition-colors ${c === cat ? "text-burgundy" : "bg-petal hover:bg-blush"}`}>
                  {c === cat && <motion.span layoutId="brand-tab" className="liquid absolute inset-0 rounded-full bg-pink" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}<span className="relative">{c}</span>
                </button>
              ))}
            </div>
          )}
          <p className="sr-only" aria-live="polite">{countLabel(list.length)}</p>
          <div className="grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-3 md:gap-x-6 lg:grid-cols-4">
            <AnimatePresence mode="popLayout" initial={false}>{list.map((p) => <motion.div key={p.id} layout initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.3 }}><ProductCard product={p} /></motion.div>)}</AnimatePresence>
          </div>
          <div className="mt-14 flex flex-col items-start justify-between gap-5 rounded-[28px] bg-petal p-7 md:flex-row md:items-center md:px-10">
            <p className="display text-xl text-burgundy md:text-2xl">Looking for something else from {name}?</p>
            <button type="button" onClick={() => setChat(true)} className={btn("dark", "shrink-0")}>Ask on WhatsApp</button>
          </div>
        </section>
      )}

      <section className="mt-16">
        <h2 className="text-[28px] md:text-[38px]">More brands</h2>
        <ul className="mt-6 flex flex-wrap gap-2.5">{others.map((b) => <li key={b.slug}><Link href={`/brands/${b.slug}`} className="block rounded-full bg-petal px-5 py-3 font-semibold text-burgundy transition-colors hover:bg-burgundy hover:text-white">{b.name}</Link></li>)}</ul>
      </section>
    </div>
  );
}
