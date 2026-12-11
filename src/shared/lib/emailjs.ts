import { site } from "../../content/site";

const ENDPOINT = "/api/enviar";

/** Token do desafio e o número que o navegador achou. Quem confere é o servidor. */
export type Prova = { token: string; resposta: number };

/** O servidor recusou a prova (errada ou vencida): é preciso um desafio novo. */
export class CaptchaRecusado extends Error {}

/** Tempo mínimo entre abrir a página e enviar. Bots costumam enviar na hora. */
export const TEMPO_MINIMO_MS = 3000;

/** Um serviço do pedido, já em texto simples, para o template do e-mail. */
export type ItemEmail = {
  /** Nome do serviço. */
  titulo: string;
  /** Preço no formato do carrinho, com "(estimativa)" quando falta resposta. */
  valor: string;
  /** Uma linha por pergunta: "Pergunta resposta". */
  respostas: string;
};

export type DadosContato = {
  nome: string;
  preferencia: "whatsapp" | "email";
  contato: string;
  assunto: string;
  /** Texto livre. Com `itens` no envio, no lugar dele vai um resumo do pedido (`resumoDoPedido`). */
  mensagem: string;
  origem: string;
  /** Dados da calculadora, em texto. Sem calculadora, o envio usa "—". */
  pacote?: string;
  tamanho?: string;
  estimativa?: string;
  /** Pedido do carrinho, um item por serviço. Sem carrinho, vai uma lista vazia. */
  itens?: ItemEmail[];
  /** Total no formato do carrinho. */
  total?: string;
  /** Texto livre do cliente. */
  observacoes?: string;
  /** Aviso de que o valor do site é estimativa (só no pedido do carrinho). */
  avisoValor?: string;
  /** Registro de que o pedido foi enviado com o aviso dos Termos e da privacidade, com as versões (só no pedido do carrinho). */
  aceite?: string;
};

/** Valor enviado quando o pedido não vem da calculadora. */
export const SEM_DADO = "—";

export function emailjsConfigurado(): boolean {
  return site.envioPeloSite;
}

/** Sinais de spam: isca preenchida ou envio rápido demais. */
export function pareceSpam(isca: string, abertoEm: number, agora = Date.now()): boolean {
  return isca.trim() !== "" || agora - abertoEm < TEMPO_MINIMO_MS;
}

/**
 * Resumo do pedido em texto simples, enviado em `mensagem`: se o bloco de lista do template quebrar,
 * o pedido ainda chega. Leva o aceite junto, para o registro não depender de um campo próprio no template.
 */
export function resumoDoPedido(dados: DadosContato): string {
  const linhas = ["Resumo do pedido:", ...(dados.itens ?? []).map((i) => `- ${i.titulo}: ${i.valor}`)];
  if (dados.total && dados.total !== SEM_DADO) linhas.push(`Total: ${dados.total}`);
  if (dados.observacoes && dados.observacoes !== SEM_DADO) linhas.push(`Observações: ${dados.observacoes}`);
  if (dados.aceite) linhas.push(dados.aceite);
  return linhas.join("\n");
}

/**
 * Envia pela função do site, que confere o captcha e chama o EmailJS.
 * Os parâmetros precisam ter os mesmos nomes no template do EmailJS.
 */
export async function enviarContato(dados: DadosContato, prova: Prova): Promise<void> {
  if (!emailjsConfigurado()) throw new Error("Envio pelo site desligado.");
  const resposta = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      prova,
      params: {
        nome: dados.nome,
        preferencia: dados.preferencia === "whatsapp" ? "WhatsApp" : "E-mail",
        contato: dados.contato,
        assunto: dados.assunto || "Contato pelo site",
        // Com itens, vai um resumo curto (o detalhe está em `itens`). Sem itens (Comunidade, contato simples), a mensagem é o conteúdo.
        mensagem: (dados.itens ?? []).length > 0 ? resumoDoPedido(dados) : dados.mensagem,
        origem: dados.origem,
        pacote: dados.pacote || SEM_DADO,
        tamanho: dados.tamanho || SEM_DADO,
        estimativa: dados.estimativa || SEM_DADO,
        // Texto simples: o template do EmailJS é que decide a aparência (ver docs/emailjs-template.md).
        itens: (dados.itens ?? []).map((i) => ({
          titulo: i.titulo || SEM_DADO,
          valor: i.valor || SEM_DADO,
          respostas: i.respostas || SEM_DADO,
        })),
        total: dados.total || SEM_DADO,
        observacoes: dados.observacoes || SEM_DADO,
        aviso_valor: dados.avisoValor || SEM_DADO,
        aceite: dados.aceite || SEM_DADO,
      },
    }),
  });
  if (resposta.status === 403) throw new CaptchaRecusado("Captcha recusado.");
  if (!resposta.ok) throw new Error(`O envio respondeu ${resposta.status}.`);
}
