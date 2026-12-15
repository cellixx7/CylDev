import { combo, planilhas } from "../src/content/planilhas";
import { site } from "../src/content/site";
import { brl } from "../src/shared/lib/formato";
import { expect, semRolagemHorizontal, test } from "./apoio";

test.describe("Planilhas prontas", () => {
  test("mostra as três planilhas com preço, prévias e botão de pedido por WhatsApp", async ({ page }) => {
    await page.goto("/planilhas/");
    for (const p of planilhas) {
      const bloco = page.getByTestId(`planilha-${p.id}`);
      await expect(bloco).toBeAttached();
      await expect(page.getByTestId(`preco-${p.id}`)).toHaveText(brl(p.preco));
      await expect(bloco.locator("img")).toHaveCount(p.previas.length);
      const href = (await page.getByTestId(`pedir-${p.id}`).getAttribute("href")) ?? "";
      expect(href.startsWith(`https://wa.me/${site.whatsapp}?text=`)).toBe(true);
      expect(decodeURIComponent(href)).toContain(p.nome);
    }
    await expect(page.getByTestId("preco-combo")).toHaveText(brl(combo.preco));
    expect(decodeURIComponent((await page.getByTestId("pedir-combo").getAttribute("href")) ?? "")).toContain(brl(combo.preco));
  });

  test("as imagens de prévia carregam", async ({ page }) => {
    await page.goto("/planilhas/");
    const imgs = page.locator("main img");
    const total = await imgs.count();
    for (let i = 0; i < total; i++) {
      await imgs.nth(i).scrollIntoViewIfNeeded();
      await expect.poll(() => imgs.nth(i).evaluate((el) => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
    }
  });

  test("no celular não há rolagem lateral", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto("/planilhas/");
    await semRolagemHorizontal(page);
  });
});
