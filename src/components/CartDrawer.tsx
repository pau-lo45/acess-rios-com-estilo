/**
 * Carrinho: o botão do saco no topo e o painel que desliza da direita,
 * com os artigos, as quantidades, o total e o botão para pagar no Shopify.
 */
import { useEffect, useState } from "react";
import { ArrowUpRight, Loader2, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cartCount, cartTotal, formatPrice } from "@/lib/money";
import { useCartStore } from "@/stores/cartStore";

export function CartDrawer() {
  const [isOpen, setIsOpen] = useState(false);
  const items = useCartStore((s) => s.items);
  const isLoading = useCartStore((s) => s.isLoading);
  const isSyncing = useCartStore((s) => s.isSyncing);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const getCheckoutUrl = useCartStore((s) => s.getCheckoutUrl);
  const syncCart = useCartStore((s) => s.syncCart);

  const totalItems = cartCount(items);
  const totalPrice = cartTotal(items);
  const currency = items[0]?.price.currencyCode ?? "AOA";

  useEffect(() => {
    if (isOpen) void syncCart();
  }, [isOpen, syncCart]);

  const handleCheckout = () => {
    const checkoutUrl = getCheckoutUrl();
    if (checkoutUrl) {
      window.open(checkoutUrl, "_blank");
      setIsOpen(false);
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon-lg"
          className="relative rounded-full"
          aria-label={`Carrinho, ${totalItems} ${totalItems === 1 ? "artigo" : "artigos"}`}
        >
          <ShoppingBag className="size-5" />
          {totalItems > 0 && (
            <span
              data-testid="cart-count"
              className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-clay px-1 text-[11px] font-semibold text-clay-foreground"
            >
              {totalItems}
            </span>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent className="flex h-full w-full flex-col sm:max-w-md">
        <SheetHeader className="shrink-0 text-left">
          <SheetTitle className="font-display text-2xl font-medium">O seu carrinho</SheetTitle>
          <SheetDescription>
            {totalItems === 0
              ? "Ainda não adicionou nenhum artigo."
              : `${totalItems} ${totalItems === 1 ? "artigo" : "artigos"} no carrinho`}
          </SheetDescription>
        </SheetHeader>

        <div className="flex min-h-0 flex-1 flex-col pt-4">
          {items.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center text-center">
              <ShoppingBag className="mb-4 size-10 text-muted-foreground" />
              <p className="text-muted-foreground">O carrinho está vazio</p>
            </div>
          ) : (
            <>
              <ul className="min-h-0 flex-1 space-y-5 overflow-y-auto pr-1">
                {items.map((item) => {
                  const image = item.product.node.images.edges[0]?.node;
                  const options = item.selectedOptions
                    .filter((o) => o.value !== "Default Title")
                    .map((o) => o.value)
                    .join(" · ");
                  return (
                    <li
                      key={item.variantId}
                      className="grid grid-cols-[auto_minmax(0,1fr)_auto] gap-3"
                    >
                      <div className="h-20 w-16 shrink-0 overflow-hidden rounded-md bg-sand">
                        {image && (
                          <img
                            src={image.url}
                            alt={image.altText ?? item.product.node.title}
                            className="size-full object-cover"
                          />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-medium">{item.product.node.title}</p>
                        {options && <p className="text-sm text-muted-foreground">{options}</p>}
                        <p className="mt-1 text-sm font-semibold">
                          {formatPrice(item.price.amount, item.price.currencyCode)}
                        </p>
                      </div>
                      <div className="flex shrink-0 flex-col items-end justify-between">
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`Remover ${item.product.node.title}`}
                          disabled={isLoading}
                          onClick={() => void removeItem(item.variantId)}
                        >
                          <Trash2 />
                        </Button>
                        <div className="flex items-center gap-1">
                          <Button
                            variant="outline"
                            size="icon-sm"
                            aria-label="Diminuir quantidade"
                            disabled={isLoading}
                            onClick={() => void updateQuantity(item.variantId, item.quantity - 1)}
                          >
                            <Minus />
                          </Button>
                          <span className="w-6 text-center text-sm tabular-nums">
                            {item.quantity}
                          </span>
                          <Button
                            variant="outline"
                            size="icon-sm"
                            aria-label="Aumentar quantidade"
                            disabled={isLoading}
                            onClick={() => void updateQuantity(item.variantId, item.quantity + 1)}
                          >
                            <Plus />
                          </Button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>

              <div className="shrink-0 space-y-4 border-t pt-4">
                <div className="flex items-baseline justify-between">
                  <span className="text-sm uppercase tracking-widest text-muted-foreground">
                    Total
                  </span>
                  <span data-testid="cart-total" className="font-display text-2xl font-medium">
                    {formatPrice(totalPrice, currency)}
                  </span>
                </div>
                <Button
                  onClick={handleCheckout}
                  size="lg"
                  className="h-12 w-full rounded-full text-base"
                  disabled={isLoading || isSyncing}
                >
                  {isLoading || isSyncing ? (
                    <Loader2 className="animate-spin" />
                  ) : (
                    <>
                      Finalizar compra
                      <ArrowUpRight />
                    </>
                  )}
                </Button>
                <p className="text-center text-xs text-muted-foreground">
                  O pagamento abre numa página segura do Shopify.
                </p>
              </div>
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
