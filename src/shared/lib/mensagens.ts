// Mensagens de WhatsApp que citam um serviço ou um exemplo. Chegam ao Marcelo sempre em português: as páginas importam este
// arquivo com "?original" (scripts/vite-idiomas.ts), que traz junto os nomes em português mesmo no build de outro idioma.
import { exemplos } from "../../content/exemplos";
import { servicoPorId } from "../../content/servicos";
import { textoPreco } from "./textoPreco";

/** "Quero um orçamento de: Bot simples (a partir de R$ 100)." */
export function mensagemServico(id: string): string {
  const s = servicoPorId(id);
  return s ? `Quero um orçamento de: ${s.nome} (${textoPreco(s.preco)}).` : "Quero um orçamento.";
}

/** 'Quero algo como o exemplo "Planilhas" (Planilha organizada).' */
export function mensagemExemplo(id: string): string {
  const e = exemplos.find((x) => x.id === id);
  if (!e) return "Quero um orçamento.";
  const servico = servicoPorId(e.servicoId);
  return `Quero algo como o exemplo "${e.rotulo}"${servico && servico.nome !== e.rotulo ? ` (${servico.nome})` : ""}.`;
}
