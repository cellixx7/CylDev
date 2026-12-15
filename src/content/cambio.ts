// Referência em dólar e euro para quem paga de fora (PayPal/Stripe). Só mostra no site fora do português.
// Cotação e taxas informadas pelo Marcelo em 08/12/2026; atualizar à mão (nada é buscado na internet).
// O valor final do cliente continua sendo o da proposta por escrito: isto é só referência.

export const cambio = {
  /** Data da cotação (AAAA-MM-DD). */
  data: "2026-12-08",
  /** R$ por US$ e por €, já com ~3% de margem de segurança abaixo da cotação comercial do dia (US$ 5,77 e € 6,27). */
  reaisPorDolar: 5.6,
  reaisPorEuro: 6.08,
  /** Descontos no recebimento por PayPal/Stripe (teto da faixa): tarifa de venda, spread de câmbio e IOF, em %. */
  tarifaPercentual: 6.4,
  spreadPercentual: 3.5,
  iofPercentual: 0.38,
  /** Tarifa fixa por transação, na moeda cobrada (US$ ou €). */
  tarifaFixa: 0.3,
} as const;

/**
 * Tarefas rápidas: quanto o Marcelo quer receber, líquido, em US$ (base 29/39/49/49 definida em 08/12/2026).
 * O valor mostrado ao cliente sai de `valorACobrar()` e está nas traduções (src/content/i18n/<idioma>/textos.txt);
 * o teste src/shared/lib/cambio.test.ts confere que os dois batem.
 */
export const tarefasRapidasLiquidoUsd = {
  limpeza: 39,
  "um-problema": 29,
  formulario: 49,
  extrair: 49,
} as const;
