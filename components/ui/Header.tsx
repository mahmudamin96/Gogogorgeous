"use client";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { useStore } from "@/lib/store";
import Icon, { type IconName } from "./Icon";
import { Magnetic } from "./Motion";

const nav: [string, string][] = [["Brands", "/#brands"], ["Makeup", "/shop?cat=Makeup"], ["Skincare", "/shop?cat=Skincare"], ["Hair care", "/shop?cat=Hair+care"], ["Lips", "/shop?cat=Lips"], ["Blush", "/shop?cat=Blush"], ["Eyes", "/shop?cat=Eyes"], ["Offers", "/#offers"], ["Virtual mirror", "/mirror"], ["Makeup bouquet & dala", "/#dala"], ["About us", "/#story"], ["Stores", "/#stores"]];
const pill: [string, string][] = [["Shop", "/shop"], ["Offers", "/#offers"], ["Virtual mirror", "/mirror"], ["Our story", "/#story"]];

function Bag({ compact }: { compact?: boolean }) {
  const { count } = useStore();
  return <Link href="/cart" aria-label={`Bag, ${count} ${count === 1 ? "item" : "items"}`} className={`relative inline-flex items-center gap-2 rounded-full bg-pink font-semibold text-burgundy transition-colors hover:bg-burgundy hover:text-white ${compact ? "px-4 py-2.5" : "px-4 py-3"}`}><Icon name="bag" size={20} /><span className="text-[15px]">Bag</span><AnimatePresence mode="popLayout">{count > 0 && <motion.span key={count} initial={{ scale: 0 }} animate={{ scale: 1 }} className="grid h-5 min-w-5 place-items-center rounded-full bg-burgundy px-1.5 text-xs text-white">{count}</motion.span>}</AnimatePresence></Link>;
}
function Search() {
  const router = useRouter(); const [q, setQ] = useState("");
  const go = (e: FormEvent) => { e.preventDefault(); router.push(`/shop?q=${encodeURIComponent(q.trim())}`); };
  return <form onSubmit={go} role="search" className="flex w-full items-center gap-3 rounded-full bg-petal px-5 py-3.5 text-burgundy focus-within:ring-2 focus-within:ring-raspberry"><Icon name="search" size={20} /><input value={q} onChange={(e) => setQ(e.target.value)} type="search" aria-label="Search products" placeholder="Search brands, shades or products" className="w-full bg-transparent text-ink outline-none placeholder:text-muted" /></form>;
}

