# Template do EmailJS

O site manda só texto simples; a aparência do e-mail fica no template, dentro do painel do EmailJS. Nenhum HTML é montado no código.

## Parâmetros enviados (`template_params`)

| Parâmetro | Conteúdo | Sem dado |
| --- | --- | --- |
| `nome` | Nome do cliente | (obrigatório) |
| `preferencia` | "WhatsApp" ou "E-mail" | (obrigatório) |
| `contato` | WhatsApp (só dígitos, com 55) ou e-mail | (obrigatório) |
| `assunto` | No carrinho: "Pedido: A + B", com os nomes dos serviços | "Contato pelo site" |
| `mensagem` | Com `itens`: **resumo do pedido em texto simples** (serviço e valor, total, observações e aceite), para o pedido chegar mesmo que o bloco de lista quebre. Sem itens (Comunidade, contato simples): o conteúdo da mensagem. O WhatsApp continua com o pedido completo | (obrigatório) |
| `origem` | De onde veio (ex.: `negocios-carrinho`) | (obrigatório) |
| `pacote` | Nomes dos serviços, separados por vírgula | "—" |
| `tamanho` | Legado da calculadora antiga | "—" |
| `estimativa` | Total por extenso (desconto, mensalidade, sob consulta) | "—" |
| `itens` | Lista, um objeto por serviço do carrinho (abaixo) | lista vazia |
| `total` | Total como o carrinho mostra (ex.: "estimativa a partir de R$ 900") | "—" |
| `observacoes` | Texto livre do cliente | "—" |
| `aviso_valor` | No pedido do carrinho: "Valor estimado pelo site. O valor final vai na proposta por escrito." (`avisoValorEmail` em `src/content/textos/orcamento.ts`) | "—" |
| `aceite` | No pedido do carrinho: "Pedido enviado com o aviso de concordância com os Termos de contratação (versão de DD/MM/AAAA) e com a Política de privacidade (versão de DD/MM/AAAA)." (`aceiteEmail` em `src/content/textos/orcamento.ts`; datas em `src/content/textos/versoes.ts`) | "—" |

Cada objeto de `itens`:

- `titulo`: nome do serviço.
- `valor`: preço como o carrinho mostra, com " (estimativa)" quando há pergunta sem resposta.
- `respostas`: uma linha por pergunta ("Pergunta? resposta"), separadas por quebra de linha; pergunta sem resposta sai como "não respondeu". Serviço sem perguntas: "—".

## Sugestão de template

Conferido num envio real em 23/11/2026: a lista `{{#itens}}`, o total, as observações e o aviso de valor chegam certos. O `{{aceite}}` ainda não estava no template do painel (o aceite chega dentro do resumo em `{{mensagem}}`).

Assunto do e-mail: `{{assunto}}`

Corpo (HTML):

```html
<p><strong>{{nome}}</strong> · {{preferencia}}: {{contato}}</p>

{{#itens}}
<h3>{{titulo}}</h3>
<p><strong>{{valor}}</strong></p>
<p style="white-space: pre-line">{{respostas}}</p>
{{/itens}}

<p><strong>Total:</strong> {{total}}</p>
<p><strong>Observações:</strong></p>
<p style="white-space: pre-line">{{observacoes}}</p>
<p><em>{{aviso_valor}}</em></p>
<p><em>{{aceite}}</em></p>

<hr />
<p style="white-space: pre-line">{{mensagem}}</p>
<p>Origem: {{origem}}</p>
```

`{{aviso_valor}}` (desde 16/11/2026) precisa ser acrescentado à mão no template do painel; sem ele, o aviso é enviado mas não aparece no e-mail.

`{{aceite}}` (desde a Etapa 5 da auditoria, 16/11/2026) também precisa ser acrescentado à mão no template do painel. É o registro de que o cliente enviou o pedido vendo o aviso dos Termos e da privacidade; guarde o e-mail junto com a proposta.

`white-space: pre-line` mantém as quebras de linha de `respostas`, `observacoes` e `mensagem`. Use chaves duplas (`{{ }}`), que escapam o que o cliente digitou; não use chaves triplas nesses campos.

## Configuração do envio (Netlify e EmailJS)

O site chama `/api/enviar` (função em `netlify/functions/`), que confere o captcha e só então chama o EmailJS. Nenhum id vai no JavaScript do site.

**1. Na Netlify** (Site configuration > Environment variables), antes de publicar:

| Variável | Onde pegar |
| --- | --- |
| `EMAILJS_SERVICE_ID` | EmailJS > Email Services |
| `EMAILJS_TEMPLATE_ID` | EmailJS > Email Templates |
| `EMAILJS_PUBLIC_KEY` | EmailJS > Account > API keys |
| `EMAILJS_PRIVATE_KEY` | EmailJS > Account > API keys |
| `CAPTCHA_SECRET` | invente: um texto aleatório longo (ex.: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`) |

**2. No EmailJS** (Account > Security): ligar o uso da API por aplicações que não são navegador. Sem isso a função recebe 403.

**3. Só depois que a versão nova estiver na `main`:** no mesmo lugar, exigir a chave privada ("Use Private Key"). Os ids antigos continuam no histórico do repositório, que é público, e é essa opção que os deixa inúteis. Ligada antes da hora, o site antigo para de enviar.

No `npm run dev` e no `npm run preview` as funções não rodam (o formulário mostra WhatsApp e e-mail). Para testar o envio localmente: `npx netlify dev`, com as variáveis num `.env` que não é versionado.
