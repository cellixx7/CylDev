// Servidor de desenvolvimento em um idioma. Uso: npm run dev:idioma -- ru   (códigos em src/content/i18n/<código>/)
// Funciona com qualquer idioma que tenha textos.txt, esteja ou não em ativos.json. Sem código, vale o português.
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { resolve } from "node:path";

const raiz = resolve(import.meta.dirname, "..");
const codigo = process.argv[2] ?? "pt";
if (codigo !== "pt" && !existsSync(resolve(raiz, "src/content/i18n", codigo, "textos.txt"))) {
  console.error(`Idioma "${codigo}" sem src/content/i18n/${codigo}/textos.txt.`);
  process.exit(1);
}
console.log(`Servidor em "${codigo}": abra /${codigo === "pt" ? "" : codigo + "/"}`);
const filho = spawn("npx", ["vite", ...process.argv.slice(3)], {
  cwd: raiz,
  stdio: "inherit",
  shell: process.platform === "win32", // no Windows o npx é um .cmd
  env: { ...process.env, IDIOMA: codigo, IDIOMA_TESTE: codigo },
});
filho.on("exit", (c) => process.exit(c ?? 0));
