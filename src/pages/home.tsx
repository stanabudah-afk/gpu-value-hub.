import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { FeaturedGPUs } from "@/components/FeaturedGPUs";
import { HowItWorks } from "@/components/HowItWorks";
import { Footer } from "@/components/Footer";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col dark bg-background text-foreground">
      <Navbar />
      <main className="flex-1">
        <Hero />
        <FeaturedGPUs />
        <HowItWorks />
      </main>
      <Footer />
    </div>
  );
}
