import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Cpu, Menu, X } from "lucide-react";
import { useState } from "react";
import { CurrencySelector } from "@/components/CurrencySelector";

export function Navbar() {
  const [location, navigate] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const scrollToSearch = () => {
    setMobileOpen(false);
    if (location === "/") {
      document.getElementById("search")?.scrollIntoView({ behavior: "smooth" });
    } else {
      navigate("/");
    }
  };

  const navLinks = [
    { label: "Home", href: "/" },
    { label: "GPUs", href: "/gpus" },
    { label: "Compare", href: "/compare" },
    { label: "Deal Checker", href: "/deal-checker" },
    { label: "About", href: "/about" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-background/80 backdrop-blur-md">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="flex h-8 w-8 items-center justify-center rounded-sm bg-primary/20 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
            <Cpu className="h-5 w-5" />
          </div>
          <span className="text-xl font-bold tracking-tight font-mono uppercase">
            GPU<span className="text-primary">Value</span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-6">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`text-sm font-medium transition-colors hover:text-primary ${
                location === link.href ? "text-foreground" : "text-muted-foreground"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <CurrencySelector className="hidden md:inline-flex" />
          <Button
            variant="default"
            className="hidden md:flex font-semibold tracking-wide"
            onClick={scrollToSearch}
          >
            Get Started
          </Button>
          <button
            className="md:hidden text-muted-foreground hover:text-foreground"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-white/10 bg-background/95 backdrop-blur-md px-4 py-4 flex flex-col gap-3">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className={`text-sm font-medium py-2 transition-colors hover:text-primary ${
                location === link.href ? "text-foreground" : "text-muted-foreground"
              }`}
            >
              {link.label}
            </Link>
          ))}
          <div className="mt-2 flex items-center justify-between gap-3 border-t border-white/10 pt-3">
            <span className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              Currency
            </span>
            <CurrencySelector showLabels />
          </div>
          <Button
            variant="default"
            className="mt-1 font-semibold tracking-wide"
            onClick={scrollToSearch}
          >
            Get Started
          </Button>
        </div>
      )}
    </header>
  );
}
