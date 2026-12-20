import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { byId, products } from "@/lib/data";
import ProductClient from "./ProductClient";

interface Props { params: Promise<{ id: string }> }
export const generateStaticParams = () => products.map(({ id }) => ({ id }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = byId((await params).id);
  return p ? { title: `${p.brand} ${p.name}`, description: p.note } : {};
}
export default async function ProductPage({ params }: Props) {
  const product = byId((await params).id);
  if (!product) notFound();
  const same = products.filter((x) => x.id !== product.id && x.cat === product.cat);
  const other = products.filter((x) => x.id !== product.id && x.cat !== product.cat);
  return <ProductClient product={product} related={[...same, ...other].slice(0, 4)} />;
}
