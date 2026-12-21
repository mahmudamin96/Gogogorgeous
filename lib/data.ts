export type Category = "Lips" | "Face" | "Blush" | "Bronzer" | "Eyes" | "Highlight" | "Skincare" | "Sunscreen" | "Hair care";
export interface Product { id: string; brand: string; name: string; price: number; was?: number; cat: Category; img: string; note: string; deal?: boolean; isNew?: boolean; shades?: Shade[] }
export type Finish = "Matte" | "Satin" | "Glossy" | "Dewy" | "Shimmer";
/** Names come from the store. Colours are on-screen approximations; replace them with brand swatches when available. */
export interface Shade { name: string; hex: string; finish?: Finish; undertone?: "Cool" | "Neutral" | "Warm" }
const shades = (finish: Finish, list: string): Shade[] => list.split(", ").map((x) => { const [name, hex, u] = x.split("|") as [string, string, string | undefined]; return { name, hex: `#${hex}`, finish, undertone: u === "C" ? "Cool" : u === "W" ? "Warm" : "Neutral" }; });
/** The shade selected when a product is first shown. */
export const firstShade = (p: Product) => (p.id === "tirtir-red-cushion" ? p.shades?.[4] : p.shades?.[0])?.name;

export const tirtirShades = shades("Satin", "17W French Vanilla|F4DCC2|W, 21N Ivory|F1D6BC|N, 21W Natural Ivory|EFD0AF|W, 22N Shell Beige|EAC7A6|N, 22W Sheer Beige|E6BF98|W, 23N Sand|DFB38B|N, 24W Soft Beige|D8A87C|W, 29N Natural Beige|C99467|N, 34W Toffee|AD7546|W");

