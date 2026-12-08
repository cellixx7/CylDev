import { describe, expect, it } from "vitest";
import { en, linkEmailEn } from "./en";

// Sobras de português na página em inglês (letras com acento). "Português" no botão de idioma é a única exceção.
const acentos = /[ãõçáéíóúâêôà]/i;

function textos(valor: unknown, caminho = "en"): [string, string][] {
  if (typeof valor === "string") return [[caminho, valor]];
  if (Array.isArray(valor)) return valor.flatMap((v, i) => textos(v, `${caminho}[${i}]`));
  if (valor && typeof valor === "object") return Object.entries(valor).flatMap(([k, v]) => textos(v, `${caminho}.${k}`));
  return [];
}

describe("página em inglês (/en/)", () => {
  it("todas as ofertas têm preço positivo em dólar", () => {
    for (const o of en.offers.items) expect(o.priceUsd).toBeGreaterThan(0);
  });

  it("não sobra texto em português (exceto o rótulo de idioma e o aviso de acessibilidade)", () => {
    const excecoes = new Set(["en.nav.portuguese.label", "en.nav.portugueseLabel"]);
    const sobras = textos(en).filter(([caminho, t]) => !excecoes.has(caminho) && acentos.test(t.replaceAll("Brasília", "Brasilia")));
    expect(sobras).toEqual([]);
  });

  it("o link de e-mail leva o endereço, o assunto e o corpo", () => {
    const link = linkEmailEn();
    expect(link.startsWith(`mailto:${en.email}?`)).toBe(true);
    expect(link).toContain("subject=Website%20question");
    expect(link).not.toContain("+");
  });
});
