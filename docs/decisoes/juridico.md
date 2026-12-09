# Jurídico: Termos, privacidade (LGPD) e identificação

Páginas e textos que protegem quem compra e quem vende. Seções em ordem de data; a mais nova fica no fim.

> Nada aqui é parecer jurídico. Os textos foram redigidos a partir das regras que o site já mostrava e do que a auditoria de 16/11/2026 pediu, e devem passar pela revisão de um advogado (e a parte de CNPJ e nota, de um contador) antes de serem tratados como definitivos.

## Etapa 5 da auditoria geral: páginas jurídicas e de apoio (16/11/2026)

**O que entrou**

- **`/termos/` (Termos de contratação):** 18 seções com âncora estável (`#prestador`, `#site`, `#contratacao`, `#pagamento`, `#prazos`, `#revisoes`, `#arrependimento`, `#cancelamento`, `#garantia`, `#propriedade`, `#portfolio`, `#dados`, `#sigilo`, `#bots`, `#responsabilidade`, `#alteracoes`, `#foro`, `#contato`). A política de pagamento, cancelamento e reembolso é parte dos Termos, com âncoras próprias, como a auditoria sugeriu. O acordo de tratamento de dados (você como operador, LGPD art. 39) é a seção `#dados`.
- **`/privacidade/` revisada:** ganhou responsável e canal, base legal por finalidade (art. 7º), lista de direitos do art. 18, transferência internacional (art. 33), ANPD, prazo de resposta, guarda de documentos de contrato, dados de terceiros (liga aos Termos) e regra de alteração. O que já existia (EmailJS, WhatsApp, Netlify, navegador, 12 meses) foi mantido.
- **Identificação do prestador no rodapé** de todas as páginas com rodapé (home, Como funciona, Comunidade e as quatro páginas de leitura): "Serviço prestado por" + nome, CPF ou CNPJ, cidade/UF e e-mail. Os dados ficam em `site.prestador`; a linha é montada por `shared/lib/prestador.ts`.
- **Aceite no checkout:** frase com links para os Termos e a privacidade ao lado do envio do pedido, sem caixinha (o pedido ainda não é contrato). O registro vai no e-mail do pedido, no parâmetro novo `aceite`, com a data da versão de cada texto (`src/content/textos/versoes.ts`).
- **`/perguntas/` (perguntas frequentes)** em quatro grupos; o grupo `#arquivos` é o "como enviar seus arquivos com segurança" da auditoria.
- **`/acessibilidade/`:** o que o site faz, o que ainda falta e como avisar de problema.
- **Formulário de contato:** linha dizendo para que servem os dados, com link para a política (antes só o carrinho tinha).
- **`docs/MODELO-PROPOSTA.md`:** modelo da proposta por escrito, que amarra os Termos.

**Decisões**

