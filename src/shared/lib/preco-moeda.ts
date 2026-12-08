// Preço em reais com a referência em dólar e euro ao lado, só fora do português (quem paga de fora). Números em content/cambio.ts.
import { dadosIdiomaAtual, idiomaAtual } from "../i18n/rota";
import { formatarMoeda, reaisParaMoeda } from "./cambio";
import { brl } from "./formato";

/** "R$ 450" em português; nos outros idiomas "R$ 450 (≈ US$ 83 / € 77)". Só para preços do serviço, nunca para dados de exemplo. */
export function brlComMoeda(reais: number): string {
  if (idiomaAtual === "pt" || reais <= 0) return brl(reais);
  const f = dadosIdiomaAtual.formato;
  return `${brl(reais)} (≈\u00a0${formatarMoeda(reaisParaMoeda(reais, "USD"), "USD", f)} / ${formatarMoeda(reaisParaMoeda(reais, "EUR"), "EUR", f)})`;
}
