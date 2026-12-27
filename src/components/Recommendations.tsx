import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Sparkles } from "lucide-react";
import { ProductCard } from "@/components/ProductCard";
import { getRecommendations } from "@/lib/recommendations.functions";
import { productsQueryOptions } from "@/lib/shopify";

const DAY = 24 * 60 * 60 * 1000;

export function Recommendations({ handle }: { handle: string }) {
  const fetchRecommendations = useServerFn(getRecommendations);
  // Loaded in the browser only, once per visit: page renders for search engines never
  // trigger an AI call.
  const recommendations = useQuery({
    queryKey: ["recommendations"],
    queryFn: () => fetchRecommendations(),
    staleTime: DAY,
    gcTime: DAY,
    retry: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
  const products = useQuery(productsQueryOptions);

  if (recommendations.isPending || products.isPending) {
    return (
      <section className="mt-16 border-t pt-10" aria-busy="true">
        <p className="text-sm text-muted-foreground">A escolher sugestões para si…</p>
        <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="aspect-[4/5] animate-pulse rounded-lg bg-sand" />
          ))}
        </div>
      </section>
    );
  }

  const handles = recommendations.data?.recommendations[handle] ?? [];
  const suggested = handles.flatMap((h) => {
    const match = products.data?.find((p) => p.node.handle === h);
    return match ? [match] : [];
  });
  if (suggested.length === 0) return null;

  return (
    <section className="mt-16 border-t pt-10" aria-labelledby="recomendacoes-titulo">
      <p className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.3em] text-clay">
        <Sparkles className="size-4" />
        Sugestões da nossa IA
      </p>
      <h2 id="recomendacoes-titulo" className="mt-3 text-3xl font-medium sm:text-4xl">
        Também pode gostar
      </h2>
      <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6">
        {suggested.map((product) => (
          <ProductCard key={product.node.id} product={product} />
        ))}
      </div>
    </section>
  );
}
