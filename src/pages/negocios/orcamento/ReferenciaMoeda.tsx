import { orcamento } from "../../../content/textos";
import { dadosIdiomaAtual, idiomaAtual } from "../../../shared/i18n/rota";
import { formatarMoeda, reaisParaMoeda } from "../../../shared/lib/cambio";

/** Referência em dólar e euro do valor em reais, só fora do português (quem paga de fora). Ver content/cambio.ts. */
export function ReferenciaMoeda({ reais, className = "mt-1 mb-0 text-menor text-texto-suave" }: { reais: number | null; className?: string }) {
  if (idiomaAtual === "pt" || reais === null || reais <= 0) return null;
  const f = dadosIdiomaAtual.formato;
  return <p className={className}>{orcamento.moeda.referencia(formatarMoeda(reaisParaMoeda(reais, "USD"), "USD", f), formatarMoeda(reaisParaMoeda(reais, "EUR"), "EUR", f))}</p>;
}
