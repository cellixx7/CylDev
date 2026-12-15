/** Classes Tailwind repetidas em várias páginas. Strings completas de propósito (o Tailwind lê o texto). */

export const botao =
  "inline-flex min-h-alvo items-center rounded-pequeno border border-texto px-4 py-2 font-semibold text-texto no-underline [overflow-wrap:anywhere] hover:bg-realce active:bg-realce";

export const botaoCheio =
  "inline-flex min-h-alvo items-center rounded-pequeno border border-destaque bg-destaque px-4 py-2 font-semibold text-destaque-texto no-underline [overflow-wrap:anywhere] hover:border-texto hover:bg-texto hover:text-fundo active:border-texto active:bg-texto active:text-fundo";

export const rotuloFicticio =
  "inline-block border border-dashed border-texto-suave px-2 text-menor text-texto-suave";

/** Rótulo pequeno acima de um bloco (Antes/Depois, nome de canal, legenda de lista). */
export const rotuloPequeno = "mb-2 text-menor text-texto-suave";

/** Contorno de foco do teclado (só aparece com :focus-visible). */
export const focoVisivel = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-foco";
