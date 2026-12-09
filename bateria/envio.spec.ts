import { orcamento as t } from "../src/content/textos";
import { assistente as ta } from "../src/content/textos/assistente";
import {
  assistente,
  barra,
  caminhos,
  campoChat,
  carrinho,
  chat,
  chip,
  dizer,
  expect,
  formulario,
  MENSAGEM,
  modal,
  NOME,
  orcarNoChat,
  painel,
  REPETIR,
  respostaPronta,
  TEL,
  TEL_DIGITOS,
  test,
  tocarChip,
  type Params,
  type Resposta,
} from "./apoio";

// Os três caminhos de envio, com a API simulada: quantas chamadas saem, o que vai em cada uma e o que a pessoa lê.

const conferir = (p: Params) => {
  expect(p.nome).toBe(NOME);
  expect(p.contato).toBe(TEL_DIGITOS);
};
const vezes = (n: number, f: (i: number) => void) => Array.from({ length: n }, (_, i) => f(i + 1));
const PODE_TER_CHEGADO = /pode ter chegado/;

for (const c of caminhos) {
  test.describe(`1. duplicação: ${c.nome}`, () => {
    vezes(REPETIR, (i) =>
      test(`cliques, Enter e tudo junto, rodada ${i}`, async ({ page, api }) => {
        await c.preparar(page);
        api.atraso = [0, 5, 50, 400][i % 4];
        const alvo = c.botao(page);
        const modo = i % 5;
        if (modo === 0) await alvo.dblclick();
        else if (modo === 1) await alvo.click({ clickCount: 5, delay: 5 });
        else if (c === assistente) {
          await campoChat(page).fill("sim");
          await Promise.all([campoChat(page).press("Enter"), alvo.click({ force: true, timeout: 500 }).catch(() => {})]);
          await page.keyboard.press("Enter");
        } else if (modo === 2) {
          await c.campo(page).focus();
          await Promise.all(Array.from({ length: 5 }, () => page.keyboard.press("Enter").catch(() => {})));
        } else if (modo === 3) await Promise.all([c.campo(page).press("Enter"), alvo.click({ force: true, timeout: 500 }).catch(() => {})]);
        else {
          // No mesmo instante, antes de a tela poder reagir.
          await alvo.evaluate((b: HTMLButtonElement) => {
            for (let k = 0; k < 5; k++) b.form!.requestSubmit();
          });
        }
        await c.sucesso(page);
        await page.waitForTimeout(150);
        expect(api.tentativas).toHaveLength(1);
        conferir(api.recebidos[0]);
      }),
    );

    vezes(5, (i) =>
      test(`falhou e reenviou, rodada ${i}`, async ({ page, api }) => {
        await c.preparar(page);
        api.respostas = [500, 429, 200];
        for (let n = 1; n <= 2; n++) {
          await c.botao(page).click();
          await expect.poll(() => api.tentativas.length).toBe(n);
          await expect(c.botao(page)).toBeEnabled();
          await expect(c.aviso(page).locator('a[href*="wa.me"]')).toBeVisible();
        }
        await c.botao(page).click();
        await c.sucesso(page);
        expect(api.tentativas).toHaveLength(3);
        for (const p of api.tentativas) expect(p).toEqual(api.tentativas[0]);
      }),
    );
  });

  test.describe(`2. API: ${c.nome}`, () => {
    const falhas: Resposta[] = [400, 401, 403, 412, 413, 429, 500, "caiAntes", "caiDepois"];
    for (const r of falhas) {
      test(`resposta ${r}: aviso, outro caminho e nada digitado se perde`, async ({ page, api }) => {
        await c.preparar(page);
        api.respostas = [r];
        await c.botao(page).click();
        const aviso = c.aviso(page);
        const zap = aviso.locator('a[href*="wa.me"]');
        await expect(zap).toBeVisible();
        await expect(aviso.locator('a[href^="mailto:"]')).toBeVisible();
        await expect(c.botao(page)).toBeEnabled();
        if (c !== assistente) {
          await expect(c.campo(page)).not.toHaveValue("");
          await expect(page).not.toHaveURL(/obrigado/);
          expect(decodeURIComponent((await zap.getAttribute("href"))!), "o WhatsApp leva o que a pessoa escreveu").toContain(MENSAGEM);
          expect(decodeURIComponent((await aviso.locator('a[href^="mailto:"]').getAttribute("href"))!), "o e-mail também").toContain(MENSAGEM);
        }
        // Sem resposta, ninguém sabe se chegou: o aviso não pode garantir que não foi.
        if (typeof r === "number") await expect(aviso).not.toContainText(PODE_TER_CHEGADO);
        else await expect(aviso).toContainText(PODE_TER_CHEGADO);
      });
    }
    for (const r of ["vazia", "lenta"] as const) {
      test(`resposta ${r}: sucesso, uma vez só`, async ({ page, api }) => {
        await c.preparar(page);
        api.respostas = [r];
        await c.botao(page).click();
        await c.sucesso(page);
        expect(api.tentativas).toHaveLength(1);
      });
    }
    test("sem resposta nenhuma: não fica 'enviando' para sempre", async ({ page, api }) => {
      await c.preparar(page);
      api.respostas = ["muda", 200];
      await c.botao(page).click();
      await expect(c.aviso(page)).toContainText(PODE_TER_CHEGADO, { timeout: 45_000 });
      await expect(c.botao(page)).toBeEnabled();
      await c.botao(page).click();
      await c.sucesso(page);
      expect(api.tentativas).toHaveLength(2);
      // O Marcelo recebe dois: o segundo diz que é repetição.
      expect(String(api.tentativas[0].origem)).not.toContain("reenvio");
      expect(String(api.tentativas[1].origem)).toContain("reenvio");
    });
    test("offline e volta", async ({ page, api, context }) => {
      await c.preparar(page);
      await context.setOffline(true);
      api.semRede = true;
      await c.botao(page).click();
      await expect(c.aviso(page).locator('a[href*="wa.me"]')).toBeVisible();
      // Sem rede desde o começo, com certeza não saiu.
      await expect(c.aviso(page)).not.toContainText(PODE_TER_CHEGADO);
      await context.setOffline(false);
      api.semRede = false;
      await expect(c.botao(page)).toBeEnabled();
      const antes = api.recebidos.length;
      await c.botao(page).click();
      await c.sucesso(page);
      expect(api.recebidos.length - antes).toBe(1);
      conferir(api.recebidos.at(-1)!);
    });
  });
}

