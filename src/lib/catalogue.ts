/**
 * Regras do catálogo: categorias, pesquisa, filtro por preço e ordenação.
 *
 * Tudo aqui são funções simples (sem React nem pedidos à internet), para poderem
 * ser usadas em qualquer página e testadas em `src/test/catalogue.test.ts`.
 * Os produtos em si vêm sempre do Shopify (ver `src/lib/shopify.ts`).
 */
import type { ShopifyProduct } from "@/lib/shopify";

/** Parâmetros que a página /produtos guarda no endereço (URL). */
export interface CatalogueSearch {
  categoria?: string;
  q?: string;
  ordem?: string;
  preco?: string;
}

/** Intervalos de preço em kwanzas. `max` em falta significa "sem limite". */
export const PRICE_BANDS = [
  { id: "ate-20000", label: "Até 20\u00a0000\u00a0Kz", min: 0, max: 20_000 },
  { id: "20000-50000", label: "20\u00a0000 – 50\u00a0000\u00a0Kz", min: 20_000, max: 50_000 },
  { id: "mais-50000", label: "Mais de 50\u00a0000\u00a0Kz", min: 50_000, max: null },
] as const;

/** Formas de ordenar a lista. "destaque" mantém a ordem que vem do Shopify. */
export const SORT_OPTIONS = [
  { id: "destaque", label: "Em destaque" },
  { id: "preco-asc", label: "Preço: mais baixo" },
  { id: "preco-desc", label: "Preço: mais alto" },
  { id: "nome", label: "Nome (A–Z)" },
] as const;

export const DEFAULT_SORT = "destaque";

/** Preço mais baixo do produto, como número. */
export function priceOf(product: ShopifyProduct): number {
  const value = Number.parseFloat(product.node.priceRange.minVariantPrice.amount);
  return Number.isFinite(value) ? value : 0;
}

/** Lista de categorias sem repetições, pela ordem em que aparecem no catálogo. */
export function categoriesOf(products: ShopifyProduct[]): string[] {
  return Array.from(
    new Set(products.map((p) => p.node.productType).filter((type) => type.length > 0)),
  );
}

/** Minúsculas e sem acentos, para "oculos" encontrar "Óculos". */
export function normalise(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

/** Aplica categoria, texto pesquisado e intervalo de preço. */
export function filterProducts(
  products: ShopifyProduct[],
  { categoria, q, preco }: CatalogueSearch,
): ShopifyProduct[] {
  const term = q ? normalise(q) : "";
  const band = PRICE_BANDS.find((b) => b.id === preco);

  return products.filter((product) => {
    const { node } = product;
    if (categoria && node.productType !== categoria) return false;

    if (term) {
      const haystack = normalise(`${node.title} ${node.productType} ${node.description}`);
      if (!haystack.includes(term)) return false;
    }

    if (band) {
      const price = priceOf(product);
      // O limite de cima pertence ao intervalo mais barato: 20 000 Kz conta como "Até 20 000".
      if (band.min > 0 && price <= band.min) return false;
      if (band.max !== null && price > band.max) return false;
    }
    return true;
  });
}

/** Devolve uma cópia ordenada; nunca altera a lista original. */
export function sortProducts(products: ShopifyProduct[], ordem?: string): ShopifyProduct[] {
  const list = [...products];
  switch (ordem) {
    case "preco-asc":
      return list.sort((a, b) => priceOf(a) - priceOf(b));
    case "preco-desc":
      return list.sort((a, b) => priceOf(b) - priceOf(a));
    case "nome":
      return list.sort((a, b) => normalise(a.node.title).localeCompare(normalise(b.node.title)));
    default:
      return list;
  }
}

/**
 * Monta os parâmetros do endereço sem campos vazios, para a URL ficar limpa
 * (por exemplo /produtos?categoria=Joias em vez de ?categoria=Joias&q=&preco=).
 */
export function buildSearch(search: {
  categoria?: string | undefined;
  q?: string | undefined;
  ordem?: string | undefined;
  preco?: string | undefined;
}): CatalogueSearch {
  const out: CatalogueSearch = {};
  if (search.categoria) out.categoria = search.categoria;
  if (search.q?.trim()) out.q = search.q.trim();
  if (search.ordem && search.ordem !== DEFAULT_SORT) out.ordem = search.ordem;
  if (search.preco) out.preco = search.preco;
  return out;
}

/** "1 artigo" / "8 artigos". */
export function countLabel(count: number): string {
  return `${count} ${count === 1 ? "artigo" : "artigos"}`;
}
