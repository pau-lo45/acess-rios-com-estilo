import { useEffect } from "react";
import { useFavoritesStore } from "@/stores/favoritesStore";

/** Lê os favoritos guardados no aparelho, uma vez, depois de a página aparecer. */
export function useFavoritesSync() {
  useEffect(() => {
    void Promise.resolve(useFavoritesStore.persist?.rehydrate()).then(() =>
      useFavoritesStore.setState({ hydrated: true }),
    );
  }, []);
}
