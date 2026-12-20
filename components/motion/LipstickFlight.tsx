"use client";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { Flip } from "gsap/Flip";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import { useRef, type ReactNode } from "react";
import { useStore } from "@/lib/store";

gsap.registerPlugin(useGSAP, Flip, ScrollTrigger);

export const LIPSTICK = "/img/lipstick.webp";
const TILT = 12; // degrees in the hero; upright in the card
const GROUND = "absolute inset-x-[4%] bottom-[-1.5%] h-[5%] rounded-[50%] bg-deep blur-[6px]";
const REST_AT = 0.6; // the card's height on screen, as a share of the viewport, when the lipstick lands

/** Marks where the lipstick sits. It shows a still copy until the flight takes over (and always without motion). */
export function LipstickSlot({ at, className = "", priority }: { at: "hero" | "card"; className?: string; priority?: boolean }) {
  const hidden = "group-data-[flight=on]/flight:invisible";
  return (
    <span data-lipstick-slot={at} aria-hidden className={`pointer-events-none block aspect-[2/5] ${className}`}>
      <span className={`relative block h-full w-full ${at === "hero" ? hidden : `${hidden} transition-transform duration-700 ease-out group-hover:-translate-y-2 group-hover:scale-110 group-data-[landed=on]/flight:visible`}`}>
        {at === "card" && <span className={`${GROUND} opacity-50`} />}
        <Image src={LIPSTICK} alt="" width={640} height={1600} priority={priority} sizes="200px" className={`relative h-full w-full object-contain ${at === "hero" ? "rotate-12" : ""}`} />
      </span>
    </span>
  );
}

/**
 * Carries one lipstick from the hero slot to the "Lips" card slot as the page scrolls.
 *
 * The image is positioned in the page, not the viewport, so before take-off and after landing it
 * scrolls natively with its section and can't drift or jitter. Only the journey between is scrubbed.
 */
export default function LipstickFlight({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const flyer = useRef<HTMLDivElement>(null);
  const { ready } = useStore();

  useGSAP(() => {
    const wrap = root.current, el = flyer.current;
    const from = wrap?.querySelector<HTMLElement>('[data-lipstick-slot="hero"]');
    const to = wrap?.querySelector<HTMLElement>('[data-lipstick-slot="card"]');
    if (!wrap || !el || !from || !to) return;

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const lift = el.querySelector("[data-lift]"), shade = el.querySelector("[data-shade]"), ground = el.querySelector("[data-ground]");
      const row = to.closest("ul");
      const end = { x: 0, y: 0, scale: 1 };

      /** Sits the flyer exactly on the hero slot, then asks Flip how to reach the card slot. */
      const measure = () => {
        gsap.set(el, { x: 0, y: 0, scale: 1, rotation: 0, clearProps: "width,height" });
        const base = wrap.getBoundingClientRect();
        gsap.set(el, { left: from.getBoundingClientRect().left - base.left, top: from.getBoundingClientRect().top - base.top, width: from.offsetWidth, height: from.offsetHeight });
        const fit = Flip.fit(el, to, { scale: true, getVars: true }) as gsap.TweenVars | null;
        end.x = Number(fit?.x ?? 0) + (row?.scrollLeft ?? 0); end.y = Number(fit?.y ?? 0); end.scale = Number(fit?.scaleX ?? 1);
      };
      measure();
      wrap.dataset.flight = "on";

      const pageY = (n: HTMLElement) => n.getBoundingClientRect().top + window.scrollY;
      const start = () => Math.max(0, pageY(from) - window.innerHeight * 0.42);
      const tl = gsap.timeline({
        defaults: { ease: "none", duration: 1 },
        scrollTrigger: {
          trigger: wrap, start, scrub: 1, invalidateOnRefresh: true,
          end: () => Math.max(start() + window.innerHeight * 0.35, pageY(to) + to.offsetHeight / 2 - window.innerHeight * REST_AT),
        },
      });
      tl.fromTo(el, { x: 0 }, { x: () => end.x, ease: "power2.inOut" }, 0)
        .fromTo(el, { y: 0 }, { y: () => end.y, ease: "power1.inOut" }, 0)
        .fromTo(el, { scale: 1 }, { scale: () => end.scale, ease: "power2.inOut" }, 0)
        .fromTo(el, { rotation: TILT }, { keyframes: { rotation: [TILT, TILT + 8, 0], easeEach: "sine.inOut" } }, 0)
        .fromTo(shade, { xPercent: 12, yPercent: 7, opacity: 0.34 }, { xPercent: 0, yPercent: 0, opacity: 0, ease: "power1.in" }, 0)
        .fromTo(ground, { opacity: 0, scaleX: 0.4 }, { opacity: 0.5, scaleX: 1, duration: 0.3 }, 0.7)
        .set(el, { zIndex: 5 }, 1);

      // Measure again before every refresh, so resizing and late fonts keep both ends exact.
      ScrollTrigger.addEventListener("refreshInit", measure);
      const settle = gsap.delayedCall(0.2, () => ScrollTrigger.refresh()).pause();
      const ro = new ResizeObserver(() => settle.restart(true));
      ro.observe(wrap); ro.observe(from);

      // Runs every frame: a slow float that fades out before landing, and an offset for a category row that
      // was swiped sideways on a phone. Once landed, the card's own identical image takes over, so swiping,
      // clipping and hover are native to the card.
      const frame = (time: number) => {
        const p = tl.progress(), k = (1 - p) ** 2, landed = p > 0.9999;
        if (landed !== (wrap.dataset.landed === "on")) { if (landed) wrap.dataset.landed = "on"; else delete wrap.dataset.landed; }
        if (landed) return;
        gsap.set(lift, { y: Math.sin(time * 1.1) * 9 * k, rotation: Math.sin(time * 0.7) * 1.6 * k });
        gsap.set(el.parentElement, { x: -(row?.scrollLeft ?? 0) * p });
      };
      gsap.ticker.add(frame);

      return () => {
        ScrollTrigger.removeEventListener("refreshInit", measure);
        ro.disconnect(); settle.kill(); gsap.ticker.remove(frame);
        delete wrap.dataset.flight; delete wrap.dataset.landed;
      };
    });
    return () => mm.revert();
  }, { scope: root });

  return (
    <div ref={root} className="group/flight relative overflow-x-clip">
      {children}
      <div aria-hidden className="pointer-events-none absolute left-0 top-0 z-[35]">
        <div ref={flyer} className="invisible absolute z-[35] will-change-transform group-data-[flight=on]/flight:visible group-data-[landed=on]/flight:invisible">
            <span data-ground className={`${GROUND} opacity-0`} />
            <div data-lift className="h-full w-full">
              <div className={`h-full w-full transition duration-1000 ease-out ${ready ? "opacity-100" : "translate-y-10 scale-90 opacity-0"}`}>
                <Image data-shade src={LIPSTICK} alt="" width={640} height={1600} sizes="200px" className="absolute inset-0 h-full w-full object-contain opacity-0 blur-[14px] brightness-0" />
                <Image src={LIPSTICK} alt="" width={640} height={1600} priority sizes="200px" className="relative h-full w-full object-contain" />
              </div>
            </div>
        </div>
      </div>
    </div>
  );
}
