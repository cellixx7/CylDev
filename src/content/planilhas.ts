// Planilhas prontas à venda (/planilhas/). Preços, textos e prévias ficam aqui; a página só desenha.
// Textos de venda: renda-extra/planilhas/vendas-*.md do projeto. Nada de depoimento, número de venda ou prazo inventado.

export type Planilha = {
  id: "caixa" | "cobrancas" | "estoque";
  nome: string;
  titulo: string;
  subtitulo: string;
  reconhece: string[];
  recebe: string[];
  paraQuem: string;
  observacao?: string;
  /** Preço em reais. */
  preco: number;
  /** Prévias em /public/planilhas/. As imagens são capturas das planilhas, com dados de exemplo. */
  previas: { arquivo: string; largura: number; altura: number; alt: string }[];
};

export const planilhas: Planilha[] = [
  {
    id: "caixa",
    nome: "Controle de Caixa e Gastos",
    titulo: "Saiba quanto sobrou no fim do mês, sem complicação",
    subtitulo:
      "Planilha pronta para MEI e pequeno comércio controlarem entradas, saídas e lucro em um só lugar. Abre no Excel, no celular e no Google Planilhas.",
    reconhece: [
      "Mistura o dinheiro da loja com o seu pessoal e não sabe se teve lucro.",
      "Anota vendas no caderno e perde o fim do mês.",
      "Chega a hora do imposto e não lembra quanto faturou.",
    ],
    recebe: [
      "Aba de lançamentos com 1.000 linhas: data, tipo, categoria, forma de pagamento e valor.",
      "Resumo do ano com entradas, saídas, saldo, margem e saldo acumulado mês a mês.",
      "Gráfico de entradas x saídas.",
      "Gastos separados por categoria, com o percentual de cada um.",
      "Listas editáveis de categorias e formas de pagamento.",
      'Aba "Leia-me" com passo a passo de 2 minutos.',
    ],
    paraQuem: "MEI, autônomo, salão, loja de bairro, lanchonete e prestador de serviço. Não emite nota fiscal e não substitui o contador.",
    preco: 19,
    previas: [
      { arquivo: "caixa-1-resumo-anual.png", largura: 1176, altura: 686, alt: "Resumo anual da planilha de caixa: entradas, saídas e saldo por mês, com gráfico. Dados de exemplo." },
      { arquivo: "caixa-2-lancamentos.png", largura: 872, altura: 85, alt: "Aba de lançamentos da planilha de caixa, com data, tipo, categoria, forma de pagamento e valor. Dados de exemplo." },
      { arquivo: "caixa-3-como-usar.png", largura: 956, altura: 536, alt: "Aba Leia-me da planilha de caixa, com o passo a passo de uso." },
    ],
  },
  {
    id: "cobrancas",
    nome: "Controle de Clientes e Cobranças",
    titulo: "Pare de esquecer quem te deve",
    subtitulo: "Planilha pronta que mostra quem está em atraso e já abre o WhatsApp com a mensagem de cobrança escrita.",
    reconhece: [
      "Vende fiado ou parcelado e perde o controle de quem pagou.",
      "Tem vergonha de cobrar e deixa o dinheiro parado.",
      "Não sabe quanto tem a receber no mês.",
    ],
    recebe: [
      "Cadastro de clientes (300) com WhatsApp.",
      "Registro de cobranças (1.000): vencimento, valor e data de pagamento.",
      "Status automático: Pago, A vencer, Vence hoje e Vencida (em vermelho), com dias de atraso.",
      'Botão "Cobrar agora": clique e o WhatsApp abre com a mensagem educada pronta.',
      "Painel com total a receber, vencido, recebido e inadimplência, e lista dos maiores devedores.",
      "Total em aberto e pago por cliente.",
    ],
    paraQuem: "Prestadores de serviço, lojas com fiado, professores particulares, aluguel de espaço e revenda.",
    observacao:
      "A planilha não manda mensagem sozinha: ela abre o WhatsApp para você enviar. O link funciona melhor no computador ou no celular com WhatsApp instalado.",
    preco: 19,
    previas: [
      { arquivo: "cobrancas-1-painel.png", largura: 1088, altura: 443, alt: "Painel da planilha de cobranças: total a receber, vencido, recebido e maiores devedores. Dados de exemplo." },
      { arquivo: "cobrancas-2-cobrancas.png", largura: 1171, altura: 364, alt: "Lista de cobranças com status automático e o botão Cobrar agora. Dados de exemplo." },
      { arquivo: "cobrancas-3-clientes.png", largura: 1177, altura: 473, alt: "Cadastro de clientes da planilha de cobranças, com WhatsApp e total em aberto. Dados de exemplo." },
    ],
  },
  {
    id: "estoque",
    nome: "Controle de Estoque",
    titulo: "Saiba o que está acabando antes de perder a venda",
    subtitulo: "Planilha pronta de estoque com alerta de reposição, valor parado e margem por produto.",
    reconhece: [
      "Descobre que acabou o produto quando o cliente pede.",
      "Compra demais do que não sai e de menos do que vende.",
      "Não sabe quanto dinheiro está parado na prateleira.",
    ],
    recebe: [
      "Cadastro de até 300 produtos: código, categoria, custo, preço, estoque inicial e mínimo.",
      "Registro de entradas e saídas (2.000 movimentações) com lista de seleção.",
      "Estoque atual calculado sozinho (inicial + entradas − saídas).",
      "Alerta OK, REPOR ou SEM ESTOQUE, com cores.",
      "Margem de lucro por produto e valor total em estoque.",
      "Painel com totais e gráfico de estoque x mínimo.",
      "Exemplos prontos para você apagar e começar.",
    ],
    paraQuem: "Lojas de roupa, mercadinhos, papelaria, cosméticos, revenda e artesanato.",
    preco: 19,
    previas: [
      { arquivo: "estoque-1-painel.png", largura: 1177, altura: 437, alt: "Painel da planilha de estoque: totais, valor em estoque e gráfico de estoque x mínimo. Dados de exemplo." },
      { arquivo: "estoque-2-produtos.png", largura: 1171, altura: 329, alt: "Cadastro de produtos com estoque atual, margem e alerta de reposição. Dados de exemplo." },
      { arquivo: "estoque-3-movimentacoes.png", largura: 1105, altura: 478, alt: "Registro de entradas e saídas do estoque. Dados de exemplo." },
    ],
  },
];

