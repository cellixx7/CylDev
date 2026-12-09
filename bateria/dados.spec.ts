import type { Page } from "@playwright/test";
import { assistente as ta } from "../src/content/textos/assistente";
import { orcamento as t } from "../src/content/textos";
import { servicosDoCatalogo } from "../src/content/perguntas";
import { CHAVE_HISTORICO } from "../src/shared/lib/assistente/historico";
import { CHAVE_CARRINHO } from "../src/shared/lib/carrinho-persistencia";
import { podarRespostas, todasAsPerguntas, type Respostas } from "../src/shared/lib/orcamento";
import { montarPedido, totalCurto } from "../src/shared/lib/pedido";
import { LIMITE_MAILTO } from "../src/shared/lib/whatsapp";
import { assistente, barra, caminhos, campoChat, carrinho, chat, dizer, expect, formulario, NOME, painel, porNoCarrinho, respostaPronta, test, TEL, ultima } from "./apoio";

// Dados hostis, armazenamento quebrado e o total do orçamento na tela, no e-mail e no WhatsApp.

const HOSTIS: Record<string, string> = {
  "HTML e script": `<script>window.invadiu=1</script><img src=x onerror="window.invadiu=1"><b>oi</b>`,
  aspas: `"aspas" 'simples' \`crase\` {{nome}} {{{mensagem}}} \${1} \\n & % # ?`,
  emojis: "👩‍👩‍👧‍👦🏳️‍🌈🇧🇷 olá",
  "direita para a esquerda": "مرحبا ‮abc‬ שלום",
  chinês: "你好，我需要一个网站",
  "caracteres de controle": "a\u0000b\u0007c​d",
  "metade de um emoji": "oi \uD83D fim",
};

