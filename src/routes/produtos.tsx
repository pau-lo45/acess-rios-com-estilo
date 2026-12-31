/**
 * Página da loja (/produtos): lista todos os produtos, com pesquisa,
 * categorias, intervalo de preço e ordenação.
 *
 * As escolhas do cliente ficam no endereço (por exemplo
 * /produtos?categoria=Joias&ordem=preco-asc), para poderem ser partilhadas
 * e para o botão "voltar" do browser funcionar. As regras em si estão em
 * src/lib/catalogue.ts.
 */
import { useEffect, useState } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, type ErrorComponentProps } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { z } from "zod";
import { ProductCard } from "@/components/ProductCard";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  buildSearch,
  categoriesOf,
  countLabel,
  DEFAULT_SORT,
  filterProducts,
  PRICE_BANDS,
  SORT_OPTIONS,
  sortProducts,
} from "@/lib/catalogue";
import { productsQueryOptions } from "@/lib/shopify";
import { cn } from "@/lib/utils";

// Tudo opcional: um endereço sem filtros mostra a loja inteira.
const searchSchema = z.object({
  categoria: z.string().optional(),
  q: z.string().optional(),
  ordem: z.string().optional(),
  preco: z.string().optional(),
});

export const Route = createFileRoute("/produtos")({
  // Entra no mapa do site (sitemap.xml) para os motores de busca.
  staticData: { sitemap: true },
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

// Aspeto comum das "pastilhas" de categoria e de preço.
const chip =
  "shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-colors hover:border-clay";
const chipOn = "border-primary bg-primary text-primary-foreground";
const chipOff = "border-border bg-background";

function ProductsPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { categoria, q, ordem, preco } = search;
  const { data: products } = useSuspenseQuery(productsQueryOptions);

  const categories = categoriesOf(products);
  const sort = SORT_OPTIONS.some((option) => option.id === ordem) ? (ordem ?? DEFAULT_SORT) : DEFAULT_SORT;
  const visible = sortProducts(filterProducts(products, buildSearch(search)), sort);
  const hasFilters = Boolean(categoria ?? q ?? preco);

  // O texto da caixa de pesquisa. Acompanha o endereço quando este muda por fora
  // (por exemplo, ao pesquisar a partir da lupa do topo).
  const [text, setText] = useState(q ?? "");
  useEffect(() => {
    setText((current) => (current.trim() === (q ?? "") ? current : (q ?? "")));
  }, [q]);

  const handleText = (value: string) => {
    setText(value);
    // `replace` evita encher o histórico do browser com uma entrada por cada letra.
    void navigate({ to: ".", search: buildSearch({ ...search, q: value }), replace: true });
  };

  const title = categoria ?? (q ? `Resultados para “${q}”` : "Todos os acessórios");

  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 sm:px-6 md:pt-12">
      <p className="text-xs font-medium uppercase tracking-[0.3em] text-clay">Coleção</p>
      <h1 className="mt-3 text-4xl font-medium sm:text-5xl">{title}</h1>

      <div className="relative mt-6 max-w-md">
        <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          value={text}
          onChange={(event) => handleText(event.target.value)}
          placeholder="Procurar na loja…"
          aria-label="Procurar produtos"
          className="h-11 rounded-full bg-card pl-11 pr-4"
        />
      </div>

      {categories.length > 0 && (
        <nav aria-label="Categorias" className="-mx-4 mt-5 flex gap-2 overflow-x-auto px-4 pb-1">
          <Link
            to="/produtos"
            search={buildSearch({ ...search, categoria: undefined })}
            className={cn(chip, categoria ? chipOff : chipOn)}
          >
            Tudo
          </Link>
          {categories.map((category) => (
            <Link
              key={category}
              to="/produtos"
              search={buildSearch({ ...search, categoria: category })}
              className={cn(chip, categoria === category ? chipOn : chipOff)}
            >
              {category}
            </Link>
          ))}
        </nav>
      )}

      <nav aria-label="Preço" className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1">
        {PRICE_BANDS.map((band) => (
          <Link
            key={band.id}
            to="/produtos"
            // Tocar outra vez no intervalo já escolhido desliga-o.
            search={buildSearch({ ...search, preco: preco === band.id ? undefined : band.id })}
            aria-current={preco === band.id ? "true" : undefined}
            className={cn(chip, preco === band.id ? chipOn : chipOff)}
          >
            {band.label}
          </Link>
        ))}
      </nav>

      <div className="mt-6 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-t border-border/70 pt-4">
        <p className="min-w-0 text-sm text-muted-foreground">
          <span data-testid="product-count">{countLabel(visible.length)}</span>
          {hasFilters && (
            <>
              {" · "}
              <Link to="/produtos" className="font-medium text-clay hover:underline">
                Limpar filtros
              </Link>
            </>
          )}
        </p>
        <Select
          value={sort}
          onValueChange={(value) =>
            void navigate({ to: ".", search: buildSearch({ ...search, ordem: value }) })
          }
        >
          <SelectTrigger aria-label="Ordenar por" className="h-10 w-44 rounded-full bg-card sm:w-52">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SORT_OPTIONS.map((option) => (
              <SelectItem key={option.id} value={option.id}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {visible.length === 0 ? (
        <p className="mt-8 rounded-lg border border-dashed p-10 text-center text-muted-foreground">
          Nenhum produto encontrado. Experimente outra palavra ou limpe os filtros.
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
