import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { motion } from "framer-motion";
import { BarChart2, ShieldCheck, RefreshCw } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col dark bg-background text-foreground">
      <Navbar />
      <main className="flex-1">
        <section className="py-20 border-b border-white/5">
          <div className="container mx-auto px-4 max-w-3xl">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
            >
              <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-4">
                About <span className="text-primary">GPUValue</span>
              </h1>
              <p className="text-lg text-muted-foreground leading-relaxed mb-6">
                GPUValue is a no-nonsense GPU analysis platform built for PC builders and gamers who want straight answers. We cut through the benchmark noise, the marketing spin, and the YouTube hype to tell you exactly what a graphics card is worth at its current price.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                Every GPU on this site gets a value score from 0 to 100, a performance breakdown across 1080p, 1440p, and 4K, and a simple verdict: Buy, Wait, or Avoid. We factor in real-world UK street prices, used market data, and performance metrics from across the web.
              </p>
            </motion.div>
          </div>
        </section>

        <section className="py-16">
          <div className="container mx-auto px-4 max-w-3xl">
            <h2 className="text-2xl font-bold mb-8">Our Methodology</h2>
            <div className="flex flex-col gap-6">
              {[
                {
                  icon: <BarChart2 className="h-6 w-6" />,
                  title: "Performance Scoring",
                  body: "Gaming scores are derived from aggregated benchmark data across multiple titles and resolutions. We weight 1440p performance most heavily as it represents the mainstream sweet spot for modern PC gaming.",
                },
                {
                  icon: <ShieldCheck className="h-6 w-6" />,
                  title: "Value Scoring",
                  body: "Value scores compare real-world performance against both MSRP and current UK street prices. A card that benchmarks well but is overpriced will be penalised. Exceptional value-per-pound moves a card's score up.",
                },
                {
                  icon: <RefreshCw className="h-6 w-6" />,
                  title: "Used Market Prices",
                  body: "UK used prices are sourced from eBay sold listings, CEX, and community forums. They reflect what people are actually paying — not the optimistic prices sellers list at. These are updated periodically.",
                },
              ].map((item, i) => (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, x: -16 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: i * 0.1 }}
                  className="flex gap-4 rounded-xl border border-white/5 bg-secondary/30 p-5"
                >
                  <div className="text-primary mt-0.5 shrink-0">{item.icon}</div>
                  <div>
                    <h3 className="font-bold mb-1">{item.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{item.body}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
