// Idioma escolhido pelo visitante no botão. Fica em localStorage ("idioma") e é lido pelo script de detecção
// que o build põe no <head> das páginas em português (scripts/vite-idiomas.ts). Sempre em try/catch.
import type { CodigoIdioma } from "./idiomas";

const chaveIdioma = "idioma";

/** Devolve `false` quando não deu para guardar (armazenamento bloqueado ou cheio). */
export function salvarIdioma(codigo: CodigoIdioma): boolean {
  try {
    localStorage.setItem(chaveIdioma, codigo);
    return true;
  } catch {
    return false;
  }
}
