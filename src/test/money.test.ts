import { describe, expect, it } from "vitest";
import { cartCount, cartTotal, formatPrice } from "@/lib/money";

describe("money", () => {
  it("formats kwanza prices with grouped thousands", () => {
    expect(formatPrice("85000.0", "AOA")).toBe("85\u00a0000\u00a0Kz");
    expect(formatPrice(12000, "AOA")).toBe("12\u00a0000\u00a0Kz");
  });

  it("adds up price times quantity for the cart total", () => {
    const items = [
      { price: { amount: "85000.0", currencyCode: "AOA" }, quantity: 1 },
      { price: { amount: "12000.0", currencyCode: "AOA" }, quantity: 3 },
    ];
    expect(cartTotal(items)).toBe(121000);
    expect(cartCount(items)).toBe(4);
  });
});
