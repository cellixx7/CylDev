// Endereços internos no idioma da página atual. O idioma vem do build (vite.config.ts define __IDIOMA__):
// cada idioma é um site estático em /<codigo>/, com o português na raiz.
import { dadosDoIdioma, enderecoNoIdioma, type CodigoIdioma } from "./idiomas";

declare const __IDIOMA__: CodigoIdioma | undefined;
declare const __LEITURA_TRADUZIDA__: boolean | undefined;

/** Idioma deste build. Em testes (sem o define) vale o português. */
export const idiomaAtual: CodigoIdioma = typeof __IDIOMA__ === "undefined" ? "pt" : __IDIOMA__;
export const dadosIdiomaAtual = dadosDoIdioma(idiomaAtual);

/**
 * Situação das páginas de leitura (Termos, privacidade, perguntas, acessibilidade) neste idioma: "original" (português),
 * "traduzida" (juridico.txt completo) ou "semTraducao" (o texto sai em português e marcado como tal).
 */
export const leitura: "original" | "traduzida" | "semTraducao" =
  idiomaAtual === "pt" ? "original" : typeof __LEITURA_TRADUZIDA__ !== "undefined" && __LEITURA_TRADUZIDA__ ? "traduzida" : "semTraducao";

/** Endereço do original em português. "?original" evita que o script de detecção devolva o visitante ao idioma dele. */
export function enderecoDoOriginal(caminho: string): string {
  return `${caminho}?original`;
}

/** Põe o prefixo do idioma atual em um endereço interno ("/termos/" vira "/en/termos/"). Links externos e âncoras passam direto. */
export function rota(endereco: string): string {
  return enderecoNoIdioma(endereco, idiomaAtual);
}