test.describe("3. dados", () => {
  for (const [caso, texto] of Object.entries(HOSTIS)) {
    for (const c of [formulario, carrinho]) {
      test(`${c.nome}, ${caso}: chega igual e não vira código na página`, async ({ page, api }) => {
        await c.preparar(page, { nome: texto.slice(0, 70).trim(), texto });
        api.respostas = [500, 200];
        await c.botao(page).click();
        const zap = c.aviso(page).locator('a[href*="wa.me"]');
        await expect(zap).toBeVisible();
        const link = decodeURIComponent((await zap.getAttribute("href"))!);
        if (!/metade|controle/.test(caso)) expect(link, "o WhatsApp leva o texto").toContain(texto);
        await expect(c.botao(page)).toBeEnabled();
        await c.botao(page).click();
        await c.sucesso(page);
        const p = api.recebidos.at(-1)!;
        if (!/metade|controle/.test(caso)) {
          expect(c === formulario ? p.mensagem : p.observacoes).toBe(texto);
          expect(p.nome).toBe(texto.slice(0, 70).trim());
        }
        expect(await page.evaluate(() => (window as unknown as { invadiu?: number }).invadiu)).toBeUndefined();
      });
    }
    test(`chat, ${caso}: conversa e envio sobrevivem`, async ({ page, api }) => {
      await assistente.preparar(page, { nome: `Zé ${texto.slice(0, 40)}` });
      await assistente.botao(page).click();
      await assistente.sucesso(page);
      expect(api.recebidos).toHaveLength(1);
      await dizer(page, texto);
      expect(await page.evaluate(() => (window as unknown as { invadiu?: number }).invadiu)).toBeUndefined();
    });
  }

  for (const c of [formulario, carrinho]) {
    test(`${c.nome}: nome só com espaços não é enviado`, async ({ page, api }) => {
      await c.preparar(page, { nome: "   " });
      await c.botao(page).click();
      await page.waitForTimeout(500);
      expect(api.tentativas).toHaveLength(0);
      await expect(page).not.toHaveURL(/obrigado/);
    });
  }
  test("formulário: mensagem só com espaços e quebras não é enviada", async ({ page, api }) => {
    await formulario.preparar(page, { texto: " \n \n " });
    await formulario.botao(page).click();
    await page.waitForTimeout(500);
    expect(api.tentativas).toHaveLength(0);
  });

  test("formulário: textos enormes são cortados no limite e chegam", async ({ page, api }) => {
    await formulario.preparar(page);
    const f = page.locator("#contato form");
    // `fill` ignora maxlength como uma colagem por script; o teclado de verdade respeita.
    await f.locator("textarea").fill("");
    await f.locator("textarea").pressSequentially("x".repeat(30));
    expect(await f.locator("textarea").getAttribute("maxlength")).toBe("2000");
    await f.locator("textarea").fill("😀\n".repeat(660));
    api.respostas = [413, 200];
    await formulario.botao(page).click();
    const zap = (await formulario.aviso(page).locator('a[href*="wa.me"]').getAttribute("href"))!;
    const mail = (await formulario.aviso(page).locator('a[href^="mailto:"]').getAttribute("href"))!;
    console.log(`LINKS formulário cheio: wa.me ${zap.length}, mailto ${mail.length}`);
    expect(mail.length).toBeLessThanOrEqual(LIMITE_MAILTO);
    await formulario.botao(page).click();
    await formulario.sucesso(page);
    expect(String(api.recebidos.at(-1)!.mensagem)).toHaveLength(660 * 3 - 1);
  });

  test("carrinho cheio: tamanho dos links", async ({ page, api }) => {
    await page.goto("/");
    const respostas: Record<string, Respostas> = {};
    for (const s of servicosDoCatalogo) respostas[s.id] = sortear(s.id, () => 0.99);
    await porNoCarrinho(page, servicosDoCatalogo.map((s) => s.id), respostas);
    await barra(page).click();
    await painel(page).locator("textarea").fill("ção ".repeat(150));
    await painel(page).locator('[name="nome"]').fill(NOME);
    await painel(page).locator('[name="whatsapp"]').fill(TEL);
    api.respostas = [500];
    await carrinho.botao(page).click();
    const mail = (await carrinho.aviso(page).locator('a[href^="mailto:"]').getAttribute("href"))!;
    const zap = (await carrinho.aviso(page).locator('a[href*="wa.me"]').getAttribute("href"))!;
    console.log(`LINKS carrinho cheio: wa.me ${zap.length}, mailto ${mail.length}, corpo do EmailJS ${JSON.stringify(api.tentativas[0]).length}`);
    expect(mail.length).toBeLessThanOrEqual(LIMITE_MAILTO);
    // Cortado ou não, o e-mail leva todos os serviços e o total.
    for (const s of servicosDoCatalogo) expect(decodeURIComponent(mail)).toContain(s.nome);
    expect(decodeURIComponent(mail)).toContain("Total estimado");
  });

  for (const [email, passa] of Object.entries({
    "joao@gmail": false,
    "joao@gmail.": false,
    "joao gmail.com": false,
    "@gmail.com": false,
    "joao@gmail..com": false,
    "joao+site@gmail.com": true,
    "j.o-ao_1@sub.empresa.com.br": true,
    "o'neil@exemplo.museum": true,
    " joao@exemplo.com ": true,
  })) {
    test(`e-mail "${email}" ${passa ? "passa" : "é recusado"}`, async ({ page, api }) => {
      await formulario.preparar(page);
      const f = page.locator("#contato form");
      await f.locator('input[value="email"]').check();
      await f.locator('[name="email"]').fill(email);
      await formulario.botao(page).click();
      if (passa) {
        await formulario.sucesso(page);
        expect(api.recebidos[0].contato).toBe(email.trim());
        expect(api.recebidos[0].preferencia).toBe("E-mail");
      } else {
        await page.waitForTimeout(400);
        expect(api.tentativas).toHaveLength(0);
      }
    });
  }

  test("formulário: trocar de WhatsApp para e-mail e voltar não perde o número", async ({ page }) => {
    await formulario.preparar(page);
    const f = page.locator("#contato form");
    await f.locator('input[value="email"]').check();
    await f.locator('input[value="whatsapp"]').check();
    await expect(f.locator('[name="whatsapp"]')).toHaveValue(TEL);
  });
});

// Armazenamento ---------------------------------------------------------------------------------------------------------------

const bloquear = (page: Page) =>
  page.addInitScript(() => {
    for (const nome of ["localStorage", "sessionStorage"]) {
      Object.defineProperty(window, nome, {
        get() {
          throw new DOMException("bloqueado", "SecurityError");
        },
      });
    }
  });

const conversaVelha = (blocos: unknown, conversa: unknown = {}) =>
  JSON.stringify({
    v: 1,
    atual: { id: "a", iniciadaEm: 1, atualizadaEm: 1, conversa, mensagens: [{ id: 0, autor: "eu", hora: "10:00", texto: "oi" }, { id: 1, autor: "bot", hora: "10:00", resposta: { blocos, chips: [], acoes: [] } }] },
    anteriores: [],
  });

