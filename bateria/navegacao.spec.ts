import type { Page } from "@playwright/test";
import { orcamento as t, vejaMais as tv } from "../src/content/textos";
import { barra, campoChat, carrinho, chat, expect, formulario, modal, painel, porNoCarrinho, REPETIR, test } from "./apoio";

// Links, âncoras, 404, idiomas, tema, teclado, larguras, modais, memória, volta pelo histórico e arquivo que não carrega.

const CODIGOS = ["", "en", "es", "fr", "zh", "hi", "ar", "bn", "ru", "ur"];
const PAGINAS = ["/", "/como-funciona/", "/comunidade/", "/perguntas/", "/termos/", "/privacidade/", "/acessibilidade/", "/obrigado/"];
const noIdioma = (codigo: string, caminho: string) => (codigo ? `/${codigo}${caminho}` : caminho);

const travada = (page: Page) => page.evaluate(() => document.documentElement.classList.contains("modal-aberto"));

for (const codigo of CODIGOS) {
  test(`7. links e âncoras em ${codigo || "pt"}`, async ({ page, request }) => {
    const vistos = new Map<string, string>();
    for (const caminho of PAGINAS) {
      await page.goto(noIdioma(codigo, caminho));
      await expect(page.locator("main")).toBeVisible();
      await page.evaluate(() => document.querySelectorAll("details").forEach((d) => (d.open = true)));
      for (const href of await page.locator("a[href]").evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).href))) {
        const u = new URL(href);
        if (u.hostname === "127.0.0.1") {
          vistos.set(u.pathname + u.search + u.hash, caminho);
          if (codigo && !u.search.includes("original")) expect(u.pathname, `link de ${caminho} sai do idioma`).toMatch(new RegExp(`^/${codigo}/`));
        } else if (u.hostname === "wa.me") expect(u.pathname).toMatch(/^\/55\d{10,11}$/);
        else expect(["https:", "mailto:"]).toContain(u.protocol);
      }
    }
    const servicos = new Set(await page.goto(noIdioma(codigo, "/")).then(() => page.locator('[id^="card-"]').evaluateAll((els) => els.map((e) => e.id.slice(5)))));
    for (const [destino, origem] of vistos) {
      const [arquivo, ancora] = destino.split("#");
      const r = await request.get(arquivo);
      expect(r.status(), `${destino} (em ${origem})`).toBe(200);
      const html = await r.text();
      expect(html, `${destino} (em ${origem}) não pode ser a 404`).not.toContain("/src/pages/404");
      if (!ancora || servicos.has(ancora.split("/")[0])) continue;
      await page.goto(destino);
      await expect(page.locator(`[id="${decodeURIComponent(ancora)}"]`), `${destino} (em ${origem})`).toHaveCount(1);
    }
  });
}

for (const largura of [320, 375, 768, 1280]) {
  for (const codigo of CODIGOS) {
    test(`7. ${largura} px em ${codigo || "pt"}: nada passa da tela`, async ({ page }) => {
      await page.setViewportSize({ width: largura, height: 760 });
      const medir = (onde: string) =>
        page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]).then(([c, j]) => expect(c, onde).toBeLessThanOrEqual(j));
      for (const caminho of PAGINAS) {
        await page.goto(noIdioma(codigo, caminho));
        await expect(page.locator("main")).toBeVisible();
        await medir(`${caminho}`);
      }
      await page.goto(noIdioma(codigo, "/"));
      await porNoCarrinho(page, ["planilha", "painel", "sistema"]);
      await barra(page).click();
      await expect(painel(page)).toBeVisible();
      const sobra = await painel(page).evaluate((d) => [...d.querySelectorAll("*")].filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflowX !== "visible" && !e.classList.contains("sr-only")).map((e) => e.className));
      expect(sobra, "carrinho").toEqual([]);
      await medir("carrinho");
    });
  }
}

test("7. zoom de 200% (1280 vira 640): envio possível, nada passa da tela", async ({ page, api }) => {
  await page.setViewportSize({ width: 640, height: 360 });
  await carrinho.preparar(page);
  await expect(carrinho.botao(page)).toBeInViewport({ ratio: 0.9 });
  await carrinho.botao(page).click();
  await carrinho.sucesso(page);
  expect(api.recebidos).toHaveLength(1);
});

