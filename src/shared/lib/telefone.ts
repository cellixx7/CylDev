import { formulario } from "../../content/textos/comum";
import { idiomaAtual } from "../i18n/rota";

// Telefone brasileiro: DDD (11 a 99) + 8 ou 9 dígitos, com 55 opcional na frente. De outro país: "+" (ou 00), código do país e número.

export type TelefoneValidado = { valido: true; digitos: string } | { valido: false; erro: string };

export const ERRO_TELEFONE = "Informe o WhatsApp com DDD, por exemplo (61) 99999-9999.";

/** Só os dígitos do texto. */
export function soDigitos(texto: string): string {
  return texto.replace(/\D/g, "");
}

/** "5561999999999" vira "(61) 99999-9999"; número de outro país vira "+12125550123". */
export function formatarTelefone(digitos: string): string {
  const m = /^55(\d{2})(\d{4,5})(\d{4})$/.exec(digitos);
  return m ? `(${m[1]}) ${m[2]}-${m[3]}` : `+${digitos}`;
}

/**
 * Valida e normaliza. Aceita formatação livre (parênteses, espaços, hífen, +55).
 * `digitos` volta sempre com o código do país (55 no Brasil), pronto para o envio.
 * `exigePais`: fora do português, um número sem código do país é recusado, porque "212 555 0123" viraria um número brasileiro errado.
 */
export function validarTelefone(texto: string, exigePais = idiomaAtual !== "pt"): TelefoneValidado {
  const erro = exigePais ? formulario.erroSemPais : ERRO_TELEFONE;
  const internacional = /^\s*\(?(\+|00)/.test(texto);
  let d = soDigitos(texto);
  if (internacional) d = d.replace(/^00/, "");
  if (exigePais && !internacional && !/^55\d{10,11}$/.test(d)) return { valido: false, erro };
  // Outro país (E.164): até 15 dígitos, e nenhum código de país começa com 0.
  if (internacional && !d.startsWith("55")) return /^[1-9]\d{7,14}$/.test(d) ? { valido: true, digitos: d } : { valido: false, erro };
  // O 55 só é removido quando sobra um número nacional completo (10 ou 11 dígitos).
  if ((d.length === 12 || d.length === 13) && d.startsWith("55")) d = d.slice(2);
  if (d.length !== 10 && d.length !== 11) return { valido: false, erro };
  const ddd = Number(d.slice(0, 2));
  if (ddd < 11 || ddd > 99) return { valido: false, erro };
  return { valido: true, digitos: `55${d}` };
}
