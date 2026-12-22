import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { allBrands, brandBySlug, countLabel } from "@/lib/brands";
import BrandClient from "./BrandClient";

interface Props { params: Promise<{ slug: string }> }
export const dynamicParams = false; // only real brands have a page
export const generateStaticParams = () => allBrands.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const b = brandBySlug((await params).slug);
  if (!b) return {};
  return { title: b.name, description: b.products.length ? `${countLabel(b.products.length)} from ${b.name} at Go Go Gorgeous: ${b.categories.join(", ")}.` : `Ask Go Go Gorgeous about ${b.name}.` };
}

export default async function BrandPage({ params }: Props) {
  const brand = brandBySlug((await params).slug);
  if (!brand) notFound();
  return <BrandClient brand={brand} />;
}
