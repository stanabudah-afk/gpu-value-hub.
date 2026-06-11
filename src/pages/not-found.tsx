import { Link } from "wouter";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Home, ArrowRight } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col dark bg-background text-foreground">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-4 py-20">
        <div className="text-center max-w-md">
          <p className="text-7xl sm:text-8xl font-black font-mono text-primary/20 mb-2 leading-none">
            404
          </p>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight mb-3">
            Page Not Found
          </h1>
          <p className="text-muted-foreground mb-8 leading-relaxed">
            The page you're looking for doesn't exist or may have been moved.
            Let's get you back to finding the best GPU value.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/">
              <button className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 font-semibold text-sm text-primary-foreground hover:bg-primary/90 active:scale-[0.98] transition-all">
                <Home className="h-4 w-4" />
                Back to Home
              </button>
            </Link>
            <Link href="/gpus">
              <button className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg border border-white/10 bg-secondary/40 px-5 py-3 font-semibold text-sm hover:bg-secondary/60 active:scale-[0.98] transition-all">
                Browse GPU Rankings
                <ArrowRight className="h-4 w-4" />
              </button>
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
