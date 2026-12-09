import { expect, test as base, type BrowserContext, type Locator, type Page, type Route } from "@playwright/test";
import { servicoOrcamentoPorId } from "../src/content/perguntas";
import { orcamento as t } from "../src/content/textos";
import { assistente as ta } from "../src/content/textos/assistente";
import { CHAVE_CONVITE_FECHADO } from "../src/shared/lib/assistente/eventos";
import { CHAVE_CARRINHO } from "../src/shared/lib/carrinho-persistencia";

/** Quantas vezes repetir os casos em que a ordem dos eventos importa. */
export const REPETIR = Number(process.env.REPETIR ?? 20);
export const NOME = "Cliente de Teste";
export const TEL = "(61) 99999-9999";
export const TEL_DIGITOS = "5561999999999";
export const MENSAGEM = "Mensagem de teste";

export type Params = Record<string, unknown> & { itens: { titulo: string; valor: string; respostas: string }[] };
/** Como a API simulada responde. "caiAntes": o pedido nem chega; "caiDepois": chega, e a resposta se perde; "muda": nunca responde. */
export type Resposta = number | "vazia" | "lenta" | "muda" | "caiAntes" | "caiDepois";

export class Api {
  /** Chamadas que o navegador tentou fazer. */
  tentativas: Params[] = [];
  /** Chamadas que o "servidor" recebeu. */
  recebidos: Params[] = [];
  /** Endereços de fora que o site tentou abrir (todos barrados). */
  fora: string[] = [];
  /** Respostas das próximas chamadas, em ordem; a última vale para o resto. */
  respostas: Resposta[] = [200];
  atraso = 0;
  /** Rede desligada: a simulação atende antes da rede, então o corte precisa ser feito aqui também. */
  semRede = false;

  async ligar(contexto: BrowserContext) {
    // Bloqueio por padrão: só o servidor local passa. A API do EmailJS é sempre simulada.
    await contexto.route(/.*/, (rota) => this.tratar(rota).catch(() => {}));
  }

  private async tratar(rota: Route) {
    const url = new URL(rota.request().url());
    if (["127.0.0.1", "localhost"].includes(url.hostname) || !url.protocol.startsWith("http")) return rota.continue();
    if (url.hostname !== "api.emailjs.com") {
      this.fora.push(url.href);
      return rota.abort();
    }
    const headers = { "access-control-allow-origin": "*", "access-control-allow-headers": "*" };
    if (rota.request().method() === "OPTIONS") return rota.fulfill({ status: 204, headers });
    const p = (rota.request().postDataJSON() as { template_params: Params }).template_params;
    this.tentativas.push(p);
    if (this.semRede) return rota.abort("internetdisconnected");
    const atraso = this.atraso;
    const r = this.respostas.length > 1 ? this.respostas.shift()! : this.respostas[0];
    if (r === "caiAntes") return rota.abort("connectionrefused");
    this.recebidos.push(p);
    if (r === "caiDepois") return rota.abort("connectionreset");
    if (r === "muda") return;
    const espera = r === "lenta" ? 6000 : atraso;
    if (espera) await new Promise((ok) => setTimeout(ok, espera));
    if (typeof r === "number") return rota.fulfill({ status: r, headers, body: r === 200 ? "OK" : "erro" });
    return rota.fulfill({ status: 200, headers, body: r === "vazia" ? "" : "OK" });
  }
}

export const test = base.extend<{ api: Api; erros: string[] }>({
  api: [
    async ({ context }, use) => {
      const api = new Api();
      await api.ligar(context);
      await context.addInitScript((chave) => {
        try {
          sessionStorage.setItem(chave, "1");
        } catch {
          // sem armazenamento
        }
      }, CHAVE_CONVITE_FECHADO);
      await use(api);
      expect(api.fora, "nenhum endereço de fora é chamado").toEqual([]);
    },
    { auto: true },
  ],
  // Erro de JavaScript em qualquer página do teste derruba o teste.
  erros: [
    async ({ context }, use) => {
      const erros: string[] = [];
      context.on("weberror", (e) => erros.push(e.error().message));
      await use(erros);
      expect(erros, "nenhum erro de JavaScript").toEqual([]);
    },
    { auto: true },
  ],
});
export { expect };

export const modelo = (id: string) => servicoOrcamentoPorId(id)!;
export const painel = (page: Page) => page.locator("dialog.painel-carrinho");
export const modal = (page: Page) => page.locator('dialog[aria-labelledby="modal-servico-titulo"]');
export const barra = (page: Page) => page.locator("#barra-carrinho-botao");
export const chat = (page: Page) => page.locator("dialog.assistente");
export const campoChat = (page: Page) => chat(page).locator("form input");
export const chip = (page: Page, nome: string) => chat(page).getByRole("button", { name: nome, exact: true });
export const ultima = (page: Page) => chat(page).locator("li[data-msg]").last();

