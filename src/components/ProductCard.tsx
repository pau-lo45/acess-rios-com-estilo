/**
 * Cartão de um produto, usado nas listas (início, loja e favoritos).
 * Mostra a fotografia, a categoria, o nome, o preço, o coração de favoritos
 * e um botão para pôr no carrinho.
 */
import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Loader2, Plus } from "lucide-react";
import { toast } from "sonner";
import { FavoriteButton } from "@/components/FavoriteButton";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/money";
import type { ShopifyProduct } from "@/lib/shopify";
import { useCartStore } from "@/stores/cartStore";

export function ProductCard({ product, eager = false }: { product: ShopifyProduct; eager?: boolean }) {
  const addItem = useCartStore((s) => s.addItem);
  const [pending, setPending] = useState(false);
  const { node } = product;
  const image = node.images.edges[0]?.node;
  const variants = node.variants.edges.map((e) => e.node);
  // Produtos com tamanhos/cores: o cliente tem de escolher na página do produto.
  const hasChoices = variants.length > 1;
  const variant = variants.find((v) => v.availableForSale);
  const price = node.priceRange.minVariantPrice;

  const handleAdd = async () => {
    if (!variant) return;
    setPending(true);
    const ok = await addItem({
      product,
      variantId: variant.id,
      variantTitle: variant.title,
      price: variant.price,
      quantity: 1,
      selectedOptions: variant.selectedOptions,
    });
    setPending(false);
    if (ok) toast.success(`${node.title} adicionado ao carrinho`);
    else toast.error("Não foi possível adicionar ao carrinho. Tente novamente.");
  };

  return (
    <article className="group flex flex-col">
      <div className="relative">
        <Link
          to="/produto/$handle"
          params={{ handle: node.handle }}
          className="block aspect-[4/5] overflow-hidden rounded-lg bg-sand"
        >
          {image && (
            <img
              src={image.url}
              alt={image.altText ?? node.title}
              // As primeiras fotografias da página carregam logo; as restantes só ao aproximar.
              loading={eager ? "eager" : "lazy"}
              width={800}
              height={1000}
              className="size-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
          )}
        </Link>
        <FavoriteButton handle={node.handle} title={node.title} className="absolute right-2 top-2" />
      </div>
      <div className="mt-3 flex flex-1 flex-col">
        {node.productType && (
          <p className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
            {node.productType}
          </p>
        )}
        <h3 className="mt-1 text-lg font-medium leading-snug">
          <Link to="/produto/$handle" params={{ handle: node.handle }} className="hover:text-clay">
            {node.title}
          </Link>
        </h3>
        <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{node.description}</p>
        <p className="mt-2 font-semibold">{formatPrice(price.amount, price.currencyCode)}</p>
        <div className="mt-auto pt-3">
          {hasChoices ? (
            <Button asChild variant="outline" className="h-10 w-full rounded-full">
              <Link to="/produto/$handle" params={{ handle: node.handle }}>
                Escolher opções
              </Link>
            </Button>
          ) : (
            <Button
              onClick={() => void handleAdd()}
              disabled={pending || !variant}
              className="h-10 w-full rounded-full"
              aria-label={`Adicionar ${node.title} ao carrinho`}
            >
              {pending ? <Loader2 className="animate-spin" /> : <Plus />}
              {variant ? "Adicionar" : "Esgotado"}
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}
