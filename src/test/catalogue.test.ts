import { describe, expect, it } from "vitest";
import {
  buildSearch,
  categoriesOf,
  countLabel,
  filterProducts,
  sortProducts,
} from "@/lib/catalogue";
import type { ShopifyProduct } from "@/lib/shopify";
import { toggleHandle } from "@/stores/favoritesStore";

function product(title: string, productType: string, amount: string): ShopifyProduct {
  return {
    node: {
      id: title,
      title,
      description: "",
      handle: title.toLowerCase(),
      productType,
      priceRange: { minVariantPrice: { amount, currencyCode: "AOA" } },
      images: { edges: [] },
      variants: { edges: [] },
      options: [],
    },
  };
}

const catalogue = [
  product("Relógio Solis", "Relógios", "85000.0"),
  product("Óculos de Sol Maré", "Óculos", "32000.0"),
  product("Colar Lua", "Joias", "18500.0"),
  product("Brincos Brisa", "Joias", "12000.0"),
  product("Pulseira Sol", "Joias", "20000.0"),
  product("Lenço Kianda", "Lenços", "50000.0"),
];
const titles = (list: ShopifyProduct[]) => list.map((p) => p.node.title);

describe("catálogo", () => {
  it("lista cada categoria uma só vez", () => {
    expect(categoriesOf(catalogue)).toEqual(["Relógios", "Óculos", "Joias", "Lenços"]);
  });

  it("filtra por categoria", () => {
    expect(titles(filterProducts(catalogue, { categoria: "Joias" }))).toEqual([
      "Colar Lua",
      "Brincos Brisa",
      "Pulseira Sol",
    ]);
  });

  it("pesquisa sem depender de acentos nem de maiúsculas", () => {
    expect(titles(filterProducts(catalogue, { q: "oculos" }))).toEqual(["Óculos de Sol Maré"]);
    expect(titles(filterProducts(catalogue, { q: "RELOGIO" }))).toEqual(["Relógio Solis"]);
  });

  it("põe cada preço num único intervalo, com o limite no mais barato", () => {
    expect(titles(filterProducts(catalogue, { preco: "ate-20000" }))).toEqual([
      "Colar Lua",
      "Brincos Brisa",
      "Pulseira Sol",
    ]);
    expect(titles(filterProducts(catalogue, { preco: "20000-50000" }))).toEqual([
      "Óculos de Sol Maré",
      "Lenço Kianda",
    ]);
    expect(titles(filterProducts(catalogue, { preco: "mais-50000" }))).toEqual(["Relógio Solis"]);
  });

  it("ordena por preço e por nome sem alterar a lista original", () => {
    expect(titles(sortProducts(catalogue, "preco-asc"))[0]).toBe("Brincos Brisa");
    expect(titles(sortProducts(catalogue, "preco-desc"))[0]).toBe("Relógio Solis");
    expect(titles(sortProducts(catalogue, "nome"))).toEqual([
      "Brincos Brisa",
      "Colar Lua",
      "Lenço Kianda",
      "Óculos de Sol Maré",
      "Pulseira Sol",
      "Relógio Solis",
    ]);
    expect(titles(catalogue)[0]).toBe("Relógio Solis");
  });

  it("deixa o endereço sem campos vazios", () => {
    expect(buildSearch({ categoria: "Joias", q: "  ", ordem: "destaque", preco: undefined })).toEqual({
      categoria: "Joias",
    });
  });

  it("escreve a contagem no singular e no plural", () => {
    expect(countLabel(1)).toBe("1 artigo");
    expect(countLabel(8)).toBe("8 artigos");
  });
});

describe("favoritos", () => {
  it("guarda um produto novo e remove um já guardado", () => {
    expect(toggleHandle(["a"], "b")).toEqual(["a", "b"]);
    expect(toggleHandle(["a", "b"], "a")).toEqual(["b"]);
  });
});
