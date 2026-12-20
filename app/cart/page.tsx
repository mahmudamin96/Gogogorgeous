"use client";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import Icon from "@/components/ui/Icon";
import { btn, Heading } from "@/components/ui/Motion";
import { ParcelNote } from "@/components/ui/OrderParts";
import ProductCard from "@/components/ui/ProductCard";
import { byId, money, pick } from "@/lib/data";
import { useStore } from "@/lib/store";

export default function CartPage() {
  const { lines, count, subtotal, setQty, toggleWish, wish, loaded } = useStore();
  const round = "grid size-11 place-items-center rounded-full transition-colors hover:bg-petal";
  return (
    <div className="wrap pb-24 pt-10">
      <h1 className="text-[52px] md:text-[68px]">Your bag</h1>
      <p className="mt-1 text-lg text-muted" aria-live="polite">{loaded ? `${count} ${count === 1 ? "item" : "items"}` : "\u00A0"}</p>
      {loaded && lines.length === 0 && <div className="mt-8 rounded-[32px] bg-petal p-10 text-center md:p-20"><h2 className="text-3xl md:text-4xl">Your bag is ready for something gorgeous</h2><p className="my-5 text-muted">Start with what’s just landed, or find the shade that suits you.</p><div className="flex flex-wrap justify-center gap-3"><Link href="/shop?sort=new" className={btn("dark")}>Shop new arrivals</Link><Link href="/#true-match" className={btn("outline")}>Find your shade</Link></div></div>}
      {lines.length > 0 && (
        <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_440px] lg:gap-20">
          <div>
            <ul><AnimatePresence initial={false}>{lines.map((l, i) => { const p = byId(l.id); if (!p) return null; return (
              <motion.li key={l.id + (l.shade ?? "")} layout exit={{ opacity: 0, height: 0 }} className="overflow-hidden border-b border-line"><div className="flex gap-4 py-6 md:items-center md:gap-6">
                <Link href={`/product/${p.id}`} className="relative size-24 shrink-0 rounded-[20px] bg-petal md:size-32"><Image src={p.img} alt="" fill sizes="128px" className="object-contain p-2 mix-blend-multiply" /></Link>
                <div className="flex min-w-0 grow flex-col gap-3 md:flex-row md:items-center md:justify-between"><div><p className="text-[13px] font-semibold text-raspberry">{p.brand}</p><h2 className="text-lg leading-snug"><Link href={`/product/${p.id}`}>{p.name}</Link></h2>{l.shade && <p className="text-sm text-muted">Shade: {l.shade}</p>}
                  <p className="mt-1 flex gap-5 text-[13px] font-semibold text-burgundy underline underline-offset-4"><button type="button" onClick={() => setQty(i, 0)} className="py-1.5 underline">Remove</button><button type="button" onClick={() => { if (!wish.includes(p.id)) toggleWish(p.id); setQty(i, 0); }} className="py-1.5 underline">Move to wishlist</button></p></div>
                  <div className="flex items-center justify-between gap-8"><div className="flex items-center rounded-full border-[1.5px] border-line"><button type="button" aria-label={`Fewer ${p.name}`} className={round} onClick={() => setQty(i, l.qty - 1)}><Icon name="minus" size={18} /></button><span className="w-5 text-center font-semibold tabular-nums">{l.qty}</span><button type="button" aria-label={`More ${p.name}`} className={round} onClick={() => setQty(i, l.qty + 1)}><Icon name="plus" size={18} /></button></div><p className="w-20 text-right text-[17px] font-semibold tabular-nums">{money(p.price * l.qty)}</p></div></div></div></motion.li>); })}</AnimatePresence></ul>
            <Link href="/shop" className={btn("outline", "mt-7")}>Keep shopping</Link>
          </div>
          <aside className="h-fit rounded-[32px] bg-petal p-6 md:p-8 lg:sticky lg:top-28"><h2 className="text-2xl">Summary</h2><p className="display mt-5 flex items-baseline justify-between"><span className="text-lg">Subtotal</span><span className="text-[28px] tabular-nums">{money(subtotal)}</span></p><p className="my-4 text-muted">Delivery is added at checkout: ৳ 80 in Dhaka and Chittagong cities, ৳ 130 everywhere else.</p><Link href="/checkout" className={btn("pink", "w-full")}>Go to checkout</Link><div className="mt-6"><ParcelNote /></div></aside>
        </div>
      )}
      <section className="pt-24"><Heading title="You may also like" /><div className="grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-4 md:gap-x-6">{pick("elf-satin-concealer", "nyx-fat-cheeks", "medicube-night-mask", "elf-squeeze-me").map((p) => <ProductCard key={p.id} product={p} />)}</div></section>
    </div>
  );
}
