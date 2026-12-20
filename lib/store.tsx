"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { byId, firstShade, type Product } from "./data";

export interface Line { id: string; qty: number; shade?: string }
interface Store {
  lines: Line[]; count: number; subtotal: number; loaded: boolean;
  add: (id: string, qty?: number, shade?: string) => void; setQty: (i: number, qty: number) => void; clear: () => void;
  wish: string[]; toggleWish: (id: string) => void;
  quick: Product | null; setQuick: (p: Product | null) => void;
  chat: boolean; setChat: (v: boolean) => void;
  toast: string; notify: (m: string) => void;
  ready: boolean; setReady: (v: boolean) => void;
}
const Ctx = createContext<Store | null>(null);
const read = <T,>(k: string, d: T): T => { try { return JSON.parse(localStorage.getItem(k) ?? "") as T; } catch { return d; } };

export function StoreProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<Line[]>([]);
  const [wish, setWish] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [quick, setQuick] = useState<Product | null>(null);
  const [chat, setChat] = useState(false);
  const [toast, setToast] = useState("");
  const [ready, setReady] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => { setLines(read<Line[]>("ggg-bag", []).filter((l) => byId(l.id))); setWish(read<string[]>("ggg-wish", [])); setLoaded(true); }, []);
  useEffect(() => { if (loaded) { try { localStorage.setItem("ggg-bag", JSON.stringify(lines)); localStorage.setItem("ggg-wish", JSON.stringify(wish)); } catch { /* storage unavailable */ } } }, [lines, wish, loaded]);

  const notify = useCallback((m: string) => { setToast(m); clearTimeout(timer.current); timer.current = setTimeout(() => setToast(""), 2600); }, []);
  const add = useCallback((id: string, qty = 1, shade?: string) => {
    const product = byId(id); if (!product) return;
    const s = shade ?? firstShade(product);
    setLines((l) => { const i = l.findIndex((x) => x.id === id && x.shade === s); return i < 0 ? [...l, { id, qty, shade: s }] : l.map((x, j) => (j === i ? { ...x, qty: x.qty + qty } : x)); });
    notify(`${product.brand} ${product.name.split(" ").slice(0, 3).join(" ")} is in your bag`);
  }, [notify]);
  const setQty = useCallback((i: number, qty: number) => setLines((l) => (qty < 1 ? l.filter((_, j) => j !== i) : l.map((x, j) => (j === i ? { ...x, qty } : x)))), []);
  const clear = useCallback(() => setLines([]), []);
  const toggleWish = useCallback((id: string) => setWish((w) => (w.includes(id) ? w.filter((x) => x !== id) : [...w, id])), []);

  const value = useMemo<Store>(() => ({
    lines, loaded, count: lines.reduce((a, l) => a + l.qty, 0), subtotal: lines.reduce((a, l) => a + l.qty * (byId(l.id)?.price ?? 0), 0),
    add, setQty, clear, wish, toggleWish, quick, setQuick, chat, setChat, toast, notify, ready, setReady,
  }), [lines, loaded, add, setQty, clear, wish, toggleWish, quick, chat, toast, notify, ready]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export function useStore() { const s = useContext(Ctx); if (!s) throw new Error("useStore must be used inside StoreProvider"); return s; }
