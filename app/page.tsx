import Navbar from "@/components/Navbar";
import HeroSequence from "@/components/HeroSequence";
import MahjongTilesShowcase from "@/components/MahjongTilesShowcase";
import ProductCatalog from "@/components/ProductCatalog";
import Craftsmanship from "@/components/Craftsmanship";
import AboutHQQ from "@/components/AboutHQQ";

import GallerySection from "@/components/GallerySection";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <main className="min-h-screen bg-[#fbfbfd] text-[#1d1d1f]">
      <Navbar />
      <HeroSequence />
      <MahjongTilesShowcase />
      <ProductCatalog />
      <Craftsmanship />
      <AboutHQQ />
      <GallerySection />
      <Footer />
    </main>
  );
}
