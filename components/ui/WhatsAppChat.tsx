"use client";
import { AnimatePresence, motion } from "framer-motion";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { brandBySlug } from "@/lib/brands";
import { byId, WHATSAPP } from "@/lib/data";
import { useStore } from "@/lib/store";
import Icon from "./Icon";

const number = WHATSAPP.replace(/\D/g, "");
const link = (text: string) => `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
const onProduct = ["Is this in stock?", "Which shade would suit me?", "How soon can it be delivered?"];
const onBrand = ["What do you have in stock?", "Can you order it for me?", "Which store has it?"];
const starters = ["Help me find my foundation shade", "Is a product in stock?", "I’d like a wedding dala or makeup bouquet", "Where is my order?"];

export function WhatsAppLogo({ size = 24 }: { size?: number }) {
  return (
    <svg aria-hidden width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
    </svg>
  );
}

/** A floating WhatsApp button with a small card of ready-made messages. Chats open in WhatsApp itself. */
export default function WhatsAppChat() {
  const path = usePathname();
  const { chat: open, setChat: setOpen } = useStore();
  const opener = useRef<HTMLButtonElement>(null), card = useRef<HTMLDivElement>(null);
  useEffect(() => { if (open) card.current?.focus(); }, [open]);
  if (path === "/checkout") return null;
  // On the mirror the button sits above the try-on tray on desktop; on smaller screens the mirror shows its own, riding on the controls sheet.
  const mirror = path === "/mirror";

  // On a product page, start the message with that product so the team knows what you mean.
  const product = path.startsWith("/product/") ? byId(decodeURIComponent(path.split("/")[2] ?? "")) : undefined;
  const brand = path.startsWith("/brands/") ? brandBySlug(path.split("/")[2] ?? "") : undefined;
  const hello = product ? `Hi Go Go Gorgeous! I’m interested in the ${product.brand} ${product.name}.` : brand ? `Hi Go Go Gorgeous! I’m looking for something from ${brand.name}.` : "Hi Go Go Gorgeous! ";
  const close = () => { setOpen(false); (opener.current ?? [...document.querySelectorAll<HTMLElement>("[data-whatsapp]")].find((b) => b.offsetWidth > 0))?.focus(); };

  return (
    <>
      <motion.button ref={opener} data-whatsapp type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-haspopup="dialog" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.5 }}
        className={`liquid fixed bottom-[104px] right-4 z-40 flex items-center gap-2.5 rounded-full bg-[#0b6b5a] p-1.5 text-[15px] font-semibold text-white transition-transform hover:scale-[1.03] md:bottom-7 md:right-7 md:pr-5 ${mirror ? "max-lg:hidden lg:bottom-[116px]" : ""}`}>
        <span className="grid size-11 place-items-center rounded-full bg-[#25d366] text-white"><WhatsAppLogo /></span><span className="max-md:sr-only">Chat on WhatsApp</span>
      </motion.button>

      <AnimatePresence>{open && (
        <motion.div ref={card} tabIndex={-1} role="dialog" aria-label="Chat with us on WhatsApp" onKeyDown={(e) => { if (e.key === "Escape") close(); }}
          initial={{ opacity: 0, y: 24, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 16, scale: 0.97 }} transition={{ type: "spring", stiffness: 340, damping: 30 }}
          className={`glass fixed inset-x-3 bottom-[172px] z-[65] origin-bottom-right overflow-hidden rounded-[28px] outline-none md:inset-x-auto md:bottom-[100px] md:right-7 md:w-[380px] ${mirror ? "lg:bottom-[188px] max-lg:top-[88px] max-lg:bottom-auto" : ""}`}>
          <header className="flex items-center gap-3 bg-[#0b6b5a] px-5 py-4 text-white">
            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-[#25d366]"><WhatsAppLogo /></span>
            <div className="min-w-0 grow"><h2 className="text-lg leading-tight">Go Go Gorgeous</h2><p className="text-[13px] text-white/85">The team typically replies in a few minutes.</p></div>
            <button type="button" onClick={close} aria-label="Close" className="grid size-11 shrink-0 place-items-center rounded-full bg-white/15 hover:bg-white/25"><Icon name="close" /></button>
          </header>
          <div className="space-y-3 p-4">
            <p className="w-fit max-w-[90%] rounded-[18px] rounded-tl-md bg-white px-4 py-3 leading-relaxed shadow-sm">Hi there! Ask us about shades, stock, delivery or gifts. Pick a topic or just say hello.</p>
            <ul className="flex flex-wrap gap-2">{(product ? onProduct : brand ? onBrand : starters).map((s) => (
              <li key={s}><a href={link(`${hello}${product || brand ? " " : ""}${s}`)} target="_blank" rel="noreferrer" onClick={() => setOpen(false)} className="block rounded-full border border-[#0b6b5a]/35 bg-white/70 px-3.5 py-2 text-sm font-semibold text-[#0b5447] transition-colors hover:bg-[#0b6b5a] hover:text-white">{s}</a></li>
            ))}</ul>
            <a href={link(hello)} target="_blank" rel="noreferrer" onClick={() => setOpen(false)} className="liquid flex min-h-12 w-full items-center justify-center gap-2.5 rounded-full bg-[#0b6b5a] font-semibold text-white transition-colors hover:bg-[#08594a]"><WhatsAppLogo size={20} />Start chat on WhatsApp</a>
            <p className="text-center text-[13px] text-muted">Opens WhatsApp. Or call us on <a href={`tel:+${number}`} className="font-semibold text-raspberry underline-offset-2 hover:underline">{WHATSAPP}</a></p>
          </div>
        </motion.div>
      )}</AnimatePresence>
    </>
  );
}
