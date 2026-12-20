"use client";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { btn } from "@/components/ui/Motion";
import { deliveryFee, ParcelNote, saveOrder, Summary } from "@/components/ui/OrderParts";
import { useStore } from "@/lib/store";

const fields = { name: "", phone: "", email: "", address: "", city: "", note: "" };
type Key = keyof typeof fields;
type Errors = Partial<Record<Key | "agree", string>>;

function check(v: typeof fields, agree: boolean): Errors {
  const e: Errors = {};
  if (v.name.trim().length < 2) e.name = "Enter your full name";
  if (!/^01\d{9}$/.test(v.phone.replace(/[\s-]/g, ""))) e.phone = "Enter an 11-digit mobile number starting with 01";
  if (v.email && !/^\S+@\S+\.\S+$/.test(v.email)) e.email = "Check this email address";
  if (v.address.trim().length < 5) e.address = "Enter your house, road and area";
  if (v.city.trim().length < 2) e.city = "Enter your city or district";
  if (!agree) e.agree = "Please agree before you continue";
  return e;
}

export default function CheckoutPage() {
  const { lines, loaded, clear } = useStore();
  const router = useRouter();
  const [v, setV] = useState(fields);
  const [errors, setErrors] = useState<Errors>({});
  const [area, setArea] = useState("city");
  const [pay, setPay] = useState("Card");
  const [agree, setAgree] = useState(false);
  const [gate, setGate] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const dialog = useRef<HTMLDivElement>(null);
  useEffect(() => { if (gate) dialog.current?.focus(); }, [gate]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const found = check(v, agree);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) { form.current?.querySelector<HTMLElement>(`#${first}`)?.focus(); return; }
    setGate(true);
  };
  const finish = (ok: boolean) => {
    saveOrder({ number: `GGG-${Math.floor(10000 + Math.random() * 89999)}`, name: v.name.trim(), phone: v.phone, address: v.address, city: v.city, area, pay, lines });
    router.push(ok ? "/order-confirmed" : "/payment-failed");
    if (ok) setTimeout(clear, 600);
  };
  const field = (k: Key, label: string, extra: { placeholder?: string; type?: string; autoComplete?: string; mode?: "tel" | "email" } = {}) => (
    <div><label htmlFor={k} className="mb-1.5 block text-[13px] font-semibold">{label}</label>
      <input id={k} value={v[k]} type={extra.type ?? "text"} inputMode={extra.mode} autoComplete={extra.autoComplete} placeholder={extra.placeholder} aria-invalid={Boolean(errors[k])} aria-describedby={errors[k] ? `${k}-e` : undefined} onChange={(e) => { setV({ ...v, [k]: e.target.value }); if (errors[k]) setErrors({ ...errors, [k]: undefined }); }} className={`w-full rounded-[14px] border bg-white px-4 py-3.5 outline-none transition placeholder:text-muted focus:border-burgundy focus:ring-1 focus:ring-burgundy ${errors[k] ? "border-raspberry ring-1 ring-raspberry" : "border-muted/60"}`} />
      {errors[k] && <p id={`${k}-e`} className="mt-1.5 text-sm text-raspberry">{errors[k]}</p>}</div>
  );
  const option = (group: string, value: string, now: string, set: (x: string) => void, title: string, text: string, price?: string) => (
    <label key={value} className="block cursor-pointer"><input type="radio" name={group} checked={now === value} onChange={() => set(value)} className="peer sr-only" />
      <span className={`flex items-center gap-4 rounded-[20px] px-5 py-4 transition peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-raspberry ${now === value ? "bg-petal shadow-[inset_0_0_0_2px_#5c1233]" : "shadow-[inset_0_0_0_1.5px_#f1dce5] hover:bg-petal"}`}><span className={`grid size-[22px] shrink-0 place-items-center rounded-full border-2 bg-white ${now === value ? "border-burgundy" : "border-muted"}`}>{now === value && <motion.span layoutId={group} className="size-2.5 rounded-full bg-burgundy" />}</span><span className="grow"><span className="block text-[15px] font-semibold">{title}</span><span className="text-sm text-muted">{text}</span></span>{price && <span className="text-[17px] font-semibold">{price}</span>}</span></label>
  );
  const part = (title: string, body: ReactNode) => <fieldset className="grid gap-4"><legend className="display mb-4 text-2xl">{title}</legend>{body}</fieldset>;

  if (loaded && !lines.length && !gate) return <div className="wrap py-24 text-center"><h1 className="text-5xl">Your bag is empty</h1><p className="my-5 text-muted">Add something you love, then come back to check out.</p><Link href="/shop" className={btn("pink")}>Shop all</Link></div>;
  return (
    <div className="wrap max-w-[1280px]! pb-24 pt-10 md:pt-12">
      <div className="grid gap-10 lg:grid-cols-[1fr_440px] lg:gap-24">
        <form ref={form} onSubmit={submit} noValidate className="grid gap-11"><h1 className="text-[52px] md:text-[68px]">Checkout</h1>
          {part("Contact", <><div className="grid gap-4 sm:grid-cols-2">{field("name", "Full name", { autoComplete: "name" })}{field("phone", "Mobile number", { autoComplete: "tel", mode: "tel", placeholder: "01XXXXXXXXX" })}</div>{field("email", "Email (optional)", { type: "email", mode: "email", autoComplete: "email", placeholder: "For your order receipt" })}</>)}
          {part("Delivery address", <>{field("address", "House, road and area", { autoComplete: "street-address" })}<div className="grid gap-4 sm:grid-cols-2">{field("city", "City or district", { autoComplete: "address-level2" })}{field("note", "Note for the courier (optional)", { placeholder: "Landmark or floor" })}</div></>)}
          {part("Delivery", <>{option("area", "city", area, setArea, "Dhaka or Chittagong city", "By Pathao, 5 to 10 days", "৳ 80")}{option("area", "other", area, setArea, "Anywhere else in Bangladesh", "By Pathao, 5 to 10 days", "৳ 130")}</>)}
          {part("Payment", <>{option("pay", "Card", pay, setPay, "Card", "Visa, Mastercard, Amex or UnionPay")}{option("pay", "bKash", pay, setPay, "bKash", "Pay from your bKash account")}{option("pay", "Banking", pay, setPay, "Internet or mobile banking", "Choose your bank on the next page")}<p className="text-sm text-muted">You’ll finish paying on SSLCommerz, our secure payment partner. We never see your card details.</p></>)}
          <div><label className="flex cursor-pointer gap-3"><input id="agree" type="checkbox" checked={agree} onChange={(e) => { setAgree(e.target.checked); setErrors({ ...errors, agree: undefined }); }} className="mt-0.5 size-[22px] shrink-0 accent-burgundy" />I agree to the terms & conditions and the shipping, return & refund policy.</label>{errors.agree && <p className="mt-2 text-sm text-raspberry">{errors.agree}</p>}</div>
          <button type="submit" className={btn("pink", "w-full")}>Continue to payment</button></form>
        <aside className="grid h-fit gap-4 max-lg:order-first lg:sticky lg:top-8"><Summary lines={lines} fee={deliveryFee(area)} /><ParcelNote className="bg-petal" /></aside>
      </div>
      <AnimatePresence>{gate && (
        <motion.div className="fixed inset-0 z-[75] grid place-items-center bg-deep/50 p-5 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <motion.div ref={dialog} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="gate" onKeyDown={(e) => { if (e.key === "Escape") setGate(false); }} className="w-full max-w-md rounded-[32px] bg-white p-8 outline-none" initial={{ y: 40, scale: 0.97 }} animate={{ y: 0, scale: 1 }}><h2 id="gate" className="text-3xl">This is a preview</h2><p className="my-4 text-muted">On the live site, SSLCommerz takes over here. No payment is taken and your details stay in this browser tab. Which result would you like to see?</p><div className="grid gap-3"><button type="button" className={btn("pink")} onClick={() => finish(true)}>Payment works</button><button type="button" className={btn("outline")} onClick={() => finish(false)}>Payment fails</button><button type="button" className="py-2 font-semibold text-burgundy" onClick={() => setGate(false)}>Go back</button></div></motion.div>
        </motion.div>)}</AnimatePresence>
    </div>
  );
}