test.describe("1. duplicação: voltar, recarregar, fechar, duas abas", () => {
  for (const c of [formulario, carrinho]) {
    vezes(5, (i) =>
      test(`${c.nome}: voltar depois do sucesso, rodada ${i}`, async ({ page, api }) => {
        await c.preparar(page);
        await c.botao(page).click();
        await c.sucesso(page);
        await page.goBack();
        if (c === carrinho) await expect(barra(page)).toHaveCount(0);
        else {
          await expect(c.botao(page)).toBeEnabled({ timeout: 10_000 });
          await expect(c.campo(page)).toHaveValue("");
        }
        expect(api.tentativas).toHaveLength(1);
      }),
    );
    test(`${c.nome}: recarregar no meio do envio pede confirmação`, async ({ page, api }) => {
      await c.preparar(page);
      api.respostas = ["muda"];
      const avisos: string[] = [];
      page.on("dialog", (d) => {
        avisos.push(d.type());
        void d.accept();
      });
      await c.botao(page).click();
      await expect.poll(() => api.tentativas.length).toBe(1);
      await page.reload();
      expect(avisos).toEqual(["beforeunload"]);
      expect(api.tentativas).toHaveLength(1);
    });
    test(`${c.nome}: depois da resposta, sair não pergunta nada`, async ({ page, api }) => {
      await c.preparar(page);
      let avisos = 0;
      page.on("dialog", (d) => {
        avisos++;
        void d.accept();
      });
      api.respostas = [500, 200];
      await c.botao(page).click();
      await expect(c.aviso(page)).toBeVisible();
      await c.botao(page).click();
      await c.sucesso(page);
      expect(avisos).toBe(0);
    });
  }

  test("carrinho: fechar o painel no meio não perde os dados nem envia de novo", async ({ page, api }) => {
    await carrinho.preparar(page);
    api.respostas = [500, 200];
    api.atraso = 1500;
    await carrinho.botao(page).click();
    await painel(page).getByRole("button", { name: t.carrinho.fechar }).click();
    await expect.poll(() => api.recebidos.length).toBe(1);
    await page.waitForTimeout(1800);
    await barra(page).click();
    await expect(carrinho.aviso(page)).toBeVisible();
    await expect(painel(page).locator('[name="nome"]')).toHaveValue(NOME);
    await expect(painel(page).locator('[name="whatsapp"]')).toHaveValue(TEL);
    await carrinho.botao(page).click();
    await carrinho.sucesso(page);
    expect(api.tentativas).toHaveLength(2);
  });

  test("carrinho: ajustar respostas e voltar não apaga nome e WhatsApp", async ({ page }) => {
    await carrinho.preparar(page);
    await painel(page).getByRole("button", { name: t.carrinho.ajustar }).first().click();
    await modal(page).getByRole("button", { name: t.modal.verCarrinho, exact: true }).click();
    await expect(painel(page).locator('[name="nome"]')).toHaveValue(NOME);
    await expect(painel(page).locator('[name="whatsapp"]')).toHaveValue(TEL);
  });

  test("carrinho: serviço colocado durante o envio não some com o sucesso", async ({ page, api }) => {
    await carrinho.preparar(page);
    api.atraso = 3000;
    await carrinho.botao(page).click();
    await page.keyboard.press("Escape");
    await page.locator("#card-automacao [aria-pressed]").click();
    await carrinho.sucesso(page);
    expect(api.recebidos).toHaveLength(1);
    expect(api.recebidos[0].itens).toHaveLength(2);
    await page.goto("/");
    const salvo = await page.evaluate(() => JSON.parse(sessionStorage.getItem("carrinho-negocios") ?? "{}").ids);
    expect(salvo).toEqual(["automacao"]);
  });

  vezes(5, (i) =>
    test(`duas abas enviando ao mesmo tempo, rodada ${i}`, async ({ context, page, api }) => {
      const outra = await context.newPage();
      await carrinho.preparar(page);
      await carrinho.preparar(outra, { nome: "Segunda Aba" });
      await Promise.all([carrinho.botao(page).click(), carrinho.botao(outra).click()]);
      await Promise.all([carrinho.sucesso(page), carrinho.sucesso(outra)]);
      expect(api.tentativas.map((p) => p.nome).sort()).toEqual([NOME, "Segunda Aba"]);
    }),
  );

  vezes(5, (i) =>
    test(`chat: conversa nova durante o envio não troca os resultados, rodada ${i}`, async ({ page, api }) => {
      await assistente.preparar(page);
      // O primeiro demora e dá certo; o segundo falha depois: a pessoa precisa saber que o segundo falhou.
      api.atraso = 9000;
      api.respostas = [200, 500];
      await assistente.botao(page).click();
      await expect.poll(() => api.recebidos.length).toBe(1);
      await chat(page).getByRole("button", { name: ta.novaConversa }).click();
      await orcarNoChat(page);
      await tocarChip(page, ta.envioChips.enviar);
      await dizer(page, "Segundo Pedido");
      await dizer(page, TEL);
      await assistente.botao(page).click();
      await expect(chat(page).getByRole("log").getByText(ta.envioFalhou)).toBeVisible({ timeout: 20_000 });
      await expect(chat(page).getByText(ta.envioOk)).toHaveCount(0);
      expect(api.tentativas).toHaveLength(2);
    }),
  );

  test("chat: recarregar no meio do envio conta a verdade e não envia de novo", async ({ page, api }) => {
    await assistente.preparar(page);
    api.respostas = ["muda"];
    page.on("dialog", (d) => void d.accept());
    await assistente.botao(page).click();
    await expect.poll(() => api.tentativas.length).toBe(1);
    await page.reload();
    await page.locator(".botao-assistente").click();
    await respostaPronta(page);
    await expect(chat(page).getByText(ta.envioIncerto)).toBeVisible();
    expect(api.tentativas).toHaveLength(1);
    await expect(chip(page, ta.envioChips.enviar)).toBeVisible();
  });
});
