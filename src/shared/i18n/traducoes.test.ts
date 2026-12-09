import { resolve } from "node:path";
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { lerLista } from "../../../scripts/textos-arquivos";
import { aplicar, coletar, ehTexto, idDoTexto } from "../../../scripts/textos-ast";
import { orcamento } from "../../content/textos";
import ativos from "./ativos.json" with { type: "json" };

const i18n = (...p: string[]) => resolve(__dirname, "../../content/i18n", ...p);
const ignorados = new Set(lerLista(i18n("ignorar.txt")).map((l) => l.id));
const base = lerLista(i18n("pt.txt")).filter((l) => !ignorados.has(l.id));
const marcadores = (t: string) => (t.match(/\{\d+\}/g) ?? []).sort().join(",");

describe("troca dos textos no código", () => {
  const traduzir = async (codigo: string, t: Record<string, string>, lang: "ts" | "tsx" = "ts") =>
    aplicar(codigo, await coletar(codigo, lang), new Map(Object.entries(t).map(([k, v]) => [idDoTexto(k), v])));

  it("traduz também o que está dentro das expressões de um template traduzido", async () => {
    const codigo = 'const f = (n: number, x: string) => `${n} de ${n === 1 ? "pergunta nova" : "perguntas novas"}${x ? ` sobre ${x}` : ""}.`;';
    expect(await traduzir(codigo, { "{1} de {2}{3}.": "{2}{3}: {1}", "pergunta nova": "new question", "perguntas novas": "new questions", " sobre {1}": " about {1}" })).toBe(
      'const f = (n: number, x: string) => `${n === 1 ? "new question" : "new questions"}${x ? ` about ${x}` : ""}: ${n}`;',
    );
  });

  it("traduz o que está dentro de um template sem tradução própria", async () => {
    expect(await traduzir('const a = `${x ? "a partir de " : ""}${v}`;', { "a partir de ": "from " })).toBe('const a = `${x ? "from " : ""}${v}`;');
  });

  it("palavra solta: traduz no JSX e entre crases, nunca num literal (pode ser código)", async () => {
    expect(await traduzir('const a = <b title="x">estimativa</b>; const t = `estimativa`; const tipo = "estimativa";', { estimativa: "estimate" }, "tsx")).toBe(
      'const a = <b title="x">{"estimate"}</b>; const t = `estimate`; const tipo = "estimativa";',
    );
  });

  it("frase com parênteses ou número não é confundida com classe do Tailwind", () => {
    for (const chave of ["{1}% de desconto (piloto)", " (abre em outra aba)", "3 itens"]) expect(ehTexto({ tipo: "literal", chave }), chave).toBe(true);
    for (const chave of ["mt-3 flex", "grid-cols-[1fr_2fr] gap-2", "md:hidden"]) expect(ehTexto({ tipo: "literal", chave }), chave).toBe(false);
  });
});

describe.each(["en", "es", "fr", "zh", "hi", "ar", "bn", "ru", "ur"])("pagamento de fora do Brasil: %s", (codigo) => {
  const textos = new Map(lerLista(i18n(codigo, "textos.txt")).map((l) => [l.id, l.texto]));
  it("o cliente paga por PayPal ou Stripe, nunca por Pix", () => {
    for (const pt of ["Entrada de 50% por Pix", "Pagamento por Pix. Emito recibo.", orcamento.carrinho.privacidade]) {
      const traducao = textos.get(idDoTexto(pt)) ?? "";
      expect(traducao, pt).toContain("PayPal");
      expect(traducao, pt).toContain("Stripe");
    }
    // Pix só sobra como recurso do sistema vendido (pergunta de pagamento em perguntasSistema.ts).
    const comPix = [...textos].filter(([, t]) => /pix/i.test(t)).map(([id]) => id);
    const doSistema = base.filter((l) => /Pix e cartão/.test(l.texto)).map((l) => l.id);
    expect(comPix.filter((id) => !doSistema.includes(id))).toEqual([]);
    expect(readFileSync(i18n(codigo, "meta.json"), "utf8")).not.toMatch(/pix/i);
  });
});

describe.each(ativos.filter((c) => c !== "pt"))("tradução %s (idioma no ar)", (codigo) => {
  const traduzido = new Map(lerLista(i18n(codigo, "textos.txt")).map((l) => [l.id, l.texto]));

  it("cobre todos os textos do site", () => {
    const faltam = base.filter((l) => !traduzido.has(l.id)).map((l) => l.texto);
    expect(faltam).toEqual([]);
  });
  it("mantém os marcadores {1}, {2}... de cada texto", () => {
    const erradas = base
      .filter((l) => traduzido.has(l.id) && marcadores(traduzido.get(l.id)!) !== marcadores(l.texto))
      .map((l) => l.texto);
    expect(erradas).toEqual([]);
  });
  it("tem os títulos e descrições das páginas (meta.json)", () => {
    expect(existsSync(i18n(codigo, "meta.json"))).toBe(true);
  });
});
