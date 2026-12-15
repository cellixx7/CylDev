import { expect, test as base, type Locator, type Page } from "@playwright/test";
import { servicoOrcamentoPorId } from "../src/content/perguntas";
import { formulario, orcamento as t } from "../src/content/textos";
import { emailjsConfigurado } from "../src/shared/lib/emailjs";
import { CHAVE_CONVITE_FECHADO } from "../src/shared/lib/assistente/eventos";
import { CHAVE_CARRINHO } from "../src/shared/lib/carrinho-persistencia";

// Apoio dos testes de jornada. Regras:
// - Nenhum envio real: as funções /api/desafio e /api/enviar são simuladas aqui.
// - Nenhum telefone real em log: comparações com o número do site viram booleanos antes do `expect`.

/** Telefone fictício (o mesmo do exemplo da mensagem de erro). */
export const TELEFONE_FICTICIO = "(61) 99999-9999";
export const TELEFONE_FICTICIO_DIGITOS = "5561999999999";
export const NOME_FICTICIO = "Cliente de Teste";

export const emailjsRealConfigurado = emailjsConfigurado();

/** O que o site manda para /api/enviar. `template_params` é o `params` do corpo. */
export type CorpoEmailjs = {
  prova: { token: string; resposta: number };
  template_params: Record<string, unknown> & { itens: { titulo: string; valor: string; respostas: string }[] };
};

type Emailjs = {
  /** Pedidos feitos a /api/enviar (interceptados). */
  enviados: CorpoEmailjs[];
  /** Libera o envio no teste. Sem chamar, o teste falha se algo for enviado. */
  ligar: () => Promise<void>;
};

export const test = base.extend<{ emailjs: Emailjs }>({
  // O convite do ícone do chat aparece no carregamento e cobre um pedaço do canto por 5 s: um clique feito nesse instante cairia nele.
  // Os testes começam com ele já fechado (como se a pessoa tivesse clicado no x); o teste do próprio convite desfaz isso.
  page: async ({ page }, use) => {
    await page.addInitScript((chave) => {
      try {
        sessionStorage.setItem(chave, "1");
      } catch {
        // sem storage, nada a fazer
      }
    }, CHAVE_CONVITE_FECHADO);
    await use(page);
  },
  emailjs: [
    async ({ page }, use) => {
      const enviados: CorpoEmailjs[] = [];
      let ligado = false;
      await page.route("**/api/desafio*", (rota) => rota.fulfill({ json: { token: "teste", bits: 0 } }));
      await page.route("**/api/enviar", async (rota) => {
        const corpo = rota.request().postDataJSON() as { prova: CorpoEmailjs["prova"]; params: CorpoEmailjs["template_params"] };
        enviados.push({ prova: corpo.prova, template_params: corpo.params });
        await rota.fulfill({ status: 200 });
      });
      await use({
        enviados,
        ligar: async () => {
          ligado = true;
        },
      });
      await page.unrouteAll({ behavior: "ignoreErrors" });
      if (!ligado) expect(enviados, "este teste não deveria enviar nada").toHaveLength(0);
    },
    { auto: true },
  ],
});

export { expect };

export const modelo = (id: string) => servicoOrcamentoPorId(id)!;

export const card = (page: Page, id: string) => page.locator(`#card-${id}`);
export const iconeCarrinho = (page: Page, id: string) =>
  card(page, id).getByRole("button", { name: t.cards.carrinho.rotulo(modelo(id).nome), exact: true });
export const modalServico = (page: Page) => page.locator('dialog[aria-labelledby="modal-servico-titulo"]');
export const painelCarrinho = (page: Page) => page.locator("dialog.painel-carrinho");
export const barraCarrinho = (page: Page) => page.locator("#barra-carrinho-botao");

/** A opção de uma pergunta dentro do modal (o input é escondido; o clique vai na etiqueta). */
export function opcao(page: Page, servicoId: string, perguntaId: string, opcaoId: string) {
  const entrada = modalServico(page).locator(`input[name="${servicoId}-${perguntaId}"][value="${opcaoId}"]`);
  return { entrada, etiqueta: modalServico(page).locator("label", { has: page.locator(`input[name="${servicoId}-${perguntaId}"][value="${opcaoId}"]`) }) };
}

/** Marca "Não sou um robô" dentro de `escopo` e espera a verificação terminar (no teste, a dificuldade é zero). */
export async function resolverCaptcha(escopo: Locator) {
  const captcha = escopo.locator("[data-captcha]");
  await captcha.getByRole("checkbox", { name: formulario.captchaRotulo }).check();
  await expect(captcha.getByText(formulario.captchaPronto, { exact: true })).toBeVisible();
}

/** O que está guardado no sessionStorage (só ids e respostas), ou null. */
export const carrinhoSalvo = (page: Page) =>
  page.evaluate((chave) => {
    const texto = sessionStorage.getItem(chave);
    return texto ? (JSON.parse(texto) as { v: number; ids: string[]; respostas: Record<string, Record<string, unknown>> }) : null;
  }, CHAVE_CARRINHO);

/** O foco está no elemento ou dentro dele. */
export const focoDentroDe = (alvo: Locator) => alvo.evaluate((el) => el === document.activeElement || el.contains(document.activeElement));

/** A página não rola para os lados. */
export async function semRolagemHorizontal(page: Page) {
  const medida = await page.evaluate(() => ({
    conteudo: document.documentElement.scrollWidth,
    janela: document.documentElement.clientWidth,
  }));
  expect(medida.conteudo, "largura do conteúdo não pode passar da janela").toBeLessThanOrEqual(medida.janela);
}