export default function Header() {
  const path = usePathname(); const { ready, setChat } = useStore();
  const [stuck, setStuck] = useState(false); const [open, setOpen] = useState(false);
  useEffect(() => { const f = () => setStuck(scrollY > 320); f(); addEventListener("scroll", f, { passive: true }); return () => removeEventListener("scroll", f); }, []);
  useEffect(() => setOpen(false), [path]);
  const slim = path === "/checkout" || path === "/payment-failed" || path === "/mirror";
  const tabs: [string, string, IconName][] = [["Home", "/", "bag"], ["Shop", "/shop", "search"], ["Stores", "/#stores", "pin"], ["Bag", "/cart", "bag"]];
  return (
    <>
      <a href="#main" className="sr-only z-[95] rounded-full bg-burgundy px-5 py-3 text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Skip to content</a>
      <header className="relative z-30 bg-white">
        {!slim && <div className="bg-pink text-sm text-burgundy"><div className="wrap flex justify-center py-2.5 md:justify-between"><p>100% authentic, imported beauty since 2014</p><p className="hidden md:block">Visit us in Banani, Dhanmondi, Uttara and Chittagong</p></div></div>}
        <div className="wrap flex items-center justify-between gap-6 py-4">
          {!slim && <button type="button" onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open} className="grid size-11 place-items-center text-burgundy lg:hidden"><Icon name="menu" /></button>}
          <Link href="/" aria-label="Go Go Gorgeous home"><Image src="/img/logo_dark.webp" alt="Go Go Gorgeous" width={224} height={62} priority className="h-auto w-40 md:w-56" /></Link>
          {!slim && <div className="hidden w-full max-w-[540px] lg:block"><Search /></div>}
          <div className="flex items-center gap-6">{!slim && <button type="button" onClick={() => setChat(true)} className="hidden items-center gap-2 whitespace-nowrap text-[15px] font-semibold hover:text-raspberry lg:flex"><Icon name="chat" />AI beauty chat</button>}{!slim && <Link href="/#stores" className="hidden items-center gap-2 text-[15px] font-semibold hover:text-raspberry lg:flex"><Icon name="pin" />Stores</Link>}<Magnetic><Bag /></Magnetic></div>
        </div>
        {!slim && <><div className="wrap pb-4 lg:hidden"><Search /></div><nav aria-label="Main" className="hidden border-y border-line lg:block"><ul className="wrap flex justify-between gap-3 py-3.5 text-[13px] font-semibold xl:gap-4 xl:text-[15px]">{nav.map(([l, h]) => <li key={l}><Link href={h} className={`relative whitespace-nowrap after:absolute after:-bottom-1 after:left-0 after:h-0.5 after:w-full after:origin-right after:scale-x-0 after:bg-raspberry after:transition-transform after:duration-300 hover:after:origin-left hover:after:scale-x-100 ${l.startsWith("Makeup b") ? "text-raspberry" : ""}`}>{l}</Link></li>)}</ul></nav></>}
      </header>
      <AnimatePresence>{stuck && ready && !slim && (
        <motion.nav aria-label="Quick" className="glass fixed inset-x-0 top-4 z-40 mx-auto hidden w-fit items-center gap-8 rounded-full py-2 pl-6 pr-2 md:flex" initial={{ y: -90 }} animate={{ y: 0 }} exit={{ y: -90 }} transition={{ type: "spring", stiffness: 260, damping: 28 }}>
          <Link href="/" aria-label="Home"><Image src="/img/logo_dark.webp" alt="" width={132} height={37} /></Link>
          <ul className="flex gap-7 text-[15px] font-semibold">{pill.map(([l, h]) => <li key={l}><Link href={h} className="transition-colors hover:text-raspberry">{l}</Link></li>)}</ul><Bag compact />
        </motion.nav>)}</AnimatePresence>
      {!slim && <nav aria-label="Mobile" className="glass fixed inset-x-3 bottom-3 z-40 rounded-[24px] md:hidden"><ul className="flex justify-around py-2">{tabs.map(([l, h, i]) => <li key={l}><Link href={h} aria-current={path === h ? "page" : undefined} className={`flex min-w-16 flex-col items-center gap-0.5 py-1 text-[13px] font-semibold ${path === h ? "text-raspberry" : "text-ink"}`}>{l === "Home" ? <svg aria-hidden width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round"><path d="m3 11 9-8 9 8M5 10v10h14V10" /></svg> : <Icon name={i} />}{l}</Link></li>)}</ul></nav>}
      <AnimatePresence>{open && (
        <motion.div className="fixed inset-0 z-[60] overflow-y-auto bg-pink p-6 text-burgundy lg:hidden" initial={{ clipPath: "inset(0 0 100% 0)" }} animate={{ clipPath: "inset(0 0 0% 0)" }} exit={{ clipPath: "inset(0 0 100% 0)" }} transition={{ duration: 0.5, ease: [0.76, 0, 0.24, 1] }}>
          <button type="button" onClick={() => setOpen(false)} aria-label="Close menu" className="grid size-11 place-items-center rounded-full bg-white"><Icon name="close" /></button>
          <ul className="mt-6 grid gap-1">{nav.map(([l, h], i) => <motion.li key={l} initial={{ y: 24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.12 + i * 0.035 }}><Link href={h} onClick={() => setOpen(false)} className="display block py-1.5 text-[28px]">{l}</Link></motion.li>)}</ul>
        </motion.div>)}</AnimatePresence>
    </>
  );
}
