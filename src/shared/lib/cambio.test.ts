import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { cambio, tarefasRapidasLiquidoUsd } from "../../content/cambio";
import { lerLista } from "../../../scripts/textos-arquivos";
import { formatarMoeda, fracaoDeDescontos, reaisParaMoeda, valorACobrar } from "./cambio";

describe("valorACobrar", () => {
  it("soma a tarifa fixa, desconta tarifa, spread e IOF e arredonda para cima", () => {
    expect(fracaoDeDescontos()).toBeCloseTo(0.1028, 6);
    expect(valorACobrar(39)).toBe(44);
    expect(valorACobrar(29)).toBe(33);
    expect(valorACobrar(49)).toBe(55);
  });
  it("o valor cobrado, depois dos descontos, cobre o líquido", () => {
    for (const liquido of [29, 39, 49, 53.57, 120]) {
      const bruto = valorACobrar(liquido);
      expect(bruto * (1 - fracaoDeDescontos()) - cambio.tarifaFixa).toBeGreaterThanOrEqual(liquido);
    }
  });
  it("converte reais pela cotação de cada moeda", () => {
    expect(reaisParaMoeda(300, "USD")).toBe(valorACobrar(300 / 5.6));
    expect(reaisParaMoeda(300, "EUR")).toBe(valorACobrar(300 / 6.08));
    expect(reaisParaMoeda(300, "USD")).toBeGreaterThan(reaisParaMoeda(300, "EUR"));
  });
});

describe("formatarMoeda", () => {
  it("usa US$ e €, com espaço que não quebra a linha", () => {
    expect(formatarMoeda(44, "USD")).toBe("US$\u00a044");
    expect(formatarMoeda(41, "EUR")).toBe("€\u00a041");
  });
});

describe("valores das tarefas rápidas nas traduções", () => {
  const ids = { limpeza: "d6K8j1", "um-problema": "303ePU", formulario: "1TGfw3", extrair: "ZgbxF2" } as const;
  const raiz = resolve(import.meta.dirname, "../../..");
  for (const idioma of ["en", "es", "fr", "zh", "hi", "ar", "bn", "ru", "ur"]) {
    it(`${idioma}: cada card mostra o valor calculado`, () => {
      const linhas = new Map(lerLista(resolve(raiz, "src/content/i18n", idioma, "textos.txt")).map((l) => [l.id, l.texto]));
      for (const [tarefa, id] of Object.entries(ids) as [keyof typeof ids, string][]) {
        const esperado = String(valorACobrar(tarefasRapidasLiquidoUsd[tarefa]));
        const texto = linhas.get(id) ?? "";
        expect(texto, `${idioma} ${id}`).toMatch(new RegExp(`(?<!\\d)${esperado}(?!\\d)`));
        expect(texto, `${idioma} ${id}: valor antigo`).not.toMatch(/(?<!\d)(39|29|49)(?!\d)/);
      }
    });
  }
});
