import type { Page } from "@playwright/test";
import { servicosDoCatalogo } from "../src/content/perguntas";
import { orcamento as t, vejaMais as tv } from "../src/content/textos";
import { assistente as ta } from "../src/content/textos/assistente";
import { CHAVE_CARRINHO } from "../src/shared/lib/carrinho-persistencia";
import { barraCarrinho, carrinhoSalvo, expect, modalServico, NOME_FICTICIO, painelCarrinho, TELEFONE_FICTICIO, test } from "./apoio";

// Um teste rápido para cada falha achada na bateria pesada (pasta bateria/, fora do CI). Todos falham sem a correção.

const MENSAGEM = "Mensagem de teste";
const form = (page: Page) => page.locator("#contato form");
const enviarForm = (page: Page) => form(page).locator("button[type=submit]");
const enviarCarrinho = (page: Page) => painelCarrinho(page).locator('button[form="form-pedido"]');
const avisoForm = (page: Page) => form(page).locator("[role=alert]");

async function preencherForm(page: Page, { nome = NOME_FICTICIO, mensagem = MENSAGEM } = {}) {
  await page.goto("/");
  await form(page).locator('[name="nome"]').fill(nome);
  await form(page).locator('[name="whatsapp"]').fill(TELEFONE_FICTICIO);
  await form(page).locator('[name="mensagem"]').fill(mensagem);
  await expect(enviarForm(page)).toBeEnabled();
}

async function abrirCarrinho(page: Page, ids = ["planilha"]) {
  // Numa página sem o site, que grava o próprio carrinho logo depois de montar e poderia passar por cima deste.
  await page.goto("/robots.txt");
  await page.evaluate(([chave, valor]) => sessionStorage.setItem(chave, valor), [CHAVE_CARRINHO, JSON.stringify({ v: 1, ids, respostas: {} })]);
  await page.goto("/");
  await barraCarrinho(page).click();
  await painelCarrinho(page).locator('[name="nome"]').fill(NOME_FICTICIO);
  await painelCarrinho(page).locator('[name="whatsapp"]').fill(TELEFONE_FICTICIO);
  await expect(enviarCarrinho(page)).toBeEnabled();
}

/** A API simulada cai sem responder: a pessoa não tem como saber se chegou. */
const semResposta = (page: Page) => page.route("https://api.emailjs.com/**", (r) => r.abort("connectionreset"));

test.beforeEach(async ({ emailjs }) => {
  await emailjs.ligar();
});

for (const [largura, altura] of [[320, 568], [412, 840]]) {
  for (const ids of [["planilha"], servicosDoCatalogo.map((s) => s.id)]) {
    test(`${largura} px, ${ids.length} no carrinho: apertar Enviar com o campo em foco envia de primeira`, async ({ page, emailjs }) => {
      await page.setViewportSize({ width: largura, height: altura });
      await abrirCarrinho(page, ids);
      await painelCarrinho(page).locator('[name="whatsapp"]').click();
      await expect.poll(() => painelCarrinho(page).evaluate((d) => d.scrollTop), { message: "o painel não rola inteiro" }).toBe(0);
      const caixa = (await enviarCarrinho(page).boundingBox())!;
      // Como um dedo: aperta e solta no mesmo ponto.
      await page.mouse.move(caixa.x + caixa.width / 2, caixa.y + caixa.height / 2);
      await page.mouse.down();
      await page.waitForTimeout(60);
      await page.mouse.up();
      await expect(page).toHaveURL(/\/obrigado\/$/);
      expect(emailjs.enviados).toHaveLength(1);
    });
  }
}

test("vários envios no mesmo instante viram um só (formulário e carrinho)", async ({ page, emailjs }) => {
  const cincoVezes = (b: HTMLElement | SVGElement) => {
    for (let i = 0; i < 5; i++) (b as HTMLButtonElement).form!.requestSubmit();
  };
  await preencherForm(page);
  await enviarForm(page).evaluate(cincoVezes);
  await expect(page).toHaveURL(/\/obrigado\/$/);
  expect(emailjs.enviados).toHaveLength(1);
  await abrirCarrinho(page);
  await enviarCarrinho(page).evaluate(cincoVezes);
  await expect(page).toHaveURL(/\/obrigado\/$/);
  expect(emailjs.enviados).toHaveLength(2);
});

