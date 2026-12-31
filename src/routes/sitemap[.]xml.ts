import { createFileRoute } from "@tanstack/react-router";
import { getRouterInstance } from "@tanstack/react-start";

import { storefrontApiRequest } from "@/lib/shopify";
import {
  isSitemapRouteIncluded,
  sitemapPathForLocation,
  sitemapStaticPaths,
  sitemapXML,
  type SitemapEntry,
} from "@/lib/sitemap";

// Endereço público da loja. Mude aqui se a loja passar a ter um domínio próprio.
const BASE_URL = "https://pocketful-accessory-market.lovable.app";

const PRODUCT_ROUTE_ID = "/produto/$handle";

const PRODUCT_HANDLES_QUERY = `
  query SitemapProducts($after: String) {
    products(first: 250, after: $after) {
      edges { node { handle } }
      pageInfo { hasNextPage endCursor }
    }
  }
`;

/** Identificadores de todos os produtos do Shopify, página a página. */
async function fetchAllProductHandles(): Promise<string[]> {
  const handles: string[] = [];
  let after: string | null = null;
  for (;;) {
    const data = await storefrontApiRequest(PRODUCT_HANDLES_QUERY, { after });
    const products = data?.data?.products;
    // Sem resposta do Shopify não devolvemos um mapa incompleto.
    if (!products) throw new Error("Shopify returned no products data for the sitemap");
    for (const edge of products.edges as Array<{ node: { handle: string } }>) {
      handles.push(edge.node.handle);
    }
    if (!products.pageInfo.hasNextPage) return handles;
    after = products.pageInfo.endCursor as string;
  }
}

export const Route = createFileRoute("/sitemap.xml")({
  staticData: { sitemap: false },
  server: {
    handlers: {
      GET: async () => {
        if (!BASE_URL) {
          return new Response("Sitemap domain not configured", {
            status: 503,
            headers: { "Cache-Control": "no-store" },
          });
        }
        const router = await getRouterInstance();
        const entries: SitemapEntry[] = sitemapStaticPaths(router).map((path) => ({ path }));
        // Uma linha por produto do Shopify.
        if (isSitemapRouteIncluded(router.routesById[PRODUCT_ROUTE_ID])) {
          for (const handle of await fetchAllProductHandles()) {
            const location = router.buildLocation({
              to: "/produto/$handle",
              params: { handle },
              search: () => ({}),
              hash: "",
            });
            const path = sitemapPathForLocation(router, location, PRODUCT_ROUTE_ID);
            if (path) entries.push({ path });
          }
        }
        if (entries.length === 0) {
          return new Response(
            'No pages are included in this sitemap. Check route decisions and ancestor exclusions. Setting "exclude-subtree" on the root excludes the entire site.',
            { status: 404, headers: { "Cache-Control": "no-store" } },
          );
        }
        return new Response(sitemapXML(BASE_URL, entries), {
          headers: { "Content-Type": "application/xml", "Cache-Control": "public, max-age=3600" },
        });
      },
    },
  },
});
