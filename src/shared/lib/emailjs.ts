import { site } from "../../content/site";
import { origemComIdioma } from "./whatsapp";

const ENDPOINT = "https://api.emailjs.com/api/v1.0/email/send";

/** Tempo mínimo entre abrir a página e enviar. Bots costumam enviar na hora. */
export const TEMPO_MINIMO_MS = 3000;

/** Sem resposta da API até aqui, o envio para de esperar: melhor dizer que não sabe do que ficar em "Enviando…" para sempre. */
export const LIMITE_ENVIO_MS = 30_000;

/** Não houve resposta (a conexão caiu ou demorou demais): o envio pode ter chegado ou não. */
export class EnvioIncerto extends Error {}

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
  /** Texto livre. Com `itens` no envio, ele não é enviado (o pedido já vai em `itens`, `total` e `observacoes`). */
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
  /** O envio anterior ficou sem resposta e pode ter chegado: avisa na origem que este talvez seja repetido. */
  reenvio?: boolean;
};

/** Valor enviado quando o pedido não vem da calculadora. */
export const SEM_DADO = "—";

/** Vai no fim da origem, para o Marcelo reconhecer um pedido que pode ter chegado duas vezes. */
export const AVISO_REENVIO = ", reenvio: o anterior pode ter chegado";

export function emailjsConfigurado(cfg = site.emailjs): boolean {
  return Boolean(cfg.serviceId && cfg.templateId && cfg.publicKey);
}

/** Sinais de spam: isca preenchida ou envio rápido demais. */
export function pareceSpam(isca: string, abertoEm: number, agora = Date.now()): boolean {
  return isca.trim() !== "" || agora - abertoEm < TEMPO_MINIMO_MS;
}

/** Enquanto um envio está no ar, o navegador pergunta antes de fechar ou recarregar a página. Devolve como desligar. */
export function avisarAoSair(): () => void {
  const perguntar = (e: BeforeUnloadEvent) => {
    e.preventDefault();
    e.returnValue = true; // navegadores mais antigos só olham para isto
  };
  window.addEventListener("beforeunload", perguntar);
  return () => window.removeEventListener("beforeunload", perguntar);
}

/** Respostas de um servidor do meio do caminho, que não sabe se o envio foi feito. */
const STATUS_INCERTO = new Set([408, 502, 504]);

/**
 * Envia pela API REST do EmailJS, sem dependência extra.
 * Os parâmetros precisam ter os mesmos nomes no template do EmailJS.
 * Falha certa (a API recusou, ou não há internet) lança Error; sem resposta, lança EnvioIncerto.
 */
export async function enviarContato(dados: DadosContato, cfg = site.emailjs): Promise<void> {
  if (!emailjsConfigurado(cfg)) throw new Error("EmailJS sem configuração.");
  // Sem internet desde o começo, com certeza não saiu. Tenta mesmo assim: há aparelho que se diz offline sem estar.
  const semInternet = navigator.onLine === false;
  const controle = new AbortController();
  const limite = setTimeout(() => controle.abort(), LIMITE_ENVIO_MS);
  const resposta = await fetch(ENDPOINT, {
    method: "POST",
    signal: controle.signal,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      service_id: cfg.serviceId,
      template_id: cfg.templateId,
      user_id: cfg.publicKey,
      template_params: {
        nome: dados.nome,
        preferencia: dados.preferencia === "whatsapp" ? "WhatsApp" : "E-mail",
        contato: dados.contato,
        assunto: dados.assunto || "Contato pelo site",
        // Com itens, o pedido já vai separado em `itens`, `total` e `observacoes`: repetir tudo aqui duplicaria o e-mail.
        // Sem itens (Comunidade, contato simples), a mensagem continua sendo o conteúdo.
        mensagem: (dados.itens ?? []).length > 0 ? "" : dados.mensagem,
        // O idioma do visitante vai junto da origem: um campo novo exigiria mudar o template no painel do EmailJS.
        origem: `${origemComIdioma(dados.origem)}${dados.reenvio ? AVISO_REENVIO : ""}`,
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
  })
    .catch(() => {
      throw semInternet ? new Error("Sem internet.") : new EnvioIncerto("EmailJS não respondeu.");
    })
    .finally(() => clearTimeout(limite));
  if (STATUS_INCERTO.has(resposta.status)) throw new EnvioIncerto(`EmailJS respondeu ${resposta.status}.`);
  if (!resposta.ok) throw new Error(`EmailJS respondeu ${resposta.status}.`);
}
