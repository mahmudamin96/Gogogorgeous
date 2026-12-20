export type Category = "Lips" | "Face" | "Blush" | "Bronzer" | "Eyes" | "Skincare" | "Sunscreen" | "Hair care";
export interface Product { id: string; brand: string; name: string; price: number; was?: number; cat: Category; img: string; note: string; deal?: boolean; isNew?: boolean; shades?: Shade[] }
export interface Shade { name: string; hex: string }

export const tirtirShades: Shade[] = [
  { name: "17W French Vanilla", hex: "#F4DCC2" }, { name: "21N Ivory", hex: "#F1D6BC" }, { name: "21W Natural Ivory", hex: "#EFD0AF" },
  { name: "22N Shell Beige", hex: "#EAC7A6" }, { name: "22W Sheer Beige", hex: "#E6BF98" }, { name: "23N Sand", hex: "#DFB38B" },
  { name: "24W Soft Beige", hex: "#D8A87C" }, { name: "29N Natural Beige", hex: "#C99467" }, { name: "34W Toffee", hex: "#AD7546" },
];

const p = (n: string) => `/img/p${n}.webp`;
export const products: Product[] = [
  { id: "maybelline-lifter-gel", brand: "Maybelline", name: "Lifter Gel Oil-in-Gel Lip Gloss", price: 1850, cat: "Lips", img: p("19"), note: "A cushiony gloss with an oil-in-gel feel and a glassy finish.", isNew: true },
  { id: "elf-satin-concealer", brand: "e.l.f.", name: "Soft Glam Satin Concealer", price: 1850, cat: "Face", img: p("17"), note: "A satin finish that brightens and evens out your skin tone.", isNew: true },
  { id: "dior-nude-bronzer", brand: "Dior", name: "Forever Nude Bronzer", price: 11850, cat: "Bronzer", img: p("11"), note: "A warm, natural-looking bronzer in a quilted compact.", isNew: true },
  { id: "prada-matte-lipstick", brand: "Prada", name: "Monochrome Soft Matte Lipstick", price: 9550, cat: "Lips", img: p("15"), note: "Soft matte colour in a case you’ll want to show off.", isNew: true },
  { id: "dior-blush-stick", brand: "Dior", name: "Backstage Rosy Glow Blush Stick", price: 7950, cat: "Blush", img: p("09"), note: "A fresh flush you can swipe on and blend with your fingers.", isNew: true },
  { id: "ysl-lip-oil-gloss", brand: "YSL", name: "Loveshine Plumping Lip Oil Gloss", price: 7850, cat: "Lips", img: p("18"), note: "The shine of a gloss with the comfort of a lip oil.", isNew: true },
  { id: "tirtir-red-cushion", brand: "TIRTIR", name: "Mask Fit Red Cushion Foundation 4.5g", price: 2150, cat: "Face", img: p("06"), note: "Full coverage with a natural, semi-matte satin finish. The silky powder sits smoothly and suits oily, combination and all other skin types.", deal: true, shades: tirtirShades },
  { id: "nyx-fat-cheeks", brand: "NYX", name: "Fat Cheeks Dewy Liquid Blush", price: 1950, cat: "Blush", img: p("03"), note: "A dewy liquid blush for a juicy, fresh look.", deal: true },
  { id: "elf-squeeze-me", brand: "e.l.f.", name: "Squeeze Me Lip Balm", price: 1050, cat: "Lips", img: p("02"), note: "An easy, everyday balm with a hint of colour.", deal: true },
  { id: "fenty-riri-set", brand: "Fenty Beauty", name: "Lipz Like Riri Set", price: 6500, cat: "Lips", img: p("12"), note: "A matching lip set, ready to gift or keep." },
  { id: "dior-eye-palette", brand: "Dior", name: "Backstage Eye Palette", price: 9500, cat: "Eyes", img: p("10"), note: "Nine wearable shades for day and evening." },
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
export const videos = [
  { title: "Matte lips that stay soft", img: "/img/v-lips.webp", id: "prada-matte-lipstick" }, { title: "Two sweeps for a warm glow", img: "/img/v-blush.webp", id: "dior-nude-bronzer" },
  { title: "How much serum you need", img: "/img/v-skincare.webp", id: "ordinary-niacinamide" }, { title: "Glossy ends in a minute", img: "/img/v-hair.webp", id: "kerastase-glaze" },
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
  { q: "Can someone help me choose?", a: "Yes. Ask our beauty experts on live chat, or visit any of our four stores for a consultation." },
];
export const EMAIL = "info@gogogorgeous.com.bd";
export const YOUTUBE = "https://www.youtube.com/@gogogorgeous-ggg";
