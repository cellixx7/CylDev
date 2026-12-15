# EmailJS, e-mail do pedido e privacidade

Envio do formulário e do pedido pelo EmailJS e a política de privacidade. Seções em ordem de data; a mais nova fica no fim.

## EmailJS e prazo provisório (09/11/2026)

- **EmailJS (atualizado em 11/11/2026):** `serviceId`, `templateId` e `publicKey` estão preenchidos em `site.emailjs`, então o envio pelo site está ativo. Falta só conferir no painel do EmailJS o template e as origens permitidas (ver `docs/PENDENCIAS.md`). O texto original desta linha falava em ids vazios e no serviceId antigo.
- **Prazo provisório:** o campo `horasProvisorias: true` em `servicos.ts` marca pacotes com horas ainda não confirmadas (hoje: bot essencial e bot com IA). Neles o site mostra "prazo a combinar" no catálogo (`textoPrazo`), na calculadora e no `resumoOrcamento` (WhatsApp e e-mail). Os demais seguem com dias úteis calculados. Quando o Marcelo confirmar as horas, remover a marca. As horas provisórias (4 h e 8 h) ainda aparecem na calculadora e no resumo.

## E-mail do pedido com os dados por serviço (11/11/2026)

- **O que mudou:** o envio pelo site (EmailJS) passa a levar, além dos parâmetros de sempre, `itens` (array de objetos `{ titulo, valor, respostas }`, um por serviço do carrinho), `total` e `observacoes`. `mensagem` continua com o pedido inteiro em texto, como reserva. Sem dado, `total` e `observacoes` vão como "—" e `itens` como lista vazia. Formato completo e sugestão de template em `docs/emailjs-template.md`.
- **Formato:** `titulo` = nome do serviço; `valor` = o mesmo texto do carrinho (`resumoPrecoItem`), com " (estimativa)" quando `ItemPedido.estimativa` (tem valor e há pergunta sem resposta; "sob consulta" não ganha o aviso, como no carrinho); `respostas` = uma linha por pergunta, "não respondeu" quando faltar; `assunto` = "Pedido: A + B"; `total` = `totalCurto`, o mesmo texto do rodapé do carrinho (a função saiu de `BarraCarrinho.tsx` para `pedido.ts`, sem mudar).
- **Linha da resposta:** as perguntas terminam em "?", então a linha sai "Pergunta? resposta"; os dois-pontos ("Pergunta: resposta") só entram quando a pergunta não termina em pontuação. Decisão minha, para não escrever "?:".
- **Texto simples:** nenhum HTML é montado no código; o template do EmailJS decide a aparência. Regras de spam (isca e 3 s) e lógica de preço intactas.
- **Pendente:** a sintaxe de lista do template não foi testada com envio real (os ids já estão configurados; os testes e2e interceptam a API).

## Privacidade e A-15 (12/11/2026)

- **A-15:** entrada de 50% por Pix e saldo de 50% antes da entrega final ficam como estão (`textos.ts`, `como-funciona/main.tsx`, `COPY.md`). Confirmado pelo Marcelo em 12/11/2026. Nenhum outro texto contradiz (conferi "Pix", "entrada", "pagamento").
- **A-11:** linha de privacidade no painel do carrinho (o que é enviado, para quê, por onde passa) e página `/privacidade/` (entrada no `vite.config.ts`, canonical, sitemap, link no rodapé de Negócios e Comunidade; `/obrigado/` e a 404 não têm rodapé). Texto em `textos.ts`/`COPY.md`.
- **Prazo de guarda:** e-mails de pedidos por até 12 meses (escolha do Marcelo). É uma promessa a cumprir: apagar a cada 12 meses, e o registro do envio no painel do EmailJS, se houver. A conversa no WhatsApp: "enquanto precisar para atendimento e entrega", sem número.
- **Limites:** não é parecer jurídico; não verifiquei a política interna de retenção do EmailJS nem os logs da Netlify (a página só diz que podem existir). A linha do carrinho aparece só com o EmailJS ativo (é o formulário que a contém).

## Etapa 3 da auditoria geral: e-mail do pedido e riscos do "backend" (16/11/2026)

- **Sem backend próprio, de propósito:** o "backend" continua sendo Netlify (hospedagem e cabeçalhos) + EmailJS (envio) + WhatsApp (conversa). Custo zero e nada para invadir.
- **Valor estimado no e-mail:** o pedido do carrinho passa a levar `aviso_valor` ("Valor estimado pelo site. O valor final vai na proposta por escrito.", em `textos/orcamento.ts`). Motivo: o preço é calculado só no navegador e pode ser alterado por quem mexer nele; a proposta por escrito é o que vale. O site já dizia isso no orçamento e o WhatsApp já fecha com "(Estimativa, confirmada na conversa.)"; faltava no e-mail. Contato simples (sem carrinho) manda "—". O template do painel precisa ganhar `{{aviso_valor}}` (ver `docs/emailjs-template.md`). O mesmo aviso tem de entrar nos Termos (Etapa 5).
- **Pedido perdido sem aviso:** se o EmailJS cair ou a cota acabar, o cliente vê o erro com WhatsApp e e-mail, mas o Marcelo não fica sabendo. Mitigação sem código nova: filtro no Gmail que nunca manda para spam e marca os e-mails do EmailJS, e conferência mensal da cota no painel do EmailJS (em `PENDENCIAS.md`).
- **Futuro, só com ok do Marcelo:** se o volume crescer, uma Netlify Function para receber o pedido, recalcular o preço no servidor e guardar uma cópia (ex.: planilha Google). Peça nova, fora desta etapa.

## Rodapé curto (Etapa 4 da auditoria, 16/11/2026)

