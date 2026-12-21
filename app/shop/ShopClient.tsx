"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { btn } from "@/components/ui/Motion";
import ProductCard from "@/components/ui/ProductCard";
import { money, products, type Product } from "@/lib/data";

const tabs = ["All", "Offers", "Makeup", "Lips", "Face", "Blush", "Bronzer", "Eyes", "Highlight", "Skincare", "Sunscreen", "Hair care"];
const notMakeup = ["Skincare", "Sunscreen", "Hair care"];
const inTab = (p: Product, tab: string) => tab === "All" || (tab === "Offers" ? Boolean(p.deal) : tab === "Makeup" ? !notMakeup.includes(p.cat) : tab === "Skincare" ? p.cat === "Skincare" || p.cat === "Sunscreen" : p.cat === tab);
const fold = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f’'.]/g, "");

export default function ShopClient() {
  const params = useSearchParams();
  const router = useRouter();
  const raw = params.get("cat") ?? "All";
  const tab = tabs.includes(raw) ? raw : "All";
  const query = params.get("q") ?? "";
  const sort = params.get("sort") ?? "featured";
  const [picked, setPicked] = useState<string[]>([]);
  const [max, setMax] = useState(12000);
  const filters = useRef<HTMLDetailsElement>(null);
  useEffect(() => { if (filters.current && window.matchMedia("(max-width: 1023px)").matches) filters.current.open = false; }, []);

  const set = (key: string, value: string) => {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value); else next.delete(key);
    router.replace(`/shop${next.size ? `?${next}` : ""}`, { scroll: false });
  };
  const pool = useMemo(() => products.filter((p) => inTab(p, tab) && fold(`${p.brand} ${p.name} ${p.cat} ${p.shades?.map((s) => s.name).join(" ") ?? ""}`).includes(fold(query))), [tab, query]);
  const brandList = useMemo(() => [...new Set(pool.map((p) => p.brand))].sort(), [pool]);
  const active = picked.filter((b) => brandList.includes(b));
  const list = pool.filter((p) => p.price <= max && (!active.length || active.includes(p.brand)));
  if (sort === "low") list.sort((a, b) => a.price - b.price);
  if (sort === "high") list.sort((a, b) => b.price - a.price);
  if (sort === "new") list.sort((a, b) => Number(Boolean(b.isNew)) - Number(Boolean(a.isNew)));
  const reset = () => { setPicked([]); setMax(12000); router.replace("/shop", { scroll: false }); };

  return (
    <div className="wrap pb-24 pt-8">
      <h1 className="text-[52px] md:text-[68px]">{query ? `“${query}”` : tab === "All" ? "All beauty" : tab}</h1>
      <div className="noscroll -mx-5 mt-6 flex gap-2 overflow-x-auto px-5 md:mx-0 md:flex-wrap md:px-0" role="group" aria-label="Category">
        {tabs.map((t) => (
          <button key={t} type="button" aria-pressed={t === tab} onClick={() => set("cat", t === "All" ? "" : t)} className={`relative shrink-0 rounded-full px-5 py-2.5 text-[15px] font-semibold transition-colors ${t === tab ? "text-burgundy" : "bg-petal hover:bg-blush"}`}>
            {t === tab && <motion.span layoutId="tab" className="liquid absolute inset-0 rounded-full bg-pink" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}<span className="relative">{t}</span>
          </button>
        ))}
      </div>
      <div className="mt-10 grid gap-10 lg:grid-cols-[250px_1fr] lg:gap-12">
        <details ref={filters} open className="h-fit lg:sticky lg:top-28">
          <summary className="display mb-4 text-lg lg:hidden">Filters</summary>
          <fieldset className="border-b border-line pb-6"><legend className="display mb-3 text-lg">Brand</legend>
            <div className="noscroll grid max-h-72 gap-2.5 overflow-y-auto" data-lenis-prevent>{brandList.map((b) => <label key={b} className="flex cursor-pointer items-center gap-3"><input type="checkbox" className="size-5 accent-burgundy" checked={picked.includes(b)} onChange={() => setPicked((x) => (x.includes(b) ? x.filter((y) => y !== b) : [...x, b]))} /><span className="grow">{b}</span><span className="text-sm text-muted">{pool.filter((p) => p.brand === b).length}</span></label>)}</div>
          </fieldset>
          <div className="pt-6"><label htmlFor="max" className="display mb-3 block text-lg">Up to {money(max)}</label><input id="max" type="range" min={1000} max={12000} step={250} value={max} onChange={(e) => setMax(Number(e.target.value))} className="w-full accent-burgundy" /></div>
        </details>
        <div>
          <div className="mb-6 flex items-center justify-between gap-4"><p className="text-muted" aria-live="polite">{list.length} {list.length === 1 ? "product" : "products"}</p>
            <label className="glass flex items-center gap-2 rounded-full border border-burgundy/15 px-4 py-2.5 text-[15px] font-semibold"><span className="sr-only">Sort by</span><select value={sort} onChange={(e) => set("sort", e.target.value === "featured" ? "" : e.target.value)} className="bg-transparent outline-none"><option value="featured">Featured</option><option value="new">Newest first</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option></select></label></div>
          {list.length ? (
            <motion.div layout className="grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-3 md:gap-x-6"><AnimatePresence mode="popLayout">{list.map((p) => <motion.div key={p.id} layout initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.35 }}><ProductCard product={p} /></motion.div>)}</AnimatePresence></motion.div>
          ) : (
            <div className="rounded-[32px] bg-petal p-10 text-center md:p-16"><h2 className="text-3xl">Nothing matches yet</h2><p className="mx-auto my-4 max-w-md text-muted">This preview holds a small part of the store’s range. Try another brand, or clear the filters.</p><button type="button" className={btn("pink")} onClick={reset}>Clear filters</button></div>
          )}
        </div>
      </div>
    </div>
  );
}