export async function porNoCarrinho(page: Page, ids: string[], respostas: Record<string, unknown> = {}) {
  // Numa página sem o site: ele grava o próprio carrinho logo depois de montar e, no WebKit, passava por cima deste.
  const volta = page.url();
  await page.goto("/robots.txt");
  await page.evaluate(([chave, valor]) => sessionStorage.setItem(chave, valor), [CHAVE_CARRINHO, JSON.stringify({ v: 1, ids, respostas })]);
  await page.goto(volta);
}

export async function abrirChat(page: Page) {
  await page.locator(".botao-assistente").click();
  await expect(campoChat(page)).toBeVisible();
}

export async function respostaPronta(page: Page) {
  await expect(chat(page).getByRole("button", { name: ta.pular })).toHaveCount(0, { timeout: 15_000 });
}

/** Escreve no chat e espera a resposta ficar pronta. */
export async function dizer(page: Page, texto: string) {
  await campoChat(page).fill(texto);
  await campoChat(page).press("Enter");
  await respostaPronta(page);
}

export async function tocarChip(page: Page, nome: string) {
  await chip(page, nome).click();
  await respostaPronta(page);
}

/** Monta um orçamento no chat, sempre na primeira opção, até a oferta de enviar. */
export async function orcarNoChat(page: Page, id = "planilha") {
  await dizer(page, `quero fazer o orçamento de ${modelo(id).nome}`);
  for (let i = 0; i < 40; i++) {
    if (await chip(page, ta.envioChips.enviar).count()) return;
    const pronto = chip(page, ta.chips.pronto);
    if (await pronto.count()) await pronto.click();
    else await ultima(page).locator("[role=group] button").first().click();
    await respostaPronta(page);
  }
  throw new Error("o orçamento no chat não terminou");
}

/** Um dos três jeitos de mandar um pedido. */
export type Caminho = {
  nome: string;
  /** Abre o caminho e para no último passo, já com tudo digitado. */
  preparar: (page: Page, dados?: { nome?: string; tel?: string; texto?: string }) => Promise<void>;
  botao: (page: Page) => Locator;
  /** Campo onde o Enter também envia. */
  campo: (page: Page) => Locator;
  sucesso: (page: Page) => Promise<void>;
  /** Onde fica o aviso de falha, com os outros caminhos. */
  aviso: (page: Page) => Locator;
};

export const formulario: Caminho = {
  nome: "formulário",
  preparar: async (page, { nome = NOME, tel = TEL, texto = MENSAGEM } = {}) => {
    await page.goto("/");
    const f = page.locator("#contato form");
    await f.locator('[name="nome"]').fill(nome);
    await f.locator('[name="whatsapp"]').fill(tel);
    await f.locator('[name="mensagem"]').fill(texto);
    await expect(f.locator("button[type=submit]")).toBeEnabled();
  },
  botao: (page) => page.locator("#contato form button[type=submit]"),
  campo: (page) => page.locator('#contato form [name="nome"]'),
  sucesso: (page) => expect(page).toHaveURL(/\/obrigado\/$/, { timeout: 15_000 }),
  aviso: (page) => page.locator("#contato form [role=alert]"),
};

export const carrinho: Caminho = {
  nome: "carrinho",
  preparar: async (page, { nome = NOME, tel = TEL, texto = MENSAGEM } = {}) => {
    await page.goto("/");
    await porNoCarrinho(page, ["planilha", "painel"]);
    await barra(page).click();
    await painel(page).locator("textarea").fill(texto);
    await painel(page).locator('[name="nome"]').fill(nome);
    await painel(page).locator('[name="whatsapp"]').fill(tel);
    await expect(painel(page).getByRole("button", { name: t.carrinho.enviar, exact: true })).toBeEnabled();
  },
  botao: (page) => painel(page).locator('button[form="form-pedido"]'),
  campo: (page) => painel(page).locator('[name="whatsapp"]'),
  sucesso: (page) => expect(page).toHaveURL(/\/obrigado\/$/, { timeout: 15_000 }),
  aviso: (page) => painel(page).locator("form [role=alert]"),
};

export const assistente: Caminho = {
  nome: "chat",
  preparar: async (page, { nome = NOME, tel = TEL } = {}) => {
    await page.goto("/");
    await abrirChat(page);
    await orcarNoChat(page);
    await tocarChip(page, ta.envioChips.enviar);
    await dizer(page, nome);
    await dizer(page, tel);
    await expect(chip(page, ta.envioChips.confirmar)).toBeVisible();
  },
  botao: (page) => chip(page, ta.envioChips.confirmar),
  campo: campoChat,
  sucesso: (page) => expect(ultima(page)).toContainText(ta.envioOk, { timeout: 15_000 }),
  aviso: ultima,
};

export const caminhos = [formulario, carrinho, assistente];
