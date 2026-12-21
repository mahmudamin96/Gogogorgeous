"use client";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useState, type FormEvent, type ReactNode } from "react";
import Icon from "@/components/ui/Icon";
import { btn } from "@/components/ui/Motion";
import { useStore } from "@/lib/store";

type Mode = "login" | "signup";
type Errors = Partial<Record<string, string>>;
const email = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
/** Bangladeshi mobile numbers: 01 then 9 digits, with or without +880. */
const phone = (v: string) => /^(?:\+?880|0)1[3-9]\d{8}$/.test(v.replace(/[\s-]/g, ""));

const perks = ["Track your orders in one place", "Save your wishlist across devices", "Check out faster next time"];

export default function AuthForm({ mode }: { mode: Mode }) {
  const { notify } = useStore();
  const signup = mode === "signup";
  const [v, setV] = useState({ name: "", id: "", phone: "", email: "", password: "" });
  const [show, setShow] = useState(false);
  const [agree, setAgree] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState(false);

  const check = (): Errors => {
    const e: Errors = {};
    if (signup) {
      if (v.name.trim().length < 2) e.name = "Please enter your name.";
      if (!phone(v.phone)) e.phone = "Enter a Bangladeshi mobile number, like 01712 345678.";
      if (!email.test(v.email.trim())) e.email = "Enter a valid email address.";
      if (v.password.length < 8) e.password = "Use at least 8 characters.";
      if (!agree) e.agree = "Please agree to the terms to create an account.";
    } else {
      if (!email.test(v.id.trim()) && !phone(v.id)) e.id = "Enter your email address or mobile number.";
      if (!v.password) e.password = "Enter your password.";
    }
    return e;
  };
  const submit = (ev: FormEvent) => {
    ev.preventDefault();
    const e = check(); setErrors(e);
    const first = Object.keys(e)[0];
    if (first) { document.getElementById(first)?.focus(); return; }
    // Accounts aren't connected to the store yet, so nothing is sent or kept.
    setV((x) => ({ ...x, password: "" })); setSent(true);
    notify("Preview only: accounts aren’t connected yet");
  };

  const field = (k: keyof typeof v, label: string, o: { type?: string; auto?: string; mode?: "email" | "tel"; hint?: string; extra?: ReactNode } = {}) => (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-3"><label htmlFor={k} className="text-[13px] font-semibold">{label}</label>{o.extra}</div>
      <div className="relative">
        <input id={k} value={v[k]} type={k === "password" && show ? "text" : o.type ?? "text"} inputMode={o.mode} autoComplete={o.auto}
          aria-invalid={Boolean(errors[k])} aria-describedby={errors[k] ? `${k}-e` : o.hint ? `${k}-h` : undefined}
          onChange={(e) => { setV({ ...v, [k]: e.target.value }); setSent(false); if (errors[k]) setErrors({ ...errors, [k]: undefined }); }}
          className={`w-full rounded-[14px] border bg-white/80 px-4 py-3.5 outline-none transition placeholder:text-muted focus:border-burgundy focus:ring-1 focus:ring-burgundy ${k === "password" ? "pr-14" : ""} ${errors[k] ? "border-raspberry ring-1 ring-raspberry" : "border-muted/50"}`} />
        {k === "password" && <button type="button" onClick={() => setShow(!show)} aria-pressed={show} aria-label={show ? "Hide password" : "Show password"} className="absolute inset-y-0 right-1 my-auto grid size-11 place-items-center rounded-full text-burgundy hover:bg-petal">
          <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"><path d="M2 12s3.600-7 10-7 10 7 10 7-3.600 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" />{show && <path d="m3 3 18 18" />}</svg>
        </button>}
      </div>
      {errors[k] ? <p id={`${k}-e`} className="mt-1.5 text-sm text-raspberry">{errors[k]}</p> : o.hint && <p id={`${k}-h`} className="mt-1.5 text-sm text-muted">{o.hint}</p>}
    </div>
  );

  return (
    <div className="wrap grid gap-8 py-8 md:py-12 lg:grid-cols-[1fr_minmax(0,520px)] lg:items-stretch lg:gap-12">
      <aside className="relative hidden min-h-[560px] overflow-hidden rounded-[40px] bg-blush lg:block">
        <Image src="/img/model.webp" alt="" fill priority sizes="50vw" className="object-cover object-[30%_30%]" />
        <div className="absolute inset-0 bg-gradient-to-t from-deep/70 via-deep/10 to-transparent" />
        <div className="glass absolute inset-x-6 bottom-6 rounded-[28px] p-7 xl:inset-x-8 xl:bottom-8">
          <h2 className="text-[30px] leading-tight text-burgundy">{signup ? "Join Go Go Gorgeous" : "Welcome back, gorgeous"}</h2>
          <ul className="mt-4 grid gap-2.5">{perks.map((p) => <li key={p} className="flex items-center gap-3 text-ink"><span className="liquid grid size-7 shrink-0 place-items-center rounded-full bg-pink text-burgundy"><Icon name="check" size={15} /></span>{p}</li>)}</ul>
        </div>
      </aside>

      <section className="glass rounded-[32px] p-6 md:p-10">
        <div className="relative flex rounded-full bg-petal p-1" role="tablist" aria-label="Account">
          {(["login", "signup"] as const).map((m) => (
            <Link key={m} href={`/${m}`} role="tab" aria-selected={m === mode} className={`relative grow rounded-full py-3 text-center text-[15px] font-semibold transition-colors ${m === mode ? "text-white" : "text-burgundy hover:text-raspberry"}`}>
              {m === mode && <motion.span layoutId="auth-tab" className="liquid absolute inset-0 rounded-full bg-burgundy" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
              <span className="relative">{m === "login" ? "Log in" : "Sign up"}</span>
            </Link>
          ))}
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={mode} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.22 }}>
            <h1 className="mt-8 text-[34px] md:text-[40px]">{signup ? "Create your account" : "Log in"}</h1>
            <p className="mt-2 text-muted">{signup ? "It takes less than a minute." : "Good to see you again."}</p>

            <form onSubmit={submit} noValidate className="mt-7 grid gap-5">
              {signup ? <>
                {field("name", "Full name", { auto: "name" })}
                {field("phone", "Mobile number", { type: "tel", mode: "tel", auto: "tel", hint: "We’ll use it for delivery updates." })}
                {field("email", "Email address", { type: "email", mode: "email", auto: "email" })}
                {field("password", "Create a password", { type: "password", auto: "new-password", hint: "At least 8 characters." })}
                <div>
                  <label className="flex cursor-pointer gap-3 text-[15px]"><input id="agree" type="checkbox" checked={agree} aria-invalid={Boolean(errors.agree)} aria-describedby={errors.agree ? "agree-e" : undefined} onChange={(e) => { setAgree(e.target.checked); setErrors({ ...errors, agree: undefined }); }} className="mt-0.5 size-[22px] shrink-0 accent-burgundy" />I agree to the terms and privacy policy.</label>
                  {errors.agree && <p id="agree-e" className="mt-1.5 text-sm text-raspberry">{errors.agree}</p>}
                </div>
              </> : <>
                {field("id", "Email or mobile number", { auto: "username" })}
                {field("password", "Password", { type: "password", auto: "current-password", extra: <button type="button" onClick={() => notify("Preview only: password reset isn’t connected yet")} className="text-[13px] font-semibold text-raspberry underline-offset-4 hover:underline">Forgot password?</button> })}
              </>}
              <button type="submit" className={btn("dark", "mt-1 w-full")}>{signup ? "Create account" : "Log in"}</button>
              <AnimatePresence>{sent && <motion.p role="status" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="rounded-[16px] bg-petal p-4 text-sm">This is a preview, so accounts aren’t connected to the store yet. Nothing you typed was sent or saved.</motion.p>}</AnimatePresence>
            </form>

            <p className="mt-7 text-center text-[15px]">{signup ? "Already have an account?" : "New to Go Go Gorgeous?"} <Link href={signup ? "/login" : "/signup"} className="font-semibold text-raspberry underline-offset-4 hover:underline">{signup ? "Log in" : "Create an account"}</Link></p>
          </motion.div>
        </AnimatePresence>
      </section>
    </div>
  );
}
