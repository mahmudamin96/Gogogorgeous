"use client";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import Link from "next/link";
import { Fragment, type PointerEvent, type ReactNode } from "react";

const ease = [0.22, 1, 0.36, 1] as const;
const view = { once: true, margin: "0px 0px -12% 0px" } as const;

export function Words({ text, className, as = "h2", delay = 0, play }: { text: string; className?: string; as?: "h1" | "h2" | "h3" | "p"; delay?: number; play?: boolean }) {
  const Tag = motion[as];
  const trigger = play === undefined ? { whileInView: "show", viewport: view } : { animate: play ? "show" : "hide" };
  return (
    <Tag className={className} initial="hide" {...trigger} transition={{ staggerChildren: 0.055, delayChildren: delay }} aria-label={text}>
      {text.split(" ").map((w, i, all) => (
        <Fragment key={i}><span aria-hidden className="-mb-[0.16em] inline-block overflow-hidden pb-[0.16em] align-bottom">
          <motion.span className="inline-block" variants={{ hide: { y: "110%" }, show: { y: "0%" } }} transition={{ duration: 0.8, ease }}>{w}</motion.span>
        </span>{i < all.length - 1 ? " " : null}</Fragment>
      ))}
    </Tag>
  );
}
export function Rise({ children, className, delay = 0, y = 34 }: { children: ReactNode; className?: string; delay?: number; y?: number }) {
  return <motion.div className={className} initial={{ opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }} viewport={view} transition={{ duration: 0.8, ease, delay }}>{children}</motion.div>;
}
export function Magnetic({ children, className, strength = 0.28 }: { children: ReactNode; className?: string; strength?: number }) {
  const still = useReducedMotion();
  const x = useSpring(useMotionValue(0), { stiffness: 260, damping: 18 }), y = useSpring(useMotionValue(0), { stiffness: 260, damping: 18 });
  const move = (e: PointerEvent<HTMLDivElement>) => { if (still || e.pointerType !== "mouse") return; const r = e.currentTarget.getBoundingClientRect(); x.set((e.clientX - r.left - r.width / 2) * strength); y.set((e.clientY - r.top - r.height / 2) * strength); };
  return <motion.div className={`inline-block ${className ?? ""}`} style={{ x, y }} onPointerMove={move} onPointerLeave={() => { x.set(0); y.set(0); }}>{children}</motion.div>;
}

type Tone = "pink" | "dark" | "outline";
const tones: Record<Tone, string> = { pink: "liquid bg-pink text-burgundy hover:bg-[#f59fc3]", dark: "liquid bg-burgundy text-white hover:bg-deep", outline: "glass border border-burgundy/35 text-burgundy hover:bg-none hover:bg-burgundy hover:text-white" };
export const btn = (tone: Tone = "pink", extra = "") => `inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-7 text-[15px] font-semibold transition-colors duration-300 active:scale-[0.97] ${tones[tone]} ${extra}`;
export function ButtonLink({ href, tone = "pink", children, className }: { href: string; tone?: Tone; children: ReactNode; className?: string }) {
  return <Magnetic><Link href={href} className={btn(tone, className)}>{children}</Link></Magnetic>;
}
export function Heading({ title, link, href }: { title: string; link?: string; href?: string }) {
  const c = "group inline-flex shrink-0 items-center gap-2 py-2 text-[15px] font-semibold text-raspberry";
  const inner = <>{link}<span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">→</span></>;
  return (
    <div className="mb-8 flex items-end justify-between gap-6">
      <Words text={title} className="text-[28px] text-ink md:text-[38px]" />
      {link && href && (href.startsWith("http") ? <a href={href} target="_blank" rel="noreferrer" className={c}>{inner}</a> : <Link href={href} className={c}>{inner}</Link>)}
    </div>
  );
}
