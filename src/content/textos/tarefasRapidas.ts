// Textos da seção "Tarefas rápidas" (home de Negócios): quatro serviços pequenos, de valor fechado por escrito antes de pagar.
// Faz parte de src/content/textos/ (ver index.ts). Nenhum valor em reais aqui: o valor sai da conversa (WhatsApp) e vai por escrito.
// Nos outros idiomas, a linha `valor` de cada card é traduzida com o valor de partida em dólar (US$ 33, 44 e 55); ver docs/decisoes/idiomas.md.
// Honestidade: sem prazo, métrica ou depoimento inventado.

export const tarefasRapidas = {
  titulo: "Tarefas rápidas",
  intro: "Serviços pequenos e claros, para você não ter que fazer a parte chata. O valor é fechado por escrito antes de qualquer pagamento.",
  itens: [
    {
      id: "limpeza",
      nome: "Limpar a minha planilha",
      valor: "Limpeza de planilha: valor fechado por escrito antes de pagar",
      texto: "Mande uma planilha bagunçada, de Excel ou Google Sheets. Tiro duplicados, arrumo datas e textos, junto abas e posso transformar a tabela de um PDF em planilha.",
      pontos: ["Dados limpos e no mesmo padrão", "Você diz as regras, eu aplico", "O arquivo original fica intacto"],
    },
    {
      id: "um-problema",
      nome: "Consertar um problema no site",
      valor: "Conserto de um problema no site: valor fechado por escrito antes de pagar",
      texto: "Uma coisa quebrou e você não tem tempo para ela: um formulário que não envia, um botão que não faz nada, uma página que quebra no celular.",
      pontos: ["Um problema, um valor fechado", "WordPress, Wix, Shopify ou HTML puro", "Um bilhete curto do que eu mudei"],
    },
    {
      id: "formulario",
      nome: "Ligar o formulário a uma planilha",
      valor: "Formulário ligado à planilha: valor fechado por escrito antes de pagar",
      texto: "Chega de copiar e colar. As respostas do formulário caem numa planilha, e posso avisar você por e-mail ou mensagem quando chegar uma nova.",
      pontos: ["Google Forms, formulários de site e parecidos", "Google Sheets e e-mail", "Testado com uma resposta de exemplo antes da entrega"],
    },
    {
      id: "extrair",
      nome: "Tirar dados de PDFs ou e-mails para uma planilha",
      valor: "Dados de PDFs ou e-mails numa planilha: valor fechado por escrito antes de pagar",
      texto: "Notas, pedidos ou mensagens se acumulando? Leio com ajuda de IA e ponho os campos que importam numa planilha só, e confiro o resultado à mão. Antes, eu digo qual ferramenta vai receber os arquivos e só uso com o seu ok.",
      pontos: ["Você escolhe os campos", "Confiro cada linha antes de entregar", "Seus arquivos servem só para o seu trabalho"],
    },
  ],
  nota: "Não sabe qual escolher? Conte em uma frase o que incomoda e eu digo com sinceridade o que eu faria. Se não for algo que eu faça bem, aviso e você não paga nada.",
  botao: "Pedir uma tarefa rápida",
} as const;
