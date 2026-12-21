"use client";
import { motion } from "framer-motion";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { byId } from "@/lib/data";
import type { Tone } from "@/lib/mirror/color";
import { areaOf, areas, defaultAmount, productsFor, type Area, type Look, type Pick } from "@/lib/mirror/looks";
import { useStore } from "@/lib/store";
import { WhatsAppLogo } from "@/components/ui/WhatsAppChat";
import LookTray from "./LookTray";
import MirrorView from "./MirrorView";
import ShadeControls from "./ShadeControls";
import ToneFinder from "./ToneFinder";
import { useMirror } from "./useMirror";

/** Opens with the product the shopper came from, or with a soft lip and blush. */
function firstLook(id: string | null, shadeName: string | null): { area: Area; look: Look } {
  const area = id ? areaOf(id) : undefined, product = id ? byId(id) : undefined;
  if (area && product?.shades) return { area, look: { [area]: { product, shade: product.shades.find((s) => s.name === shadeName) ?? product.shades[0]!, amount: defaultAmount(area) } } };
  const lip = productsFor("Lips")[0]!, blush = productsFor("Blush")[0]!;
  return { area: "Lips", look: { Lips: { product: lip, shade: lip.shades![0]!, amount: defaultAmount("Lips") }, Blush: { product: blush, shade: blush.shades![0]!, amount: defaultAmount("Blush") } } };
}

export default function BeautyMirror() {
  const params = useSearchParams();
  const { add, notify, setChat } = useStore();
  const [start] = useState(() => firstLook(params.get("product"), params.get("shade")));
  const [area, setArea] = useState<Area>(start.area);
  const [look, setLook] = useState<Look>(start.look);
  const [chosen, setChosen] = useState<Partial<Record<Area, string>>>({ [start.area]: start.look[start.area]!.product.id });
  const [split, setSplit] = useState<number | null>(0.5);
  const [tone, setTone] = useState<Tone | null>(null);
  const [scanning, setScanning] = useState(false);
  const [problem, setProblem] = useState("");
  const [tall, setTall] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const panned = useRef(false); // a drag also ends in a click, which must not toggle the sheet back
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const mirror = useMirror(canvas, look, split);
  useEffect(() => () => clearTimeout(timer.current), []);

  const apply = useCallback((a: Area, next: Look[Area]) => setLook((l) => ({ ...l, [a]: next })), []);
  const tryOn = (picks: Pick[]) => {
    setLook((l) => ({ ...l, ...Object.fromEntries(picks.map((p) => [p.area, { product: p.product, shade: p.shade, amount: l[p.area]?.amount ?? defaultAmount(p.area) }])) }));
    setChosen((c) => ({ ...c, ...Object.fromEntries(picks.map((p) => [p.area, p.product.id])) }));
    if (picks.length === 1) setArea(picks[0]!.area);
  };
  const analyze = () => {
    setProblem(""); setScanning(true); setTall(false);
    timer.current = setTimeout(() => {
      const found = mirror.sample();
      setScanning(false);
      if (found) { setTone(found); setTall(true); } else setProblem("We couldn’t read your skin clearly. Face the light, or choose your tone yourself.");
    }, 1300);
  };
  const source = (s: Parameters<typeof mirror.choose>[0]) => { setTone(null); setProblem(""); mirror.choose(s); };
  const addLook = () => {
    const items = areas.flatMap(({ name }) => (look[name] ? [look[name]] : []));
    items.forEach((i) => add(i.product.id, 1, i.shade.name));
    notify(`${items.length} ${items.length === 1 ? "product" : "products"} from your look ${items.length === 1 ? "is" : "are"} in your bag`);
  };

  return (
    <div className="max-lg:flex max-lg:h-[calc(100svh-79px)] md:max-lg:h-[calc(100svh-95px)] max-lg:flex-col max-lg:overflow-hidden lg:mx-auto lg:w-full lg:max-w-[1440px] lg:px-10 lg:pb-32 lg:pt-4 xl:px-14">
      <div className="max-lg:contents lg:grid lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:gap-10 xl:gap-14">
        <div className="max-lg:min-h-0 max-lg:flex-1 lg:sticky lg:top-6 lg:h-[clamp(420px,calc(100svh-320px),820px)]">
          <MirrorView canvas={canvas} source={mirror.source} live={mirror.live} status={mirror.status} notice={mirror.notice} scanning={scanning} small={tall} split={split} onSplit={setSplit} onSource={source} onNotice={mirror.setNotice} />
        </div>
        <div className={`relative z-20 flex flex-col bg-white max-lg:-mt-7 max-lg:rounded-t-[32px] max-lg:shadow-[0_-14px_40px_-18px_rgb(63_11_35/0.35)] max-lg:transition-[height] max-lg:duration-500 max-lg:ease-[cubic-bezier(0.22,1,0.36,1)] ${tall ? "max-lg:h-[66%]" : "max-lg:h-[50%] max-lg:[@media(max-height:740px)]:h-[40%]"}`}>
          <button type="button" data-whatsapp onClick={() => setChat(true)} aria-label="Chat on WhatsApp" className="liquid absolute -top-[68px] right-3 grid size-14 place-items-center rounded-full bg-[#25d366] text-white lg:hidden"><WhatsAppLogo size={28} /></button>
          <motion.button type="button" onPanEnd={(_, i) => { if (Math.abs(i.offset.y) > 20) { panned.current = true; setTall(i.offset.y < 0); } }} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setTall(!tall); } }} onPointerDown={() => { panned.current = false; }} onClick={(e) => { if (e.detail && !panned.current) setTall(!tall); }} aria-expanded={tall} aria-label={tall ? "Make the mirror bigger" : "Show more controls"} className="grid h-7 w-full shrink-0 touch-none place-items-center lg:hidden"><span className="h-1.5 w-12 rounded-full bg-pink" /></motion.button>
          <div className="noscroll grid grid-cols-1 content-start gap-8 max-lg:min-h-0 max-lg:flex-1 max-lg:overflow-y-auto max-lg:overscroll-contain max-lg:px-5 max-lg:pb-28 max-lg:pt-1 lg:gap-9">
            <div className="max-lg:sr-only"><h1 className="text-[44px] leading-[1.05] xl:text-[54px]">Your beauty mirror</h1><p className="mt-3 max-w-md text-muted">Try any shade on a live camera, a selfie or a demo face, then find the ones that suit you.</p></div>
            <ShadeControls area={area} onArea={setArea} look={look} productId={chosen[area] ?? ""} onProduct={(id) => setChosen((c) => ({ ...c, [area]: id }))} onApply={apply} />
            <ToneFinder tone={tone} onTone={(t) => { setTone(t); setProblem(""); }} onAnalyze={analyze} busy={scanning} canAnalyze={mirror.status === "ready"} problem={problem} look={look} onTry={tryOn} />
          </div>
        </div>
      </div>
      <div className="fixed inset-x-3 bottom-3 z-40 lg:inset-x-0 lg:bottom-5"><div className="mx-auto max-w-[1100px] lg:px-6"><LookTray look={look} onPick={setArea} onAdd={addLook} /></div></div>
    </div>
  );
}
