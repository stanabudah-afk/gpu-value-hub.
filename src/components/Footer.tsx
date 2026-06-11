import { Cpu } from "lucide-react";
import { Link } from "wouter";

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-background pt-16 pb-8">
      <div className="container mx-auto px-4">
        <div className="grid gap-8 md:grid-cols-4 lg:grid-cols-5 mb-12">
          <div className="lg:col-span-2">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <div className="flex h-8 w-8 items-center justify-center rounded-sm bg-primary text-primary-foreground">
                <Cpu className="h-5 w-5" />
              </div>
              <span className="text-xl font-bold tracking-tight font-mono uppercase">
                GPU<span className="text-primary">Value</span>
              </span>
            </Link>
            <p className="text-muted-foreground mb-6 max-w-sm">
              The command center for serious PC builders. Objective, data-driven hardware verdicts that cut through the marketing noise.
            </p>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Hardware</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/gpus" className="hover:text-primary transition-colors">All GPUs</Link></li>
              <li><Link href="/gpus?q=NVIDIA" className="hover:text-primary transition-colors">NVIDIA GPUs</Link></li>
              <li><Link href="/gpus?q=AMD" className="hover:text-primary transition-colors">AMD GPUs</Link></li>
              <li><Link href="/gpus?q=Intel" className="hover:text-primary transition-colors">Intel GPUs</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Tools</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/deal-checker" className="hover:text-primary transition-colors">Used GPU Deal Checker</Link></li>
              <li><Link href="/compare" className="hover:text-primary transition-colors">GPU Compare</Link></li>
              <li><Link href="/gpus" className="hover:text-primary transition-colors">GPU Rankings</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Company</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/about" className="hover:text-primary transition-colors">About Us</Link></li>
              <li><Link href="/about" className="hover:text-primary transition-colors">Methodology</Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} GPUValue. All rights reserved. Not affiliated with NVIDIA, AMD, or Intel.
          </p>
          <p className="text-xs text-muted-foreground/60">
            Prices and performance data are approximate and updated periodically.
          </p>
        </div>
      </div>
    </footer>
  );
}