const p = [{ tipo: "p", texto: "oi" }];
const ESTRAGADOS: [string, string, string][] = [
  ["não é JSON", CHAVE_HISTORICO, "{{{"],
  ["nulo", CHAVE_HISTORICO, "null"],
  ["lista", CHAVE_HISTORICO, "[1,2]"],
  ["versão do futuro", CHAVE_HISTORICO, '{"v":99,"atual":{"mensagens":5}}'],
  ["bloco nulo", CHAVE_HISTORICO, conversaVelha([null])],
  ["lista sem itens", CHAVE_HISTORICO, conversaVelha([{ tipo: "lista" }])],
  ["texto que é objeto", CHAVE_HISTORICO, conversaVelha([{ tipo: "p", texto: { a: 1 } }])],
  ["orçamento de formato antigo", CHAVE_HISTORICO, conversaVelha(p, { orc: { servicoId: "planilha" } })],
  ["orçamento que é número", CHAVE_HISTORICO, conversaVelha(p, { orc: 7, falados: null, fila: 3, feitos: null, guia: 1 })],
  ["serviço que não existe mais", CHAVE_HISTORICO, conversaVelha(p, { orc: { servicoId: "sumiu", respostas: {}, concluidas: [], pilha: [] }, ultimoServico: "sumiu", falados: ["sumiu"] })],
  ["envio pela metade", CHAVE_HISTORICO, conversaVelha(p, { envio: { etapa: "confirmar" } })],
  ["carrinho que não é JSON", CHAVE_CARRINHO, "}{"],
  ["carrinho de versão antiga", CHAVE_CARRINHO, '{"ids":["planilha"],"v":0}'],
  ["carrinho com tipos trocados", CHAVE_CARRINHO, '{"v":1,"ids":{"a":1},"respostas":[[]]}'],
  ["carrinho com itens repetidos e inexistentes", CHAVE_CARRINHO, '{"v":1,"ids":["planilha","planilha","sumiu",null,"bot-essencial"],"respostas":{"planilha":{"existente":["x"],"sumiu":"y"},"__proto__":{"a":1}}}'],
  ["tema desconhecido", "tema-negocios", "roxo"],
  ["idioma desconhecido", "idioma", "<script>"],
  ["tamanho do chat estragado", "assistente-tamanho", "NaN"],
];

