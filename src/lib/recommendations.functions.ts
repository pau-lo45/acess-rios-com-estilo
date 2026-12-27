import { createServerFn } from "@tanstack/react-start";
import { setResponseHeader } from "@tanstack/react-start/server";
import { buildRecommendations } from "./recommendations.server";

export interface RecommendationsResult {
  recommendations: Record<string, string[]>;
  error: string | null;
}

// Takes no input on purpose: the catalogue is read on the server, so a caller cannot
// make the AI process text of their own.
export const getRecommendations = createServerFn({ method: "GET" }).handler(
  async (): Promise<RecommendationsResult> => {
    try {
      const recommendations = await buildRecommendations();
      // Same answer for every visitor: let browsers reuse it for a day instead of
      // asking the AI again.
      setResponseHeader("Cache-Control", "public, max-age=86400");
      return { recommendations, error: null };
    } catch (error) {
      console.error("Recommendations failed", error);
      setResponseHeader("Cache-Control", "no-store");
      return { recommendations: {}, error: "unavailable" };
    }
  },
);
