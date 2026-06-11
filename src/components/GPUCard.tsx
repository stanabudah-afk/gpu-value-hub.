import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Activity, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { getScoreColor } from "@/lib/hardware-utils";
import { useCurrency } from "@/contexts/CurrencyContext";
import { BASE_MSRP } from "@/lib/currency";

interface GPUCardProps {
  slug: string;
  name: string;
  brand: "NVIDIA" | "AMD" | "Intel";
  price: number;
  score: number;
  verdict: string;
}

export function GPUCard({ slug, name, brand, price, score, verdict }: GPUCardProps) {
  const { format } = useCurrency();
  const getBrandColor = (b: string) => {
    if (b === "NVIDIA") return "bg-green-600";
    if (b === "AMD") return "bg-red-600";
    if (b === "Intel") return "bg-blue-600";
    return "bg-gray-600";
  };

  return (
    <Card className="group overflow-hidden border-white/5 bg-secondary/50 backdrop-blur transition-all hover:border-primary/50 hover:bg-secondary flex flex-col h-full">
      <CardHeader className="p-5 pb-0">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className={`h-2 w-2 rounded-full ${getBrandColor(brand)}`}></span>
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{brand}</span>
            </div>
            <h3 className="text-2xl font-bold font-mono tracking-tight">{name}</h3>
          </div>
          <div className={`flex flex-col items-center justify-center rounded-lg border px-3 py-1.5 ${getScoreColor(score)}`}>
            <span className="text-xs font-medium uppercase opacity-80">Score</span>
            <span className="text-xl font-black leading-none">{score}</span>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-5 flex-1">
        <div className="mb-4">
          <span className="text-3xl font-extrabold text-foreground">{format(price, BASE_MSRP)}</span>
          <span className="text-sm text-muted-foreground ml-1">MSRP</span>
        </div>
        <div className="flex items-start gap-2 rounded-md bg-background/50 p-3 border border-white/5">
          <Activity className="h-4 w-4 mt-0.5 text-primary shrink-0" />
          <p className="text-sm font-medium leading-tight text-muted-foreground">{verdict}</p>
        </div>
      </CardContent>
      <CardFooter className="p-5 pt-0">
        <Link href={`/gpu/${slug}`} className="w-full">
          <Button variant="secondary" className="w-full group-hover:bg-primary group-hover:text-primary-foreground transition-all">
            View Analysis <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </Link>
      </CardFooter>
    </Card>
  );
}
