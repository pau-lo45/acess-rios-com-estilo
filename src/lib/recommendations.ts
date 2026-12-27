import type { ShopifyProductNode } from "@/lib/shopify";

export const RECOMMENDATION_LIMIT = 4;

export interface EmbeddedProduct {
  handle: string;
  vector: number[];
}

/** Text the AI reads to understand what a product is. */
export function productText(
  product: Pick<ShopifyProductNode, "title" | "productType" | "description">,
): string {
  return [product.title, product.productType, product.description]
    .filter((part) => part.length > 0)
    .join("\n");
}

function cosine(a: number[], b: number[]): number {
  let dot = 0;
  let normA = 0;
  let normB = 0;
  const length = Math.min(a.length, b.length);
  for (let i = 0; i < length; i++) {
    const x = a[i] ?? 0;
    const y = b[i] ?? 0;
    dot += x * y;
    normA += x * x;
    normB += y * y;
  }
  if (normA === 0 || normB === 0) return 0;
  return dot / Math.sqrt(normA * normB);
}

/** For each product, the handles of the closest other products, best match first. */
export function rankSimilar(
  products: EmbeddedProduct[],
  limit: number = RECOMMENDATION_LIMIT,
): Record<string, string[]> {
  const result: Record<string, string[]> = {};
  for (const product of products) {
    result[product.handle] = products
      .filter((other) => other.handle !== product.handle)
      .map((other) => ({ handle: other.handle, score: cosine(product.vector, other.vector) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map((entry) => entry.handle);
  }
  return result;
}
