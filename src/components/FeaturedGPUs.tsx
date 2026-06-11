import { motion } from "framer-motion";
import { GPUCard } from "./GPUCard";
import { ALL_GPUS } from "@/data/gpus";
import { Link } from "wouter";

export function FeaturedGPUs() {
  const featured = ALL_GPUS.filter((g) => g.featured);

  return (
    <section id="featured-gpus" className="py-24 bg-background">
      <div className="container mx-auto px-4">
        <div className="mb-12 flex flex-col items-center justify-between gap-4 md:flex-row">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Trending Verdicts</h2>
            <p className="text-muted-foreground mt-2">The most searched GPUs right now.</p>
          </div>
          <Link href="/gpus" className="text-sm font-medium text-primary hover:underline underline-offset-4">
            View All GPU Rankings →
          </Link>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((gpu, index) => (
            <motion.div
              key={gpu.slug}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
              viewport={{ once: true }}
            >
              <GPUCard
                slug={gpu.slug}
                name={gpu.name}
                brand={gpu.brand}
                price={gpu.msrp}
                score={gpu.valueScore}
                verdict={gpu.shortVerdict}
              />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
