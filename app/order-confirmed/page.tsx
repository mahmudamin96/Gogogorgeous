"use client";
import { motion } from "framer-motion";
import Link from "next/link";
import { useEffect, useState } from "react";
import Icon from "@/components/ui/Icon";
import { btn } from "@/components/ui/Motion";
import { deliveryFee, loadOrder, ParcelNote, Summary, type Order } from "@/components/ui/OrderParts";

const steps = [["Confirmed", "We have your order"], ["Packed", "We’re getting it ready"], ["With Pathao", "On its way to you"], ["Delivered", "Check it at the door"]] as const;

export default function ConfirmedPage() {
  const [order, setOrder] = useState<Order | null>();
  useEffect(() => setOrder(loadOrder()), []);
  if (order === undefined) return <div className="min-h-[80vh]" />;
  if (!order) return <div className="wrap py-28 text-center"><h1 className="text-5xl">No recent order</h1><p className="my-5 text-muted">Orders you place in this preview appear here.</p><Link href="/shop" className={btn("pink")}>Shop all</Link></div>;
  return (
    <div className="wrap pb-24 pt-6">
      <section className="rounded-[32px] bg-pink p-7 text-burgundy md:p-14">
        <div className="flex flex-col gap-5 md:flex-row md:gap-8"><motion.span initial={{ scale: 0, rotate: -60 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 200, damping: 14, delay: 0.2 }} className="grid size-[72px] shrink-0 place-items-center rounded-full bg-burgundy text-pink"><Icon name="check" size={36} /></motion.span><div><h1 className="text-[46px] md:text-[68px]">Thank you, {order.name.split(" ")[0]}</h1><p className="mt-2 text-lg text-ink">Order {order.number} is confirmed. Expect it in 5 to 10 days.</p></div></div>
        <ol className="mt-12 grid gap-5 md:grid-cols-4 md:gap-6">{steps.map(([t, d], i) => <li key={t}><span className="block h-1.5 overflow-hidden rounded-full bg-burgundy/20">{i === 0 && <motion.span className="block h-full origin-left bg-burgundy" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 1, delay: 0.5 }} />}</span><p className="display mt-3 text-lg">{t}</p><p className="text-sm text-ink">{d}</p></li>)}</ol>
      </section>
      <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_440px] lg:gap-20">
        <div className="grid h-fit gap-9"><div className="grid gap-8 sm:grid-cols-2"><div><h2 className="mb-2 text-lg">Delivering to</h2><p className="leading-relaxed text-muted">{order.name}<br />{order.address}<br />{order.city}<br />{order.phone}</p></div><div><h2 className="mb-2 text-lg">Payment</h2><p className="text-muted">{order.pay}, through SSLCommerz</p></div></div><ParcelNote className="bg-blush" /><div className="flex flex-wrap gap-3"><Link href="/shop" className={btn("pink")}>Keep shopping</Link><Link href="/#stores" className={btn("outline")}>Contact a store</Link></div></div>
        <Summary lines={order.lines} fee={deliveryFee(order.area)} />
      </div>
    </div>
  );
}
