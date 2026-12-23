"use client";
import { motion } from "framer-motion";
import Image from "next/image";
import { useEffect, useRef } from "react";
import { LipstickSlot } from "@/components/motion/LipstickFlight";
import HeroCanvas from "@/components/three/HeroCanvas";
import { ButtonLink, Words } from "@/components/ui/Motion";
import { gsap, prefersReduced } from "@/lib/gsap";
import { useStore } from "@/lib/store";

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const { ready } = useStore();
  useEffect(() => {
    if (prefersReduced()) return;
    const c = gsap.context(() => {
      gsap.fromTo("[data-photo]", { yPercent: 0, scale: 1.04 }, { yPercent: 9, scale: 1.12, ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true } });
    }, root);
    return () => c.revert();
  }, []);
  const show = { opacity: ready ? 1 : 0, y: ready ? 0 : 24 };
  return (
    <section ref={root} className="wrap pt-5 md:pt-6">
      <div className="relative isolate flex flex-col overflow-hidden rounded-[32px] bg-pink md:block md:h-[clamp(540px,74vh,680px)]">
        <div className="relative h-[300px] overflow-hidden max-md:[mask-image:linear-gradient(to_top,transparent,#000_28%)] md:absolute md:inset-y-0 md:right-0 md:h-auto md:w-[66%] md:[mask-image:linear-gradient(to_right,transparent,#000_34%)]">
          <div data-photo className="absolute inset-0">
            <Image src="/img/hero.webp" alt="Foundation, a compact, lipstick and cream on a glossy pink table" fill priority sizes="(max-width: 768px) 100vw, 66vw" className="object-cover object-[50%_68%]" />
          </div>
        </div>
        <div className="relative z-10 flex flex-col justify-between gap-9 p-6 pb-8 md:h-full md:max-w-[470px] md:p-12 lg:p-14">
          <div>
            <Words as="h1" play={ready} delay={0.15} text="Beauty without compromise" className="max-w-[5.8em] text-[46px] text-burgundy md:text-[58px] lg:text-[68px]" />
            <motion.p className="mt-5 max-w-[400px] text-base leading-relaxed md:text-lg" initial={false} animate={show} transition={{ duration: 0.8, delay: ready ? 0.55 : 0 }}>
              From drugstore favourites to luxury brands. Every product is genuine and imported, with nothing we wouldn’t use ourselves.
            </motion.p>
          </div>
          <motion.div className="flex flex-wrap items-center gap-x-6 gap-y-3" initial={false} animate={show} transition={{ duration: 0.8, delay: ready ? 0.7 : 0 }}>
            <ButtonLink href="/shop?sort=new" tone="dark">Shop new arrivals</ButtonLink>
            <a href="#true-match" className="py-2 font-semibold text-burgundy underline-offset-4 hover:underline">Find your shade</a>
          </motion.div>
        </div>
        <HeroCanvas />
        <LipstickSlot at="hero" priority className="absolute right-5 top-[196px] z-10 w-[76px] md:left-[60%] md:right-auto md:top-[7%] md:w-[96px] lg:left-[53%] lg:top-[6%] lg:w-[104px] xl:left-[40%] xl:top-[16%] xl:w-[clamp(140px,11vw,168px)]" />
        <motion.div aria-hidden className="absolute bottom-6 right-8 z-10 hidden items-center gap-3 text-sm font-semibold text-burgundy md:flex" initial={false} animate={{ opacity: ready ? 1 : 0 }} transition={{ delay: 1 }}>
          Scroll
          <span className="relative block h-10 w-0.5 overflow-hidden rounded bg-burgundy/20">
            <motion.span className="absolute inset-x-0 top-0 h-4 rounded bg-burgundy" animate={{ y: [-16, 40] }} transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }} />
          </span>
        </motion.div>
      </div>
    </section>
  );
}
