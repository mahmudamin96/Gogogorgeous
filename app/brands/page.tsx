import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { allBrands, countLabel } from "@/lib/brands";

export const metadata: Metadata = { title: "Brands", description: "Every beauty brand at Go Go Gorgeous, from drugstore favourites to luxury. Choose a brand to see its products." };

export default function BrandsPage() {
  const here = allBrands.filter((b) => b.products.length), soon = allBrands.filter((b) => !b.products.length);
  return (
    <div className="wrap pb-24 pt-8">
      <h1 className="text-[52px] md:text-[68px]">All brands</h1>
      <p className="mt-3 max-w-xl text-lg text-muted">Choose a brand to see everything we have from it on the site.</p>
      <ul className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 lg:grid-cols-4">
        {here.map((b) => (
          <li key={b.slug}>
            <Link href={`/brands/${b.slug}`} className="group flex h-full flex-col rounded-[24px] bg-petal p-4 transition-colors duration-300 hover:bg-blush md:p-5">
              <span className="relative block aspect-[4/3]"><Image src={b.products[0]!.img} alt="" fill sizes="(max-width: 768px) 45vw, 300px" className="object-contain mix-blend-multiply transition-transform duration-700 ease-out group-hover:scale-[1.06]" /></span>
              <span className="display mt-4 text-xl text-burgundy md:text-2xl">{b.name}</span>
              <span className="mt-1 text-sm text-muted">{countLabel(b.products.length)}</span>
            </Link>
          </li>
        ))}
      </ul>
      {soon.length > 0 && (
        <section className="mt-16">
          <h2 className="text-[28px] md:text-[38px]">Ask us about these</h2>
          <p className="mt-2 max-w-xl text-muted">Their products aren’t on this site yet. Open a brand to message our team about it.</p>
          <ul className="mt-6 flex flex-wrap gap-2.5">{soon.map((b) => <li key={b.slug}><Link href={`/brands/${b.slug}`} className="block rounded-full bg-petal px-5 py-3 font-semibold text-burgundy transition-colors hover:bg-burgundy hover:text-white">{b.name}</Link></li>)}</ul>
        </section>
      )}
    </div>
  );
}
