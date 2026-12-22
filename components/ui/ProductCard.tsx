"use client";
import Image from "next/image";
import Link from "next/link";
import { brandHref } from "@/lib/brands";
import { money, type Product } from "@/lib/data";
import { useStore } from "@/lib/store";
import Icon from "./Icon";

export default function ProductCard({ product: p, plate = "bg-petal" }: { product: Product; plate?: string }) {
  const { add, wish, toggleWish, setQuick } = useStore();
  const loved = wish.includes(p.id);
  return (
    <article className="group flex h-full flex-col">
      <div className={`relative aspect-[16/15] overflow-hidden rounded-[20px] ${plate}`}>
        <Link href={`/product/${p.id}`} data-cursor="View" aria-label={`${p.brand} ${p.name}`} className="absolute inset-0">
          <Image src={p.img} alt="" fill sizes="(max-width: 768px) 50vw, 330px" className="object-contain p-[5%] mix-blend-multiply transition-transform duration-700 ease-out group-hover:-rotate-2 group-hover:scale-[1.09]" />
        </Link>
        {p.was && <span className="absolute left-3 top-3 glass-dark rounded-full px-3 py-1 text-[13px] font-semibold text-white">{Math.round((1 - p.price / p.was) * 100)}% off</span>}
        <button type="button" onClick={() => toggleWish(p.id)} aria-pressed={loved} aria-label={`${loved ? "Remove from" : "Add to"} wishlist: ${p.name}`} className="absolute right-3 top-3 glass grid size-10 place-items-center rounded-full text-burgundy transition-transform hover:scale-110 active:scale-90"><Icon name="heart" size={20} fill={loved} /></button>
        <button type="button" onClick={() => setQuick(p)} className="glass absolute inset-x-3 bottom-3 hidden translate-y-3 rounded-full py-2.5 text-sm font-semibold text-burgundy opacity-0 transition duration-300 focus-visible:translate-y-0 focus-visible:opacity-100 group-hover:translate-y-0 group-hover:opacity-100 md:block">Quick view</button>
      </div>
      <p className="mt-4 text-[13px] font-semibold text-raspberry"><Link href={brandHref(p.brand)} className="underline-offset-4 hover:underline">{p.brand}</Link></p>
      <h3 className="mt-1 line-clamp-2 min-h-[2.8em] font-sans text-[15px] font-normal leading-[1.4] tracking-normal md:text-base"><Link href={`/product/${p.id}`}>{p.name}</Link></h3>
      <div className="mt-2 flex items-center justify-between">
        <p className="text-[17px] font-semibold tabular-nums">{money(p.price)}{p.was && <s className="ml-2 text-sm font-normal text-muted">{money(p.was)}</s>}</p>
        <button type="button" onClick={() => add(p.id)} aria-label={`Add ${p.brand} ${p.name} to bag`} className="liquid grid size-11 place-items-center rounded-full bg-pink text-burgundy transition duration-300 hover:rotate-90 hover:bg-burgundy hover:text-white active:scale-90"><Icon name="plus" size={20} /></button>
      </div>
    </article>
  );
}
