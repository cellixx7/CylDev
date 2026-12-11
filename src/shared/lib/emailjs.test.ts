import { describe, expect, it } from "vitest";
import { afterEach, vi } from "vitest";
import { CaptchaRecusado, enviarContato, pareceSpam, SEM_DADO, TEMPO_MINIMO_MS } from "./emailjs";

describe("pareceSpam", () => {
  it("marca isca preenchida", () => {
    expect(pareceSpam("http://spam", 0, 60_000)).toBe(true);
  });

  it("marca envio rápido demais", () => {
    expect(pareceSpam("", 1000, 1000 + TEMPO_MINIMO_MS - 1)).toBe(true);
  });

  it("aceita envio normal", () => {
    expect(pareceSpam("", 0, 60_000)).toBe(false);
  });
});

describe("enviarContato", () => {
  const prova = { token: "t", resposta: 42 };
  const base = {
    nome: "Ana",
    preferencia: "whatsapp" as const,
    contato: "11999999999",
    assunto: "",
    mensagem: "Oi",
    origem: "negocios-contato",
  };

  afterEach(() => vi.unstubAllGlobals());

  function espiar() {
    const fetchFalso = vi.fn().mockResolvedValue({ ok: true, status: 200 });
    vi.stubGlobal("fetch", fetchFalso);
    return () => JSON.parse(fetchFalso.mock.calls[0][1].body).params;
  }

  it("manda a prova para /api/enviar e avisa quando o captcha é recusado", async () => {
    const fetchFalso = vi.fn().mockResolvedValue({ ok: false, status: 403 });
    vi.stubGlobal("fetch", fetchFalso);
    await expect(enviarContato(base, prova)).rejects.toBeInstanceOf(CaptchaRecusado);
    expect(fetchFalso.mock.calls[0][0]).toBe("/api/enviar");
    expect(JSON.parse(fetchFalso.mock.calls[0][1].body).prova).toEqual(prova);
  });

  it("envia pacote, tamanho e estimativa da calculadora", async () => {
    const params = espiar();
    await enviarContato({ ...base, pacote: "Painel básico", tamanho: "Médio", estimativa: "a partir de R$ 300" }, prova);
    expect(params()).toMatchObject({
      nome: "Ana",
      preferencia: "WhatsApp",
      contato: "11999999999",
      assunto: "Contato pelo site",
      mensagem: "Oi",
      origem: "negocios-contato",
      pacote: "Painel básico",
      tamanho: "Médio",
      estimativa: "a partir de R$ 300",
    });
  });

  it("usa '—' quando o pedido não vem da calculadora", async () => {
    const params = espiar();
    await enviarContato(base, prova);
    expect(params()).toMatchObject({ pacote: SEM_DADO, tamanho: SEM_DADO, estimativa: SEM_DADO });
    expect(SEM_DADO).toBe("—");
  });

  it("envia itens (array de objetos), total e observações do carrinho", async () => {
    const params = espiar();
    const itens = [
      { titulo: "Painel básico", valor: "a partir de R$ 300 (estimativa)", respostas: "Que tipo de negócio é? Loja\nOnde? não respondeu" },
      { titulo: "Aulas", valor: "R$ 50 por hora", respostas: "" },
    ];
    await enviarContato({ ...base, itens, total: "estimativa a partir de R$ 350", observacoes: 'Até 10/12 & "urgente" <b>' }, prova);
    const p = params();
    expect(p.itens).toEqual([itens[0], { ...itens[1], respostas: SEM_DADO }]);
    expect(p.total).toBe("estimativa a partir de R$ 350");
    expect(p.observacoes).toBe('Até 10/12 & "urgente" <b>');
    // Os de sempre continuam indo.
    expect(p).toMatchObject({ nome: "Ana", origem: "negocios-contato" });
  });

  it("com itens, `mensagem` leva o resumo em texto simples; sem itens, vai como veio", async () => {
    const comItens = espiar();
    await enviarContato({ ...base, mensagem: "Pedido completo em texto", itens: [{ titulo: "Painel básico", valor: "R$ 200", respostas: "—" }] }, prova);
    expect(comItens().mensagem).toBe("Resumo do pedido:\n- Painel básico: R$ 200");
    vi.unstubAllGlobals();
    const semItens = espiar();
    await enviarContato({ ...base, mensagem: "Quero um bot" }, prova);
    expect(semItens().mensagem).toBe("Quero um bot");
  });

  it("sem carrinho: itens vazio, total e observações com '—'", async () => {
    const params = espiar();
    await enviarContato(base, prova);
    expect(params()).toMatchObject({ itens: [], total: SEM_DADO, observacoes: SEM_DADO, aviso_valor: SEM_DADO, aceite: SEM_DADO });
  });
});
