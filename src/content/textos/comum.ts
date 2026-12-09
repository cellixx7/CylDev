// Textos comuns a todas as páginas: rótulos gerais, catálogo, desconto de piloto e formulário de contato.
// Faz parte de src/content/textos/ (ver index.ts). Preços nunca são escritos à mão aqui: saem de servicos.ts e orcamento.ts.

export const comum = {
  /**
   * Rodapé de todas as páginas: identificação de quem presta o serviço (dados em site.prestador) e links curtos.
   * Os textos completos ficam nas páginas de leitura (/termos/, /privacidade/, /perguntas/, /acessibilidade/).
   */
  rodape: {
    rotulo: "Rodapé",
    semRastreio: "Site sem rastreadores.",
    /** Vem antes do nome, do CPF ou CNPJ, da cidade e do e-mail. */
    prestador: "Serviço prestado por",
    termos: "Termos",
    perguntas: "Perguntas",
    acessibilidade: "Acessibilidade",
    contato: "Contato",
  },
  privacidadeLink: "Privacidade",
  /** Promessa de resposta, com ressalva. Uma frase só: o contato do site e o Assistente Cyl dizem exatamente isto. */
  tempoResposta: "O Marcelo costuma responder em até 2 horas, sem garantia.",
  /** Lido por leitor de tela depois do nome de um link que abre em outra aba. */
  novaAba: " (abre em outra aba)",
  dadosFicticios: "dados fictícios",
  temaClaro: "Tema claro",
  temaEscuro: "Tema escuro",
  menuAbrir: "Abrir menu",
  menuFechar: "Fechar menu",
  /** Nome da navegação do cabeçalho, lido por leitor de tela. */
  menuPrincipal: "Principal",
  /** Botão de idioma do cabeçalho. O nome de cada idioma aparece sempre no próprio idioma (ver shared/i18n/idiomas.ts). */
  idioma: { rotulo: "Idioma" },
  /** Carrossel do celular (ver shared/components/Carrossel.tsx). */
  carrossel: {
    anterior: "Anterior",
    proximo: "Próximo",
    posicao: (atual: number, total: number) => `${atual} de ${total}`,
  },
};

export const catalogo = {
  inclui: "Inclui",
  prazo: "Prazo",
  mensalidade: "Mensalidade",
  /** Ex.: "R$ 30 por mês, mais a hospedagem" */
  valorMensalidade: (valor: string, aPartirDe: boolean) =>
    `${aPartirDe ? "a partir de " : ""}${valor} por mês, mais a hospedagem`,
};

export const piloto = (restam: number, percentual: number, primeiraFaixa: boolean) =>
  primeiraFaixa
    ? `As 5 primeiras vagas têm 10% de desconto. As 5 seguintes, 5%. Restam ${restam} com ${percentual}%. Chame no WhatsApp e garanta a sua.`
    : `Restam ${restam} vagas com ${percentual}% de desconto. Chame no WhatsApp e garanta a sua.`;

export const pilotoNota = "O desconto vale sobre o preço de criação.";

export const formulario = {
  nome: "Seu nome",
  preferencia: "Como prefere que eu responda?",
  porWhatsapp: "WhatsApp",
  porEmail: "E-mail",
  whatsapp: "Seu WhatsApp (com DDD)",
  /** Só aparece fora do português, onde o número precisa do código do país (ver shared/lib/telefone.ts). */
  erroSemPais: "Informe o WhatsApp com + e o código do país, por exemplo +55 61 99999-9999.",
  email: "Seu e-mail",
  assunto: "Assunto",
  mensagem: "O que você precisa",
  /** Rótulo da mensagem quando a calculadora já mandou o resumo do pedido. */
  mensagemOpcional: "Quer contar mais alguma coisa? (opcional)",
  resumo: "Vai junto com a sua mensagem:",
  enviar: "Enviar",
  enviando: "Enviando…",
  falhou: "Não consegui enviar agora. Me chame por um destes canais:",
  /** A API não respondeu: não dá para saber se chegou. Vale para o formulário e para o carrinho. */
  incerto: "Não recebi a confirmação: o que você enviou pode ter chegado ou não. Envie de novo ou me chame por um destes canais:",
  isca: "Não preencha este campo:",
  /** Aviso abaixo do botão de enviar, com o link para a política. */
  privacidade: "Uso o seu nome e o seu contato só para responder. A mensagem passa pelo EmailJS. Não escreva senhas, dados de saúde nem dados de outras pessoas nela.",
  privacidadeLink: "Política de privacidade",
};
