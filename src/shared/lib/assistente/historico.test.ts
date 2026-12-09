import { afterEach, describe, expect, it, vi } from "vitest";
import { assistente as t } from "../../../content/textos/assistente";
import { conversaNova, processar } from "./motor";
import {
  MAX_ANTERIORES,
  arquivarAtual,
  historicoVazio,
  normalizarHistorico,
  registrarAtual,
  salvarHistorico,
  semDadosPessoais,
  TEXTO_DADO_PESSOAL,
  type Mensagem,
  type Sessao,
} from "./historico";

const bot: Mensagem = { id: 0, autor: "bot", hora: "10:00", resposta: { blocos: [{ tipo: "p", texto: "Oi!" }], chips: [], acoes: [] } };
const eu: Mensagem = { id: 1, autor: "eu", hora: "10:01", texto: "quanto custa?" };
const sessao = (id: string, mensagens: Mensagem[] = [bot, eu]): Sessao => ({ id, iniciadaEm: 1, atualizadaEm: 2, conversa: conversaNova(), mensagens });

describe("histórico do chat", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("mensagem com formato estragado descarta a sessão, em vez de quebrar a tela", () => {
    for (const blocos of [[null], [{ tipo: "lista" }], [{ tipo: "p", texto: { a: 1 } }]]) {
      const ruim = { ...sessao("a"), mensagens: [eu, { ...bot, resposta: { blocos, chips: [], acoes: [] } }] };
      expect(normalizarHistorico({ v: 1, atual: ruim, anteriores: [] }).atual, JSON.stringify(blocos)).toBeNull();
    }
  });

  it("conversa com campos de outro formato ou serviço que saiu do site volta ao valor inicial", () => {
    for (const conversa of [
      { orc: { servicoId: "planilha" } },
      { orc: 7, falados: null, fila: 3, feitos: null, guia: 1, turno: "x" },
      { orc: { servicoId: "sumiu", respostas: {}, concluidas: [], pilha: [] }, ultimoServico: "sumiu", falados: ["sumiu"] },
      { envio: { etapa: "confirmar" } },
    ]) {
      const h = normalizarHistorico({ v: 1, atual: { ...sessao("a"), conversa }, anteriores: [] });
      expect(h.atual?.conversa, JSON.stringify(conversa)).toEqual(conversaNova());
      expect(() => processar({ texto: "sim" }, h.atual!.conversa)).not.toThrow();
    }
  });

  it("orçamento em andamento volta inteiro", () => {
    let c = processar({ texto: "quero fazer o orçamento de uma planilha" }, conversaNova());
    c = processar(c.resposta.chips[0].entrada, c.conversa);
    c = processar({ texto: "o senhor pode explicar?" }, c.conversa);
    expect(c.conversa.orc).not.toBeNull();
    const salvo = JSON.parse(JSON.stringify({ v: 1, atual: { ...sessao("a"), conversa: c.conversa }, anteriores: [] }));
    expect(normalizarHistorico(salvo).atual?.conversa).toEqual(c.conversa);
  });

  it("armazenamento cheio: saem as conversas mais antigas e a de agora é guardada", () => {
    let guardado = "";
    vi.stubGlobal("localStorage", {
      setItem: (_: string, v: string) => {
        if (v.length > 4000) throw new Error("cheio");
        guardado = v;
      },
      removeItem: () => {},
      getItem: () => null,
    });
    let h = historicoVazio();
    for (let i = 0; i < 20; i++) h = arquivarAtual(registrarAtual(h, sessao(`s${i}`)));
    salvarHistorico(registrarAtual(h, sessao("agora")));
    const lido = normalizarHistorico(JSON.parse(guardado));
    expect(lido.atual?.id).toBe("agora");
    expect(lido.anteriores[0].id).toBe("s19");
  });

  it("conversa só com as boas-vindas não é guardada", () => {
    expect(registrarAtual(historicoVazio(), sessao("a", [bot])).atual).toBeNull();
    expect(registrarAtual(historicoVazio(), sessao("a")).atual?.id).toBe("a");
  });

  it("nova conversa arquiva a atual (a mais nova primeiro) e ignora a vazia", () => {
    let h = registrarAtual(historicoVazio(), sessao("a"));
    h = arquivarAtual(h);
    expect(h.atual).toBeNull();
    h = arquivarAtual(registrarAtual(h, sessao("b")));
    expect(h.anteriores.map((s) => s.id)).toEqual(["b", "a"]);
    expect(arquivarAtual(h).anteriores).toHaveLength(2);
  });

  it("guarda no máximo MAX_ANTERIORES conversas, descartando as mais antigas", () => {
    let h = historicoVazio();
    for (let i = 0; i < MAX_ANTERIORES + 5; i++) h = arquivarAtual(registrarAtual(h, sessao(`s${i}`)));
    expect(h.anteriores).toHaveLength(MAX_ANTERIORES);
    expect(h.anteriores[0].id).toBe(`s${MAX_ANTERIORES + 4}`);
  });

  it("ida e volta pelo JSON preserva tudo; lixo e versão desconhecida viram histórico vazio", () => {
    const h = arquivarAtual(registrarAtual(registrarAtual(historicoVazio(), sessao("a")), sessao("b")));
    const h2 = registrarAtual(h, sessao("c"));
    expect(normalizarHistorico(JSON.parse(JSON.stringify(h2)))).toEqual(h2);
    for (const lixo of [null, 42, "x", [], {}, { v: 2, atual: null, anteriores: [] }]) expect(normalizarHistorico(lixo)).toEqual(historicoVazio());
  });

  it("descarta só a sessão estragada e completa campos novos da conversa", () => {
    const antiga = { ...sessao("velha"), conversa: { orc: null, guia: null } };
    const ruim = { id: "ruim", iniciadaEm: 1, atualizadaEm: 2, conversa: {}, mensagens: [{ id: "x" }] };
    const h = normalizarHistorico({ v: 1, atual: ruim, anteriores: [antiga] });
    expect(h.atual).toBeNull();
    expect(h.anteriores).toHaveLength(1);
    expect(h.anteriores[0].conversa).toEqual({ ...conversaNova(), orc: null, guia: null });
  });

  it("nome e WhatsApp do envio do pedido não vão para o storage (nem o envio em andamento)", () => {
    const nome: Mensagem = { id: 2, autor: "eu", hora: "10:02", texto: "Maria da Silva", sensivel: true };
    const confirma: Mensagem = { id: 3, autor: "bot", hora: "10:02", sensivel: true, resposta: { blocos: [{ tipo: "p", texto: "Confere? (61) 99999-9999" }], chips: [], acoes: [] } };
    const s = { ...sessao("a", [bot, eu, nome, confirma]), conversa: { ...conversaNova(), envio: { etapa: "confirmar" as const, ids: ["planilha"], respostas: {}, observacoes: "", nome: "Maria", whatsapp: "5561999999999" } } };
    const guardado = registrarAtual(historicoVazio(), s).atual!;
    const json = JSON.stringify(guardado);
    expect(json).not.toContain("Maria");
    expect(json).not.toContain("99999");
    expect(guardado.conversa.envio).toBeNull();
    expect(guardado.mensagens[2].texto).toBe(TEXTO_DADO_PESSOAL);
    expect(guardado.mensagens[1].texto).toBe("quanto custa?");
    // Também ao arquivar e sem mexer na sessão original (que continua inteira na tela).
    expect(JSON.stringify(arquivarAtual({ v: 1, atual: s, anteriores: [] }).anteriores)).not.toContain("Maria");
    expect(s.mensagens[2].texto).toBe("Maria da Silva");
    expect(semDadosPessoais(sessao("b")).mensagens).toEqual([bot, eu]);
  });

  it("a mensagem de confirmação (paraEnviar) também vai para o storage sem nome e WhatsApp", () => {
    const enviando: Mensagem = {
      id: 2,
      autor: "bot",
      hora: "10:02",
      resposta: { blocos: [{ tipo: "p", texto: t.envioEnviando }], chips: [], acoes: [], paraEnviar: { ids: ["planilha"], respostas: {}, observacoes: "", nome: "Maria", whatsapp: "5561999999999" } },
    };
    const json = JSON.stringify(registrarAtual(historicoVazio(), sessao("a", [bot, eu, enviando, { ...bot, id: 3 }])));
    expect(json).toContain(t.envioEnviando);
    expect(json).not.toMatch(/Maria|99999|paraEnviar/);
  });

  it("envio interrompido (página recarregada) volta com o aviso e um botão que recomeça, e não com a pergunta do nome", () => {
    const pergunta: Mensagem = { id: 2, autor: "bot", hora: "10:02", resposta: { blocos: [{ tipo: "pergunta", texto: t.envioNome }], chips: [], acoes: [] } };
    const envio = { etapa: "nome" as const, ids: [], respostas: {}, observacoes: "x", nome: "", whatsapp: "" };
    const s = { ...sessao("a", [bot, eu, pergunta]), conversa: { ...conversaNova(), descricao: "site com curso", envio } };
    const volta = normalizarHistorico(JSON.parse(JSON.stringify(registrarAtual(historicoVazio(), s)))).atual!;
    const ultima = volta.mensagens.at(-1)!.resposta!;
    expect(ultima.blocos).toEqual([{ tipo: "p", texto: t.envioInterrompido }]);
    expect(processar(ultima.chips[0].entrada, volta.conversa).conversa.envio?.etapa).toBe("nome");
    expect(processar({ texto: "sim" }, volta.conversa).conversa.envio?.etapa).toBe("nome");
    const enviando = semDadosPessoais({ ...s, conversa: { ...s.conversa, envio: { ...envio, etapa: "enviando" } } });
    expect(enviando.mensagens.at(-1)!.resposta!.blocos).toEqual([{ tipo: "p", texto: t.envioIncerto }]);
    // Recarregar no Firefox: a chamada cai antes de a página sair.
    const caiu = semDadosPessoais({ ...s, conversa: { ...s.conversa, envio: { ...envio, etapa: "confirmar", duvida: true } } });
    expect(caiu.mensagens.at(-1)!.resposta!.blocos).toEqual([{ tipo: "p", texto: t.envioIncerto }]);
  });
});
