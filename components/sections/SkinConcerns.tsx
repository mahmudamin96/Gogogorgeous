import Image from "next/image";
import Link from "next/link";
import { Heading, Rise } from "@/components/ui/Motion";
import { concerns } from "@/lib/concerns";

export default function SkinConcerns() {
  return (
    <section id="skin-concerns" className="wrap pt-20 md:pt-28">
      <Heading title="Shop by skin concern" link="Skin concern guide" href="/skin-concerns" />
      <ul className="noscroll -mx-5 flex snap-x scroll-px-5 gap-3 overflow-x-auto px-5 pb-2 md:mx-0 md:grid md:grid-cols-4 md:gap-4 md:overflow-visible md:px-0 xl:grid-cols-8 xl:gap-3">
        {concerns.map((c, i) => (
          <li key={c.slug} className="w-[156px] shrink-0 snap-start md:w-auto">
            <Rise delay={i * 0.05} className="h-full">
              <Link href={`/skin-concerns#${c.slug}`} className="group block h-full overflow-hidden rounded-[20px] border border-line bg-white transition-colors duration-300 hover:border-pink hover:bg-petal">
                <span className="relative block aspect-[4/3] overflow-hidden bg-blush"><Image src={c.img} alt="" fill sizes="(max-width: 767px) 156px, (max-width: 1279px) 25vw, 170px" className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]" /></span>
                <span className="display block px-2 py-3.5 text-center text-[17px] leading-tight text-ink">{c.name}</span>
              </Link>
            </Rise>
          </li>
        ))}
      </ul>
    </section>
  );
}