- O parágrafo de privacidade repetido no rodapé de todas as páginas saiu. Ficam a frase "Site sem rastreadores." e os links "Privacidade" (`/privacidade/`) e "Contato" (`/#contato`; na Comunidade, `#contato`). Textos em `comum.rodape` e `comum.privacidadeLink`.
- O que o parágrafo dizia (para que servem os dados e que o formulário passa pelo EmailJS) continua na página de privacidade e na linha ao lado do botão de envio do carrinho.
- "Termos" entra no mesmo lugar quando a página existir (Etapa 5).

## Etapa 5 da auditoria: aceite no e-mail e privacidade completa (16/11/2026)

- **Parâmetro novo `aceite`:** o pedido do carrinho leva "Pedido enviado com o aviso de concordância com os Termos de contratação (versão de DD/MM/AAAA) e com a Política de privacidade (versão de DD/MM/AAAA)." (`carrinho.aceiteEmail` em `textos/orcamento.ts`; datas em `textos/versoes.ts`). É o registro do aceite que a auditoria pediu, sem caixinha. Contato simples manda "—". O template do painel precisa ganhar `{{aceite}}` (ver `docs/emailjs-template.md` e `PENDENCIAS.md`).
- **Privacidade:** o texto saiu de `paginas.ts` para `textos/privacidade.ts` e foi completado para a LGPD. O prazo de 12 meses continua, agora em `prazosDaPrivacidade.guardaPedidos`. Detalhes e limites em [`juridico.md`](juridico.md).
- **Formulário de contato:** ganhou a linha "Uso o seu nome e o seu contato só para responder. A mensagem passa pelo EmailJS." com link para a política.
- **Rodapé:** além de "Site sem rastreadores.", traz a identificação do prestador e os links Termos, Privacidade, Perguntas, Acessibilidade e Contato.
- Regras de spam (isca e 3 s) sem mudança.

## Revisão de segurança (08/12/2026)

Auditoria do formulário de contato, do Assistente Cyl e da LGPD. `npm audit` sem vulnerabilidades; a única chamada de rede do site é o `fetch` do EmailJS (o chat roda 100% no navegador). O que mudou:

- **Formulário de contato (`Formulario.tsx`):** o botão só habilita depois dos 3 s, como no carrinho. Antes, quem enviasse em menos de 3 s (preenchimento automático + Enter) caía no descarte silencioso e perdia a mensagem. As regras de spam (isca e 3 s) continuam as mesmas.
- **`hrefSeguro` (texto das páginas de leitura):** passou a recusar `/\endereco`, que o navegador lê como `//endereco` (outro site).
- **Cabeçalhos (`netlify.toml`):** `X-Frame-Options: DENY` (o site não pode ser colocado em iframe de terceiros) e `Cross-Origin-Opener-Policy: same-origin`.
- **Não mudou:** a CSP segue em Report-Only; endurecer exige tirar o `'unsafe-inline'` do script de tema (hash) e fica como pendência.
- **Para o Marcelo (fora do código):** no painel do EmailJS, restringir as origens permitidas ao domínio do site e ligar o limite de envios; a chave pública do EmailJS é pública por natureza, então esse limite é a defesa real contra abuso.

## 11/12/2026: resumo em texto simples e CSP bloqueando

- **Resumo em `mensagem`.** Com itens no carrinho, `mensagem` ia vazia e o pedido dependia do bloco `{{#itens}}` do template. Agora leva um resumo curto, com o aceite dentro (o template do painel ainda não tem `{{aceite}}`). A repetição no e-mail é proposital.
- **Conferido de ponta a ponta** com um envio real pelo navegador e a leitura do e-mail recebido.
- **CSP:** passou de `Report-Only` para bloqueio, com `frame-ancestors 'none'`. Testada com o mesmo cabeçalho no `vite preview`: 40 páginas em 5 idiomas sem violação e o envio real funcionando. Recurso novo de fora precisa entrar na política. Substitui o "Não mudou" sobre a CSP acima.

## 11/12/2026: captcha local

- **O que é.** Uma conta de somar antes de enviar, no carrinho e no formulário de contato (`src/shared/lib/captcha.ts`, `src/shared/components/Captcha.tsx`). Errou, a conta troca. Sem serviço de fora, sem dependência, e legível por leitor de tela. O campo isca e os 3 s continuam como eram.
- **O que barra:** robô que preenche formulário no automático.
- **O que não barra:** quem escreve um script para o site ou chama a API do EmailJS direto com os ids, que são públicos. Contra isso só o painel do EmailJS (limite, domínio permitido, reCAPTCHA conferido no servidor).
- **Chat:** o envio pelo Assistente Cyl não pede a conta; ele já exige uma conversa em vários passos.

## 11/12/2026: prova de trabalho e envio pelo servidor

Substitui o captcha de conta de somar, que era conferido só no navegador.

- **Captcha.** A pessoa marca "Não sou um robô"; o navegador procura um número que faça o SHA-256 de "token.número" começar com 16 zeros (cerca de 1 s, mais em celular fraco). O servidor assina o token (10 minutos, um envio) e confere. Sem pergunta, igual em todos os idiomas, sem serviço de fora.
- **Envio.** `/api/enviar` confere a prova, repassa só os campos conhecidos e chama o EmailJS com a chave privada. Limite por IP: 5 envios e 20 desafios por minuto.
- **O que barra e o que não barra.** Torna caro o spam em massa e fecha o atalho de chamar o EmailJS direto (com "Use Private Key" ligado). Não impede um robô de mandar um pedido de vez em quando.
- **Campo isca e 3 s mínimos:** continuam como eram.
- **Descartados:** pergunta por escrito no estilo do Cyl e grade de palavras (estranhas para um captcha); Cloudflare Turnstile (conta e script de fora).