- **Nenhum dado pessoal inventado.** `site.prestador.documento` e `cidadeUf` começam `null`. Enquanto estiverem assim, o rodapé mostra só nome e e-mail, os Termos dizem "CPF ou CNPJ: informado na proposta por escrito, antes de qualquer pagamento" e o foro dos casos sem consumidor fica "o foro do domicílio do prestador". Ao preencher `site.ts`, tudo passa a mostrar o dado sozinho. O Decreto 7.962/2013 pede nome, CPF ou CNPJ e endereço em local visível, então **a identificação só fica completa quando o Marcelo preencher** (pendência).
- **Respostas do Marcelo (16/11/2026):** cidade/UF é Brasília/DF (já em `site.prestador.cidadeUf`); o comprovante é recibo; o e-mail do site serve para pedidos de privacidade; e, por enquanto, CPF e CNPJ não são publicados: vale a frase de que o documento vai na proposta por escrito. Nenhum número foi informado, então nenhum foi escrito.
- **Recibo ou nota:** `site.prestador.comprovante` (`"recibo"` hoje, que é o que o site já prometia). Trocar para `"nota"` muda os Termos e a resposta da FAQ.
- **Prazos novos são propostas, num lugar só.** O site não tinha regra escrita para: prazo para pedir a revisão (7 dias), projeto sem resposta do cliente (30 dias), devolução de valores (10 dias), exclusão dos arquivos do cliente (30 dias) e aviso de incidente (2 dias úteis). Ficam em `prazosDosTermos` (`termos.ts`), o texto sai deles e um teste confere. Na privacidade, `prazosDaPrivacidade`: 12 meses de guarda (já decidido em 12/11) e 15 dias para responder ao titular (LGPD, art. 19). Todos estão em `PENDENCIAS.md` para o Marcelo confirmar.
- **Arrependimento (CDC art. 49):** devolução do valor pago em 7 dias corridos do aceite. Se uma etapa já foi entregue nesse prazo e o cliente quiser ficar com ela, o valor dessa parte é combinado por escrito; se não quiser, a devolução é integral. Escolhi essa redação, e não o "reembolso proporcional" direto que a auditoria citava, porque reter parte do valor dentro dos 7 dias é ponto discutível para consumidor. É o primeiro item para o advogado olhar.
- **Limitação de responsabilidade** ao valor pago só vale para quem não é consumidor; o texto diz que nada tira direito do CDC.
- **Encarregado (DPO):** a política diz que o canal é o e-mail e que não há encarregado nomeado à parte. A dispensa para agente de pequeno porte (Resolução CD/ANPD nº 2/2022) precisa ser confirmada pelo advogado.
- **Sem política de cookies e sem banner:** o site não usa cookies nem análise (a auditoria classificou como desnecessário). A privacidade diz isso e diz que o texto muda antes se um dia entrar estatística.
- **Página de leitura única:** `PaginaTexto.tsx` renderiza as quatro páginas a partir do formato `PaginaDeTexto` (`textos/tipos.ts`): título, versão, índice, seções com âncora, listas, blocos (perguntas) e rodapé. Links no conteúdo no formato `[rótulo](endereço)`, montados por `TextoRico` (só endereços do site, `https:`, `mailto:` e `tel:`). As âncoras da privacidade deixaram de ser `#secao-N` e passaram a ter nome.
- **Textos longos fora do JavaScript da home:** os quatro textos não são reexportados por `content/textos/index.ts`; cada página importa o seu arquivo. A data das versões fica em `versoes.ts`, que é o que o pedido usa. Sem isso, o arquivo compartilhado da home crescia de 29 KB para 52 KB.
- **Legível sem JavaScript:** o build põe o texto inteiro de cada página de leitura num `<noscript>` (`noscriptPaginaTexto` em `shared/lib/seo.ts`, plugin `seo` do `vite.config.ts`), com a identificação e os links. Texto jurídico não pode depender de script para ser lido, e os buscadores passam a ver o conteúdo. O `<noscript>` da home também ganhou a identificação e os links.
- **Sem dependência nova** e sem mexer nas regras de spam do EmailJS, em `orcamento.ts`, `servicos.ts` ou `perguntas.ts`.

**O que não entrou, de propósito**

- **Casos reais (`/trabalhos/`):** só com trabalho real e autorização (regra de honestidade). Não há caso autorizado no repositório.
- **Uma página por serviço (`/servicos/...`):** prioridade média na auditoria; pede texto próprio por serviço, que é decisão de conteúdo do Marcelo. Fica para depois da entrega de 26/11.
- **`/obrigado/` e 404** continuam sem rodapé (são páginas de aviso, com `noindex`), então não levam a linha de identificação.
- **Comunidade:** termos e privacidade do CylBot, termos de bot sob medida, regras de conduta, FAQ dos bots e aviso de não afiliação completo ficam para a fase de comunidade (lista na auditoria). Os Termos de Negócios trazem só o básico da mensalidade (`#bots`), sem inventar o que acontece com a hospedagem.
- **Etapa 1 (segurança):** adiada por decisão do Marcelo; nada dela foi feito aqui.

## CPF publicado mascarado (19/11/2026)

