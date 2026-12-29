/**
 * Mantém o carrinho em dia com o Shopify: lê o carrinho guardado no aparelho
 * ao abrir a loja e volta a confirmar sempre que o cliente regressa ao separador
 * (por exemplo, depois de pagar noutra janela).
 */
import { useEffect } from "react";
import { useCartStore } from "@/stores/cartStore";

export function useCartSync() {
  const syncCart = useCartStore((state) => state.syncCart);

  useEffect(() => {
    void Promise.resolve(useCartStore.persist?.rehydrate()).then(() => syncCart());
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") void syncCart();
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [syncCart]);
}
