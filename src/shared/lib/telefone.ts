import { formulario } from "../../content/textos/comum";
import { idiomaAtual } from "../i18n/rota";

/** Espaço no campo para formatação e marcas invisíveis: com 20, um número colado perdia o último dígito e passava por fixo. */
export const MAXIMO_TELEFONE = 40;

// Telefone brasileiro: DDD (11 a 99) + 8 ou 9 dígitos, com 55 opcional na frente. De outro país: "+" (ou 00), código do país e número.

export type TelefoneValidado = { valido: true; digitos: string } | { valido: false; erro: string };

export const ERRO_TELEFONE = "Informe o WhatsApp com DDD, por exemplo (61) 99999-9999.";

/** Zero dos algarismos árabes, persas e urdus, devanágaris e bengalis: quem digita no teclado do próprio idioma usa estes. */
const ZEROS = [0x0660, 0x06f0, 0x0966, 0x09e6];

/**
 * Texto do telefone com algarismos comuns e sem caracteres invisíveis. Número copiado dos contatos do celular vem com uma marca
 * de direção antes do "+", e sem tirá-la um número de fora viraria um brasileiro. O "(0)" de "+44 (0)7911" não se disca de fora.
 */
function normalizarTelefone(texto: string): string {
  return texto
    .normalize("NFKC")
    .replace(/\p{Cf}/gu, "")
    .replace(/\p{Nd}/gu, (c) => {
      const codigo = c.codePointAt(0)!;
      const zero = ZEROS.find((z) => codigo >= z && codigo <= z + 9);
      return zero === undefined ? c : String(codigo - zero);
    })
    .replace(/\(0\)/, "");
}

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
  const limpo = normalizarTelefone(texto);
  const internacional = /^\s*\(?(\+|00)/.test(limpo);
  let d = soDigitos(limpo);
  if (internacional) d = d.replace(/^00/, "");
  if (exigePais && !internacional && !/^55\d{10,11}$/.test(d)) return { valido: false, erro };
  // Outro país (E.164): até 15 dígitos, e nenhum código de país começa com 0.
  if (internacional && !d.startsWith("55")) return /^[1-9]\d{7,14}$/.test(d) ? { valido: true, digitos: d } : { valido: false, erro };
  // O 55 só é removido quando sobra um número nacional completo (10 ou 11 dígitos).
  if ((d.length === 12 || d.length === 13) && d.startsWith("55")) d = d.slice(2);
  if (d.length !== 10 && d.length !== 11) return { valido: false, erro };
  const ddd = Number(d.slice(0, 2));
  if (ddd < 11 || ddd > 99) return { valido: false, erro };
  // Celular tem 9 dígitos e começa com 9; fixo tem 8 e começa de 2 a 5. Fora disso falta ou sobra um dígito, ou é de outro país.
  if (!/^..(9\d{8}|[2-5]\d{7})$/.test(d)) return { valido: false, erro };
  return { valido: true, digitos: `55${d}` };
}
