import type { Page } from "@playwright/test";
import { dadosEmailPedido, mensagemWhatsappPedido, montarPedido } from "../src/shared/lib/pedido";
import { mensagemExemplo, mensagemServico } from "../src/shared/lib/mensagens";
import { barraCarrinho, card, expect, NOME_FICTICIO, painelCarrinho, test } from "./apoio";

// Pedido feito numa página traduzida: a pessoa vê tudo no idioma dela e o Marcelo recebe em português, com o idioma indicado.
const ID = "planilha";
const DIGITADO = "I need it before March, please.";
const emPortugues = montarPedido([ID], {}, DIGITADO);

const textoDoLink = (href: string | null) => decodeURIComponent((href ?? "").split("text=")[1] ?? "");
const botaoWhatsapp = (page: Page) => painelCarrinho(page).locator('footer a[href^="https://wa.me/"]');

async function abrirCarrinho(page: Page) {
  await card(page, ID).locator("button[aria-pressed]").click();
  await barraCarrinho(page).click();
  await painelCarrinho(page).locator("textarea").fill(DIGITADO);
}

test.describe("pedido em /en/ chega em português", () => {
  test("carrinho: WhatsApp e EmailJS em português, com o idioma; a tela fica em inglês", async ({ page, emailjs }) => {
    await emailjs.ligar();
    await page.goto("/en/");
    await abrirCarrinho(page);
    const nomeNaTela = await painelCarrinho(page).locator("li h3").innerText();
    expect(nomeNaTela).not.toBe(emPortugues.itens[0].nome);

    const texto = textoDoLink(await botaoWhatsapp(page).getAttribute("href"));
    expect(texto).toBe(`Oi, Marcelo! Vim pelo site (origem: negocios-carrinho, idioma: inglês).\n${mensagemWhatsappPedido(emPortugues)}`);

    await painelCarrinho(page).locator('input[name="nome"]').fill(NOME_FICTICIO);
    await painelCarrinho(page).locator('input[name="whatsapp"]').fill("+1 212 555 0123");
    await painelCarrinho(page).locator('footer button[type="submit"]').click();
    await expect(page).toHaveURL(/\/en\/obrigado\/$/);

    expect(emailjs.enviados).toHaveLength(1);
    const p = emailjs.enviados[0].template_params;
    const esperado = dadosEmailPedido(emPortugues, { nome: NOME_FICTICIO, whatsapp: "12125550123" });
    expect(p).toMatchObject({
      nome: NOME_FICTICIO,
      contato: "12125550123",
      origem: "negocios-carrinho, idioma: inglês",
      assunto: esperado.assunto,
      pacote: esperado.pacote,
      estimativa: esperado.estimativa,
      itens: esperado.itens,
      total: esperado.total,
      observacoes: DIGITADO,
      aviso_valor: esperado.avisoValor,
      aceite: esperado.aceite,
    });
  });

  test("os textos em português só são baixados com o carrinho em uso e, se falharem, o pedido ainda sai", async ({ page }) => {
    const pedidos: string[] = [];
    await page.route("**/assets/pedido-*.js", (rota) => {
      pedidos.push(rota.request().url());
      return rota.abort();
    });
    await page.goto("/en/");
    await expect(card(page, ID)).toBeVisible();
    expect(pedidos).toHaveLength(0);
    await abrirCarrinho(page);
    const texto = textoDoLink(await botaoWhatsapp(page).getAttribute("href"));
    expect(pedidos.length).toBeGreaterThan(0);
    expect(texto).toContain("idioma: inglês");
    expect(texto).toContain(DIGITADO);
  });

  test("formulário de contato: o que a pessoa escreveu vai igual, com o idioma na origem", async ({ page, emailjs }) => {
    await emailjs.ligar();
    await page.goto("/en/#contato");
    const form = page.locator("#contato form");
    await form.locator("[name=nome]").fill(NOME_FICTICIO);
    await form.locator("input[type=tel]").fill("+1 212 555 0123");
    await form.locator("textarea").fill(DIGITADO);
    await form.locator("button[type=submit]").click();
    await expect(page).toHaveURL(/\/en\/obrigado\/$/);
    expect(emailjs.enviados[0].template_params).toMatchObject({ mensagem: DIGITADO, origem: "negocios-contato, idioma: inglês", assunto: "Contato pelo site" });
  });

  for (const caminho of ["/en/", "/en/como-funciona/", "/en/comunidade/"]) {
    test(`todo link de WhatsApp de ${caminho} diz o idioma e começa em português`, async ({ page }) => {
      await page.goto(caminho);
      await expect(page.locator("footer")).toBeVisible();
      const textos = (await page.$$eval('a[href^="https://wa.me/"]', (as) => as.map((a) => a.getAttribute("href")))).map(textoDoLink);
      expect(textos.length).toBeGreaterThan(0);
      for (const t of textos) expect(t).toMatch(/^Oi, Marcelo! Vim pelo site \(origem: [\w-]+, idioma: inglês\)\.(\nQuero .+)?$/);
      if (caminho === "/en/como-funciona/") expect(textos.some((t) => t.endsWith(mensagemExemplo("planilhas")))).toBe(true);
      if (caminho === "/en/comunidade/") {
        const id = /origem: comunidade-([\w-]+),.*\nQuero/.exec(textos.find((t) => t.includes("\nQuero")) ?? "")?.[1] ?? "";
        expect(textos.some((t) => t.endsWith(mensagemServico(id)))).toBe(true);
      }
    });
  }
});
