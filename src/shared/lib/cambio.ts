// Valor a cobrar em dólar ou euro para receber o líquido desejado depois de tarifa, spread de câmbio e IOF.
// Lógica pura e testada; os números ficam em content/cambio.ts.
import { cambio } from "../../content/cambio";

export type Moeda = "USD" | "EUR";
type Parametros = typeof cambio;

/** Parte do valor cobrado que some em tarifa, spread e IOF (0 a 1). */
export function fracaoDeDescontos(p: Parametros = cambio): number {
  return (p.tarifaPercentual + p.spreadPercentual + p.iofPercentual) / 100;
}

/** (líquido + tarifa fixa) / (1 − descontos), arredondado para cima ao inteiro. Ex.: 39 → 44. */
export function valorACobrar(liquido: number, p: Parametros = cambio): number {
  return Math.ceil((liquido + p.tarifaFixa) / (1 - fracaoDeDescontos(p)));
}

/** Valor em reais já convertido e com os descontos: o líquido é `reais / cotação`. */
export function reaisParaMoeda(reais: number, moeda: Moeda, p: Parametros = cambio): number {
  const cotacao = moeda === "USD" ? p.reaisPorDolar : p.reaisPorEuro;
  return valorACobrar(reais / cotacao, p);
}

/** "US$ 44" ou "€ 41", com os dígitos do idioma da página e espaço que não quebra a linha. */
export function formatarMoeda(valor: number, moeda: Moeda, formato = "pt-BR"): string {
  const numero = valor.toLocaleString(formato, { maximumFractionDigits: 0 });
  return moeda === "USD" ? `US$\u00a0${numero}` : `€\u00a0${numero}`;
}
