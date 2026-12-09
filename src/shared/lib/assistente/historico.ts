import { assistente as t } from "../../../content/textos/assistente";
import { servicoDoCatalogo } from "./conhecimento";
import { conversaNova, type Conversa, type Entrada, type Resposta } from "./motor";
import { iniciarOrcamento, type EstadoOrcamento } from "./orcamentoConversa";

// Memória do chat no navegador (localStorage, só neste aparelho; daqui nada vai para a rede). Guarda a conversa em andamento
// (volta igual depois de recarregar ou de fechar só o painel) e as conversas anteriores, que só somem quando a pessoa
// limpa os dados do site. Tudo aqui é lógica pura e testada; a leitura e a escrita no storage ficam nas duas últimas
// funções, sempre em try/catch (o storage pode estar bloqueado ou cheio).

export type Mensagem = {
  id: number;
  autor: "eu" | "bot";
  hora: string;
  texto?: string;
  resposta?: Resposta;
  /** Traz nome ou WhatsApp digitados no envio do pedido: na tela aparece, mas não vai para o storage. */
  sensivel?: boolean;
};

export type Sessao = {
  id: string;
  iniciadaEm: number;
  atualizadaEm: number;
  conversa: Conversa;
  mensagens: Mensagem[];
};

export type Historico = { v: 1; atual: Sessao | null; anteriores: Sessao[] };

export const CHAVE_HISTORICO = "assistente-cyl";
/** Quantas conversas anteriores ficam guardadas (a mais antiga sai primeiro). */
export const MAX_ANTERIORES = 30;
/** Teto de mensagens por conversa, para não encher o armazenamento. */
export const MAX_MENSAGENS = 200;

export const historicoVazio = (): Historico => ({ v: 1, atual: null, anteriores: [] });

const ehObjeto = (x: unknown): x is Record<string, unknown> => typeof x === "object" && x !== null && !Array.isArray(x);

const ehTextos = (x: unknown): x is string[] => Array.isArray(x) && x.every((i) => typeof i === "string");
const ehEntrada = (x: unknown): x is Entrada => ehObjeto(x) && (typeof x.texto === "string" || (ehObjeto(x.cmd) && typeof x.cmd.t === "string"));

function respostaValida(r: unknown): r is Resposta {
  if (!ehObjeto(r) || !Array.isArray(r.blocos) || !Array.isArray(r.chips) || !Array.isArray(r.acoes)) return false;
  return (
    r.blocos.every((b) => ehObjeto(b) && (b.tipo === "lista" ? ehTextos(b.itens) : typeof b.texto === "string")) &&
    r.chips.every((c) => ehObjeto(c) && typeof c.rotulo === "string" && ehEntrada(c.entrada)) &&
    r.acoes.every((a) => ehObjeto(a) && typeof a.rotulo === "string" && (a.tipo === "link" ? typeof a.href === "string" : typeof a.servicoId === "string"))
  );
}

function orcamentoValido(o: unknown): EstadoOrcamento | null {
  if (!ehObjeto(o) || typeof o.servicoId !== "string" || !iniciarOrcamento(o.servicoId) || !servicoDoCatalogo(o.servicoId)) return null;
  const passo = (x: unknown) => ehObjeto(x) && ehObjeto(x.respostas) && ehTextos(x.concluidas);
  return passo(o) && Array.isArray(o.pilha) && o.pilha.every(passo) ? (o as unknown as EstadoOrcamento) : null;
}

/** A conversa guardada, campo a campo: o que tem outro formato, ou fala de um serviço que saiu do site, volta ao valor inicial. */
function conversaValida(c: Record<string, unknown>): Conversa {
  const nova = conversaNova();
  const servicos = (x: unknown) => (ehTextos(x) ? x.filter((id) => servicoDoCatalogo(id)) : []);
  const orc = orcamentoValido(c.orc);
  return {
    ...nova,
    orc,
    guia: ehTextos(c.guia) ? c.guia : null,
    ultimoServico: servicos([c.ultimoServico])[0] ?? null,
    tratamento: c.tratamento === "o senhor" || c.tratamento === "a senhora" ? c.tratamento : null,
    turno: Number.isSafeInteger(c.turno) && (c.turno as number) >= 0 ? (c.turno as number) : 0,
    ultimoTopico: typeof c.ultimoTopico === "string" ? c.ultimoTopico : null,
    proposta: ehEntrada(c.proposta) ? c.proposta : null,
    ultimaIntencao: typeof c.ultimaIntencao === "string" ? (c.ultimaIntencao as Conversa["ultimaIntencao"]) : null,
    aguarda: c.aguarda === "servico" ? "servico" : null,
    falados: servicos(c.falados),
    fila: orc ? servicos(c.fila) : [],
    feitos: orc && ehObjeto(c.feitos) ? Object.fromEntries(Object.entries(c.feitos).filter(([id, r]) => servicoDoCatalogo(id) && ehObjeto(r))) as Conversa["feitos"] : {},
    descricao: typeof c.descricao === "string" ? c.descricao : "",
    // O envio em andamento nunca é guardado (traz nome e WhatsApp): fica o null da conversa nova.
  };
}

function mensagemValida(m: unknown): m is Mensagem {
  if (!ehObjeto(m)) return false;
  if (typeof m.id !== "number" || (m.autor !== "eu" && m.autor !== "bot") || typeof m.hora !== "string") return false;
  if (m.texto !== undefined && typeof m.texto !== "string") return false;
  if (m.resposta !== undefined && !respostaValida(m.resposta)) return false;
  return m.texto !== undefined || m.resposta !== undefined;
}

