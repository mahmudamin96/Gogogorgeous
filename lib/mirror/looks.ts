import { byId, type Product, type Shade } from "../data";
import { distance, FLUSH, toLab, toRgb, type Tone, type Undertone } from "./color";

export type Area = "Lips" | "Base" | "Blush" | "Eyes" | "Highlight";
export interface Applied { product: Product; shade: Shade; amount: number }
export type Look = Partial<Record<Area, Applied>>;

export const areas: { name: Area; ids: string[]; amount: number }[] = [
  { name: "Lips", ids: ["maybelline-vinyl-ink", "mac-macximal", "prada-matte-lipstick"], amount: 70 },
  { name: "Base", ids: ["tirtir-red-cushion", "elf-satin-foundation", "elf-satin-concealer"], amount: 55 },
  { name: "Blush", ids: ["nyx-fat-cheeks", "elf-camo-blush"], amount: 55 },
  { name: "Eyes", ids: ["dior-eye-palette"], amount: 55 },
  { name: "Highlight", ids: ["sheglam-glow-bloom", "elf-halo-wand"], amount: 55 },
];
export const productsFor = (area: Area) => areas.find((a) => a.name === area)!.ids.map(byId).filter((p): p is Product => Boolean(p?.shades?.length));
export const areaOf = (id: string) => areas.find((a) => a.ids.includes(id))?.name;
export const defaultAmount = (area: Area) => areas.find((a) => a.name === area)!.amount;

export interface Pick { area: Area; product: Product; shade: Shade; why: string }
export interface Advice { base: Pick | null; picks: Pick[]; summary: string }

const friendly: Record<Undertone, Undertone[]> = { Cool: ["Cool", "Neutral"], Neutral: ["Neutral", "Warm", "Cool"], Warm: ["Warm", "Neutral"], Olive: ["Warm", "Neutral"] };
const skin: Record<Undertone, string> = { Cool: "cool, rosy", Neutral: "balanced, neutral", Warm: "warm, golden", Olive: "golden-green olive" };
/** Plain words for each shade, so the reason given always describes the colour shown. */
const words: Record<string, string> = {
  Cheeky: "rose pink", Capricious: "peachy nude", Peachy: "warm coral nude", "Red Hot": "true red", Royal: "deep plum", "Velvet Teddy": "soft brown nude", Mehr: "dusty rose", Taupe: "earthy brown nude", Chili: "terracotta red", "Ruby Woo": "blue-based red", Diva: "deep burgundy", "B103 Auburn": "warm auburn", "B105 Tonka": "deep cocoa nude", "R129 Lacca": "cool crimson",
  "Fig Fizz": "muted rose", "Guava Gush": "fresh pink", "Papaya Plump": "soft peach", "Dragon Fruit Drip": "bright magenta", "Bouncin Berry": "berry", "Dusty Rose": "dusty rose", "Pinky Promise": "baby pink", "Peach Perfect": "light peach", "Coral Crush": "bright coral", "Bronze Bombshell": "warm bronze", "Berry Well": "deep berry",
};
const reason = (tone: Tone, shade: Shade) => `Your ${skin[tone.undertone]} undertone pairs well with this ${words[shade.name] ?? "shade"}.`;
const summary: Record<Undertone, string> = {
  Cool: "Rose, berry and blue-based reds will suit you best.", Neutral: "You have the widest choice, so start with a nude and go as bold as you like.", Warm: "Terracotta, peach and warm nudes will suit you best.", Olive: "Brick, caramel and warm coral will suit you best.",
};
// How light a lip or blush shade should be to show up well without looking chalky.
const lightness = { Lips: { Fair: 52, Light: 50, Medium: 46, Tan: 40, Deep: 34 }, Blush: { Fair: 64, Light: 60, Medium: 56, Tan: 50, Deep: 42 } } as const;

const labOf = (s: Shade) => toLab(toRgb(s.hex));
const all = (area: Area) => productsFor(area).flatMap((product) => product.shades!.map((shade) => ({ product, shade })));

export function adviseFor(tone: Tone): Advice {
  const suits = friendly[tone.undertone];
  const lab = tone.source === "sampled" ? { ...tone.lab, a: tone.lab.a - FLUSH.a } : tone.lab;
  const bases = all("Base").map((x) => {
    const u = x.shade.undertone ?? "Neutral";
    return { ...x, gap: distance(labOf(x.shade), lab), score: distance(labOf(x.shade), lab) + (suits.includes(u) ? (suits[0] === u ? 0 : 1) : 5) + (x.product.id === "elf-satin-concealer" ? 3 : 0) };
  }).sort((p, q) => p.score - q.score);
  const best = bases[0];
  // Beyond this gap the closest shade would look wrong, so say so instead of recommending it.
  const base = best && best.gap < 15 ? { area: "Base" as const, product: best.product, shade: best.shade, why: `Closest to your ${tone.depth.toLowerCase()} depth, with a ${(best.shade.undertone ?? "Neutral").toLowerCase()} undertone.` } : null;

  const top = (area: "Lips" | "Blush", count: number): Pick[] => {
    const target = lightness[area][tone.depth], seen = new Set<string>();
    return all(area).map((x) => ({ ...x, score: Math.abs(labOf(x.shade).l - target) + suits.indexOf(x.shade.undertone ?? "Neutral") * 5 + (suits.includes(x.shade.undertone ?? "Neutral") ? 0 : 40) }))
      .sort((p, q) => p.score - q.score)
      .filter((x) => !seen.has(x.product.id) && seen.add(x.product.id))
      .slice(0, count).map(({ product, shade }) => ({ area, product, shade, why: reason(tone, shade) }));
  };
  return { base, picks: [...top("Lips", 2), ...top("Blush", 1)], summary: summary[tone.undertone] };
}
