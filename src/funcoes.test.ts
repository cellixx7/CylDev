// Testes das funções do servidor (netlify/). Ficam em src/ porque o Vitest só olha aqui.
import { afterEach, describe, expect, it, vi } from "vitest";
import desafio from "../netlify/functions/desafio.mts";
import enviar from "../netlify/functions/enviar.mts";
import { conferirDesafio, criarDesafio, VALIDADE_MS } from "../netlify/lib/desafio";
import { resolverProva } from "./shared/lib/prova";

const SEGREDO = "segredo-de-teste";
/** Dificuldade baixa para o teste ser instantâneo. */
const novo = () => criarDesafio(SEGREDO, Date.now(), 8);

describe("prova de trabalho", () => {
  it("o que o navegador calcula, o servidor aceita, uma vez só", async () => {
    const d = novo();
    const resposta = await resolverProva(d.token, d.bits);
    expect(conferirDesafio(d.token, resposta, SEGREDO)).toBe(true);
    expect(conferirDesafio(d.token, resposta, SEGREDO)).toBe(false);
  });

  it("recusa sem o trabalho, vencido, com outro segredo ou com a dificuldade adulterada", async () => {
    const d = novo();
    const resposta = await resolverProva(d.token, d.bits);
    // Antes da resposta certa nenhum número serve (ela é a primeira).
    if (resposta > 0) expect(conferirDesafio(d.token, resposta - 1, SEGREDO)).toBe(false);
    expect(conferirDesafio(d.token, resposta, SEGREDO, Date.now() + VALIDADE_MS + 1)).toBe(false);
    expect(conferirDesafio(d.token, resposta, "outro")).toBe(false);
    const facil = d.token.replace(".8.", ".0.");
    expect(conferirDesafio(facil, 0, SEGREDO)).toBe(false);
    expect(conferirDesafio("lixo", 0, SEGREDO)).toBe(false);
    expect(conferirDesafio(d.token, "1", SEGREDO)).toBe(false);
  });
});

describe("funções da Netlify", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  function configurar() {
    vi.stubEnv("CAPTCHA_SECRET", SEGREDO);
    vi.stubEnv("EMAILJS_SERVICE_ID", "s");
    vi.stubEnv("EMAILJS_TEMPLATE_ID", "t");
    vi.stubEnv("EMAILJS_PUBLIC_KEY", "p");
    vi.stubEnv("EMAILJS_PRIVATE_KEY", "k");
    const fetchFalso = vi.fn().mockResolvedValue({ ok: true, status: 200 });
    vi.stubGlobal("fetch", fetchFalso);
    return fetchFalso;
  }

  const pedir = async () => (await desafio()).json();
  const mandar = (corpo: unknown) => enviar(new Request("https://x/api/enviar", { method: "POST", body: JSON.stringify(corpo) }));

  it("com o captcha certo, chama o EmailJS com os ids do servidor e só os campos conhecidos", async () => {
    const fetchFalso = configurar();
    const d = await pedir();
    const r = await mandar({ prova: { token: d.token, resposta: await resolverProva(d.token, d.bits) }, params: { nome: "Ana", contato: "5561999999999", extra: "x" } });
    expect(r.status).toBe(200);
    const enviado = JSON.parse(fetchFalso.mock.calls[0][1].body);
    expect(enviado).toMatchObject({ service_id: "s", template_id: "t", user_id: "p", accessToken: "k" });
    expect(enviado.template_params.nome).toBe("Ana");
    expect(enviado.template_params).not.toHaveProperty("extra");
  });

  it("sem o captcha certo, não chama o EmailJS", async () => {
    const fetchFalso = configurar();
    const d = await pedir();
    const r = await mandar({ prova: { token: d.token, resposta: -1 }, params: { nome: "Ana", contato: "1" } });
    expect(r.status).toBe(403);
    expect(fetchFalso).not.toHaveBeenCalled();
  });

  it("sem as variáveis configuradas, responde 503", async () => {
    vi.stubEnv("CAPTCHA_SECRET", "");
    expect((await desafio()).status).toBe(503);
    expect((await mandar({})).status).toBe(503);
  });
});