test.describe("4. armazenamento", () => {
  for (const c of caminhos) {
    test(`bloqueado: ${c.nome} envia`, async ({ page, api }) => {
      await bloquear(page);
      if (c !== carrinho) await c.preparar(page);
      else {
        await page.goto("/");
        await page.locator("#card-planilha [aria-pressed]").click();
        await barra(page).click();
        await painel(page).locator('[name="nome"]').fill(NOME);
        await painel(page).locator('[name="whatsapp"]').fill(TEL);
        await expect(c.botao(page)).toBeEnabled();
      }
      await c.botao(page).click();
      await c.sucesso(page);
      expect(api.recebidos).toHaveLength(1);
    });

    test(`cheio: ${c.nome} envia`, async ({ page, api }) => {
      await page.goto("/");
      await page.evaluate(() => {
        for (const s of [localStorage]) {
          let n = 1 << 20;
          for (let i = 0; n > 0; i++) {
            try {
              s.setItem(`lixo${i}`, "x".repeat(n));
            } catch {
              n = Math.floor(n / 2);
            }
          }
        }
      });
      await c.preparar(page);
      await c.botao(page).click();
      await c.sucesso(page);
      expect(api.recebidos).toHaveLength(1);
    });
  }

  for (const [caso, chave, valor] of ESTRAGADOS) {
    test(`estragado (${caso}): a página e o chat abrem e respondem`, async ({ page }) => {
      await page.addInitScript(
        ([c, v]) => {
          if (sessionStorage.getItem("posto")) return;
          sessionStorage.setItem("posto", "1");
          (c === "carrinho-negocios" ? sessionStorage : localStorage).setItem(c, v);
        },
        [chave, valor],
      );
      await page.goto("/");
      await expect(page.locator("h1")).toBeVisible();
      await page.locator(".botao-assistente").click();
      await expect(campoChat(page)).toBeVisible();
      for (const m of ["sim", "quero montar um orçamento", "voltar", "e o painel?", "cancelar"]) await dizer(page, m);
      await expect(ultima(page)).not.toBeEmpty();
      await expect(page.locator("h1")).toBeAttached();
    });
  }

  test("histórico grande demais: a conversa nova continua sendo guardada", async ({ page }) => {
    await page.goto("/");
    await page.evaluate((chave) => {
      const msg = (i: number) => ({ id: i, autor: i % 2 ? "bot" : "eu", hora: "10:00", ...(i % 2 ? { resposta: { blocos: [{ tipo: "p", texto: "x".repeat(1500) }], chips: [], acoes: [] } } : { texto: "oi" }) });
      const sessao = (n: number) => ({ id: `s${n}`, iniciadaEm: n, atualizadaEm: n, conversa: {}, mensagens: Array.from({ length: 200 }, (_, i) => msg(i)) });
      const anteriores = Array.from({ length: 30 }, (_, n) => sessao(n));
      while (anteriores.length) {
        try {
          localStorage.setItem(chave, JSON.stringify({ v: 1, atual: null, anteriores }));
          break;
        } catch {
          anteriores.pop();
        }
      }
      for (let n = 1 << 16, i = 0; n > 16; i++) {
        try {
          localStorage.setItem(`l${i}`, "x".repeat(n));
        } catch {
          n >>= 1;
        }
      }
    }, CHAVE_HISTORICO);
    await page.reload();
    await page.locator(".botao-assistente").click();
    await dizer(page, "quanto custa uma planilha?");
    await page.reload();
    await page.locator(".botao-assistente").click();
    await respostaPronta(page);
    await expect(chat(page).getByText("quanto custa uma planilha?")).toBeVisible();
  });

  for (const idioma of ["bloqueado", "normal"]) {
    test(`navegador em inglês consegue ver o português pelo botão (armazenamento ${idioma})`, async ({ browser }) => {
      const ctx = await browser.newContext({ locale: "en-US", userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/140.0 Safari/537.36" });
      await ctx.route(/.*/, (r) => (r.request().url().startsWith("http://127.0.0.1") ? r.continue() : r.abort()));
      const pg = await ctx.newPage();
      if (idioma === "bloqueado") await bloquear(pg);
      await pg.goto("/");
      await expect(pg).toHaveURL(/\/en\/$/);
      await pg.locator('[aria-controls="lista-idiomas"]').click();
      await pg.locator("#lista-idiomas").getByText("Português").click();
      await expect(pg.locator("html")).toHaveAttribute("lang", "pt-BR");
      await pg.waitForTimeout(500);
      await expect(pg.locator("html")).toHaveAttribute("lang", "pt-BR");
      await ctx.close();
    });
  }
});

// Orçamento -------------------------------------------------------------------------------------------------------------------

/** Respostas sorteadas, só com opções que existem e perguntas visíveis. */
function sortear(id: string, sorte: () => number): Respostas {
  const perguntas = servicosDoCatalogo.find((s) => s.id === id)!.perguntas;
  const r: Respostas = {};
  for (const q of todasAsPerguntas(perguntas)) {
    if (sorte() < 0.15) continue;
    const umaOpcao = () => q.opcoes[Math.min(q.opcoes.length - 1, Math.floor(sorte() * q.opcoes.length))].id;
    r[q.id] = q.tipo === "unica" ? umaOpcao() : q.opcoes.filter(() => sorte() < 0.6 || sorte() > 0.98).map((o) => o.id);
  }
  return podarRespostas(perguntas, r);
}

function gerador(semente: number) {
  let s = semente * 2654435761;
  return () => {
    s = (s ^ (s << 13)) >>> 0;
    s = (s ^ (s >>> 17)) >>> 0;
    s = (s ^ (s << 5)) >>> 0;
    return s / 4294967296;
  };
}

const IDIOMAS = ["", "/en", "/es", "/fr", "/zh", "/hi", "/ar", "/bn", "/ru", "/ur"];
const soNumeros = (s: string) => s.replace(/\D/g, "");

test.describe("5. orçamento: total da tela, do e-mail e do WhatsApp", () => {
  for (let i = 1; i <= 40; i++) {
    const sorte = gerador(i);
    const ids = servicosDoCatalogo.map((s) => s.id).filter(() => sorte() < 0.5);
    if (ids.length === 0) ids.push(servicosDoCatalogo[i % servicosDoCatalogo.length].id);
    const respostas = Object.fromEntries(ids.map((id) => [id, sortear(id, sorte)]));
    const prefixo = IDIOMAS[i % IDIOMAS.length];
    test(`sorteio ${i} ${prefixo || "/pt"}: ${ids.join("+")}`, async ({ page, api }) => {
      await page.goto(`${prefixo}/`);
      await porNoCarrinho(page, ids, respostas);
      const pedido = montarPedido(ids, respostas);
      const esperado = String(pedido.carrinho.total);
      await barra(page).click();
      await painel(page).locator('[name="nome"]').fill(NOME);
      await painel(page).locator('[name="whatsapp"]').fill("+55 61 99999-9999");
      // Com um campo em foco, no celular, o rodapé esconde o total de propósito.
      await painel(page).locator('[name="whatsapp"]').blur();
      const total = painel(page).locator('[aria-live="polite"][aria-atomic="true"] p').last();
      expect(soNumeros(await total.innerText()), "total da tela").toBe(esperado);
      expect(soNumeros(await painel(page).locator("footer p").first().innerText()), "total do rodapé").toBe(esperado);
      const zap = painel(page).locator("footer a[href*='wa.me']");
      await expect(zap).toBeVisible();
      const texto = decodeURIComponent((await zap.getAttribute("href"))!);
      const linha = /Total estimado: (?:a partir de )?R\$\s([\d.]+)/.exec(texto);
      expect(soNumeros(linha![1]), "total do WhatsApp").toBe(esperado);
      await expect(carrinho.botao(page)).toBeEnabled();
      await carrinho.botao(page).click();
      await expect(page).toHaveURL(/\/obrigado\/$/);
      const e = api.recebidos[0];
      expect(e.total, "total do e-mail").toBe(totalCurto(pedido));
      expect(e.itens.map((x) => x.titulo)).toEqual(pedido.itens.map((x) => x.nome));
      for (const item of e.itens) expect(texto).toContain(item.titulo);
    });
  }

  test("pôr e tirar 60 vezes, com o total sempre certo e sem item repetido", async ({ page }) => {
    await page.goto("/");
    const sorte = gerador(99);
    const dentro = new Set<string>();
    const ids = servicosDoCatalogo.map((s) => s.id);
    for (let i = 0; i < 60; i++) {
      const id = ids[Math.floor(sorte() * ids.length)];
      await page.locator(`#card-${id} [aria-pressed]`).click();
      if (dentro.has(id)) dentro.delete(id);
      else dentro.add(id);
      if (dentro.size === 0) await expect(barra(page)).toHaveCount(0);
      else await expect(barra(page)).toHaveAccessibleName(t.barra.rotuloBotao(dentro.size, totalCurto(montarPedido([...dentro], {}))));
    }
  });
});

test.describe("6. chat no navegador", () => {
  test("30 mensagens em sequência, sem esperar resposta", async ({ page }) => {
    await page.goto("/");
    await page.locator(".botao-assistente").click();
    for (let i = 0; i < 30; i++) {
      await campoChat(page).fill(["quanto custa?", "quero orçar painel", "sim", "cancelar", "oi", "não"][i % 6]);
      await campoChat(page).press("Enter");
    }
    await respostaPronta(page);
    await expect(chat(page).locator("li[data-msg]")).toHaveCount(61);
    await dizer(page, "quanto custa uma planilha?");
    await expect(ultima(page)).toContainText("R$");
  });

  test("fechar, trocar de página, recarregar e reabrir mantém a conversa", async ({ page }) => {
    await page.goto("/");
    await page.locator(".botao-assistente").click();
    await dizer(page, "quero fazer o orçamento de um painel");
    for (let i = 0; i < 10; i++) {
      await page.keyboard.press("Escape");
      await expect(chat(page)).not.toBeVisible();
      if (i % 3 === 0) await page.reload();
      if (i % 3 === 1) {
        await page.goto("/como-funciona/");
        await page.goto("/");
      }
      await page.locator(".botao-assistente").click();
      await expect(chat(page).getByText("quero fazer o orçamento de um painel")).toBeVisible();
    }
    expect(await page.evaluate(() => document.documentElement.classList.contains("modal-aberto"))).toBe(true);
    await page.keyboard.press("Escape");
    await expect(page.locator("html")).not.toHaveClass(/modal-aberto/);
  });

  test("conversa longa (250 mensagens) continua rápida e é guardada", async ({ page }) => {
    test.setTimeout(300_000); // o Firefox leva uns 80 s só para o teste digitar tudo
    await page.goto("/");
    await page.locator(".botao-assistente").click();
    for (let i = 0; i < 250; i++) {
      await campoChat(page).fill(`pergunta ${i}: quanto custa um painel?`);
      await campoChat(page).press("Enter");
    }
    await respostaPronta(page);
    const inicio = Date.now();
    await dizer(page, "e a planilha?");
    expect(Date.now() - inicio).toBeLessThan(4000);
    await page.reload();
    await page.locator(".botao-assistente").click();
    await expect(chat(page).getByText("e a planilha?")).toBeVisible();
    await expect(chat(page).getByText(ta.boasVindas)).toHaveCount(0);
  });
});
