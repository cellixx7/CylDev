import { servicosDoCatalogo } from "../src/content/perguntas";
import { barra, carrinho, expect, NOME, painel, porNoCarrinho, TEL, test } from "./apoio";

// No celular o rodapé do carrinho muda de tamanho quando um campo está em foco: o toque em "Enviar" não pode cair fora do botão.

const todos = servicosDoCatalogo.map((s) => s.id);

for (const toque of [true, false]) {
  test.describe(toque ? "toque" : "mouse", () => {
    test.use({ hasTouch: toque });
    for (const [largura, altura] of [[320, 568], [375, 667], [412, 840], [768, 1024], [1280, 720]]) {
      for (const ids of [todos.slice(0, 1), todos]) {
        test(`${largura} px com ${ids.length} no carrinho: Enviar com o campo ainda em foco envia de primeira`, async ({ page, api }) => {
          await page.setViewportSize({ width: largura, height: altura });
          await page.goto("/");
          await porNoCarrinho(page, ids);
          await barra(page).click();
          await painel(page).locator('[name="nome"]').fill(NOME);
          await painel(page).locator('[name="whatsapp"]').click();
          await page.keyboard.type(TEL);
          await expect(carrinho.botao(page)).toBeEnabled();
          await page.waitForTimeout(500); // a rolagem que leva o campo ao meio da tela
          // Como um dedo: aperta e solta no mesmo ponto, mesmo que a tela mude no meio.
          const caixa = (await carrinho.botao(page).boundingBox())!;
          const [x, y] = [caixa.x + caixa.width / 2, caixa.y + caixa.height / 2];
          const fim = await painel(page).locator("footer").evaluate((f) => Math.round(f.getBoundingClientRect().bottom - innerHeight));
          const rolou = await painel(page).evaluate((d) => d.scrollTop);
          if (toque) await page.touchscreen.tap(x, y);
          else {
            await page.mouse.move(x, y);
            await page.mouse.down();
            await page.waitForTimeout(60);
            await page.mouse.up();
          }
          await carrinho.sucesso(page);
          expect(api.recebidos).toHaveLength(1);
          expect(api.recebidos[0].itens).toHaveLength(ids.length);
          expect(Math.abs(fim), "o rodapé fica encostado embaixo").toBeLessThanOrEqual(1);
          expect(rolou, "o painel em si não rola").toBe(0);
        });
      }
    }
  });
}
