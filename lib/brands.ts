import { brands as listed, products, type Category, type Product } from "./data";
import { fold } from "./search";

export interface Brand { name: string; slug: string; products: Product[]; categories: Category[] }

/** Products say "YSL" where the brand list says "YSL Beauty": one brand, one page. */
const FULL_NAME: Record<string, string> = { YSL: "YSL Beauty" };
const full = (name: string) => FULL_NAME[name] ?? name;

export const brandSlug = (name: string) => fold(full(name)).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export const brandHref = (name: string) => `/brands/${brandSlug(name)}`;

/** Every brand on the site, A to Z: those with products here, and those only named in the brand list. */
export const allBrands: Brand[] = [...new Set([...products.map((p) => full(p.brand)), ...listed.map(full)])]
  .map((name) => {
    const own = products.filter((p) => full(p.brand) === name);
    return { name, slug: brandSlug(name), products: own, categories: [...new Set(own.map((p) => p.cat))] };
  })
  .sort((a, b) => fold(a.name).localeCompare(fold(b.name)));

export const brandBySlug = (slug: string) => allBrands.find((b) => b.slug === slug);
export const countLabel = (n: number) => `${n} ${n === 1 ? "product" : "products"}`;
