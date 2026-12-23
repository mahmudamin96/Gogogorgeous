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
const quick: Links = [["New arrivals", "/shop?sort=new"], ["Offers", "/#offers"], ["Makeup bouquet & dala", "/#dala"], ["Log in", "/login"], ["Sign up", "/signup"]];
const help: Links = [["Virtual mirror", "/mirror"], ["Find your shade", "/#true-match"], ["Our stores", "/#stores"], ["Your bag", "/cart"]];
/** Tiles cut from the SSLCommerz "We accept" banner, in the same order. */
const payments = ["Visa", "Mastercard", "American Express", "UnionPay", "Diners Club", "DBBL Nexus", "bKash", "Nagad", "Rocket", "Upay", "tap", "SureCash", "mCash", "MYCash", "Q-Cash", "FastCash", "Tap'n Pay", "City Touch", "BRAC Bank", "Bank Asia", "Bank card", "AB Bank", "MTB", "Bank card", "Bank card", "First Security Islami Bank", "Modhumoti Bank", "OK Wallet", "Dmoney", "Islamic Wallet", "iPay"];
/** Shop, FAQs and About us have pages here; the policies and licence live on the current store. */
const live = "https://gogogorgeous.com.bd";
const info: Links = [["Shop", "/shop"], ["Authenticity", `${live}/authenticity/`], ["Terms & Conditions", `${live}/terms-conditions/`], ["Privacy Policy", `${live}/privacy-policy/`], ["Shipping, Return & Refund Policy", `${live}/shipping-return-refund-policy`], ["Trade Licence", `${live}/wp-content/uploads/2024/01/9.pdf`], ["FAQs", "/#faq"], ["About us", "/#story"]];
const social: Links = [["Facebook", "https://www.facebook.com/gogogorgeous.ggg"], ["Instagram", "https://www.instagram.com/go_go_gorgeous/"], ["YouTube", YOUTUBE]];

function LinkList({ title, links }: { title: string; links: Links }) {
  return <div><h3 className="mb-4 text-lg text-pink">{title}</h3><ul className="grid gap-2.5">{links.map(([l, h]) => <li key={l}>{h.startsWith("http")
    ? <a href={h} {...(h.endsWith(".pdf") ? { target: "_blank", rel: "noreferrer" } : {})} className="transition-colors hover:text-pink">{l}{h.endsWith(".pdf") && <span className="sr-only"> (PDF, opens in a new tab)</span>}</a>
    : <Link href={h} className="transition-colors hover:text-pink">{l}</Link>}</li>)}</ul></div>;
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
      <div className="wrap pb-28 pt-16 md:pb-24 md:pt-24">
        <div className="mb-16 flex flex-col items-start justify-between gap-8 md:mb-24 lg:flex-row lg:items-end">
          <Words text={"Go on, go\u00a0gorgeous."} className="max-w-[900px] text-[clamp(52px,9vw,128px)] leading-[0.98] text-pink" />
          <Magnetic><button type="button" onClick={copy} data-cursor="Copy" className="glass-dark rounded-full px-7 py-4 text-left font-semibold text-pink transition-colors hover:bg-none hover:bg-pink hover:text-burgundy">{EMAIL}</button></Magnetic>
        </div>
        <div className="grid gap-10 lg:grid-cols-[1fr_360px] lg:gap-14">
          <div className="grid grid-cols-2 gap-8 md:grid-cols-3 xl:grid-cols-5">
            <LinkList title="Information" links={info} />
            <LinkList title="Quick links" links={quick} />
            <LinkList title="Help" links={help} />
            <div><h3 className="mb-4 text-lg text-pink">Call a store</h3><ul className="grid gap-2.5">{stores.filter((s) => s.phone).map((s) => <li key={s.name}><a href={`tel:${s.phone}`} className="hover:text-pink">{s.name}<br /><span className="tabular-nums text-blush">{s.phone}</span></a></li>)}</ul></div>
            <div><h3 className="mb-4 text-lg text-pink">Follow us</h3><ul className="flex flex-wrap gap-2">{social.map(([l, h]) => <li key={l}><a href={h} target="_blank" rel="noreferrer" className="glass-dark block rounded-full px-4 py-2 text-sm font-semibold text-pink transition-colors hover:bg-none hover:bg-pink hover:text-burgundy">{l}</a></li>)}</ul></div>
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
        <section aria-label="Payments" className="mt-12 grid gap-8 border-y border-pink/30 py-9 lg:grid-cols-[1fr_auto] lg:items-center lg:gap-0">
          <div className="lg:pr-12">
            <h3 className="mb-4 text-lg text-pink">We accept</h3>
            <ul className="grid max-w-[500px] grid-cols-8 gap-1.5 sm:gap-2.5 lg:flex lg:max-w-none lg:flex-wrap">
              {payments.map((name, i) => <li key={i}><Image src={`/img/pay/${String(i + 1).padStart(2, "0")}.webp`} alt={name} title={name === "Bank card" ? undefined : name} width={116} height={116} className="h-auto w-full rounded-[10px] lg:size-12" /></li>)}
            </ul>
          </div>
          <div className="lg:border-l lg:border-pink/30 lg:pl-12">
            <h3 className="mb-4 text-lg text-pink">Verified by</h3>
            <Image src="/img/pay/sslcommerz.webp" alt="SSLCommerz" width={541} height={96} className="h-11 w-auto md:h-12" />
            <p className="mt-3 max-w-[230px] text-sm text-blush">Card and mobile payments are processed securely by SSLCommerz.</p>
          </div>
        </section>
        <div className="mt-8 flex flex-col gap-2 text-sm md:flex-row md:items-center md:justify-between">
          <p>© Go Go Gorgeous. All rights reserved.</p>
          <p className="text-blush">Design and development by <span className="font-semibold text-pink">Mars and Co</span></p>
        </div>
      </div>
    </footer>
  );
}
