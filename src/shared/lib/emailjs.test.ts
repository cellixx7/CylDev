import { describe, expect, it } from "vitest";
import { afterEach, vi } from "vitest";
import { AVISO_REENVIO, emailjsConfigurado, EnvioIncerto, enviarContato, LIMITE_ENVIO_MS, pareceSpam, SEM_DADO, TEMPO_MINIMO_MS } from "./emailjs";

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

describe("emailjsConfigurado", () => {
  it("exige os três valores", () => {
    expect(emailjsConfigurado({ serviceId: "s", templateId: "t", publicKey: "" })).toBe(false);
    expect(emailjsConfigurado({ serviceId: "s", templateId: "t", publicKey: "k" })).toBe(true);
  });
});

describe("enviarContato", () => {
  const cfg = { serviceId: "s", templateId: "t", publicKey: "k" };
  const base = {
    nome: "Ana",
    preferencia: "whatsapp" as const,
    contato: "11999999999",
    assunto: "",
    mensagem: "Oi",
    origem: "negocios-contato",
  };

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  function espiar() {
    const fetchFalso = vi.fn().mockResolvedValue({ ok: true, status: 200 });
    vi.stubGlobal("fetch", fetchFalso);
    return () => JSON.parse(fetchFalso.mock.calls[0][1].body).template_params;
  }

  it("envia pacote, tamanho e estimativa da calculadora", async () => {
    const params = espiar();
    await enviarContato({ ...base, pacote: "Painel básico", tamanho: "Médio", estimativa: "a partir de R$ 300" }, cfg);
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

  it("sem resposta nenhuma, para de esperar no limite e diz que não sabe se chegou", async () => {
    vi.useFakeTimers();
    vi.stubGlobal("fetch", (_: string, o: RequestInit) => new Promise((_ok, erro) => o.signal!.addEventListener("abort", () => erro(new Error("abortado")))));
    let resultado: unknown = "esperando";
    void enviarContato(base, cfg).catch((e: unknown) => (resultado = e));
    await vi.advanceTimersByTimeAsync(LIMITE_ENVIO_MS - 1);
    expect(resultado).toBe("esperando");
    await vi.advanceTimersByTimeAsync(1);
    expect(resultado).toBeInstanceOf(EnvioIncerto);
  });

  it("separa a falha certa (recusa, sem internet) da incerta (conexão caiu, servidor do meio do caminho)", async () => {
    const falha = async (f: () => Promise<unknown>, onLine = true) => {
      vi.stubGlobal("fetch", f);
      vi.stubGlobal("navigator", { onLine });
      return enviarContato(base, cfg).then(() => null, (e: unknown) => e);
    };
    for (const status of [400, 401, 403, 412, 413, 429, 500]) {
      const e = await falha(async () => ({ ok: false, status }));
      expect(e, String(status)).toBeInstanceOf(Error);
      expect(e, String(status)).not.toBeInstanceOf(EnvioIncerto);
    }
    for (const status of [408, 502, 504]) expect(await falha(async () => ({ ok: false, status })), String(status)).toBeInstanceOf(EnvioIncerto);
    const caiu = () => Promise.reject(new TypeError("Failed to fetch"));
    expect(await falha(caiu)).toBeInstanceOf(EnvioIncerto);
    expect(await falha(caiu, false)).not.toBeInstanceOf(EnvioIncerto);
  });

  it("reenvio depois de uma falha incerta vai marcado na origem", async () => {
    const params = espiar();
    await enviarContato({ ...base, reenvio: true }, cfg);
    expect(params().origem).toBe(`negocios-contato${AVISO_REENVIO}`);
  });

  it("usa '—' quando o pedido não vem da calculadora", async () => {
    const params = espiar();
    await enviarContato(base, cfg);
    expect(params()).toMatchObject({ pacote: SEM_DADO, tamanho: SEM_DADO, estimativa: SEM_DADO });
    expect(SEM_DADO).toBe("—");
  });

  it("envia itens (array de objetos), total e observações do carrinho", async () => {
    const params = espiar();
    const itens = [
      { titulo: "Painel básico", valor: "a partir de R$ 300 (estimativa)", respostas: "Que tipo de negócio é? Loja\nOnde? não respondeu" },
      { titulo: "Aulas", valor: "R$ 50 por hora", respostas: "" },
    ];
    await enviarContato({ ...base, itens, total: "estimativa a partir de R$ 350", observacoes: 'Até 10/12 & "urgente" <b>' }, cfg);
    const p = params();
    expect(p.itens).toEqual([itens[0], { ...itens[1], respostas: SEM_DADO }]);
    expect(p.total).toBe("estimativa a partir de R$ 350");
    expect(p.observacoes).toBe('Até 10/12 & "urgente" <b>');
    // Os de sempre continuam indo.
    expect(p).toMatchObject({ nome: "Ana", origem: "negocios-contato" });
  });

  it("com itens, `mensagem` vai vazia (o pedido não se repete); sem itens, vai como veio", async () => {
    const comItens = espiar();
    await enviarContato({ ...base, mensagem: "Pedido completo em texto", itens: [{ titulo: "Painel básico", valor: "R$ 200", respostas: "—" }] }, cfg);
    expect(comItens().mensagem).toBe("");
    vi.unstubAllGlobals();
    const semItens = espiar();
    await enviarContato({ ...base, mensagem: "Quero um bot" }, cfg);
    expect(semItens().mensagem).toBe("Quero um bot");
  });

  it("sem carrinho: itens vazio, total e observações com '—'", async () => {
    const params = espiar();
    await enviarContato(base, cfg);
    expect(params()).toMatchObject({ itens: [], total: SEM_DADO, observacoes: SEM_DADO, aviso_valor: SEM_DADO, aceite: SEM_DADO });
  });
});
