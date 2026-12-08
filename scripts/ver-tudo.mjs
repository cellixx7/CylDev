// Todos os idiomas numa porta só: faz o build de cada idioma que tem tradução (esteja ou não em ativos.json) e serve o dist/.
// Uso: npm run ver      (porta 4173; mude com `npm run ver -- --port 5000`)
// O seletor de idioma mostra todos; o site publicado continua usando só ativos.json (isto não muda nada nele).
// Depois de mudar um texto, rode de novo (é um build, não recarrega sozinho).
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import { resolve } from "node:path";

const raiz = resolve(import.meta.dirname, "..");
const pasta = resolve(raiz, "src/content/i18n");
const codigos = readdirSync(pasta, { withFileTypes: true })
  .filter((d) => d.isDirectory() && existsSync(resolve(pasta, d.name, "textos.txt")) && existsSync(resolve(pasta, d.name, "meta.json")))
  .map((d) => d.name);
const env = { ...process.env, IDIOMA_TESTE: codigos.join(",") };
const rodar = (args) => {
  const r = spawnSync("npx", args, { cwd: raiz, stdio: "inherit", shell: process.platform === "win32", env });
  if (r.status !== 0) process.exit(r.status ?? 1);
};

console.log(`Idiomas: pt, ${codigos.join(", ")}`);
const b = spawnSync("node", ["scripts/build-idiomas.mjs"], { cwd: raiz, stdio: "inherit", env });
if (b.status !== 0) process.exit(b.status ?? 1);
rodar(["vite", "preview", "--host", "localhost", ...process.argv.slice(2)]);
