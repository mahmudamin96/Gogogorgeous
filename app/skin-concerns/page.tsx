import type { Metadata } from "next";
import Image from "next/image";
import { ButtonLink } from "@/components/ui/Motion";
import ProductCard from "@/components/ui/ProductCard";
import { concerns } from "@/lib/concerns";

export const metadata: Metadata = { title: "Skin concern guide", description: "Simple tips and products for acne-prone, dry, oily, dull and sensitive skin, dark spots, uneven tone and skin barrier care." };

export default function SkinConcernsPage() {
  return (
    <div className="wrap pb-24 pt-8">
      <h1 className="text-[46px] md:text-[68px]">Skin concern guide</h1>
      <p className="mt-3 max-w-xl text-lg text-muted">Find your concern, see what helps, and shop the products that suit it.</p>
      <nav aria-label="Skin concerns" className="mt-7"><ul className="flex flex-wrap gap-2.5">{concerns.map((c) => <li key={c.slug}><a href={`#${c.slug}`} className="block rounded-full bg-petal px-5 py-2.5 text-[15px] font-semibold text-burgundy transition-colors hover:bg-burgundy hover:text-white">{c.name}</a></li>)}</ul></nav>
      {concerns.map((c) => (
        <section key={c.slug} id={c.slug} aria-labelledby={`${c.slug}-title`} className="mt-14 scroll-mt-24 border-t border-line pt-10 md:mt-20 md:pt-14">
          <div className="grid gap-8 lg:grid-cols-[320px_1fr] lg:gap-14">
            <div>
              <span className="relative block aspect-[4/3] max-w-[320px] overflow-hidden rounded-[24px] bg-blush"><Image src={c.img} alt="" fill sizes="320px" className="object-cover" /></span>
              <h2 id={`${c.slug}-title`} className="mt-6 text-[32px] text-burgundy md:text-[38px]">{c.name}</h2>
              <p className="mt-3 max-w-md leading-relaxed text-muted">{c.text}</p>
              <p className="mt-4 max-w-md"><span className="font-semibold">Look for: </span>{c.look}</p>
            </div>
            <div className="grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 md:gap-x-6">{c.products.map((p) => <ProductCard key={p.id} product={p} />)}</div>
          </div>
        </section>
      ))}
      <aside className="mt-16 flex flex-col items-start gap-5 rounded-[28px] bg-petal p-7 md:flex-row md:items-center md:justify-between md:p-10">
        <div><h2 className="text-[26px] text-burgundy md:text-[32px]">Not sure what your skin needs?</h2><p className="mt-2 max-w-xl text-muted">Ask our beauty experts in store. This guide is general advice, so see a dermatologist about skin that is painful, sudden or not improving.</p></div>
        <ButtonLink href="/#stores" tone="dark">Visit a store</ButtonLink>
      </aside>
    </div>
  );
}
