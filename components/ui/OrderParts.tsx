"use client";
import Image from "next/image";
import { byId, money } from "@/lib/data";
import type { Line } from "@/lib/store";
import Icon from "./Icon";

export const deliveryFee = (area: string) => (area === "city" ? 80 : 130);
export interface Order { number: string; name: string; phone: string; address: string; city: string; area: string; pay: string; lines: Line[] }
const KEY = "ggg-order";
/** The order lives in this browser tab only. Nothing is sent anywhere. */
export const saveOrder = (o: Order) => { try { sessionStorage.setItem(KEY, JSON.stringify(o)); } catch { /* storage unavailable */ } };
export const loadOrder = (): Order | null => { try { const v = sessionStorage.getItem(KEY); return v ? (JSON.parse(v) as Order) : null; } catch { return null; } };
export const sum = (lines: Line[]) => lines.reduce((a, l) => a + l.qty * (byId(l.id)?.price ?? 0), 0);

export function Summary({ lines, fee, title = "Your order", total = "Total" }: { lines: Line[]; fee: number; title?: string; total?: string }) {
  const sub = sum(lines);
  return (
    <section aria-label={title} className="h-fit rounded-[32px] bg-petal p-6 md:p-8">
      <h2 className="mb-5 text-2xl">{title}</h2>
      <ul className="grid gap-4">{lines.map((l) => { const p = byId(l.id); if (!p) return null; return (
        <li key={l.id + (l.shade ?? "")} className="flex items-center gap-3.5"><span className="relative size-[68px] shrink-0 rounded-[14px] bg-white"><Image src={p.img} alt="" fill sizes="68px" className="object-contain p-1" /></span><span className="min-w-0 grow"><span className="block text-[13px] font-semibold leading-snug">{p.brand} {p.name}</span><span className="text-sm text-muted">{[l.shade, l.qty > 1 ? `× ${l.qty}` : ""].filter(Boolean).join(" ")}</span></span><span className="text-[15px] font-semibold tabular-nums">{money(p.price * l.qty)}</span></li>); })}</ul>
      <dl className="mt-6 grid gap-3 border-t border-pink pt-5 tabular-nums"><div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd className="font-semibold">{money(sub)}</dd></div><div className="flex justify-between"><dt className="text-muted">Delivery</dt><dd className="font-semibold">{money(fee)}</dd></div><div className="display mt-2 flex items-baseline justify-between border-t border-pink pt-5"><dt className="text-lg">{total}</dt><dd className="text-[28px]">{money(sub + fee)}</dd></div></dl>
    </section>
  );
}
export function ParcelNote({ className = "bg-white" }: { className?: string }) {
  return <div className={`flex gap-3.5 rounded-[20px] p-5 ${className}`}><span className="text-burgundy"><Icon name="shield" /></span><p><span className="block text-[15px] font-semibold">Check your parcel at the door</span><span className="text-sm text-muted">Open it while the delivery person is with you. Damaged or wrong items must be reported before they leave.</span></p></div>;
}
