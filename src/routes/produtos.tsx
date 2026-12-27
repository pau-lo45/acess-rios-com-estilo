import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, type ErrorComponentProps } from "@tanstack/react-router";
import { z } from "zod";
import { ProductCard } from "@/components/ProductCard";
import { productsQueryOptions } from "@/lib/shopify";
import { cn } from "@/lib/utils";

const searchSchema = z.object({
  categoria: z.string().optional(),
});

export const Route = createFileRoute("/produtos")({
  validateSearch: searchSchema,
  loader: ({ context }) => context.queryClient.ensureQueryData(productsQueryOptions),
  head: () => ({
    meta: [
      { title: "Loja — Aura Acessórios" },
      {
        name: "description",
        content:
          "Todos os acessórios da Aura: relógios, óculos de sol, malas, carteiras, cintos, lenços e joias.",
      },
      { property: "og:title", content: "Loja — Aura Acessórios" },
      {
        property: "og:description",
        content: "Explore a coleção completa de acessórios pessoais da Aura.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProductsPage,
  errorComponent: ProductsError,
  notFoundComponent: () => <p className="p-10 text-center">Página não encontrada.</p>,
});

function ProductsError({ error }: ErrorComponentProps) {
  console.error(error);
  return (
    <p className="p-10 text-center text-muted-foreground">
      Não foi possível carregar os produtos. Atualize a página para tentar novamente.
    </p>
  );
}

const chip =
  "shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-colors hover:border-clay";

function ProductsPage() {
  const { categoria } = Route.useSearch();
  const { data: products } = useSuspenseQuery(productsQueryOptions);
  const categories = Array.from(
    new Set(products.map((p) => p.node.productType).filter((t) => t.length > 0)),
  );
  const visible = categoria ? products.filter((p) => p.node.productType === categoria) : products;

  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 sm:px-6 md:pt-12">
      <p className="text-xs font-medium uppercase tracking-[0.3em] text-clay">Coleção</p>
      <h1 className="mt-3 text-4xl font-medium sm:text-5xl">{categoria ?? "Todos os acessórios"}</h1>

      {categories.length > 0 && (
        <nav aria-label="Categorias" className="-mx-4 mt-6 flex gap-2 overflow-x-auto px-4 pb-1">
          <Link
            to="/produtos"
            className={cn(
              chip,
              categoria
                ? "border-border bg-background"
                : "border-primary bg-primary text-primary-foreground",
            )}
          >
            Tudo
          </Link>
          {categories.map((category) => (
            <Link
              key={category}
              to="/produtos"
              search={{ categoria: category }}
              className={cn(
                chip,
                categoria === category
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background",
              )}
            >
              {category}
            </Link>
          ))}
        </nav>
      )}

      {visible.length === 0 ? (
        <p className="mt-10 rounded-lg border border-dashed p-10 text-center text-muted-foreground">
          Nenhum produto encontrado.
        </p>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6">
          {visible.map((product, index) => (
            <ProductCard key={product.node.id} product={product} eager={index < 2} />
          ))}
        </div>
      )}
    </div>
  );
}