- **Decisão do Marcelo:** publicar o CPF mascarado (`095*****199`) no rodapé e nos Termos, em vez de não publicar nada. O número completo vai só na proposta por escrito, antes de qualquer pagamento, o que continua obrigatório.
- **Por quê:** CPF completo no HTML público é dado que bots raspam e golpistas usam. O mascarado atende em parte o Decreto 7.962/2013 (identificação visível) sem expor o número inteiro. Não é cumprimento pleno do decreto; o risco prático para serviço vendido sob proposta é baixo (fiscalização costuma vir de reclamação no Procon).
- **MEI:** descartado por ora (custo mensal do DAS e dúvida se a atividade de software cabe nas ocupações permitidas). Reavaliar se o faturamento crescer; com CNPJ, trocar `documento` e `comprovante` em `site.ts`.
- **Texto:** a linha "Quem presta o serviço" dos Termos avisa que o número é parcial e que o completo vai na proposta. Data dos Termos trocada para 19/11/2026 em `versoes.ts`.

## Auditoria de conformidade (23/11/2026)

Relatório completo em [`../auditorias/conformidade-legal.md`](../auditorias/conformidade-legal.md). Nada aqui é parecer jurídico; os textos novos são **propostas a revisar por advogado**.

**Mudanças**

- **Privacidade (versão de 23/11/2026, `versoes.ts`):** acrescentados o aviso dos campos livres (sem senha, dado de saúde ou dado de terceiros), o que o e-mail do pedido leva além dos dados do formulário (versões do aceite e o código fixo da página de origem, sem IP nem dados do aparelho), os links de saída e o Assistente Cyl (assistente automático, conversa só na memória da aba). Âncoras mantidas.
- **Checkout:** a frase de aceite ganhou o link "desistência em 7 dias" para `/termos/#arrependimento`. As regras dos Termos não mudaram (`termos.ts` intacto).
- **Campos livres:** aviso de não enviar dado sensível ou de terceiros nas observações do carrinho e na mensagem do contato.
- **Links que abrem outra aba** avisam o leitor de tela (`AvisoNovaAba`). Ficaram sem o aviso os links montados dinamicamente do Assistente, do Sobre e do modal do Sobre.
- **`og:image:alt`** nas páginas de Negócios e Comunidade, sem repetir "Preços fechados." (ver pendência).

**Decisões e regras**

- **Sem política de cookies e sem banner:** medido em 9 páginas (celular e desktop): zero cookies e zero requisições de terceiros. Só `sessionStorage` do carrinho (sem dado pessoal) e `localStorage` do tema depois da escolha. Banner só se um dia entrar cookie não essencial ou analytics, com aprovação do Marcelo.
- **Aceite sem caixinha mantido** (base: art. 7º, V). Pergunta registrada para o advogado.
- **Embeds de terceiros:** vídeo (por exemplo o do CylBot) só hospedado no próprio site ou atrás de "clique para carregar"; nada que carregue terceiro sem a pessoa pedir. Todo `target="_blank"` leva `rel="noopener"`.
- **Não feito de propósito:** analytics, dependências, CSP, CPF completo, mudança de regra dos Termos.

## Decisões do Marcelo, rodada 2 (23/11/2026)

- **Piloto:** o contador de vagas continua manual (sem backend, planilha nem serviço externo). Para o aviso não vencer sozinho, `pilotoValeAte` (AAAA-MM-DD, inclusive; `null` = sem limite) faz `descontoPilotoAtual` devolver `null` depois da data. Valor inicial `null`: o Marcelo ainda não definiu a data. A rotina de baixar o contador a cada venda fechada está em `PENDENCIAS.md`. Se um dia valer automatizar, é proposta à parte (custo, mudança na privacidade e na CSP).
- **Tempo de resposta:** "O Marcelo costuma responder em até 2 horas, sem garantia." (`comum.tempoResposta`), a mesma frase no contato do site e no Assistente Cyl. Nenhum horário de atendimento. Termos e privacidade não mudaram, então `versoes.ts` não mudou.
- **Imagem OG:** `og-negocios-v2.png` ("Valor final na proposta. Pagamento por Pix."), no lugar da v1 ("Preços fechados."), que contradizia estimativa e proposta. `og:image:alt` em todas as páginas de Negócios confere com o texto novo.
- **LICENSE:** o repositório fica **sem licença** (todos os direitos reservados), por decisão do Marcelo. Nenhum arquivo `LICENSE` é criado.

