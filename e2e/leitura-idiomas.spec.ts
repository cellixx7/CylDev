// Páginas de leitura (Termos, privacidade, perguntas, acessibilidade) nos outros idiomas.
// Vale para os idiomas no ar; para conferir também os que ainda não estão, rode com IDIOMA_TESTE=hi,ar,bn,ru,ur.
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import type { Page } from "@playwright/test";
import { lerLista } from "../scripts/textos-arquivos";
import { paginaDeTexto } from "../src/content/textos";
import { termos } from "../src/content/textos/termos";
import { idiomas, type Idioma } from "../src/shared/i18n/idiomas";
import { expect, semRolagemHorizontal, test } from "./apoio";

const raiz = resolve(import.meta.dirname, "..");
const i18n = (...p: string[]) => resolve(raiz, "src/content/i18n", ...p);
const caminhos = ["/termos/", "/privacidade/", "/perguntas/", "/acessibilidade/"];
const outros = idiomas.filter((i) => i.codigo !== "pt");
const traduzidos = outros.filter((i) => existsSync(i18n(i.codigo, "juridico.txt")));
const semTraducao = outros.filter((i) => !traduzidos.includes(i));

const base = [...lerLista(i18n("pt.txt")), ...lerLista(i18n("pt-juridico.txt"))];
/** A tradução de um texto do site no idioma. */
function traducao(i: Idioma, pt: string): string {
  const id = base.find((l) => l.texto === pt)?.id;
  const texto = [...lerLista(i18n(i.codigo, "juridico.txt")), ...lerLista(i18n(i.codigo, "textos.txt"))].find((l) => l.id === id)?.texto;
  if (!texto) throw new Error(`Sem tradução em ${i.codigo}: ${pt}`);
  return texto;
}

/** O que não pode mudar com o idioma: as âncoras, para onde os links levam e quanto texto há. */
async function esqueleto(page: Page, endereco: string, prefixo = "") {
  await page.goto(endereco);
  await expect(page.locator("footer")).toBeVisible();
  return page.locator("main").evaluate(
    (main, p) => ({
      secoes: [...main.querySelectorAll("section")].map((s) => s.id),
      paragrafosPorSecao: [...main.querySelectorAll("section")].map((s) => s.querySelectorAll("p, li, h2, h3").length),
      links: [...main.querySelectorAll("a")]
        .filter((a) => !a.closest("[role=note]"))
        .map((a) => a.getAttribute("href")!.replace(new RegExp(`^${p}(?=/)`), ""))
        .sort(),
    }),
    prefixo,
  );
}

for (const i of traduzidos) {
  const prefixo = `/${i.codigo}`;

  for (const caminho of caminhos) {
    test(`${prefixo}${caminho}: traduzida inteira, com o aviso e a mesma estrutura do português`, async ({ page }) => {
      const original = await esqueleto(page, caminho);
      const tituloPt = await page.locator("h1").innerText();
      expect(await esqueleto(page, `${prefixo}${caminho}`, prefixo)).toEqual(original);

      // Idioma e direção são os da página: nada marcado como português, nada forçado da esquerda para a direita.
      await expect(page.locator("html")).toHaveAttribute("lang", i.bcp47);
      expect(await page.evaluate(() => getComputedStyle(document.querySelector("main section p, main section li")!).direction)).toBe(i.rtl ? "rtl" : "ltr");
      await expect(page.locator("main [lang], main [dir]")).toHaveCount(0);
      await expect(page.locator("h1")).not.toHaveText(tituloPt);
      await expect(page.locator("main")).not.toContainText("](");

      const aviso = page.getByRole("note");
      await expect(aviso).toContainText(traducao(i, paginaDeTexto.avisoTraducao));
      await expect(aviso.getByRole("link")).toHaveAttribute("href", `${caminho}?original`);

      const meta = JSON.parse(readFileSync(i18n(i.codigo, "meta.json"), "utf8"))[caminho];
      await expect(page).toHaveTitle(meta.titulo);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", meta.descricao);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", new RegExp(`${prefixo}${caminho}$`));
      for (const outro of idiomas) {
        const endereco = `${outro.codigo === "pt" ? "" : `/${outro.codigo}`}${caminho}`;
        await expect(page.locator(`link[rel="alternate"][hreflang="${outro.bcp47}"]`)).toHaveAttribute("href", new RegExp(`^https?://[^/]+${endereco}$`));
      }

      for (const width of [375, 1280]) {
        await page.setViewportSize({ width, height: 800 });
        await semRolagemHorizontal(page);
      }
    });
  }

  test(`${prefixo}/: o texto longo não vai no JavaScript da home`, async ({ page }) => {
    const marca = traducao(i, termos.intro[0]).slice(0, 40);
    const temMarca = async (endereco: string) => {
      const pedidos: Promise<string>[] = [];
      const guardar = (r: import("@playwright/test").Response) => {
        if (r.url().endsWith(".js")) pedidos.push(r.text().catch(() => ""));
      };
      page.on("response", guardar);
      await page.goto(endereco, { waitUntil: "networkidle" });
      page.off("response", guardar);
      return (await Promise.all(pedidos)).some((js) => js.includes(marca));
    };
    expect(await temMarca(`${prefixo}/termos/`), "a página dos Termos deveria ter o texto").toBe(true);
    expect(await temMarca(`${prefixo}/`)).toBe(false);
  });

  test.describe(`${prefixo} sem JavaScript`, () => {
    test.use({ javaScriptEnabled: false, viewport: { width: 375, height: 800 } });
    test("as páginas de leitura saem traduzidas, com o aviso e as âncoras", async ({ page }) => {
      for (const caminho of caminhos) {
        await page.goto(`${prefixo}${caminho}`);
        await expect(page.locator("main")).toContainText(traducao(i, paginaDeTexto.avisoTraducao));
        await expect(page.locator("main a[hreflang='pt-BR']")).toHaveAttribute("href", `${caminho}?original`);
        await expect(page.locator("main [lang], main [dir]")).toHaveCount(0);
        if (caminho === "/termos/") {
          await expect(page.locator("main")).toContainText(traducao(i, termos.intro[0]));
          for (const s of termos.secoes) await expect(page.locator(`h2#${s.id}`)).toHaveCount(1);
        }
        await semRolagemHorizontal(page);
      }
    });
  });
}

for (const i of semTraducao) {
  test(`/${i.codigo}/termos/ sem tradução: inteira em português e marcada como português`, async ({ page }) => {
    await page.goto(`/${i.codigo}/termos/`);
    await expect(page.locator("main section[lang='pt-BR'][dir='ltr']").first()).toBeVisible();
    await expect(page.locator("main section:not([lang='pt-BR'])")).toHaveCount(0);
    await expect(page.locator("main h2", { hasText: "Pagamento" })).toBeVisible();
    await expect(page.getByRole("note")).not.toHaveAttribute("lang");
  });
}

test("o link do aviso abre o original em português, mesmo com o navegador em outro idioma, e não muda a escolha", async ({ browser }) => {
  const ctx = await browser.newContext({ locale: "en-US" });
  const page = await ctx.newPage();
  await page.goto("/termos/");
  await expect(page).toHaveURL(/\/en\/termos\/$/);
  await page.getByRole("note").getByRole("link").click();
  await expect(page).toHaveURL(/\/termos\/\?original$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
  await expect(page.getByRole("heading", { level: 1, name: termos.titulo })).toBeVisible();
  await expect(page.getByRole("note")).toHaveCount(0);
  await page.goto("/");
  await expect(page).toHaveURL(/\/en\/$/);
  await ctx.close();
});
