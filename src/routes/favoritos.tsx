/**
 * Página "Os meus favoritos" (/favoritos).
 * Mostra os produtos que o cliente guardou com o coração. A lista fica guardada
 * no aparelho do cliente (ver src/stores/favoritesStore.ts), sem conta nem custos.
 */
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, type ErrorComponentProps } from "@tanstack/react-router";
import { ProductCard } from "@/components/ProductCard";
import { Button } from "@/components/ui/button";
import { countLabel } from "@/lib/catalogue";
import { productsQueryOptions } from "@/lib/shopify";
import { useFavoritesStore } from "@/stores/favoritesStore";

export const Route = createFileRoute("/favoritos")({
  // Página pessoal: fica fora do mapa do site.
  staticData: { sitemap: false },
  loader: ({ context }) => context.queryClient.ensureQueryData(productsQueryOptions),
  head: () => ({
    meta: [
      { title: "Favoritos — Aura Acessórios" },
      { name: "description", content: "Os acessórios que guardou na Aura Acessórios." },
      { property: "og:title", content: "Favoritos — Aura Acessórios" },
      { property: "og:description", content: "Os acessórios que guardou na Aura Acessórios." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      // Página pessoal de cada cliente: não interessa aos motores de busca.
      { name: "robots", content: "noindex" },
    ],
  }),
  component: FavouritesPage,
  errorComponent: FavouritesError,
  notFoundComponent: () => <p className="p-10 text-center">Página não encontrada.</p>,
});

function FavouritesError({ error }: ErrorComponentProps) {
  console.error(error);
  return (
    <p className="p-10 text-center text-muted-foreground">
      Não foi possível carregar os favoritos. Atualize a página para tentar novamente.
    </p>
  );
}

function FavouritesPage() {
  const { data: products } = useSuspenseQuery(productsQueryOptions);
  const handles = useFavoritesStore((s) => s.handles);
  const hydrated = useFavoritesStore((s) => s.hydrated);
  // Mais recentes primeiro. Um produto que já saiu do catálogo simplesmente não aparece.
  const saved = [...handles]
    .reverse()
    .flatMap((handle) => products.filter((p) => p.node.handle === handle));

  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 sm:px-6 md:pt-12">
      <p className="text-xs font-medium uppercase tracking-[0.3em] text-clay">Guardados</p>
      <h1 className="mt-3 text-4xl font-medium sm:text-5xl">Os meus favoritos</h1>

      {!hydrated ? (
        // Enquanto lemos o que está guardado no aparelho, não mostramos "vazio" por engano.
        <p className="mt-10 text-muted-foreground">A carregar os seus favoritos…</p>
      ) : saved.length === 0 ? (
        <div className="mt-10 rounded-lg border border-dashed p-10 text-center">
          <p className="text-muted-foreground">
            Ainda não guardou nenhum artigo. Toque no coração de um produto para o guardar aqui.
          </p>
          <Button asChild className="mt-6 rounded-full">
            <Link to="/produtos">Ver a loja</Link>
          </Button>
        </div>
      ) : (
        <>
          <p data-testid="favourites-total" className="mt-3 text-sm text-muted-foreground">
            {countLabel(saved.length)}
          </p>
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6">
            {saved.map((product, index) => (
              <ProductCard key={product.node.id} product={product} eager={index < 2} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
