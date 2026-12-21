import { products, type Category, type Product } from "./data";

/** Lower case, without accents, so "loreal" finds "L’Oréal" and "elf" finds "e.l.f.". */
export const fold = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’'.]/g, "").toLowerCase();

export interface ProductHit { product: Product; shade?: string }
export interface Suggestions { products: ProductHit[]; brands: { name: string; count: number }[]; categories: { name: Category; count: number }[]; total: number }

const words = (s: string) => fold(s).split(/[^a-z0-9]+/).filter(Boolean);
/** Higher is better: the start of the brand, then the start of a word, then anywhere. */
function score(text: string, q: string) {
  const t = fold(text);
  if (!t.includes(q)) return 0;
  if (t.startsWith(q)) return 3;
  return words(text).some((w) => w.startsWith(q)) ? 2 : 1;
}

/** Suggestions for what has been typed so far, from the same products the shop page searches. */
export function suggest(input: string, limit = 5): Suggestions {
  const q = fold(input.trim());
  const empty = { products: [], brands: [], categories: [], total: 0 };
  if (!q) return empty;

  const hits = products.map((p) => {
    const brand = score(p.brand, q) * 3, name = score(p.name, q) * 2, cat = score(p.cat, q);
    const shade = p.shades?.find((s) => score(s.name, q) >= 2)?.name;
    return { product: p, shade: brand || name ? undefined : shade, rank: Math.max(brand, name, cat, shade ? 2 : 0) };
  }).filter((h) => h.rank > 0).sort((a, b) => b.rank - a.rank || Number(Boolean(b.product.isNew)) - Number(Boolean(a.product.isNew)));

  const count = <K extends string>(key: (p: Product) => K, match: (k: K) => boolean) => {
    const m = new Map<K, number>();
    for (const p of products) { const k = key(p); if (match(k)) m.set(k, (m.get(k) ?? 0) + 1); }
    return [...m].map(([name, count]) => ({ name, count })).sort((a, b) => score(b.name, q) - score(a.name, q) || b.count - a.count);
  };
  // Only brands and categories that actually have products, so a suggestion never leads to an empty page.
  const brands = count((p) => p.brand, (b) => score(b, q) >= 2).slice(0, 3);
  const categories = count((p) => p.cat, (c) => score(c, q) >= 2).slice(0, 3);
  // The same rule as the shop page, so "see all" shows exactly this many.
  const total = products.filter((p) => fold(`${p.brand} ${p.name} ${p.cat} ${p.shades?.map((s) => s.name).join(" ") ?? ""}`).includes(q)).length;
  return { products: hits.slice(0, limit).map(({ product, shade }) => ({ product, shade })), brands, categories, total };
}

/** Splits text around the typed letters so they can be shown in bold. */
export function highlight(text: string, input: string): [string, boolean][] {
  const q = fold(input.trim());
  if (!q) return [[text, false]];
  // Map folded positions back to the original text, since folding can drop characters.
  const map: number[] = []; let folded = "";
  for (let i = 0; i < text.length; i++) { const f = fold(text[i]!); for (const ch of f) { folded += ch; map.push(i); } }
  const at = folded.indexOf(q);
  if (at < 0) return [[text, false]];
  const start = map[at]!, end = map[at + q.length - 1]! + 1;
  return [[text.slice(0, start), false], [text.slice(start, end), true], [text.slice(end), false]].filter(([s]) => s) as [string, boolean][];
}
