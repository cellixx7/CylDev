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

## Privacidade cita a função da Netlify (14/12/2026)

- `privacidade.ts` (seção "Por onde os dados passam"): o pedido agora passa por uma função da Netlify, que confere a prova anti-robô e repassa só os campos do formulário ao EmailJS; a Netlify também executa essa função. Nenhum dado novo é coletado. Data de `versoes.ts` (`privacidade`) trocada para 14/12/2026. Texto não é parecer jurídico; entra na revisão do advogado.
- Links dinâmicos do Assistente, do Sobre e do modal do Sobre passaram a avisar "abre em nova aba" ao leitor de tela (`AvisoNovaAba`).

## Revisão de termos e privacidade e Comunidade oculta (15/12/2026)

Revisão feita sem advogado, lendo `termos.ts` e `privacidade.ts` de ponta a ponta. Nada aqui é parecer jurídico.

**Mudança no texto (Termos, versão de 15/12/2026 em `versoes.ts`)**

- Desistência em 7 dias: a devolução passou de "em até 10 dias" para "assim que confirmar o seu aviso e, no máximo, em até 10 dias". O CDC (art. 49, parágrafo único) manda devolver os valores "de imediato"; um prazo fixo de 10 dias sozinho ficava mais fraco do que a lei. A âncora `#arrependimento` não mudou. Privacidade não mudou (data de 14/12/2026 segue).

**Conferido e deixado como está (confirmar com advogado)**

- Garantia de 90 dias citando o art. 26 do CDC: vale para serviço durável; para defeito oculto a contagem começa quando ele aparece (art. 26, §3º). O texto é mais curto que a lei, mas não tira direito (há a frase final de "nada tira direito do CDC").
- Propriedade: a cessão do que foi entregue vai por escrito porque a proposta (item 8 de `MODELO-PROPOSTA.md`) incorpora os Termos. Usar sempre a proposta por escrito.
- Limites de responsabilidade: para consumidor, a cláusula de "serviços de terceiros que saírem do ar" pode ser questionada (CDC, art. 51, I). Fica protegida só pela frase final; vale o advogado olhar.
- Desistência com etapa já entregue: continua voluntária (o cliente escolhe ficar com a etapa e pagar por ela). Se não quiser, devolução integral. É o primeiro ponto para o advogado.
- Privacidade: bases legais (art. 7º, II, V, VI, IX) e transferência internacional (art. 33, IX) conferem. Prazo de 15 dias para o titular é o teto da declaração completa (art. 19, II); confirmação e acesso simplificado podem ser exigidos "imediatamente". Faltam, por escolha de simplicidade, os direitos de oposição (art. 18, §2º) e de revisão de decisão automatizada (art. 20; o assistente é motor de regras e não decide nada sobre a pessoa). Menores de idade não são tratados.

**Horas provisórias**

- Os bots (essencial, com IA) e o sistema sob medida seguem com `horasProvisorias: true`: o site mostra "prazo a combinar" e não calcula prazo. Continua dependendo de o Marcelo confirmar as horas; nada foi inventado.

**Comunidade oculta**

- `site.mostrarComunidade = false` (`site.ts`) esconde o Cyl do cabeçalho, o botão do chat e a chamada "Quer ver a Comunidade" do rodapé das páginas de Negócios. A página `/comunidade/` continua publicada, sem link. Resta um link no guia de escolha ("Quero um bot" → `/comunidade/#bots`) e menções no Assistente Cyl; ligar a flag quando a Comunidade for ao ar.
