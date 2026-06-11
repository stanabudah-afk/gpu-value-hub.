import { motion } from "framer-motion";

export function HowItWorks() {
  return (
    <section className="py-20 bg-secondary/20 border-y border-white/5">
      <div className="container mx-auto px-4 max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4 }}
          className="text-center"
        >
          <h2 className="text-3xl font-bold tracking-tight mb-6">
            How Rankings Are Calculated
          </h2>

          <p className="text-lg text-muted-foreground leading-relaxed">
            GPU Value Hub compares launch MSRP, UK used-market pricing,
            CeX pricing, VRAM capacity, power efficiency, and gaming
            performance at 1080p, 1440p, and 4K. Every graphics card
            receives a value score designed to highlight the strongest
            performance per pound, rather than simply ranking the fastest
            hardware.
          </p>
        </motion.div>
      </div>
    </section>
  );
}