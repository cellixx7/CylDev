import { combo, planilhas, type Planilha } from "../../content/planilhas";
import { mensagemComOrigem, whatsappLink } from "./whatsapp";
import { site } from "../../content/site";
import { brl } from "./formato";

export const origemPlanilhas = "planilhas prontas";

/** Soma dos preços avulsos, para mostrar a economia do combo. */
export function totalAvulso(lista: Planilha[] = planilhas): number {
  return lista.reduce((soma, p) => soma + p.preco, 0);
}

/** Link do WhatsApp com o pedido já escrito. Sem `planilha`, é o pedido do combo. */
export function linkPedido(planilha?: Planilha): string {
  const pedido = planilha
    ? `Quero a planilha "${planilha.nome}" por ${brl(planilha.preco)}.`
    : `Quero o combo das 3 planilhas (${planilhas.map((p) => p.nome).join(", ")}) por ${brl(combo.preco)}.`;
  return whatsappLink(site.whatsapp, mensagemComOrigem(origemPlanilhas, `${pedido}\nComo faço o pagamento?`));
}
