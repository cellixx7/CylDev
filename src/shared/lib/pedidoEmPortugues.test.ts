import { resolve } from "node:path";
import { runnerImport } from "vite";
import { beforeAll, describe, expect, it } from "vitest";
import { idiomasPlugin } from "../../../scripts/vite-idiomas";
import { envioRemontado } from "../../pages/negocios/orcamento/useEnvioEmPortugues";
import type { CodigoIdioma } from "../i18n/idiomas";
import * as mensagens from "./mensagens";
import * as portugues from "./pedido";

// O que chega ao Marcelo a partir de uma página traduzida. Os módulos são carregados com o mesmo plugin do build do idioma.
type Pedido = typeof import("./pedido");
type Mensagens = typeof import("./mensagens");
type Carregados = { daPagina: Pedido; original: Pedido; mensagensOriginal: Mensagens };
const raiz = resolve(import.meta.dirname, "../../..");
const lib = resolve(raiz, "src/shared/lib").replaceAll("\\", "/");
const ENTRADA = `${lib}/entrada-do-teste.js`;

/** Um módulo que importa dos dois jeitos, como a página faz. */
const carregar = async (codigo: CodigoIdioma): Promise<Carregados> => {
  const entrada = {
    name: "entrada-do-teste",
    enforce: "pre" as const,
    resolveId: (id: string) => (id.endsWith("entrada-do-teste.js") ? ENTRADA : null),
    load: (id: string) =>
      id === ENTRADA
        ? `import * as daPagina from "./pedido"; import * as original from "./pedido?original"; import * as mensagensOriginal from "./mensagens?original"; export { daPagina, original, mensagensOriginal };`
        : null,
  };
  return (await runnerImport<Carregados>(ENTRADA, { root: raiz, configFile: false, logLevel: "silent", plugins: [entrada, idiomasPlugin(codigo, raiz)] })).module;
};

const ids = ["planilha", "sistema"];
const respostas = { planilha: { existente: "bagunca" } };
const digitado = "I need it before March, please.";
const contato = { nome: "Ann", whatsapp: "12125550123" };

describe.each([
  ["en", "inglês"],
  ["zh", "chinês"],
] as [CodigoIdioma, string][])("pedido feito em /%s/", (codigo, nome) => {
  let m: Carregados;
  beforeAll(async () => {
    m = await carregar(codigo);
  }, 60_000);
  const emPortugues = portugues.montarPedido(ids, respostas, digitado);

  it("a tela continua no idioma da pessoa", () => {
    expect(m.daPagina.montarPedido(ids, respostas).itens[0].nome).not.toBe(emPortugues.itens[0].nome);
  });

  it("o e-mail leva o mesmo pedido do site em português, com o texto digitado como foi escrito", () => {
    const dados = envioRemontado(m.daPagina.montarPedido(ids, respostas, digitado), respostas, m.original).dadosEmail(contato);
    expect(dados).toEqual(portugues.dadosEmailPedido(emPortugues, contato));
    expect(dados.observacoes).toBe(digitado);
  });

  it("WhatsApp e mailto levam o pedido em português e dizem o idioma", () => {
    const envio = envioRemontado(m.daPagina.montarPedido(ids, respostas, digitado), respostas, m.original);
    const texto = decodeURIComponent(envio.linkWhatsapp!.split("text=")[1]);
    expect(texto).toBe(`Oi, Marcelo! Vim pelo site (origem: negocios-carrinho, idioma: ${nome}).\n${portugues.mensagemWhatsappPedido(emPortugues)}`);
    expect(decodeURIComponent(envio.linkEmail!)).toContain(`Origem: negocios-carrinho, idioma: ${nome})`);
  });

  it("as mensagens que citam serviço ou exemplo também ficam em português", () => {
    for (const id of ids) expect(m.mensagensOriginal.mensagemServico(id)).toBe(mensagens.mensagemServico(id));
    expect(m.mensagensOriginal.mensagemExemplo("planilhas")).toBe(mensagens.mensagemExemplo("planilhas"));
    expect(m.mensagensOriginal.mensagemExemplo("planilhas")).toMatch(/^Quero algo como o exemplo "/);
  });
});
