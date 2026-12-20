"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { btn, Magnetic, Words } from "@/components/ui/Motion";
import { EMAIL, stores, YOUTUBE } from "@/lib/data";
import { gsap, prefersReduced } from "@/lib/gsap";
import { useStore } from "@/lib/store";

type Links = [string, string][];
const quick: Links = [["Shop all", "/shop"], ["New arrivals", "/shop?sort=new"], ["Offers", "/#offers"], ["Makeup bouquet & dala", "/#dala"], ["About us", "/#story"]];
const help: Links = [["Good to know", "/#faq"], ["Virtual mirror", "/mirror"], ["Find your shade", "/#true-match"], ["Our stores", "/#stores"], ["Your bag", "/cart"]];
const social: Links = [["Facebook", "https://www.facebook.com/gogogorgeous.ggg"], ["Instagram", "https://www.instagram.com/go_go_gorgeous/"], ["YouTube", YOUTUBE]];

function LinkList({ title, links }: { title: string; links: Links }) {
  return <div><h3 className="mb-4 text-lg text-pink">{title}</h3><ul className="grid gap-2.5">{links.map(([l, h]) => <li key={l}><Link href={h} className="transition-colors hover:text-pink">{l}</Link></li>)}</ul></div>;
}

export default function Footer() {
  const path = usePathname();
  const root = useRef<HTMLElement>(null);
  const { notify } = useStore();
  const [mail, setMail] = useState("");
  const hide = path === "/checkout" || path === "/payment-failed" || path === "/mirror";

  useEffect(() => {
    if (hide || prefersReduced()) return;
    const c = gsap.context(() => {
      gsap.fromTo("[data-big]", { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", ease: "none", scrollTrigger: { trigger: "[data-big]", start: "top 98%", end: "bottom 90%", scrub: 0.6 } });
    }, root);
    return () => c.revert();
  }, [hide, path]);
  if (hide) return null;

  const copy = async () => { try { await navigator.clipboard.writeText(EMAIL); notify("Email address copied"); } catch { notify(EMAIL); } };
  const join = (e: FormEvent) => { e.preventDefault(); setMail(""); notify("Preview only: sign-ups aren’t connected yet"); };

  return (
    <footer ref={root} id="contact" className="bg-deep text-white">
      <div className="wrap pb-28 pt-16 md:pb-8 md:pt-24">
        <div className="mb-16 flex flex-col items-start justify-between gap-8 md:mb-24 lg:flex-row lg:items-end">
          <Words text="Go on, go gorgeous." className="max-w-[900px] text-[clamp(52px,9vw,128px)] leading-[0.98] text-pink" />
          <Magnetic><button type="button" onClick={copy} data-cursor="Copy" className="rounded-full border-[1.5px] border-pink px-7 py-4 text-left font-semibold text-pink transition-colors hover:bg-pink hover:text-burgundy">{EMAIL}</button></Magnetic>
        </div>
        <div className="grid gap-10 lg:grid-cols-[1fr_360px] lg:gap-14">
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
            <LinkList title="Quick links" links={quick} />
            <LinkList title="Help" links={help} />
            <div><h3 className="mb-4 text-lg text-pink">Call a store</h3><ul className="grid gap-2.5">{stores.filter((s) => s.phone).map((s) => <li key={s.name}><a href={`tel:${s.phone}`} className="hover:text-pink">{s.name}<br /><span className="tabular-nums text-blush">{s.phone}</span></a></li>)}</ul></div>
            <div><h3 className="mb-4 text-lg text-pink">Follow us</h3><ul className="flex flex-wrap gap-2">{social.map(([l, h]) => <li key={l}><a href={h} target="_blank" rel="noreferrer" className="block rounded-full border-[1.5px] border-pink px-4 py-2 text-sm font-semibold text-pink transition-colors hover:bg-pink hover:text-burgundy">{l}</a></li>)}</ul></div>
          </div>
          <form onSubmit={join} className="border-pink/30 lg:border-l lg:pl-12">
            <h3 className="text-[32px] leading-tight text-pink">Join the gorgeous list</h3>
            <p className="my-4">Be first to hear about new arrivals, offers and beauty tips.</p>
            <input type="email" required value={mail} onChange={(e) => setMail(e.target.value)} aria-label="Email address" autoComplete="email" placeholder="Enter your email" className="mb-5 w-full border-b-[1.5px] border-pink bg-transparent py-3 outline-none placeholder:text-blush focus:border-white" />
            <button type="submit" className={btn("pink")}>Sign me up</button>
          </form>
        </div>
        <div className="my-12 h-px bg-pink/30" />
        <div data-big><Image src="/img/logo_pink.webp" alt="Go Go Gorgeous" width={1468} height={408} className="h-auto w-full" /></div>
        <div className="mt-10 flex flex-col justify-between gap-5 text-sm md:flex-row md:items-center">
          <p>© Go Go Gorgeous. All rights reserved.</p>
          <ul className="flex flex-wrap gap-2">{["Visa", "Mastercard", "Amex", "UnionPay", "bKash", "SSLCommerz"].map((x) => <li key={x} className="rounded-lg bg-white px-3 py-1.5 text-[13px] font-semibold text-burgundy">{x}</li>)}</ul>
        </div>
      </div>
    </footer>
  );
}
