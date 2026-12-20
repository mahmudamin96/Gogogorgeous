"use client";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import type { ChatEvent } from "@/app/api/chat/route";
import { byId, money, type Product } from "@/lib/data";
import { useStore } from "@/lib/store";
import Icon from "./Icon";

interface Turn { role: "user" | "assistant"; content: string; error?: boolean }
const KEY = "ggg-chat";
const PERSON = "https://wa.me/8801868580387";
const starters = ["Help me find my foundation shade", "A gift under ৳\u20092,500", "A simple skincare routine", "What’s on offer?"];

/** Splits a reply into text and product cards. A half-streamed [[id stays hidden until it closes. */
function pieces(text: string): (string | Product)[] {
  const shown = text.replace(/\[\[[^\]]*\]?$/, "").replace(/\[$/, "");
  return shown.split(/\[\[([a-z0-9-]+)\]\]/).map((p, i) => (i % 2 ? byId(p) ?? "" : p.trim())).filter(Boolean);
}

function Spark({ size = 24 }: { size?: number }) {
  return <svg aria-hidden width={size} height={size} viewBox="0 0 24 24" fill="currentColor"><path d="M10.500 3c.9 4.600 2.900 6.600 7.500 7.500-4.600.9-6.600 2.900-7.500 7.500C9.600 13.400 7.600 11.400 3 10.500 7.600 9.600 9.600 7.600 10.500 3Z" /><path d="M18.500 14.500c.4 2.100 1.400 3.100 3.500 3.500-2.100.4-3.100 1.400-3.500 3.500-.4-2.100-1.400-3.100-3.500-3.500 2.100-.4 3.100-1.400 3.500-3.500Z" /></svg>;
}

function MiniCard({ p, onGo }: { p: Product; onGo: () => void }) {
  const { add } = useStore();
  return (
    <div className="flex items-center gap-3 rounded-[20px] bg-white p-2.5 shadow-[inset_0_0_0_1.5px_#f1dce5]">
      <Link href={`/product/${p.id}`} onClick={onGo} className="flex min-w-0 grow items-center gap-3">
        <span className="relative size-16 shrink-0 rounded-[14px] bg-petal"><Image src={p.img} alt="" fill sizes="64px" className="object-contain p-1 mix-blend-multiply" /></span>
        <span className="min-w-0"><span className="block text-xs font-semibold text-raspberry">{p.brand}</span><span className="line-clamp-2 text-sm leading-snug">{p.name}</span><span className="text-sm font-semibold tabular-nums">{money(p.price)}</span></span>
      </Link>
      <button type="button" onClick={() => add(p.id)} aria-label={`Add ${p.brand} ${p.name} to bag`} className="grid size-11 shrink-0 place-items-center rounded-full bg-pink text-burgundy transition hover:bg-burgundy hover:text-white active:scale-90"><Icon name="plus" size={20} /></button>
    </div>
  );
}

export default function BeautyChat() {
  const path = usePathname();
  const { chat, setChat, ready } = useStore();
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState(false);
  const log = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const request = useRef<AbortController | null>(null);

  useEffect(() => { try { setTurns(JSON.parse(sessionStorage.getItem(KEY) ?? "[]") as Turn[]); } catch { /* nothing saved */ } }, []);
  useEffect(() => { if (!busy) try { sessionStorage.setItem(KEY, JSON.stringify(turns)); } catch { /* storage unavailable */ } }, [turns, busy]);
  useEffect(() => { log.current?.scrollTo({ top: log.current.scrollHeight }); }, [turns, chat]);
  useEffect(() => { if (chat && window.matchMedia("(pointer: fine)").matches) field.current?.focus(); }, [chat]);
  useEffect(() => () => request.current?.abort(), []);

  const close = useCallback(() => { setChat(false); requestAnimationFrame(() => opener.current?.focus()); }, [setChat]);
  const leave = () => { if (window.matchMedia("(max-width: 767px)").matches) setChat(false); };

  const ask = async (text: string) => {
    const content = text.trim();
    if (!content || busy) return;
    const history: Turn[] = [...turns.filter((t) => !t.error && t.content), { role: "user", content }];
    setTurns([...history, { role: "assistant", content: "" }]);
    setDraft(""); setBusy(true);
    const patch = (f: (t: Turn) => Turn) => setTurns((all) => all.map((t, i) => (i === all.length - 1 ? f(t) : t)));
    const control = new AbortController();
    request.current = control;
    try {
      const res = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: history.map(({ role, content: c }) => ({ role, content: c })) }), signal: control.signal });
      if (!res.ok || !res.body) { const e = (await res.json().catch(() => null)) as { error?: string } | null; throw new Error(e?.error ?? ""); }
      const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
      let rest = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        const lines = (rest + value).split("\n");
        rest = lines.pop() ?? "";
        for (const l of lines) {
          if (!l) continue;
          const e = JSON.parse(l) as ChatEvent;
          if (e.type === "mode") setPreview(e.mode === "preview");
          if (e.type === "text") patch((t) => ({ ...t, content: t.content + e.text }));
          if (e.type === "error") patch(() => ({ role: "assistant", content: e.text, error: true }));
        }
      }
    } catch (e) {
      if (control.signal.aborted) patch((t) => (t.content ? t : { ...t, content: "Stopped.", error: true }));
      else patch(() => ({ role: "assistant", content: (e instanceof Error && e.message && !/fetch|network/i.test(e.message) && e.message) || "I couldn't connect just now. Please try again.", error: true }));
    } finally { request.current = null; setBusy(false); }
  };
  const submit = (e: FormEvent) => { e.preventDefault(); void ask(draft); };
  const keys = (e: KeyboardEvent<HTMLTextAreaElement>) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); void ask(draft); } };
  const last = turns.at(-1);

  if (path === "/checkout" || path === "/mirror") return null;
  return (
    <>
      {ready && !chat && (
        <motion.button ref={opener} type="button" onClick={() => setChat(true)} aria-haspopup="dialog" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.5 }} className="fixed bottom-[104px] right-4 z-40 flex items-center gap-2.5 rounded-full bg-burgundy p-4 text-[15px] font-semibold text-white shadow-[0_14px_34px_-10px_rgb(63_11_35/0.6)] transition-colors hover:bg-deep md:bottom-7 md:right-7 md:pl-5 md:pr-6">
          <span className="text-pink"><Spark /></span><span className="max-md:sr-only">Ask AI beauty chat</span>
        </motion.button>
      )}
      <AnimatePresence>
        {chat && (
          <motion.section role="dialog" aria-label="AI beauty chat" data-lenis-prevent onKeyDown={(e) => { if (e.key === "Escape") close(); }} initial={{ opacity: 0, y: 40, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 30, scale: 0.98 }} transition={{ type: "spring", stiffness: 320, damping: 30 }}
            className="fixed inset-x-0 bottom-0 z-[65] flex h-[min(88dvh,760px)] origin-bottom-right flex-col overflow-hidden rounded-t-[32px] bg-petal shadow-[0_30px_80px_-20px_rgb(63_11_35/0.55)] md:inset-x-auto md:bottom-7 md:right-7 md:h-[min(680px,calc(100dvh-56px))] md:w-[420px] md:rounded-[32px]">
            <header className="flex items-center gap-3 bg-pink px-5 py-4 text-burgundy">
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-burgundy text-pink"><Spark size={22} /></span>
              <div className="min-w-0 grow"><h2 className="text-lg leading-tight">AI beauty chat</h2><p className="text-[13px] leading-snug text-ink">{preview ? "Preview mode, AI not connected" : "Shades, routines, gifts and more"}</p></div>
              {turns.length > 0 && !busy && <button type="button" onClick={() => { setTurns([]); field.current?.focus(); }} className="shrink-0 whitespace-nowrap rounded-full px-1 py-2.5 text-[13px] font-semibold underline underline-offset-4">Start over</button>}
              <button type="button" onClick={close} aria-label="Close chat" className="grid size-11 shrink-0 place-items-center rounded-full bg-white"><Icon name="close" /></button>
            </header>

            <div ref={log} role="log" aria-live="polite" aria-busy={busy} className="grow space-y-4 overflow-y-auto overscroll-contain px-4 py-5">
              <p className="max-w-[86%] rounded-[20px] rounded-tl-md bg-white px-4 py-3 leading-relaxed">Hi, I’m the Go Go Gorgeous AI assistant. Tell me what you need, in English or বাংলা, and I’ll find it.</p>
              {!turns.length && <ul className="flex flex-wrap gap-2">{starters.map((s) => <li key={s}><button type="button" onClick={() => void ask(s)} className="rounded-full border-[1.5px] border-burgundy px-4 py-2.5 text-left text-sm font-semibold text-burgundy transition-colors hover:bg-burgundy hover:text-white">{s}</button></li>)}</ul>}
              {turns.map((t, i) => t.role === "user" ? (
                <p key={i} className="ml-auto w-fit max-w-[86%] whitespace-pre-wrap break-words rounded-[20px] rounded-br-md bg-burgundy px-4 py-3 leading-relaxed text-white">{t.content}</p>
              ) : (
                <div key={i} className="max-w-[92%] space-y-2.5">
                  {pieces(t.content).map((p, j) => typeof p === "string"
                    ? <p key={j} className={`w-fit whitespace-pre-wrap break-words rounded-[20px] rounded-tl-md px-4 py-3 leading-relaxed ${t.error ? "bg-blush" : "bg-white"}`}>{p}</p>
                    : <motion.div key={j} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}><MiniCard p={p} onGo={leave} /></motion.div>)}
                  {busy && i === turns.length - 1 && !t.content && <p className="flex w-fit gap-1.5 rounded-[20px] rounded-tl-md bg-white px-4 py-4" aria-label="Thinking">{[0, 1, 2].map((d) => <motion.span key={d} className="size-2 rounded-full bg-raspberry" animate={{ opacity: [0.25, 1, 0.25] }} transition={{ duration: 1, repeat: Infinity, delay: d * 0.16 }} />)}</p>}
                </div>
              ))}
              {last?.error && !busy && <button type="button" className="text-sm font-semibold text-raspberry underline underline-offset-4" onClick={() => { const q = turns.at(-2)?.content; if (q) { setTurns(turns.slice(0, -2)); setDraft(q); field.current?.focus(); } }}>Edit and try again</button>}
            </div>

            <form onSubmit={submit} className="bg-white px-4 pb-[max(14px,env(safe-area-inset-bottom))] pt-3.5">
              <div className="flex items-end gap-2 rounded-[26px] bg-petal p-1.5 pl-4 focus-within:ring-2 focus-within:ring-raspberry">
                <textarea ref={field} value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={keys} rows={1} maxLength={800} aria-label="Your message" placeholder="Ask about a shade, product or gift" className="max-h-28 min-h-11 grow resize-none bg-transparent py-2.5 outline-none [field-sizing:content] placeholder:text-muted focus-visible:outline-none" />
                {busy
                  ? <button type="button" onClick={() => request.current?.abort()} aria-label="Stop reply" className="grid size-11 shrink-0 place-items-center rounded-full bg-burgundy"><span className="size-3.5 rounded-[3px] bg-white" /></button>
                  : <button type="submit" disabled={!draft.trim()} aria-label="Send" className="grid size-11 shrink-0 -rotate-90 place-items-center rounded-full bg-burgundy text-white transition active:scale-90 disabled:bg-blush disabled:text-burgundy/50"><Icon name="arrow" size={20} /></button>}
              </div>
              <p className="mt-2.5 text-center text-[13px] text-muted">AI can make mistakes. <a href={PERSON} target="_blank" rel="noreferrer" className="font-semibold text-raspberry underline underline-offset-2">Talk to a person</a></p>
            </form>
          </motion.section>
        )}
      </AnimatePresence>
    </>
  );
}