const p = (n: string) => `/img/p${n}.webp`;
export const products: Product[] = [
  { id: "maybelline-lifter-gel", brand: "Maybelline", name: "Lifter Gel Oil-in-Gel Lip Gloss", price: 1850, cat: "Lips", img: p("19"), note: "A cushiony gloss with an oil-in-gel feel and a glassy finish.", isNew: true },
  { id: "elf-satin-concealer", brand: "e.l.f.", name: "Soft Glam Satin Concealer", price: 1850, cat: "Face", img: p("17"), note: "A satin finish that brightens and evens out your skin tone.", isNew: true, shades: shades("Satin", "21 Light Neutral|E8C7A9|N, 11 Fair Neutral|F3DCC8|N, 13 Fair Neutral|EFD4BC|N, 20 Light Cool|EBCBB4|C, 22 Light Warm|E7C3A0|W, 25 Light Neutral|DFB899|N, 30 Medium Warm|D3A57C|W, 31 Medium Neutral|CC9C78|N, 40 Tan Warm|B98458|W, 51 Deep Cool|6E4630|C") },
  { id: "dior-nude-bronzer", brand: "Dior", name: "Forever Nude Bronzer", price: 11850, cat: "Bronzer", img: p("11"), note: "A warm, natural-looking bronzer in a quilted compact.", isNew: true },
  { id: "prada-matte-lipstick", brand: "Prada", name: "Monochrome Soft Matte Lipstick", price: 9550, cat: "Lips", img: p("15"), note: "Soft matte colour in a case you’ll want to show off.", isNew: true, shades: shades("Matte", "B103 Auburn|8E3B2F|W, B105 Tonka|7A4237|N, R129 Lacca|A8152B|C") },
  { id: "dior-blush-stick", brand: "Dior", name: "Backstage Rosy Glow Blush Stick", price: 7950, cat: "Blush", img: p("09"), note: "A fresh flush you can swipe on and blend with your fingers.", isNew: true },
  { id: "ysl-lip-oil-gloss", brand: "YSL", name: "Loveshine Plumping Lip Oil Gloss", price: 7850, cat: "Lips", img: p("18"), note: "The shine of a gloss with the comfort of a lip oil.", isNew: true },
  { id: "tirtir-red-cushion", brand: "TIRTIR", name: "Mask Fit Red Cushion Foundation 4.5g", price: 2150, cat: "Face", img: p("06"), note: "Full coverage with a natural, semi-matte satin finish. The silky powder sits smoothly and suits oily, combination and all other skin types.", deal: true, shades: tirtirShades },
  { id: "nyx-fat-cheeks", brand: "NYX", name: "Fat Cheeks Dewy Liquid Blush", price: 1950, cat: "Blush", img: p("03"), note: "A dewy liquid blush for a juicy, fresh look.", deal: true, shades: shades("Dewy", "Fig Fizz|C4626E|N, Guava Gush|E5707C|C, Papaya Plump|E8805F|W, Dragon Fruit Drip|D63F7E|C, Bouncin Berry|A63A5B|C") },
  { id: "elf-squeeze-me", brand: "e.l.f.", name: "Squeeze Me Lip Balm", price: 1050, cat: "Lips", img: p("02"), note: "An easy, everyday balm with a hint of colour.", deal: true },
  { id: "fenty-riri-set", brand: "Fenty Beauty", name: "Lipz Like Riri Set", price: 6500, cat: "Lips", img: p("12"), note: "A matching lip set, ready to gift or keep." },
  { id: "dior-eye-palette", brand: "Dior", name: "Backstage Eye Palette", price: 9500, cat: "Eyes", img: p("10"), note: "Nine wearable shades for day and evening.", shades: shades("Satin", "001 Nude Essentials|B0826A|N, 002 Smoky Essentials|5B4A4A|C, 003 Warm Essentials|A2593A|W") },
  { id: "revolution-xx-cloud", brand: "Makeup Revolution", name: "XX Cloud Shadow Palette", price: 3357, was: 3950, cat: "Eyes", img: p("23"), note: "A full rainbow of colour in one palette.", deal: true },
  { id: "rhode-pocket-set", brand: "Rhode", name: "Pocket Blush + Lip Tint Set", price: 7850, cat: "Blush", img: p("16"), note: "Two pocket-sized favourites for cheeks and lips.", isNew: true },
  { id: "medicube-night-mask", brand: "Medicube", name: "Collagen Night Wrapping Mask 75ml", price: 2250, cat: "Skincare", img: p("13"), note: "An overnight wrapping mask for the last step of your routine." },
  { id: "medicube-lip-mask", brand: "Medicube", name: "PDRN Lip Sleeping Mask 10g", price: 1650, cat: "Skincare", img: p("14"), note: "A rich overnight mask for soft lips by morning." },
  { id: "inkey-peptide", brand: "The Inkey List", name: "Peptide Moisturizer 50ml", price: 3250, cat: "Skincare", img: p("20"), note: "A daily moisturizer with peptides." },
  { id: "imfrom-rice-sunscreen", brand: "I’m From", name: "Rice Sunscreen 50ml", price: 2450, cat: "Sunscreen", img: p("07"), note: "A light daily sunscreen with rice extract." },
  { id: "skin1004-foam", brand: "SKIN1004", name: "Centella Poremizing Cleansing Foam 125ml", price: 2050, cat: "Skincare", img: p("05"), note: "A deep cleansing foam with centella." },
  { id: "medicube-toner", brand: "Medicube", name: "PDRN Pink Niacinamide Milky Toner 150ml", price: 2350, cat: "Skincare", img: p("04"), note: "A milky toner to follow your cleanser." },
  { id: "ordinary-niacinamide", brand: "The Ordinary", name: "Niacinamide 10% + Zinc 1% Serum 30ml", price: 1550, cat: "Skincare", img: p("21"), note: "A simple, popular serum with niacinamide and zinc." },
  { id: "kerastase-glaze", brand: "Kérastase", name: "Gloss Absolu Glaze Drops Hair Oil 45ml", price: 6850, cat: "Hair care", img: p("22"), note: "A lightweight hair oil for high gloss.", isNew: true },
  { id: "maybelline-vinyl-ink", brand: "Maybelline", name: "Super Stay Vinyl Ink Liquid Lipcolor", price: 1850, cat: "Lips", img: p("24"), note: "Long-wearing liquid lip colour with a high-shine vinyl finish.", deal: true, shades: shades("Glossy", "Cheeky|C4606B|C, Capricious|D08778|W, Peachy|CF7A66|W, Red Hot|BE1E2D|N, Royal|6E1F3F|C") },
  { id: "mac-macximal", brand: "MAC", name: "Macximal Matte Lipstick", price: 3450, cat: "Lips", img: p("25"), note: "A full-colour matte bullet lipstick.", shades: shades("Matte", "Velvet Teddy|A8655A|N, Mehr|B3616A|C, Taupe|8E5348|W, Chili|9E3A2C|W, Ruby Woo|B3122B|C, Diva|5C1526|N") },
  { id: "elf-satin-foundation", brand: "e.l.f.", name: "Soft Glam Satin Foundation 30ml", price: 2350, cat: "Face", img: p("26"), note: "Medium, buildable coverage with a satin finish.", shades: shades("Satin", "25 Light Neutral|DFB899|N, 11 Fair Neutral|F3DCC8|N, 13 Fair Neutral|EFD4BC|N, 20 Light Cool|EBCBB4|C, 22 Light Warm|E7C3A0|W, 30 Medium Warm|D3A57C|W, 31 Medium Neutral|CC9C78|N, 40 Tan Warm|B98458|W, 42 Tan Neutral|A9764F|N") },
  { id: "elf-camo-blush", brand: "e.l.f.", name: "Camo Liquid Blush", price: 1850, cat: "Blush", img: p("27"), note: "A pigmented liquid blush. A little goes a long way.", shades: shades("Dewy", "Dusty Rose|C2727A|N, Pinky Promise|E58FA6|C, Peach Perfect|E8957B|W, Coral Crush|E2694F|W, Bronze Bombshell|A85D43|W, Berry Well|8E2F4C|C") },
  { id: "sheglam-glow-bloom", brand: "SHEGLAM", name: "Glow Bloom Liquid Highlighter", price: 1350, cat: "Highlight", img: p("28"), note: "A liquid highlighter for a soft, lit glow.", deal: true, shades: shades("Shimmer", "Tea Cake|F0C4A0|W, Vanilla Frost|F7E3C8|N, Bellini Brunch|F3BFA9|W") },
  { id: "elf-halo-wand", brand: "e.l.f.", name: "Halo Glow Highlight Beauty Wand", price: 1850, cat: "Highlight", img: p("29"), note: "A liquid highlighter with a cushion-tip wand.", shades: shades("Shimmer", "Champagne Campaign|F3D9BC|N, Liquid Gold|E0B074|W, IRL Angel|F4D6DC|C") },
  { id: "cetaphil-cleanser", brand: "Cetaphil", name: "Oily Skin Cleanser 500ml", price: 4250, cat: "Skincare", img: p("01"), note: "A gentle cleanser made for oily skin.", deal: true },
];
export const byId = (id: string) => products.find((x) => x.id === id);
export const pick = (...ids: string[]) => ids.map((i) => byId(i)).filter((x): x is Product => Boolean(x));
export const money = (n: number) => `৳ ${n.toLocaleString("en-US")}`;

