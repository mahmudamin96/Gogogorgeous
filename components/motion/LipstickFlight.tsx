"use client";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { Flip } from "gsap/Flip";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import { useRef, type ReactNode } from "react";
import { useStore } from "@/lib/store";

gsap.registerPlugin(useGSAP, Flip, ScrollTrigger);

/** Two layers drawn on the same 640 × 1600 canvas, so stacking them lines the cap up on the body at every size. */
export const LIPSTICK_BODY = "/img/lipstick-body.webp";
export const LIPSTICK_CAP = "/img/lipstick-cap.webp";
const TILT = 12; // degrees in the hero; upright in the card
const GROUND = "absolute inset-x-[4%] bottom-[-1.5%] h-[5%] rounded-[50%] bg-deep blur-[6px]";
const REST_AT = 0.6; // the card's height on screen, as a share of the viewport, when the lipstick lands
const OPEN = 0.35; // the share of the scroll spent lifting the cap, while the lipstick holds still
const layer = "absolute inset-0 h-full w-full object-contain";

/** Marks where the lipstick sits. It shows a still copy until the flight takes over (and always without motion). */
export function LipstickSlot({ at, className = "", priority }: { at: "hero" | "card"; className?: string; priority?: boolean }) {
  const hidden = "group-data-[flight=on]/flight:invisible";
  return (
    <span data-lipstick-slot={at} aria-hidden className={`pointer-events-none block aspect-[2/5] ${className}`}>
      <span className={`relative block h-full w-full ${at === "hero" ? `${hidden} rotate-12` : `${hidden} transition-transform duration-700 ease-out group-hover:-translate-y-2 group-hover:scale-110 group-data-[landed=on]/flight:visible`}`}>
        {at === "card" && <span className={`${GROUND} opacity-50`} />}
        <Image src={LIPSTICK_BODY} alt="" width={640} height={1600} priority={priority} sizes="200px" className={layer} />
        {at === "hero" && <Image src={LIPSTICK_CAP} alt="" width={640} height={1600} priority={priority} sizes="200px" className={layer} />}
      </span>
    </span>
  );
}

/**
 * One scrubbed timeline from the hero into "Shop by category":
 *  1. Opening (first 35%): the lipstick holds still on screen while its solid cap slides straight up and off the top of the screen.
 *  2. Flight (rest): the open lipstick travels, shrinks and straightens into the "Lips" card.
 * Scrolling back plays it in reverse, so the cap glides back down and closes again in the hero.
 * The cap is its own layer in the page, never faded: once it is off screen it simply scrolls away above.
 *
 * The flyer is positioned in the page, not the viewport, so before take-off and after landing it
 * scrolls natively with its section and can't drift or jitter.
 */
