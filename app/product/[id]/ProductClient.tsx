"use client";
import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useState, type PointerEvent } from "react";
import Icon, { type IconName } from "@/components/ui/Icon";
import { btn, Heading, Rise } from "@/components/ui/Motion";
import ProductCard from "@/components/ui/ProductCard";
import Shades from "@/components/ui/Shades";
import { brandHref } from "@/lib/brands";
import { firstShade, money, type Product } from "@/lib/data";
import { areaOf } from "@/lib/mirror/looks";
import { useStore } from "@/lib/store";

const promises: [IconName, string, string][] = [
  ["shield", "100% authentic", "Imported and genuine, every time."],
  ["pin", "Four stores", "Banani, Dhanmondi, Uttara and Chittagong."],
  ["chat", "Not sure it’s right for you?", "Ask our beauty experts on WhatsApp or in store."],
];
const notes = [
  ["Delivery", "৳ 80 in Dhaka and Chittagong cities, ৳ 130 elsewhere. By Pathao in 5 to 10 days."],
  ["Returns", "Check your parcel while the delivery person is with you. Damaged, defective or wrong items are replaced or refunded when reported before they leave."],
] as const;

export default function ProductClient({ product: p, related }: { product: Product; related: Product[] }) {
  const { add, wish, toggleWish } = useStore();
  const [shade, setShade] = useState(firstShade(p) ?? "");
  const [qty, setQty] = useState(1);
  const [origin, setOrigin] = useState("50% 50%");
  const loved = wish.includes(p.id);
  const zoom = (e: PointerEvent<HTMLDivElement>) => { const r = e.currentTarget.getBoundingClientRect(); setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`); };
  return (
    <div className="wrap pb-24 pt-6">
      <nav aria-label="Breadcrumb" className="mb-5 text-sm text-muted"><Link href="/" className="hover:text-raspberry">Home</Link> / <Link href={`/shop?cat=${encodeURIComponent(p.cat)}`} className="hover:text-raspberry">{p.cat}</Link> / {p.name}</nav>
      <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
        <motion.div initial={{ clipPath: "inset(8% 8% 8% 8% round 32px)", opacity: 0 }} animate={{ clipPath: "inset(0% 0% 0% 0% round 32px)", opacity: 1 }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }} className="group relative aspect-square overflow-hidden rounded-[32px] bg-petal lg:sticky lg:top-28 lg:h-fit" data-cursor="Zoom" onPointerMove={zoom}>
          <Image src={p.img} alt={`${p.brand} ${p.name}`} fill priority sizes="(max-width: 1024px) 100vw, 740px" style={{ transformOrigin: origin }} className="object-contain p-[8%] mix-blend-multiply transition-transform duration-500 md:group-hover:scale-[1.7]" />
        </motion.div>
        <div>
          <p className="font-semibold text-raspberry"><Link href={brandHref(p.brand)} className="underline-offset-4 hover:underline">{p.brand}</Link></p>
          <h1 className="mt-2 text-[38px] md:text-[48px]">{p.name}</h1>
          <p className="mt-4 text-2xl font-semibold tabular-nums">{money(p.price)}{p.was && <s className="ml-3 text-lg font-normal text-muted">{money(p.was)}</s>}</p>
          <p className="mt-5 max-w-[560px] text-lg leading-relaxed text-muted">{p.note}</p>
          {p.shades && <div className="mt-8"><Shades shades={p.shades} value={shade} onChange={setShade} />{areaOf(p.id) && <Link href={`/mirror?product=${p.id}&shade=${encodeURIComponent(shade)}`} className={btn("outline", "mt-5")}>Try it on</Link>}</div>}
          <div className="mt-8 flex gap-3">
            <div className="flex items-center rounded-full border-[1.5px] border-line"><button type="button" aria-label="Fewer" onClick={() => setQty((q) => Math.max(1, q - 1))} className="grid size-12 place-items-center"><Icon name="minus" size={18} /></button><span className="w-5 text-center font-semibold tabular-nums" aria-live="polite">{qty}</span><button type="button" aria-label="More" onClick={() => setQty((q) => Math.min(9, q + 1))} className="grid size-12 place-items-center"><Icon name="plus" size={18} /></button></div>
            <button type="button" className={btn("pink", "grow")} onClick={() => add(p.id, qty, shade || undefined)}>Add to bag</button>
            <button type="button" aria-pressed={loved} aria-label={loved ? "Remove from wishlist" : "Add to wishlist"} onClick={() => toggleWish(p.id)} className="grid size-[51px] shrink-0 place-items-center rounded-full bg-blush text-burgundy transition-transform active:scale-90"><Icon name="heart" fill={loved} /></button>
          </div>
          <ul className="mt-8 grid gap-5 rounded-[20px] bg-petal p-6">{promises.map(([i, t, d]) => <li key={t} className="flex gap-4"><span className="text-burgundy"><Icon name={i} size={24} /></span><span><span className="block text-[15px] font-semibold">{t}</span><span className="text-sm text-muted">{d}</span></span></li>)}</ul>
          <div className="mt-6">{notes.map(([t, d]) => <details key={t} className="group/d border-b border-line py-5"><summary className="display flex list-none items-center justify-between text-lg [&::-webkit-details-marker]:hidden">{t}<span className="transition-transform duration-300 group-open/d:rotate-45"><Icon name="plus" size={20} /></span></summary><p className="pt-3 leading-relaxed text-muted">{d}</p></details>)}</div>
        </div>
      </div>
      <section className="pt-24"><Heading title="Pairs well with" link="Shop all" href="/shop" /><div className="grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-4 md:gap-x-6">{related.map((r, i) => <Rise key={r.id} delay={i * 0.06}><ProductCard product={r} /></Rise>)}</div></section>
    </div>
  );
}