test("formulário sem resposta: diz que pode ter chegado, leva a mensagem nos links e marca o reenvio", async ({ page, emailjs }) => {
  await preencherForm(page);
  await semResposta(page);
  await enviarForm(page).click();
  await expect(avisoForm(page)).toContainText("pode ter chegado");
  for (const inicio of ["https://wa.me", "mailto:"]) {
    expect(decodeURIComponent((await avisoForm(page).locator(`a[href^="${inicio}"]`).getAttribute("href"))!)).toContain(MENSAGEM);
  }
  await page.unroute("https://api.emailjs.com/**");
  await page.route("https://api.emailjs.com/**", async (r) => {
    emailjs.enviados.push(r.request().postDataJSON());
    await r.fulfill({ status: 200, body: "OK" });
  });
  await enviarForm(page).click();
  await expect(page).toHaveURL(/\/obrigado\/$/);
  expect(String(emailjs.enviados.at(-1)!.template_params.origem)).toContain("reenvio");
});

test("carrinho sem resposta: diz que pode ter chegado", async ({ page }) => {
  await abrirCarrinho(page);
  await semResposta(page);
  await enviarCarrinho(page).click();
  await expect(painelCarrinho(page).locator("form [role=alert]")).toContainText("pode ter chegado");
});

test("nome ou mensagem só com espaços e e-mail sem domínio completo não são enviados", async ({ page, emailjs }) => {
  await preencherForm(page, { nome: "   " });
  await enviarForm(page).click();
  await expect(form(page).locator('[name="nome"]')).toBeFocused();
  await form(page).locator('[name="nome"]').fill(NOME_FICTICIO);
  await form(page).locator('[name="mensagem"]').fill(" \n ");
  await enviarForm(page).click();
  await expect(form(page).locator('[name="mensagem"]')).toBeFocused();
  await form(page).locator('[name="mensagem"]').fill(MENSAGEM);
  await form(page).locator('input[value="email"]').check();
  await form(page).locator('[name="email"]').fill("joao@gmail");
  await enviarForm(page).click();
  await expect(form(page).locator('[name="email"]')).toBeFocused();
  // Trocar de canal e voltar não apaga o número.
  await form(page).locator('input[value="whatsapp"]').check();
  await expect(form(page).locator('[name="whatsapp"]')).toHaveValue(TELEFONE_FICTICIO);
  expect(emailjs.enviados).toHaveLength(0);
});

test("fechar o carrinho ou ajustar um serviço não apaga nome e WhatsApp", async ({ page }) => {
  await abrirCarrinho(page);
  const conferir = async () => {
    await expect(painelCarrinho(page).locator('[name="nome"]')).toHaveValue(NOME_FICTICIO);
    await expect(painelCarrinho(page).locator('[name="whatsapp"]')).toHaveValue(TELEFONE_FICTICIO);
  };
  await page.keyboard.press("Escape");
  await barraCarrinho(page).click();
  await conferir();
  await painelCarrinho(page).getByRole("button", { name: t.carrinho.ajustar }).first().click();
  await modalServico(page).getByRole("button", { name: t.modal.verCarrinho, exact: true }).click();
  await conferir();
  expect(JSON.stringify(await carrinhoSalvo(page))).not.toContain(NOME_FICTICIO);
});

test("recarregar no meio do envio pede confirmação", async ({ page }) => {
  await preencherForm(page);
  await page.route("https://api.emailjs.com/**", () => {});
  const avisos: string[] = [];
  page.on("dialog", (d) => {
    avisos.push(d.type());
    void d.accept();
  });
  await enviarForm(page).click();
  await expect(enviarForm(page)).toBeDisabled();
  await page.reload();
  expect(avisos).toEqual(["beforeunload"]);
});

test("voltar com a página guardada na memória não deixa o formulário em 'Enviando…'", async ({ page, emailjs }) => {
  await preencherForm(page);
  // A ida para /obrigado/ não acontece (204): a página fica como o navegador a guardaria.
  await page.route("**/obrigado/", (r) => r.fulfill({ status: 204 }));
  const foi = page.waitForRequest("**/obrigado/");
  await enviarForm(page).click();
  await foi;
  await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent("pageshow", { persisted: true })));
  await expect(form(page).locator('[name="nome"]')).toHaveValue("");
  await expect(enviarForm(page)).toBeEnabled({ timeout: 10_000 });
  expect(emailjs.enviados).toHaveLength(1);
});