export default function LipstickFlight({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const flyer = useRef<HTMLDivElement>(null);
  const lid = useRef<HTMLDivElement>(null);
  const { ready } = useStore();

  useGSAP(() => {
    const wrap = root.current, el = flyer.current, capEl = lid.current;
    const from = wrap?.querySelector<HTMLElement>('[data-lipstick-slot="hero"]');
    const to = wrap?.querySelector<HTMLElement>('[data-lipstick-slot="card"]');
    if (!wrap || !el || !capEl || !from || !to) return;

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const lift = el.querySelector("[data-lift]"), shade = el.querySelector("[data-shade]"), ground = el.querySelector("[data-ground]");
      const body = el.querySelector("[data-body]"), capLift = capEl.querySelector("[data-lift]");
      const row = to.closest("ul");
      const end = { x: 0, y: 0, scale: 1 };

      /** Sits the flyer exactly on the hero slot, then asks Flip how to reach the card slot. */
      const measure = () => {
        gsap.set([el, capEl], { x: 0, y: 0, scale: 1, rotation: 0, clearProps: "width,height" });
        const base = wrap.getBoundingClientRect(), at = from.getBoundingClientRect();
        gsap.set([el, capEl], { left: at.left - base.left, top: at.top - base.top, width: from.offsetWidth, height: from.offsetHeight });
        const fit = Flip.fit(el, to, { scale: true, getVars: true }) as gsap.TweenVars | null;
        end.x = Number(fit?.x ?? 0) + (row?.scrollLeft ?? 0); end.y = Number(fit?.y ?? 0); end.scale = Number(fit?.scaleX ?? 1);
      };
      measure();
      wrap.dataset.flight = "on";

      const pageY = (n: HTMLElement) => n.getBoundingClientRect().top + window.scrollY;
      const start = () => Math.max(0, pageY(from) - window.innerHeight * 0.42);
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: wrap, start, scrub: 1, invalidateOnRefresh: true,
          end: () => Math.max(start() + window.innerHeight * 0.55, pageY(to) + to.offsetHeight / 2 - window.innerHeight * REST_AT),
        },
      });
      // While the cap opens, move down exactly as far as the page scrolls up, so the lipstick seems to hold still.
      const held = () => { const st = tl.scrollTrigger; return st ? (st.end - st.start) * OPEN : 0; };
      const fly = 1 - OPEN;

      // How far the cap must rise, from where it sits when the scroll starts, to clear the top of the screen.
      const clear = () => -(pageY(from) - start() + from.offsetHeight + 80);

      // Stage 1: open. The cap stays solid and slides straight up and out of view.
      tl.fromTo(el, { y: 0 }, { y: held, duration: OPEN }, 0)
        .fromTo(capEl, { y: 0, rotation: TILT }, { y: () => held() + clear(), rotation: TILT - 6, duration: OPEN, ease: "power2.in" }, 0)
        .fromTo(body, { scale: 1, yPercent: 0 }, { scale: 1.04, yPercent: 1.5, duration: OPEN * 0.8, ease: "power1.out" }, 0)
        // Stage 2: fly to the "Lips" card
        .to(body, { scale: 1, yPercent: 0, duration: fly * 0.35, ease: "power1.inOut" }, OPEN)
        .to(el, { y: () => end.y, duration: fly, ease: "power1.inOut" }, OPEN)
        .fromTo(el, { x: 0 }, { x: () => end.x, duration: fly, ease: "power2.inOut" }, OPEN)
        .fromTo(el, { scale: 1 }, { scale: () => end.scale, duration: fly, ease: "power2.inOut" }, OPEN)
        .fromTo(el, { rotation: TILT }, { keyframes: { rotation: [TILT, TILT + 8, 0], easeEach: "sine.inOut" }, duration: fly }, OPEN)
        .fromTo(shade, { xPercent: 12, yPercent: 7, opacity: 0.34 }, { xPercent: 0, yPercent: 0, opacity: 0, duration: fly, ease: "power1.in" }, OPEN)
        .fromTo(ground, { opacity: 0, scaleX: 0.4 }, { opacity: 0.5, scaleX: 1, duration: fly * 0.3 }, 1 - fly * 0.3)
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
        gsap.set([lift, capLift], { y: Math.sin(time * 1.1) * 9 * k, rotation: Math.sin(time * 0.7) * 1.6 * k });
        gsap.set(el.parentElement, { x: -(row?.scrollLeft ?? 0) * Math.max(0, (p - OPEN) / fly) });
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
            <div className={`relative h-full w-full transition duration-1000 ease-out ${ready ? "opacity-100" : "translate-y-10 scale-90 opacity-0"}`}>
              <Image data-shade src={LIPSTICK_BODY} alt="" width={640} height={1600} sizes="200px" className={`${layer} opacity-0 blur-[14px] brightness-0`} />
              <div data-body className="absolute inset-0 origin-bottom"><Image src={LIPSTICK_BODY} alt="" width={640} height={1600} priority sizes="200px" className={layer} /></div>
            </div>
          </div>
        </div>
        {/* The cap: same box as the lipstick, so its canvas lines up with the body until it slides away. */}
        <div ref={lid} data-cap className="invisible absolute z-[36] will-change-transform group-data-[flight=on]/flight:visible">
          <div data-lift className="h-full w-full">
            <div className={`relative h-full w-full transition-transform duration-1000 ease-out ${ready ? "" : "translate-y-10 scale-90"}`}>
              <Image src={LIPSTICK_CAP} alt="" width={640} height={1600} priority sizes="200px" className={layer} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