function sessaoValida(s: unknown): Sessao | null {
  if (!ehObjeto(s) || typeof s.id !== "string" || typeof s.iniciadaEm !== "number" || typeof s.atualizadaEm !== "number") return null;
  if (!ehObjeto(s.conversa) || !Array.isArray(s.mensagens) || s.mensagens.length === 0 || !s.mensagens.every(mensagemValida)) return null;
  return { ...(s as unknown as Sessao), conversa: conversaValida(s.conversa) };
}

/** Aceita o que veio do storage (qualquer coisa) e devolve um histórico válido; o que estiver estragado é descartado. */
export function normalizarHistorico(bruto: unknown): Historico {
  if (!ehObjeto(bruto) || bruto.v !== 1) return historicoVazio();
  const anteriores = Array.isArray(bruto.anteriores) ? bruto.anteriores.map(sessaoValida).filter((s): s is Sessao => s !== null) : [];
  return { v: 1, atual: sessaoValida(bruto.atual), anteriores: anteriores.slice(0, MAX_ANTERIORES) };
}

export const TEXTO_DADO_PESSOAL = "(dado pessoal, não guardado neste aparelho)";

/** A conversa como pode ir para o storage: sem o nome e o WhatsApp do envio do pedido (nem o envio em andamento). */
export function semDadosPessoais(sessao: Sessao): Sessao {
  const { envio } = sessao.conversa;
  const mensagens = sessao.mensagens.map(semDadosNaMensagem);
  if (!envio) return { ...sessao, mensagens };
  // Envio em andamento: sem os dados, a pergunta pendente ("como você se chama?") ficaria sem efeito ao recarregar. No lugar vai o aviso, com o recomeço.
  const entrada: Entrada = { cmd: { t: "enviar", sob: envio.ids.length === 0 } };
  const ultima = mensagens.at(-1);
  if (ultima?.autor === "bot") {
    // `duvida`: o Firefox derruba a chamada ao recarregar, antes de a página sair, e o envio já volta como "sem resposta".
    const texto = envio.etapa === "enviando" || envio.duvida ? t.envioIncerto : t.envioInterrompido;
    mensagens[mensagens.length - 1] = {
      id: ultima.id,
      autor: "bot",
      hora: ultima.hora,
      resposta: { blocos: [{ tipo: "p", texto }], chips: [{ rotulo: t.envioChips.enviar, entrada }], acoes: [] },
    };
  }
  return { ...sessao, conversa: { ...sessao.conversa, envio: null, proposta: entrada }, mensagens };
}

function semDadosNaMensagem(m: Mensagem): Mensagem {
  if (m.sensivel) {
    const { id, autor, hora } = m;
    if (autor === "eu") return { id, autor, hora, sensivel: true, texto: TEXTO_DADO_PESSOAL };
    return { id, autor, hora, sensivel: true, resposta: { blocos: [{ tipo: "p", texto: TEXTO_DADO_PESSOAL }], chips: [], acoes: [] } };
  }
  // A confirmação do pedido leva o nome e o WhatsApp para o painel enviar (`paraEnviar`): não vão para o storage.
  if (!m.resposta?.paraEnviar) return m;
  const { paraEnviar: _dados, ...resposta } = m.resposta;
  return { ...m, resposta };
}

/** A pessoa já escreveu algo? Conversa só com as boas-vindas não vale guardar. */
export const temMensagemDaPessoa = (mensagens: Mensagem[]): boolean => mensagens.some((m) => m.autor === "eu");

/** Fecha a conversa em andamento (se tiver mensagem da pessoa) e a põe no início das anteriores. */
export function arquivarAtual(h: Historico): Historico {
  const { atual } = h;
  if (!atual || !temMensagemDaPessoa(atual.mensagens)) return { ...h, atual: null };
  return { v: 1, atual: null, anteriores: [semDadosPessoais(atual), ...h.anteriores].slice(0, MAX_ANTERIORES) };
}

/** Atualiza a conversa em andamento. Sem mensagem da pessoa, não há o que guardar. */
export function registrarAtual(h: Historico, sessao: Sessao): Historico {
  if (!temMensagemDaPessoa(sessao.mensagens)) return { ...h, atual: null };
  return { ...h, atual: semDadosPessoais({ ...sessao, mensagens: sessao.mensagens.slice(-MAX_MENSAGENS) }) };
}

export function lerHistorico(): Historico {
  try {
    const bruto = localStorage.getItem(CHAVE_HISTORICO);
    return bruto ? normalizarHistorico(JSON.parse(bruto)) : historicoVazio();
  } catch {
    return historicoVazio();
  }
}

export function salvarHistorico(h: Historico): void {
  try {
    if (!h.atual && h.anteriores.length === 0) {
      localStorage.removeItem(CHAVE_HISTORICO);
      return;
    }
    localStorage.setItem(CHAVE_HISTORICO, JSON.stringify(h));
  } catch {
    // Cheio: saem as conversas mais antigas, para a de agora continuar sendo guardada. Bloqueado: o chat segue só na memória da aba.
    if (h.anteriores.length > 0) salvarHistorico({ ...h, anteriores: h.anteriores.slice(0, Math.floor(h.anteriores.length / 2)) });
  }
}
