/**
 * Página de um produto (/produto/nome-do-produto).
 * Mostra as fotografias, o preço, a descrição, a escolha de tamanho/cor
 * (quando existe) e os botões de carrinho e de favoritos.
 */
import { useState } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, notFound, type ErrorComponentProps } from "@tanstack/react-router";
import { ArrowLeft, Loader2, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { FavoriteButton } from "@/components/FavoriteButton";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/money";
import { productQueryOptions } from "@/lib/shopify";
import { cn } from "@/lib/utils";
import { useCartStore } from "@/stores/cartStore";

export const Route = createFileRoute("/produto/$handle")({
  // Cada produto entra no mapa do site (ver src/routes/sitemap[.]xml.ts).
  staticData: { sitemap: true },
  // Vai buscar o produto ao Shopify; se não existir, mostra "Produto não encontrado".
  loader: async ({ context, params }) => {
    const product = await context.queryClient.ensureQueryData(productQueryOptions(params.handle));
    if (!product) throw notFound();
    return product;
  },
  // Título e imagem que aparecem no Google e ao partilhar a ligação.
  head: ({ loaderData }) => {
    if (!loaderData) {
      return {
        meta: [{ title: "Produto — Aura Acessórios" }, { name: "robots", content: "noindex" }],
      };
    }
    const title = `${loaderData.title} — Aura Acessórios`;
    const description = loaderData.description.slice(0, 155);
    const image = loaderData.images.edges[0]?.node.url;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "product" },
        { name: "twitter:card", content: "summary_large_image" },
        ...(image
          ? [
              { property: "og:image", content: image },
              { name: "twitter:image", content: image },
            ]
          : []),
      ],
    };
  },
  component: ProductPage,
  errorComponent: ProductError,
  notFoundComponent: ProductNotFound,
});

function ProductError({ error }: ErrorComponentProps) {
  console.error(error);
  return (
    <p className="p-10 text-center text-muted-foreground">
      Não foi possível carregar este produto. Atualize a página para tentar novamente.
    </p>
  );
}

function ProductNotFound() {
  return (
    <div className="mx-auto max-w-md px-4 py-20 text-center">
      <h1 className="text-3xl font-medium">Produto não encontrado</h1>
      <p className="mt-2 text-muted-foreground">Este artigo já não está disponível.</p>
      <Button asChild className="mt-6 rounded-full">
        <Link to="/produtos">Ver a loja</Link>
      </Button>
    </div>
  );
}

function ProductPage() {
  const { handle } = Route.useParams();
  const { data: product } = useSuspenseQuery(productQueryOptions(handle));
  const addItem = useCartStore((s) => s.addItem);
  const [pending, setPending] = useState(false);
  const [activeImage, setActiveImage] = useState(0);
  const [selected, setSelected] = useState<Record<string, string>>({});

  if (!product) return <ProductNotFound />;

  // Variantes = combinações de tamanho/cor. "Default Title" significa que não há escolha a fazer.
  const variants = product.variants.edges.map((e) => e.node);
  const options = product.options.filter(
    (o) => !(o.values.length === 1 && o.values[0] === "Default Title"),
  );
  const firstAvailable = variants.find((v) => v.availableForSale) ?? variants[0];
  // O que está escolhido em cada opção: a escolha do cliente ou, se ainda não escolheu, a primeira disponível.
  const choice = (name: string) =>
    selected[name] ?? firstAvailable?.selectedOptions.find((o) => o.name === name)?.value;
  const variant =
    variants.find((v) => v.selectedOptions.every((o) => choice(o.name) === o.value)) ??
    firstAvailable;
  const images = product.images.edges.map((e) => e.node);
  const image = images[activeImage] ?? images[0];
  const price = variant?.price ?? product.priceRange.minVariantPrice;
  const canBuy = Boolean(variant?.availableForSale);

  // Põe a variante escolhida no carrinho do Shopify e avisa o cliente do resultado.
  const handleAdd = async () => {
    if (!variant) return;
    setPending(true);
    const ok = await addItem({
      product: { node: product },
      variantId: variant.id,
      variantTitle: variant.title,
      price: variant.price,
      quantity: 1,
      selectedOptions: variant.selectedOptions,
    });
    setPending(false);
    if (ok) toast.success(`${product.title} adicionado ao carrinho`);
    else toast.error("Não foi possível adicionar ao carrinho. Tente novamente.");
  };

  return (
    <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6 md:pt-10">
      <Link
        to="/produtos"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Voltar à loja
      </Link>

      <div className="mt-5 grid gap-8 md:grid-cols-2 md:gap-14">
        <div>
          <div className="aspect-[4/5] overflow-hidden rounded-lg bg-sand">
            {image && (
              <img
                src={image.url}
                alt={image.altText ?? product.title}
                fetchPriority="high"
                width={1152}
                height={1440}
                className="size-full object-cover"
              />
            )}
          </div>
          {images.length > 1 && (
            <div className="mt-3 flex gap-2">
              {images.map((img, index) => (
                <button
                  key={img.url}
                  type="button"
                  aria-label={`Ver imagem ${index + 1}`}
                  onClick={() => setActiveImage(index)}
                  className={cn(
                    "h-20 w-16 overflow-hidden rounded-md border-2",
                    index === activeImage ? "border-clay" : "border-transparent",
                  )}
                >
                  <img src={img.url} alt="" loading="lazy" className="size-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="md:pt-6">
          {product.productType && (
            <p className="text-xs font-medium uppercase tracking-[0.3em] text-clay">
              {product.productType}
            </p>
          )}
          <div className="mt-3 grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
            <h1 className="text-4xl font-medium leading-tight sm:text-5xl">{product.title}</h1>
            <FavoriteButton
              handle={product.handle}
              title={product.title}
              className="mt-1 border border-border"
            />
          </div>
          <p data-testid="product-price" className="mt-4 text-2xl font-semibold">
            {formatPrice(price.amount, price.currencyCode)}
          </p>
          <p className="mt-5 max-w-prose leading-relaxed text-muted-foreground">
            {product.description}
          </p>

          {options.map((option) => (
            <fieldset key={option.name} className="mt-6">
              <legend className="text-sm font-medium">{option.name}</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {option.values.map((value) => {
                  const active = choice(option.name) === value;
                  return (
                    <button
                      key={value}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSelected((prev) => ({ ...prev, [option.name]: value }))}
                      className={cn(
                        "min-w-12 rounded-full border px-4 py-2 text-sm font-medium transition-colors",
                        active
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-background hover:border-clay",
                      )}
                    >
                      {value}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          ))}

          <Button
            onClick={() => void handleAdd()}
            disabled={pending || !canBuy}
            size="lg"
            className="mt-8 h-12 w-full rounded-full text-base md:max-w-sm"
          >
            {pending ? <Loader2 className="animate-spin" /> : <ShoppingBag />}
            {canBuy ? "Adicionar ao carrinho" : "Esgotado"}
          </Button>
        </div>
      </div>
    </div>
  );
}
