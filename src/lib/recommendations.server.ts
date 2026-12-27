import { generateEmbeddings } from "@lovable.dev/ai-gateway";
import { productText, rankSimilar } from "@/lib/recommendations";
import { fetchProducts } from "@/lib/shopify";

// One AI call covers the whole catalogue: every product is embedded together and the
// closest matches for each one are worked out from those vectors.
export async function buildRecommendations(): Promise<Record<string, string[]>> {
  const products = (await fetchProducts()).map((p) => p.node);
  if (products.length < 2) return {};

  const response = await generateEmbeddings({
    model: "google/gemini-embedding-2",
    input: products.map((product) => productText(product)),
    encoding_format: "float",
  });

  const embedded = response.data.flatMap((item) => {
    const product = products[item.index];
    if (!product || !Array.isArray(item.embedding)) return [];
    return [{ handle: product.handle, vector: item.embedding }];
  });
  return rankSimilar(embedded);
}