## Assistente Cyl guarda a conversa no navegador (23/11/2026)

- A seção "O que fica no seu navegador" da `privacidade.ts` deixou de dizer que a conversa com o Assistente Cyl "não é guardada": ela agora fica no `localStorage` (só neste aparelho, sem rede), volta ao recarregar, alimenta a lista de conversas anteriores e some quando a pessoa limpa os dados do site. O aviso do chat e a resposta "você é uma IA?" foram alinhados. A data de `versoes.ts` (`privacidade`) já era 23/11/2026, então não mudou. Conteúdo digitado no chat pode ser dado pessoal da própria pessoa; fica só no aparelho dela, e o Marcelo não o recebe. Para o advogado: confirmar se a redação basta ou se vale um botão "apagar conversas" (hoje não há, por pedido do Marcelo).
- O `localStorage` deixou de ser só "tema": a afirmação de que o armazenamento local é só o tema e o carrinho, nas auditorias antigas (`auditorias/`), vale para a data delas.

## Conversa do chat, idioma e pagamento de fora do Brasil (08/12/2026)

Autorizado pelo Marcelo. Textos **a revisar por advogado**, como os demais. Versões de Termos e privacidade: 08/12/2026 (`versoes.ts`). Âncoras mantidas.

- **Privacidade, o que fica no navegador:** saiu "Não é enviada pela rede nem chega ao Marcelo", que deixou de ser verdade quando o chat passou a enviar o pedido. Agora diz que a conversa só sai do aparelho se a pessoa confirmar o envio, o que chega e por onde, e que os botões de WhatsApp e e-mail abrem uma mensagem já escrita. Entraram o idioma escolhido (`localStorage`) e o convite do chat fechado (`sessionStorage`).
- **Privacidade, o que eu recebo:** o pedido pode vir do carrinho ou do Assistente; o formulário e as mensagens prontas levam o código da página e, fora do português, o idioma dela.
- **Privacidade, terceiros e dados fora do Brasil:** PayPal ou Stripe, só para quem contrata de fora e paga por um deles. O site não recebe dados de cartão.
- **Termos, `#pagamento`:** um item novo. De fora do Brasil o pagamento é por PayPal ou Stripe, nas mesmas duas partes, e onde os Termos falam em Pix (inclusive devoluções) vale o meio combinado na proposta. As outras cláusulas não mudaram.
- **Perguntas frequentes:** a resposta de pagamento diz o mesmo.

## Correções que a lei define (08/12/2026)

Comparação dos textos com a lei em vigor, lida nas fontes oficiais. Feita pelo Claude, **sem revisão de advogado**. Entrou só o que a lei já define; o que é escolha do Marcelo ou ponto em discussão está em `PENDENCIAS.md`. Versões de Termos e privacidade: 08/12/2026 (a mesma data da mudança anterior, que ainda não tinha sido publicada). Âncoras mantidas.

