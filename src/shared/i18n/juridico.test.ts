// Páginas de leitura traduzidas (src/content/i18n/<idioma>/juridico.txt): o que dá para conferir sem ler o idioma.
// Números, links, artigos de lei e nomes têm de ser os mesmos do português. O sentido precisa de leitura (docs/decisoes/idiomas.md).
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { arquivosJuridicos, lerLista } from "../../../scripts/textos-arquivos";
import { coletar, ehTexto, idDoTexto } from "../../../scripts/textos-ast";
import { scriptDeteccao, traducoesJuridicas } from "../../../scripts/vite-idiomas";
import type { CodigoIdioma } from "./idiomas";

const raiz = resolve(__dirname, "../../..");
const i18n = (...p: string[]) => resolve(raiz, "src/content/i18n", ...p);
const ignorados = new Set(lerLista(i18n("ignorar.txt")).map((l) => l.id));

// Direto dos arquivos de origem: se alguém mudar um texto e não rodar extrair-textos.ts, o teste percebe do mesmo jeito.
const base = new Map<string, string>();
for (const arquivo of arquivosJuridicos) {
  for (const item of await coletar(readFileSync(resolve(raiz, arquivo), "utf8"), "ts")) {
    const id = idDoTexto(item.chave);
    if (ehTexto(item) && !ignorados.has(id)) base.set(id, item.chave);
  }
}

const achar = (re: RegExp) => (t: string) => (t.match(re) ?? []).sort();
const marcadores = achar(/\{\d+\}/g);
const links = achar(/\]\([^)\s]*\)/g);
const semMarcas = (t: string) => t.replace(/\{\d+\}/g, " ").replace(/\]\([^)\s]*\)/g, "] ");
const numeros = (t: string) => achar(/\d+(?:[.,]\d+)*/g)(semMarcas(t));
const incisos = (t: string) => achar(/\b(?:VIII|VII|VI|IV|IX|V|III|II|X)\b/g)(semMarcas(t));
const nomes = achar(
  /\b(?:LGPD|ANPD|Procon|CPF|CNPJ|Pix|PayPal|Stripe|EmailJS|Netlify|Gmail|GitHub|CylBot|WCAG|AA|Excel|Power BI|Microsoft|Google Drive|OneDrive|JavaScript|sessionStorage|localStorage|R\$)(?![A-Za-z])/g,
);

/** Escrita própria do idioma: a tradução de uma frase não pode ter ficado só com letras latinas. */
const escritas: Partial<Record<CodigoIdioma, RegExp>> = {
  zh: /\p{Script=Han}/u,
  hi: /\p{Script=Devanagari}/u,
  ar: /\p{Script=Arabic}/u,
  bn: /\p{Script=Bengali}/u,
  ru: /\p{Script=Cyrillic}/u,
  ur: /\p{Script=Arabic}/u,
};

const todos: CodigoIdioma[] = ["en", "es", "fr", "zh", "hi", "ar", "bn", "ru", "ur"];

describe.each(todos.filter((c) => existsSync(i18n(c, "juridico.txt"))))("páginas de leitura em %s", (codigo) => {
  const textos = new Map([...lerLista(i18n(codigo, "textos.txt")), ...lerLista(i18n(codigo, "juridico.txt"))].map((l) => [l.id, l.texto]));
  const diferentes = (extrair: (t: string) => string[]) =>
    [...base].flatMap(([id, pt]) => {
      const [original, traducao] = [extrair(pt).join(" "), extrair(textos.get(id) ?? "").join(" ")];
      return original === traducao ? [] : [{ id, original, traducao, texto: pt.slice(0, 60) }];
    });

  it("está completa (mudou o português? traduza a linha nova, ou apague o juridico.txt e as páginas voltam ao português)", async () => {
    expect([...base].filter(([id]) => !textos.get(id)).map(([id, pt]) => `${id} ${pt}`)).toEqual([]);
    expect(await traducoesJuridicas(raiz, codigo)).not.toBeNull();
  });
  it("não guarda tradução de texto que não existe mais, nem repetida", () => {
    const ids = lerLista(i18n(codigo, "juridico.txt")).map((l) => l.id);
    expect(ids.filter((id, i) => !base.has(id) || ids.indexOf(id) !== i)).toEqual([]);
  });
  it("mantém os marcadores {1}, {2}...", () => expect(diferentes(marcadores)).toEqual([]));
  it("mantém os links e as âncoras", () => expect(diferentes(links)).toEqual([]));
  it("mantém os números (prazos, porcentagens, artigos de lei)", () => expect(diferentes(numeros)).toEqual([]));
  it("mantém os incisos dos artigos", () => expect(diferentes(incisos)).toEqual([]));
  it("mantém siglas e nomes de serviços", () => expect(diferentes(nomes)).toEqual([]));
  it("não deixou frase em português", () => {
    const escrita = escritas[codigo];
    const frases = [...base].filter(([, pt]) => semMarcas(pt).trim().split(/\s+/).length >= 4);
    const sobrou = frases.filter(([id, pt]) => textos.get(id) === pt || (escrita && !escrita.test(textos.get(id) ?? "")));
    expect(sobrou.map(([, pt]) => pt)).toEqual([]);
  });
});

describe("páginas de leitura: quando ficam em português", () => {
  it("sem tradução completa, as páginas ficam inteiras em português", async () => {
    expect(await traducoesJuridicas(raiz, "pt")).toBeNull();
    expect(await traducoesJuridicas(raiz, "xx" as CodigoIdioma)).toBeNull();
  });
  it("o link para o original não devolve o visitante ao idioma dele", () => {
    const codigo = scriptDeteccao().replace(/<\/?script>/g, "");
    const abrir = (search: string) => {
      const idas: string[] = [];
      const location = { pathname: "/termos/", search, hash: "", replace: (u: string) => idas.push(u) };
      new Function("location", "navigator", "localStorage", codigo)(location, { userAgent: "Mozilla", languages: ["en-US"] }, { getItem: () => null });
      return idas;
    };
    expect(abrir("")).toEqual(["/en/termos/"]);
    expect(abrir("?original")).toEqual([]);
  });
});