test("7. endereços que não existem, hash malformado e modal por link", async ({ page }) => {
  for (const url of ["/#%", "/#%E0%A4%A", "/#planilha/xyz", "/#PLANILHA", "/#<img>", "/?a=1&b=%22%3E%3Cscript%3E#painel/orcamento", "/en/#sistema"]) {
    await page.goto("about:blank");
    await page.goto(url);
    await expect(page.locator("h1").first()).toBeVisible();
  }
  await expect(modal(page)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(modal(page)).not.toBeVisible();
  await expect.poll(() => travada(page)).toBe(false);
  await page.goto("/404.html");
  await expect(page.locator("main a").first()).toBeVisible();
});

test("7. tema e idioma trocados muitas vezes", async ({ page }) => {
  await page.goto("/");
  const tema = page.getByRole("button", { name: /tema (claro|escuro)/i }).first();
  const atual = () => page.locator("html").getAttribute("data-theme");
  const inicio = await atual();
  for (let i = 0; i < 41; i++) await tema.click();
  expect(await atual()).not.toBe(inicio);
  await page.reload();
  expect(await atual()).not.toBe(inicio);
  await porNoCarrinho(page, ["planilha"], { planilha: { existente: "bagunca" } });
  for (const nome of ["English", "Español", "中文", "Français", "العربية", "Português", "Русский", "اردو", "Português"]) {
    await page.locator('[aria-controls="lista-idiomas"]').click();
    await page.locator("#lista-idiomas a", { hasText: nome }).click();
    await expect(page.locator('[aria-controls="lista-idiomas"]')).toHaveAccessibleName(new RegExp(nome));
    await expect(barra(page)).toBeVisible();
  }
  const salvo = await page.evaluate(() => JSON.parse(sessionStorage.getItem("carrinho-negocios")!));
  expect(salvo.respostas.planilha).toEqual({ existente: "bagunca" });
});

test("7. pedido inteiro só com o teclado", async ({ page, api, browserName }) => {
  test.skip(browserName === "webkit", "no Safari o Tab só passa pelos links com uma opção do sistema");
  await page.goto("/");
  await page.locator("#card-planilha [aria-pressed]").focus();
  await page.keyboard.press("Enter");
  await barra(page).focus();
  await page.keyboard.press("Enter");
  await expect(painel(page)).toBeVisible();
  const ativo = () => page.evaluate(() => (document.activeElement as HTMLInputElement | null)?.name ?? "");
  for (let i = 0; i < 40 && (await ativo()) !== "nome"; i++) await page.keyboard.press("Tab");
  await page.keyboard.type("Só Teclado");
  await page.keyboard.press("Tab");
  expect(await ativo()).toBe("whatsapp");
  await page.keyboard.type("61999999999");
  await expect(carrinho.botao(page)).toBeEnabled();
  await page.keyboard.press("Enter");
  await carrinho.sucesso(page);
  expect(api.recebidos[0].nome).toBe("Só Teclado");
});

test(`7. abrir e fechar modais ${REPETIR * 2} vezes: rolagem solta, memória estável`, async ({ page, browserName }) => {
  await page.goto("/");
  await porNoCarrinho(page, ["planilha"]);
  const volta = async () => {
    await page.locator("#card-painel").getByRole("button", { name: new RegExp(t.cards.fazerOrcamento) }).click();
    await expect(modal(page)).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(modal(page)).not.toBeVisible();
    await barra(page).click();
    await expect(painel(page)).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(painel(page)).not.toBeVisible();
    // Com o carrinho aberto o botão do chat fica atrás; ele volta junto com a página.
    await page.locator(".botao-assistente").click();
    await expect(campoChat(page)).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(chat(page)).not.toBeVisible();
    await expect.poll(() => travada(page)).toBe(false);
  };
  for (let i = 0; i < 5; i++) await volta();
  const cdp = browserName === "chromium" ? await page.context().newCDPSession(page) : null;
  const medir = async () => {
    if (!cdp) return { nos: 0, ouvintes: 0, heap: 0 };
    await cdp.send("HeapProfiler.collectGarbage");
    const m = await cdp.send("Memory.getDOMCounters");
    const { usedSize } = await cdp.send("Runtime.getHeapUsage");
    return { nos: m.nodes, ouvintes: m.jsEventListeners, heap: usedSize };
  };
  const antes = await medir();
  for (let i = 0; i < REPETIR * 2; i++) await volta();
  const depois = await medir();
  console.log("MEMÓRIA", JSON.stringify({ antes, depois }));
  if (cdp) {
    expect(depois.nos).toBeLessThan(antes.nos * 1.3);
    expect(depois.ouvintes).toBeLessThan(antes.ouvintes * 1.3);
    expect(depois.heap).toBeLessThan(antes.heap * 1.5);
  }
  await page.mouse.wheel(0, 600);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
});

test("7. abrir e fechar o modal do serviço na correria (Esc, voltar, clique)", async ({ page }) => {
  await page.goto("/");
  const abrir = page.locator("#card-painel").getByRole("button", { name: new RegExp(t.cards.fazerOrcamento) });
  for (let i = 0; i < REPETIR; i++) {
    await abrir.click();
    if (i % 3 === 0) await Promise.all([page.keyboard.press("Escape"), page.keyboard.press("Escape")]);
    else if (i % 3 === 1) await page.evaluate(() => history.back());
    else {
      await page.evaluate(() => {
        const b = document.querySelector<HTMLButtonElement>('dialog[open] header button[aria-label]')!;
        b.click();
        b.click();
      });
    }
    await expect(modal(page)).not.toBeVisible();
    await expect(page).toHaveURL(/^http:\/\/127\.0\.0\.1:\d+\/(#.*)?$/);
    await expect.poll(() => travada(page)).toBe(false);
  }
});

// Arquivo do site que não carrega (rede caiu, ou saiu uma versão nova com a página aberta) -------------------------------------------------

test("7. o arquivo do chat não carrega: a página continua de pé e a pessoa é avisada", async ({ page, erros }) => {
  await page.goto("/");
  let barrar = true;
  await page.route(/assets\/PainelAssistente.*\.js/, (r) => (barrar ? r.abort() : r.continue()));
  await page.locator(".botao-assistente").click();
  await page.waitForTimeout(800);
  await expect(page.locator("h1")).toBeVisible();
  await expect(page.locator('[role="alert"]').filter({ has: page.locator('a[href*="wa.me"]') })).toBeVisible();
  // A rede voltou: o segundo clique abre (ou, se o navegador guardou a falha, a página segue inteira).
  barrar = false;
  await page.locator(".botao-assistente").click();
  await page.waitForTimeout(800);
  await expect(page.locator("h1")).toBeAttached();
  erros.splice(0, erros.length, ...erros.filter((e) => !/fetch|import|load/i.test(e)));
});

test("7. o arquivo do painel de exemplo não carrega: a página continua de pé", async ({ page, erros }) => {
  await page.goto("/");
  await page.route(/assets\/PainelPlanilha.*\.js/, (r) => r.abort());
  await page.locator("#veja-mais").scrollIntoViewIfNeeded();
  await page.getByRole("button", { name: tv.painelCard.abrir }).click();
  await expect(page.locator("dialog[open]").getByText(tv.falhou)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("h1")).toBeVisible();
  await expect.poll(() => travada(page)).toBe(false);
  erros.splice(0, erros.length, ...erros.filter((e) => !/fetch|import|load/i.test(e)));
});

// Voltar com a página guardada na memória do navegador (bfcache) ---------------------------------------------------------------------------

test.describe("1. voltar com a página guardada na memória", () => {
  for (const c of [formulario, carrinho]) {
    test(`${c.nome}: o envio terminado não fica preso em "Enviando…"`, async ({ page, api }) => {
      await c.preparar(page);
      // A navegação para /obrigado/ não acontece (204): a página fica exatamente como o navegador a guardaria.
      await page.route("**/obrigado/", (r) => r.fulfill({ status: 204 }));
      await c.botao(page).click();
      await expect.poll(() => api.recebidos.length).toBe(1);
      await page.waitForTimeout(300);
      await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent("pageshow", { persisted: true })));
      if (c === carrinho) await expect(barra(page)).toHaveCount(0);
      else {
        await expect(c.botao(page)).toBeEnabled({ timeout: 10_000 });
        await expect(c.campo(page)).toHaveValue("");
      }
      expect(api.tentativas).toHaveLength(1);
    });
  }
});
