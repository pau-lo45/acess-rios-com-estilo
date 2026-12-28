/**
 * Favoritos do cliente.
 *
 * Guardamos apenas o identificador ("handle") de cada produto, no próprio
 * telemóvel/computador do cliente (localStorage). Não é preciso conta nem base
 * de dados, por isso não tem custos — mas os favoritos não passam de um
 * aparelho para outro.
 */
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

interface FavoritesStore {
  /** Handles dos produtos guardados, do mais antigo para o mais recente. */
  handles: string[];
  /** Fica `true` depois de lermos os favoritos guardados no aparelho. */
  hydrated: boolean;
  /** Guarda o produto se ainda não estiver guardado; caso contrário remove-o. */
  toggle: (handle: string) => boolean;
}

/** Regra pura de adicionar/remover, separada para poder ser testada. */
export function toggleHandle(handles: string[], handle: string): string[] {
  return handles.includes(handle) ? handles.filter((h) => h !== handle) : [...handles, handle];
}

export const useFavoritesStore = create<FavoritesStore>()(
  persist(
    (set, get) => ({
      handles: [],
      hydrated: false,
      toggle: (handle) => {
        // Nunca escrever por cima do que está guardado antes de o termos lido.
        if (!useFavoritesStore.persist?.hasHydrated()) void useFavoritesStore.persist?.rehydrate();
        const next = toggleHandle(get().handles, handle);
        set({ handles: next });
        return next.includes(handle);
      },
    }),
    {
      name: "aura-favoritos",
      storage: createJSONStorage(() => localStorage),
      // Lido só depois de a página aparecer (ver useFavoritesSync), para o
      // primeiro desenho no browser ser igual ao que veio do servidor.
      skipHydration: true,
      partialize: (state) => ({ handles: state.handles }),
    },
  ),
);
