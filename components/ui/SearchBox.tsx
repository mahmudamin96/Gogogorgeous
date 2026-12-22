"use client";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { brandHref } from "@/lib/brands";
import { money } from "@/lib/data";
import { highlight, suggest } from "@/lib/search";
import { useStore } from "@/lib/store";
import Icon from "./Icon";

type Option = { key: string; href?: string; action?: () => void };

function Marked({ text, q }: { text: string; q: string }) {
  return <>{highlight(text, q).map(([part, hit], i) => hit ? <strong key={i} className="font-bold text-raspberry">{part}</strong> : <span key={i}>{part}</span>)}</>;
}

/** The header search field, with suggestions that update as each letter is typed. */
export default function SearchBox() {
  const router = useRouter();
  const { setChat } = useStore();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const id = useId(), wrap = useRef<HTMLDivElement>(null), input = useRef<HTMLInputElement>(null);
  const s = useMemo(() => suggest(q), [q]);
  const typed = q.trim();
  const show = open && typed.length > 0;

  const all = `/shop?q=${encodeURIComponent(typed)}`;
  // Keyboard order: products, then brands, then categories, then "see all".
  const options: Option[] = [
    ...s.products.map(({ product }) => ({ key: `p-${product.id}`, href: `/product/${product.id}` })),
    ...s.brands.map((b) => ({ key: `b-${b.name}`, href: brandHref(b.name) })),
    ...s.categories.map((c) => ({ key: `c-${c.name}`, href: `/shop?cat=${encodeURIComponent(c.name)}` })),
    s.total ? { key: "all", href: all } : { key: "chat", action: () => setChat(true) },
  ];
  useEffect(() => setActive(-1), [q]);
  useEffect(() => {
    const away = (e: PointerEvent) => { if (!wrap.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, []);

  const choose = (o: Option) => { setOpen(false); input.current?.blur(); if (o.action) o.action(); else if (o.href) { router.push(o.href); setQ(""); } };
  const submit = (e: FormEvent) => { e.preventDefault(); if (!typed) return; if (active >= 0 && options[active]) return choose(options[active]); setOpen(false); input.current?.blur(); router.push(all); };
  const keys = (e: KeyboardEvent) => {
    if (e.key === "Escape") { if (show) { e.preventDefault(); setOpen(false); } else setQ(""); return; }
    if (!show && (e.key === "ArrowDown" || e.key === "ArrowUp")) { setOpen(true); return; }
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => (a + 1) % options.length); }
    if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => (a <= 0 ? options.length - 1 : a - 1)); }
  };
  const optId = (i: number) => `${id}-opt-${i}`;
  const row = (i: number) => ({
    id: optId(i), role: "option" as const, "aria-selected": active === i,
    onPointerDown: (e: React.PointerEvent) => e.preventDefault(), // keep focus in the field until the click lands
    onClick: () => choose(options[i]!), onPointerEnter: () => setActive(i),
    className: `flex w-full cursor-pointer items-center gap-3 rounded-[16px] px-3 py-2 text-left transition-colors ${active === i ? "bg-blush" : "hover:bg-petal"}`,
  });
  let i = 0;

  return (
    <div ref={wrap} className="relative w-full">
      <form onSubmit={submit} role="search" className={`flex w-full items-center gap-3 rounded-full bg-petal px-5 py-3.5 text-burgundy focus-within:ring-2 focus-within:ring-raspberry ${show ? "ring-2 ring-raspberry" : ""}`}>
        <Icon name="search" size={20} />
        <input ref={input} value={q} onChange={(e) => { setQ(e.target.value); setOpen(true); }} onFocus={() => setOpen(true)} onKeyDown={keys}
          type="search" role="combobox" aria-label="Search products" aria-autocomplete="list" aria-expanded={show} aria-controls={`${id}-list`}
          aria-activedescendant={show && active >= 0 ? optId(active) : undefined} autoComplete="off" spellCheck={false}
          placeholder="Search brands, shades or products" className="w-full bg-transparent text-ink outline-none placeholder:text-muted [&::-webkit-search-cancel-button]:hidden" />
        {q && <button type="button" aria-label="Clear search" onClick={() => { setQ(""); input.current?.focus(); }} className="-my-2 -mr-2 grid size-9 shrink-0 place-items-center rounded-full hover:bg-white"><Icon name="close" size={16} /></button>}
      </form>

      <AnimatePresence>{show && (
        <motion.div id={`${id}-list`} role="listbox" aria-label="Search suggestions" data-lenis-prevent
          initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.16 }}
          className="glass absolute inset-x-0 top-full z-50 mt-2 max-h-[min(70vh,560px)] overflow-y-auto overscroll-contain rounded-[24px] p-2 text-left text-ink">
          {s.products.length > 0 && <div role="group" aria-label="Products">
            <p className="px-3 pb-1 pt-2 text-xs font-semibold uppercase tracking-wide text-muted">Products</p>
            {s.products.map(({ product: p, shade }) => { const n = i++; return (
              <div key={p.id} {...row(n)}>
                <span className="relative size-12 shrink-0 overflow-hidden rounded-[12px] bg-white"><Image src={p.img} alt="" fill sizes="48px" className="object-contain p-1 mix-blend-multiply" /></span>
                <span className="min-w-0 grow">
                  <span className="block text-xs font-semibold text-raspberry"><Marked text={p.brand} q={typed} /></span>
                  <span className="block truncate text-[15px] text-burgundy"><Marked text={p.name} q={typed} /></span>
                  {shade && <span className="block text-xs text-muted">Shade: <Marked text={shade} q={typed} /></span>}
                </span>
                <span className="shrink-0 text-sm font-semibold tabular-nums">{money(p.price)}</span>
              </div>); })}
          </div>}
          {(s.brands.length > 0 || s.categories.length > 0) && <div role="group" aria-label="Brands and categories" className="mt-1 border-t border-line/70 pt-1">
            {s.brands.map((b) => { const n = i++; return <div key={b.name} {...row(n)}><span className="grid size-9 shrink-0 place-items-center rounded-full bg-white text-xs font-bold text-burgundy">{b.name.slice(0, 1)}</span><span className="grow">Brand · <Marked text={b.name} q={typed} /></span><span className="text-xs text-muted">{b.count} {b.count === 1 ? "item" : "items"}</span></div>; })}
            {s.categories.map((c) => { const n = i++; return <div key={c.name} {...row(n)}><span className="grid size-9 shrink-0 place-items-center rounded-full bg-white text-burgundy"><Icon name="bag" size={16} /></span><span className="grow">Category · <Marked text={c.name} q={typed} /></span><span className="text-xs text-muted">{c.count} {c.count === 1 ? "item" : "items"}</span></div>; })}
          </div>}
          <div className="mt-1 border-t border-line/70 pt-1">
            {s.total ? (() => { const n = i++; return <div {...row(n)}><span className="grid size-9 shrink-0 place-items-center rounded-full bg-burgundy text-white"><Icon name="search" size={16} /></span><span className="grow font-semibold text-burgundy">See all {s.total} {s.total === 1 ? "result" : "results"} for “{typed}”</span><Icon name="arrow" size={18} /></div>; })()
              : (() => { const n = i++; return <div {...row(n)}><span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#25d366] text-white"><Icon name="chat" size={16} /></span><span className="grow"><span className="block font-semibold text-burgundy">No matches for “{typed}”</span><span className="block text-xs text-muted">Ask us on WhatsApp — we may have it in store</span></span></div>; })()}
          </div>
        </motion.div>
      )}</AnimatePresence>
      <p className="sr-only" aria-live="polite">{show ? (s.total ? `${s.total} results` : "No results") : ""}</p>
    </div>
  );
}