| Onde | O que mudou | Norma |
|---|---|---|
| Termos `#arrependimento`, perguntas | Devolução de imediato e com correção monetária, pelo mesmo meio do pagamento (antes: "em até 10 dias"); confirmação imediata do aviso | [CDC](https://www.planalto.gov.br/ccivil_03/leis/l8078compilado.htm), art. 49; [Decreto 7.962/2013](https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2013/decreto/d7962.htm), art. 5º |
| Termos `#arrependimento`, perguntas | **Texto provisório:** os 7 dias contam "da assinatura do contrato ou do recebimento do serviço", repetindo a lei. Qual dos dois vale em serviço sob medida é pergunta para o advogado | CDC, art. 49 |
| Termos `#garantia`, perguntas, chat | Defeito escondido conta de quando aparece; o consumidor pode preferir a devolução ou um abatimento | CDC, arts. 20, 24 e 26, § 3º |
| Termos `#prazos` e `#cancelamento`, chat | No atraso ou na falta de entrega, o consumidor pode exigir, aceitar equivalente ou encerrar e receber de volta, corrigido | CDC, art. 35 |
| Termos `#responsabilidade` | As exclusões valem só para problema sem falha do prestador; o limite ao valor pago vale só para quem não é consumidor e não cobre dolo nem culpa grave | CDC, arts. 14, 25 e 51, I e III |
| Termos `#contratacao` | A proposta não diminui direito garantido por lei; confirmação do aceite e cópia do contrato | CDC, art. 51; Decreto 7.962, art. 4º, III e IV |
| Termos `#contato` | Confirmação imediata e resposta em até 5 dias. São deveres da lei; o site não diz que há resposta automática | Decreto 7.962, art. 4º, V, VI e parágrafo único |
| Termos `#dados`, perguntas, card "Tirar dados de PDFs ou e-mails", chat | O card já dizia que usa IA, e as perguntas diziam "não repasso a ninguém". Agora todos dizem: avisa antes, diz qual é a ferramenta e só usa com o ok do cliente. Nenhuma ferramenta é citada | [LGPD](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm), arts. 6º, 9º e 39; CDC, arts. 31 e 37 |
| Orçamento fora do português (`orcamento.moeda.referencia`) | Saiu "já com impostos": o cálculo só tem tarifa, câmbio e IOF. Agora diz que não inclui impostos do país do cliente | CDC, arts. 31 e 37 |
| Comunidade, plano de 6 meses | Saiu "há desconto" sem percentual; as condições vão na proposta, como nos Termos | CDC, arts. 30, 31 e 37 |
| Privacidade `#terceiros` e `#internacional` | EmailJS: servidores nos Estados Unidos, guarda de 30 dias e IP recebido na conexão, segundo a [política dele](https://www.emailjs.com/legal/privacy-policy/) | LGPD, arts. 9º e 33; [Resolução CD/ANPD 19/2024](https://www.gov.br/anpd/pt-br/acesso-a-informacao/institucional/atos-normativos/regulamentacoes_anpd/resolucao-cd-anpd-no-19-de-23-de-agosto-de-2024) |
| Privacidade `#direitos` | Direito de se opor | LGPD, art. 18, § 2º |
| Privacidade `#pedir` | A ANPD agora é **Agência** Nacional de Proteção de Dados; também dá para reclamar no Procon | [Lei 15.352/2026](https://www.planalto.gov.br/ccivil_03/_Ato2023-2026/2026/Lei/L15352.htm); LGPD, art. 18, § 8º |
| `MODELO-PROPOSTA.md` | Nome completo, campos de CPF e endereço, mão de obra e materiais, data de início, resumo do contrato e Termos anexados | CDC, arts. 40 e 46; Decreto 7.962, arts. 2º e 4º; [Decreto 10.271/2020](https://www.planalto.gov.br/ccivil_03/_ato2019-2022/2020/decreto/D10271.htm), art. 4º |

- **Pix em português ficou.** Fora do Brasil é PayPal ou Stripe, e isso já está nos Termos, nas perguntas, no chat e nas traduções. Só o recibo deixou de ser "por Pix": vale para todo pagamento, como nos Termos.
- **Preço das tarefas rápidas só em dólar: não corrigido.** O [Decreto 5.903/2006](https://www.planalto.gov.br/ccivil_03/_ato2004-2006/2006/decreto/d5903.htm), art. 9º, V, pede o valor em reais com destaque igual ou maior. Falta o Marcelo confirmar os valores (ver `PENDENCIAS.md`).
- **`prazosDosTermos.devolucao`** (10 dias) agora vale só para a diferença no cancelamento depois dos 7 dias.
- **Testes:** `paginasDeTexto.test.ts` confere desistência, garantia, atraso, resposta em 5 dias e a regra das ferramentas de IA.
