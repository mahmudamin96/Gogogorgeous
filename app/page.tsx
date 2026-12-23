import LipstickFlight from "@/components/motion/LipstickFlight";
import Hero from "@/components/sections/Hero";
import Offers from "@/components/sections/Offers";
import { Categories, JustDropped, Skincare, Videos } from "@/components/sections/Shopping";
import SkinConcerns from "@/components/sections/SkinConcerns";
import { Brands, Collections, Faq, Founder, Stores, Testimonials } from "@/components/sections/Story";
import TrueMatch from "@/components/sections/TrueMatch";

export default function Home() {
  return (
    <>
      <LipstickFlight><Hero /><Categories /></LipstickFlight>
      <Brands />
      <Offers /><JustDropped /><Videos /><TrueMatch /><SkinConcerns /><Skincare />
      <Collections /><Founder /><Testimonials /><Faq /><Stores />
    </>
  );
}