export const categories = [
  { name: "Lips", img: p("19"), to: "Lips" }, { name: "Face", img: p("06"), to: "Face" }, { name: "Blush", img: p("03"), to: "Blush" }, { name: "Bronzer", img: p("11"), to: "Bronzer" },
  { name: "Skincare", img: p("14"), to: "Skincare" }, { name: "Cleanser", img: p("05"), to: "Skincare" }, { name: "Sunscreen", img: p("07"), to: "Sunscreen" }, { name: "Toner", img: p("04"), to: "Skincare" },
];
export const brands = ["Dior", "Huda Beauty", "NYX", "Charlotte Tilbury", "NARS", "Sephora", "Fenty Beauty", "Rare Beauty", "MAC", "YSL Beauty", "L’Oréal Paris", "ColourPop", "Hourglass", "Anastasia Beverly Hills", "e.l.f.", "Medicube", "CeraVe", "Maybelline"];
/** href: the video on YouTube; without one the card opens the channel. pos: which part of the cover to keep in view. */
export const videos: { title: string; img: string; id: string; href?: string; pos?: string }[] = [
  { title: "Save the date — 21.11.26", img: "/img/v-sunehra.webp", id: "prada-matte-lipstick", href: "https://www.youtube.com/shorts/MB9QGy6Zsio", pos: "50% 8%" },
  { title: "Glam talk at Go Go Gorgeous", img: "/img/v-store-glam.webp", id: "tirtir-red-cushion", pos: "50% 30%" },
  { title: "Get ready with me: drugstore", img: "/img/v-grwm-drugstore.webp", id: "elf-satin-foundation", pos: "50% 0%" },
  { title: "A soft pink festive look", img: "/img/v-pink-look.webp", id: "dior-blush-stick", pos: "50% 20%" },
];
export const tones: { hex: string; shade: string | null }[] = [
  { hex: "#F6DEC9", shade: "17W French Vanilla" }, { hex: "#EFCDB0", shade: "21W Natural Ivory" }, { hex: "#E5B994", shade: "22W Sheer Beige" }, { hex: "#D9A57C", shade: "24W Soft Beige" }, { hex: "#C98F65", shade: "29N Natural Beige" },
  { hex: "#B57A50", shade: "34W Toffee" }, { hex: "#9A623C", shade: null }, { hex: "#7C4A2C", shade: null }, { hex: "#5C3420", shade: null }, { hex: "#3F2317", shade: null },
];
export const stores = [
  { name: "Banani", address: "Tower B11, ground floor, Plot 43, Road 11, Block F, Dhaka 1213", phone: "01716400425" },
  { name: "Dhanmondi", address: "Shop 08, level 2, 27 Shaptak Square, Road 27 (old), Dhaka 1205", phone: "01336440505" },
  { name: "Uttara", address: "Shop C-14, 2nd floor, Centre Point, Airport Road, Dhaka 1229", phone: "01329950805" },
  { name: "Chittagong", address: "Shop 231, 2nd floor, Finlay Square, 2 No. Gate", phone: "" },
];
export const faqs = [
  { q: "Are the products authentic?", a: "Yes, 100%. Every product is directly imported, and we never sell anything we wouldn’t use ourselves." },
  { q: "How much is delivery?", a: "৳ 80 in Dhaka and Chittagong cities, and ৳ 130 everywhere else in Bangladesh. We deliver with Pathao in 5 to 10 days." },
  { q: "How can I pay?", a: "By Visa, Mastercard, American Express, bKash or internet banking, through SSLCommerz." },
  { q: "What if something arrives damaged or wrong?", a: "Open your parcel while the delivery person is with you. If an item is damaged, defective or wrong, hand it back and message us before they leave." },
  { q: "Can someone help me choose?", a: "Yes. Message our beauty experts on WhatsApp, or visit any of our four stores for a consultation." },
];
/** From the WhatsApp chat on gogogorgeous.com.bd (the Banani line). */
export const WHATSAPP = "+880 1716 400425";
export const EMAIL = "info@gogogorgeous.com.bd";
export const YOUTUBE = "https://www.youtube.com/@gogogorgeous-ggg";
