import { defineConfig, devices } from "@playwright/test";

// Bateria pesada: tenta quebrar o site (envio duplicado, API falhando, dados hostis, armazenamento, navegação, outros navegadores).
// Fica fora do `npm test`, do `npm run test:e2e` e do CI. Como rodar: docs/decisoes/testes-e-auditorias.md, última seção.
// REPETIR muda quantas vezes os casos de concorrência rodam (padrão 20); ENDERECO usa um servidor local já aberto, sem build.
const PORTA = 4320;
const ENDERECO = process.env.ENDERECO ?? `http://127.0.0.1:${PORTA}`;
if (!/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(ENDERECO)) throw new Error("A bateria só roda contra um servidor local.");

export default defineConfig({
  testDir: "bateria",
  testMatch: "**/*.spec.ts",
  fullyParallel: true,
  retries: 0,
  timeout: 90_000,
  reporter: [["list"]],
  outputDir: "test-results/bateria",
  use: { baseURL: ENDERECO, actionTimeout: 15_000, locale: "pt-BR", timezoneId: "America/Sao_Paulo", contextOptions: { reducedMotion: "reduce" }, screenshot: "only-on-failure" },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    // Precisam de `npx playwright install firefox webkit` (só o navegador, nenhuma dependência nova).
    { name: "firefox", use: { ...devices["Desktop Firefox"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } },
  ],
  webServer: process.env.ENDERECO
    ? undefined
    : {
        command: `npm run build && npx vite preview --host 127.0.0.1 --port ${PORTA} --strictPort`,
        // Todos os idiomas traduzidos, no ar ou não.
        env: { IDIOMA_TESTE: "hi,ar,bn,ru,ur" },
        url: ENDERECO,
        reuseExistingServer: false,
        timeout: 240_000,
      },
});