/** Combo das três. Preço sugerido, ajustável aqui. */
export const combo = { preco: 39 };

export const textosPlanilhas = {
  titulo: "Planilhas prontas para o seu negócio",
  intro:
    "Três planilhas que já vêm montadas: você abre, apaga os exemplos e começa a usar. Funcionam no Excel (2010 ou mais novo), no Google Planilhas e no LibreOffice.",
  rotuloPrevia: "dados de exemplo",
  reconhece: "Você se reconhece nisso?",
  recebe: "O que você recebe",
  paraQuem: "Para quem é",
  previas: "Como a planilha é por dentro",
  comprar: "Pedir esta planilha",
  comboTitulo: "Combo das 3 planilhas",
  comboTexto: "Caixa e gastos, clientes e cobranças e estoque, juntas.",
  comboDe: "em vez de",
  comboComprar: "Pedir o combo",
  comoComprarTitulo: "Como comprar",
  comoComprar: [
    "Toque em pedir. O WhatsApp abre com a mensagem pronta; é só enviar.",
    "Eu respondo com a forma de pagamento (Pix) e confirmo o pedido.",
    "Depois que o pagamento for confirmado, envio pelo WhatsApp um link do Google Drive para você baixar o arquivo .xlsx.",
  ],
  comoComprarNota: "A desistência em 7 dias segue os Termos de contratação do site. O comprovante é o recibo.",
  termos: "Ler os Termos",
  voltar: "Voltar para o site",
  titulo_pagina: "Planilhas prontas | Marcelo Vaz",
  descricao_pagina: "Planilhas prontas de caixa e gastos, clientes e cobranças e estoque para MEI e pequeno comércio. Peça pelo WhatsApp.",
};
