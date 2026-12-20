"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { btn } from "@/components/ui/Motion";
import { deliveryFee, loadOrder, Summary, type Order } from "@/components/ui/OrderParts";

const reasons = ["The card number, expiry date or OTP was entered incorrectly", "There wasn’t enough balance, or a bank limit was reached", "The payment page closed or timed out"];

export default function FailedPage() {
  const [order, setOrder] = useState<Order | null>(null);
  useEffect(() => setOrder(loadOrder()), []);
  return (
    <div className="wrap max-w-[1280px]! pb-24 pt-12">
      <div className="grid gap-12 lg:grid-cols-[1fr_440px] lg:gap-24">
        <div><span aria-hidden className="display grid size-[72px] place-items-center rounded-full bg-raspberry text-4xl text-white">!</span><h1 className="mt-6 text-[46px] md:text-[68px]">Your payment didn’t go through</h1><p className="mt-5 text-lg text-muted">Your order hasn’t been placed yet. Your bag is saved, so you can try again now.</p>
          <div className="mt-8 flex flex-wrap gap-3"><Link href="/checkout" className={btn("pink")}>Try payment again</Link><Link href="/cart" className={btn("outline")}>Back to bag</Link></div>
          <h2 className="mb-3 mt-12 text-lg">Common reasons</h2><ul className="grid list-disc gap-2 pl-5 text-muted marker:text-raspberry">{reasons.map((r) => <li key={r}>{r}</li>)}</ul>
          <div className="mt-9 rounded-[20px] border-[1.5px] border-line p-5"><p className="font-semibold">Was money taken from your account?</p><p className="mt-1 text-muted">Don’t pay again yet. <Link href="/#stores" className="font-semibold text-raspberry underline underline-offset-4">Contact a store</Link> and we’ll check the payment.</p></div></div>
        {order && <Summary lines={order.lines} fee={deliveryFee(order.area)} />}
      </div>
    </div>
  );
}
