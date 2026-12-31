/**
 * Página inicial (/).
 * De cima para baixo: fotografia grande de abertura, faixa de categorias,
 * produtos em destaque e dois blocos de "história" (joias e malas).
 */
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, type ErrorComponentProps } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import heroAsset from "@/assets/hero-wide.asset.json";
import storyJoias from "@/assets/story-joias.asset.json";
import storyMalas from "@/assets/story-malas.asset.json";
import { ProductCard } from "@/components/ProductCard";
import { Button } from "@/components/ui/button";
import { categoriesOf } from "@/lib/catalogue";
import { productsQueryOptions } from "@/lib/shopify";

export const Route = createFileRoute("/")({
  // Entra no mapa do site (sitemap.xml) para os motores de busca.
  staticData: { sitemap: true },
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

/**
 * Blocos de história: fotografia grande, frase curta e botão para a categoria.
 * Para acrescentar um bloco, junte mais uma entrada a esta lista.
 */
const STORIES = [
  {
    category: "Joias",
    eyebrow: "Joias",
    title: "Um brilho discreto, todos os dias",
    cta: "Ver joias",
    image: storyJoias.url,
    alt: "Mulher com colar de meia-lua e brincos dourados",
  },
  {
    category: "Malas",
    eyebrow: "Malas",
    title: "Feitas para andar consigo",
    cta: "Ver malas",
    image: storyMalas.url,
    alt: "Homem a caminhar na rua com uma mala de pele ao ombro",
  },
] as const;

function Index() {
  const { data: products } = useSuspenseQuery(productsQueryOptions);
  // Os quatro primeiros produtos, pela ordem definida no Shopify.
  const featured = products.slice(0, 4);
  const categories = categoriesOf(products);

  return (
    <>
      {/* Abertura: fotografia de ponta a ponta com o título por cima */}
      <section className="relative isolate flex min-h-[78svh] items-end overflow-hidden md:min-h-[620px]">
        <img
          src={heroAsset.url}
          alt="Mulher com óculos de sol, mala de pele e relógio da Aura Acessórios"
          fetchPriority="high"
          width={1536}
          height={1024}
          className="absolute inset-0 -z-20 size-full object-cover object-[50%_20%]"
        />
        {/* Sombra por baixo do texto, para se ler bem sobre a fotografia */}
        <div className="absolute inset-0 -z-10 bg-linear-to-t from-primary/90 via-primary/35 to-transparent md:bg-linear-to-r md:from-primary/85 md:via-primary/30" />
        <div className="mx-auto w-full max-w-6xl px-4 pb-10 pt-40 text-primary-foreground sm:px-6 md:pb-20">
          <p className="text-xs font-medium uppercase tracking-[0.3em]">Nova coleção</p>
          <h1 className="mt-4 max-w-xl text-5xl font-medium leading-[1.02] sm:text-6xl lg:text-7xl">
            Detalhes que <em className="font-normal">dizem</em> quem é.
          </h1>
          <p className="mt-5 max-w-md text-base text-primary-foreground/85 sm:text-lg">
            Relógios, joias, malas e óculos de sol escolhidos peça a peça, para usar todos os dias.
          </p>
          <Button
            asChild
            size="lg"
            className="mt-7 h-12 rounded-full bg-background px-7 text-base text-foreground hover:bg-background/90"
          >
            <Link to="/produtos">
              Ver a coleção
              <ArrowRight />
            </Link>
          </Button>
        </div>
      </section>

      {/* Atalhos para cada categoria */}
      {categories.length > 0 && (
        <section className="border-b border-border/70 bg-secondary/60">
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

      {/* Produtos em destaque */}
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

      {/* Blocos de história */}
      <section className="mx-auto grid max-w-6xl gap-4 px-4 pt-14 sm:px-6 md:grid-cols-2 md:gap-6 md:pt-20">
        {STORIES.map((story) => (
          <Link
            key={story.category}
            to="/produtos"
            search={{ categoria: story.category }}
            className="group relative isolate flex aspect-[4/5] items-end overflow-hidden rounded-lg bg-sand"
          >
            <img
              src={story.image}
              alt={story.alt}
              loading="lazy"
              width={1152}
              height={1440}
              className="absolute inset-0 -z-20 size-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 -z-10 bg-linear-to-t from-primary/85 via-primary/15 to-transparent" />
            <div className="p-6 text-primary-foreground sm:p-8">
              <p className="text-xs font-medium uppercase tracking-[0.3em]">{story.eyebrow}</p>
              <h2 className="mt-3 max-w-sm text-3xl font-medium leading-tight sm:text-4xl">
                {story.title}
              </h2>
              <span className="mt-5 inline-flex items-center gap-2 border-b border-primary-foreground/70 pb-1 text-sm font-medium">
                {story.cta}
                <ArrowRight className="size-4" />
              </span>
            </div>
          </Link>
        ))}
      </section>
    </>
  );
}
