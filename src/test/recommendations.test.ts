import { describe, expect, it } from "vitest";
import { rankSimilar } from "@/lib/recommendations";

describe("rankSimilar", () => {
  const products = [
    { handle: "relogio", vector: [1, 0] },
    { handle: "pulseira", vector: [0.9, 0.1] },
    { handle: "colar", vector: [0.5, 0.5] },
    { handle: "lenco", vector: [0, 1] },
  ];

  it("suggests the closest other products first and never the product itself", () => {
    expect(rankSimilar(products)["relogio"]).toEqual(["pulseira", "colar", "lenco"]);
    expect(rankSimilar(products)["lenco"]).toEqual(["colar", "pulseira", "relogio"]);
  });

  it("suggests at most the requested number of products", () => {
    expect(rankSimilar(products, 2)["relogio"]).toEqual(["pulseira", "colar"]);
  });
});
