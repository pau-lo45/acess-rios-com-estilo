import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, type ErrorComponentProps } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import heroAsset from "@/assets/hero.asset.json";
import { ProductCard } from "@/components/ProductCard";
import { Button } from "@/components/ui/button";
import { productsQueryOptions } from "@/lib/shopify";

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(productsQueryOptions),
  head: () => ({
    meta: [
      { title: "Aura Acessórios — Relógios, joias, malas e mais" },
      {
        name: "description",
        content:
          "Descubra relógios, óculos de sol, malas, carteiras e joias na Aura Acessórios. Compre online com pagamento seguro.",
      },
      { property: "og:title", content: "Aura Acessórios — Relógios, joias, malas e mais" },
      {
        property: "og:description",
        content: "Acessórios pessoais escolhidos ao detalhe. Compre online com pagamento seguro.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
  errorComponent: HomeError,
  notFoundComponent: () => <p className="p-10 text-center">Página não encontrada.</p>,
});

function HomeError({ error }: ErrorComponentProps) {
  console.error(error);
  return (
    <p className="p-10 text-center text-muted-foreground">
      Não foi possível carregar a loja. Atualize a página para tentar novamente.
    </p>
  );
}

function Index() {
  const { data: products } = useSuspenseQuery(productsQueryOptions);
  const featured = products.slice(0, 4);
  const categories = Array.from(
    new Set(products.map((p) => p.node.productType).filter((t) => t.length > 0)),
  );

  return (
    <>
      <section className="mx-auto grid max-w-6xl gap-8 px-4 pb-10 pt-8 sm:px-6 md:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] md:items-center md:gap-14 md:pb-20 md:pt-14">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.3em] text-clay">Nova coleção</p>
          <h1 className="mt-4 text-5xl font-medium leading-[1.02] sm:text-6xl lg:text-7xl">
            Detalhes que <em className="font-normal text-clay">dizem</em> quem é.
          </h1>
          <p className="mt-5 max-w-md text-base text-muted-foreground sm:text-lg">
            Relógios, joias, malas e óculos de sol escolhidos peça a peça, para usar todos os dias.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button asChild size="lg" className="h-12 rounded-full px-7 text-base">
              <Link to="/produtos">
                Ver a coleção
                <ArrowRight />
              </Link>
            </Button>
          </div>
        </div>
        <div className="relative">
          <div className="absolute -bottom-3 -left-3 hidden h-2/3 w-2/3 rounded-lg bg-clay/20 md:block" />
          <img
            src={heroAsset.url}
            alt="Relógio, óculos de sol, mala e joias da Aura Acessórios"
            fetchPriority="high"
            width={1152}
            height={1440}
            className="relative aspect-[4/5] w-full rounded-lg object-cover"
          />
        </div>
      </section>

      {categories.length > 0 && (
        <section className="border-y border-border/70 bg-secondary/60">
          <div className="mx-auto flex max-w-6xl gap-2 overflow-x-auto px-4 py-4 sm:px-6">
            {categories.map((category) => (
              <Link
                key={category}
                to="/produtos"
                search={{ categoria: category }}
                className="shrink-0 rounded-full border border-border bg-background px-4 py-2 text-sm font-medium transition-colors hover:border-clay hover:text-clay"
              >
                {category}
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="mx-auto max-w-6xl px-4 pt-12 sm:px-6 md:pt-16">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4">
          <h2 className="text-3xl font-medium sm:text-4xl">Em destaque</h2>
          <Link to="/produtos" className="shrink-0 text-sm font-medium text-clay hover:underline">
            Ver tudo
          </Link>
        </div>
        {featured.length === 0 ? (
          <p className="mt-8 rounded-lg border border-dashed p-10 text-center text-muted-foreground">
            Nenhum produto encontrado.
          </p>
        ) : (
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6">
            {featured.map((product) => (
              <ProductCard key={product.node.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