test("o arquivo do chat não carrega: a página continua de pé, com aviso e WhatsApp", async ({ page }) => {
  await page.route(/assets\/PainelAssistente.*\.js/, (r) => r.abort());
  await page.goto("/");
  await page.locator(".botao-assistente").click();
  const aviso = page.getByRole("alert").filter({ hasText: ta.naoAbriu });
  await expect(aviso.locator('a[href*="wa.me"]')).toBeVisible();
  await expect(page.locator("h1")).toBeVisible();
  // Com a barra do carrinho na tela, o botão do chat sobe, e o aviso sobe junto.
  await page.setViewportSize({ width: 320, height: 640 });
  await page.locator("#card-planilha [aria-pressed]").click();
  await expect(barraCarrinho(page)).toBeVisible();
  await expect
    .poll(async () => {
      const [a, b] = [(await aviso.boundingBox())!, (await page.locator(".botao-assistente").boundingBox())!];
      return a.y + a.height <= b.y;
    })
    .toBe(true);
});

test("o arquivo do painel de exemplo não carrega: aviso no lugar e a página continua de pé", async ({ page }) => {
  await page.route(/assets\/PainelPlanilha.*\.js/, (r) => r.abort());
  await page.goto("/");
  await page.getByRole("button", { name: tv.painelCard.abrir }).click();
  await expect(page.locator("dialog[open]").getByText(tv.falhou)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("h1")).toBeVisible();
});

test("chat: o resultado de um envio não aparece na conversa nova que também está enviando", async ({ page }) => {
  const pendentes: ((status: number) => Promise<void>)[] = [];
  await page.route("https://api.emailjs.com/**", (r) => void pendentes.push((status) => r.fulfill({ status, body: "" })));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.locator(".botao-assistente").click();
  const chat = page.locator("dialog.assistente");
  const campo = chat.locator("form input");
  const chip = (nome: string) => chat.getByRole("button", { name: nome, exact: true });
  const pronta = () => expect(chip(ta.pular)).toHaveCount(0);
  const dizer = async (texto: string) => {
    await campo.fill(texto);
    await campo.press("Enter");
    await pronta();
  };
  const pedir = async () => {
    await dizer("eu queria um site com curso e área de membros");
    await chip(ta.envioChips.enviar).click();
    await pronta();
    await dizer(NOME_FICTICIO);
    await dizer(TELEFONE_FICTICIO);
    await chip(ta.envioChips.confirmar).click();
  };
  await pedir();
  await expect.poll(() => pendentes.length).toBe(1);
  await chat.getByRole("button", { name: ta.novaConversa }).click();
  await pedir();
  await expect.poll(() => pendentes.length).toBe(2);
  await pendentes[0](200);
  await pendentes[1](500);
  await expect(chat.getByRole("log").getByText(ta.envioFalhou)).toBeVisible();
  await expect(chat.getByRole("log").getByText(ta.envioOk)).toHaveCount(0);
});

test("sem armazenamento, o navegador em inglês consegue ficar no português", async ({ browser, baseURL }) => {
  // Agente de usuário comum: a detecção trata "headless" como robô e não redireciona.
  const contexto = await browser.newContext({ locale: "en-US", baseURL, userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/140.0 Safari/537.36" });
  await contexto.route(/.*/, (r) => (r.request().url().startsWith(baseURL!) ? r.continue() : r.abort()));
  await contexto.addInitScript(() => {
    for (const nome of ["localStorage", "sessionStorage"]) {
      Object.defineProperty(window, nome, {
        get() {
          throw new DOMException("bloqueado", "SecurityError");
        },
      });
    }
  });
  const page = await contexto.newPage();
  await page.goto("/");
  await expect(page).toHaveURL(/\/en\/$/);
  await page.locator('[aria-controls="lista-idiomas"]').click();
  await page.locator("#lista-idiomas").getByText("Português").click();
  await expect(page).toHaveURL(/original/);
  await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
  await contexto.close();
});
