# Idiomas

## 25/11/2026: site em vários idiomas

**Decisão.** Os 10 idiomas mais falados: português (original, na raiz), inglês, espanhol, francês, chinês, hindi, árabe, bengali, russo e urdu. Um endereço por idioma (`/en/`, `/es/`...), o português sem prefixo. O prefixo não depende de seções futuras (`/freela`, `/cylgg`...): `/en/freela/` funcionará igual.

**Idioma no primeiro acesso.** Script no `<head>` das páginas em português (menos a 404): pula robôs (User-Agent), lê a escolha salva (`localStorage`, chave `idioma`), senão percorre `navigator.languages` e usa o primeiro idioma do site; se nenhum servir, inglês. Só idiomas listados em `src/shared/i18n/ativos.json` contam.

**Idiomas no ar.** `ativos.json` controla seletor, hreflang, sitemap, detecção e build. Um idioma só entra quando está 100% traduzido (`scripts/cobertura.ts`).

**Como é feito.** Um build por idioma (`IDIOMA=<código> vite build`; `scripts/build-idiomas.mjs` junta tudo em `dist/`). O plugin `scripts/vite-idiomas.ts` troca os textos do código por tradução no build; o código-fonte continua em português. O texto vira um id (hash do texto em português) e os trechos variáveis viram `{1}`, `{2}`. Listas em `src/content/i18n/`: `pt.txt` (gerada por `scripts/extrair-textos.ts`), `<idioma>/textos.txt`, `<idioma>/meta.json` (título e descrição de cada página), `ignorar.txt` (o que não se traduz: dados, código, nomes). Links internos usam `rota()` para levar o prefixo.

**Mudou um texto em português?** Rode `node --experimental-strip-types scripts/extrair-textos.ts`, depois `scripts/cobertura.ts`; o texto novo precisa de uma linha `id tradução` em cada idioma no ar. O teste `src/shared/i18n/traducoes.test.ts` falha se faltar texto ou se um `{n}` sumir.

**Textos jurídicos.** Ficaram só em português nesta etapa; traduzidos em 08/12/2026 (última seção).

**Assistente Cyl.** Só em português (motor de regras e vocabulário em português). Fora do português o botão não aparece.

**Traduções.** Feitas pelo Claude, sem revisão nativa. Nunca traduzir valor nem prazo de forma diferente do texto em português.

**Preços.** Os valores continuam em reais. A referência em dólar e euro entrou em 08/12/2026 (seção abaixo).

## 08/12/2026: tarefas rápidas entram pelo sistema de idiomas

**Decisão.** A página `/en/` separada (branch `commit_11-30_30-11_V1X1`) não foi mesclada: o sistema de idiomas já gera `/en/` com o site inteiro. O que ela tinha de novo, as quatro tarefas rápidas (limpar planilha, consertar um problema no site, ligar formulário à planilha, tirar dados de PDF ou e-mail), virou a seção `#tarefas-rapidas` na home de Negócios, escrita em português em `src/content/textos/tarefasRapidas.ts` e traduzida como o resto.

**Valor.** Em português a seção não mostra valor em reais ("valor fechado por escrito antes de pagar"). Nos outros idiomas a linha de valor de cada card diz "a partir de US$ 39 / 29 / 49 / 49" (limpeza, um problema no site, formulário, PDF ou e-mail), o que abre uma exceção à regra "os valores continuam em reais": é só referência de partida em dólar, e o valor final sai por escrito. A seção "Orçamento" segue em reais e não mudou. Cada card tem uma linha de valor com texto próprio em português justamente para a tradução poder carregar o valor dele.

**Pendente (Marcelo).** Confirmar os US$ 29, 39 e 49, o e-mail ou WhatsApp que recebe pedidos de fora e como o pagamento do exterior será recebido (ver `PENDENCIAS.md`). Hindi, árabe, bengali, russo e urdu ainda não têm essa seção traduzida (nem o resto).

## 08/12/2026: hindi, árabe, bengali, russo e urdu traduzidos (fora do ar); valores em dólar e euro

**Traduções.** Os cinco idiomas têm o site inteiro traduzido (1095/1095, `scripts/cobertura.ts`) e `meta.json`, feitos pelo Claude, sem revisão nativa. Seguem fora de `ativos.json`: faltam revisão e, para árabe e urdu, o teste do layout da direita para a esquerda. O jurídico foi traduzido depois, no mesmo dia (última seção).

**Ver todos os idiomas.** `npm run ver` faz o build de todos os idiomas com tradução (estejam ou não em `ativos.json`) e serve o `dist/` numa porta só (4173). `npm run dev:idioma -- <código>` sobe o dev num idioma só. Os dois usam `IDIOMA_TESTE` (lista de códigos) e não mudam o site publicado.

**Valores em dólar e euro (referência).** Fora do português, o preço do serviço mostra `R$ X (≈ US$ Y / € Z)`, e o carrinho e o modal do orçamento mostram uma linha de estimativa. Fórmula: `(líquido + tarifa fixa) / (1 − tarifa − spread − IOF)`, arredondada para cima ao inteiro. Base: cotação de 08/12/2026 (US$ 1 = R$ 5,60; € 1 = R$ 6,08, já com ~3% de margem abaixo da comercial do dia), PayPal/Stripe no teto da faixa (6,4% + 3,5% + IOF 0,38% + tarifa fixa de 0,30). Tudo em `src/content/cambio.ts`; atualização manual, sem API. Tarefas rápidas: líquido US$ 39/29/49/49, cobrado US$ 44/33/55/55 (as traduções carregam o número; o teste `src/shared/lib/cambio.test.ts` falha se estiver desatualizado). Dados de exemplo, WhatsApp e e-mail do pedido seguem em reais. A tarifa fixa de 0,30 vale igual para dólar e euro (suposição).

## 08/12/2026: revisão antes de publicar

**O que entra na lista de tradução.** O texto dentro das expressões de um template também é trocado (antes só o de fora era, e sobrava português). Palavra solta em minúsculas é traduzida no JSX e entre crases (`estimativa`), nunca num literal com aspas, porque ali pode ser um tipo ou id. Para singular e plural, escreva as duas frases inteiras em vez de `${n === 1 ? "vaga" : "vagas"}`.

**Jurídico.** Sem `juridico.txt` do idioma, os quatro arquivos jurídicos não passam pela tradução, nem os títulos que também existem no site. Nesse caso o texto sai com `lang="pt-BR"` e `dir="ltr"`; com a tradução completa, usa o idioma e a direção da página (última seção).

**Telefone.** Com `+` ou `00` e outro país, o número vai como foi digitado. Fora do português, sem código do país é recusado: "212 555 0123" viraria um número brasileiro.

**Direita para a esquerda.** Use as classes por direção (`ps-`, `pe-`, `ms-`, `me-`, `text-start`, `text-end`, `border-s`), não `pl-`, `text-left`... Número de telefone, variação e valor negativo vão em `<bdi dir="ltr">`. Elemento escondido fora da tela usa `start`, nunca `left`, senão cria rolagem lateral. O chat ficou de fora: só existe em português.

## 08/12/2026: pedidos em português e pagamento de fora do Brasil

**Pedido em português (decisão do Marcelo).** Quem compra numa página traduzida vê tudo no idioma dela, mas o pedido chega em português por todos os caminhos: carrinho (EmailJS, WhatsApp e mailto), formulário e links de WhatsApp com mensagem pronta. O que a pessoa digitou vai como ela escreveu. O idioma vai junto da origem (`negocios-carrinho, idioma: inglês`; `origemComIdioma` em `whatsapp.ts`), sem campo novo no template do EmailJS. O Assistente só existe em português.

**Como.** `import("...?original")` traz um módulo, e tudo o que ele importa de `src/`, com os textos em português dentro do build de outro idioma (`scripts/vite-idiomas.ts`; tipos em `src/original.d.ts`). No português é o mesmo módulo, sem cópia. O carrinho remonta o pedido a partir dos ids e das respostas com essa cópia (`useEnvioEmPortugues.ts`): cerca de 16 KB (gzip), baixados só quando há serviço no carrinho; a home em inglês cresceu menos de 1 KB. Se o arquivo falhar, o pedido sai com os textos da página e o idioma indicado. Texto que só o Marcelo lê fica em `ignorar.txt`, sem tradução.

**Pagamento de fora (decisão do Marcelo).** Nos outros idiomas o cliente paga por PayPal ou Stripe, a base de `cambio.ts`; em português segue o Pix. Combina-se na proposta e o link é enviado depois: o site não tem checkout, conta nem link de pagamento. Pix como recurso de um sistema vendido não mudou. Os US$ 33, 44 e 55 das tarefas rápidas foram mantidos e batem com a fórmula. O texto alternativo da imagem de divulgação não cita mais o pagamento nos outros idiomas; a imagem em si é a mesma, em português, e ainda diz "Pagamento por Pix." (ver `PENDENCIAS.md`).

## 08/12/2026: páginas de leitura traduzidas

**Decisão.** Termos, Privacidade, Perguntas e Acessibilidade têm tradução completa (218 textos) nos 9 idiomas, em `src/content/i18n/<idioma>/juridico.txt`. `ativos.json` e o `IDIOMA_TESTE` da Netlify não mudaram: quais idiomas ficam no ar é decisão do Marcelo. As traduções foram feitas pelo Claude, sem serviço externo e sem revisão nativa.

**Tudo ou nada.** `traducoesJuridicas` (`scripts/vite-idiomas.ts`) só usa o `juridico.txt` se não faltar nenhum texto. Faltando um, as quatro páginas daquele idioma voltam inteiras ao português, com `lang="pt-BR"`, `dir="ltr"` e o aviso de que estão em português. Nunca sai página meio traduzida.

**Aviso no topo.** Diz que a tradução foi feita com ajuda de IA, sem revisão nativa, e leva ao original (`/termos/?original`). O `?original` impede que a detecção de idioma devolva a pessoa à tradução. O aviso não diz qual versão prevalece: é decisão jurídica em aberto (ver `PENDENCIAS.md`).

**Regras da tradução.** Mesmo sentido, sem acrescentar, tirar ou suavizar direito, dever, prazo ou valor. As leis continuam as brasileiras, com o nome traduzido e a sigla ou o número mantidos. CPF, CNPJ e nota fiscal ganham uma explicação curta entre parênteses. Números em algarismos latinos e siglas em letras latinas, em todos os idiomas, para o teste poder comparar. Desistência (7 dias) e cancelamento usam palavras diferentes; no bengali, dois textos do carrinho foram acertados por isso.

**Título que também existe no site.** Vem de `textos.txt`. Se ali estiver declinado ou não servir de título, repita o id no `juridico.txt`: a troca vale só nas páginas de leitura (caso de `D7bzal`, Termos de contratação). O título em `meta.json` acompanha o da página.

**Mudou um texto jurídico em português?**

1. Troque a data em `versoes.ts` e registre em `juridico.md`, como sempre.
2. Rode `node --experimental-strip-types scripts/extrair-textos.ts` e depois `scripts/cobertura.ts`: o texto mudado ganha um id novo em `pt-juridico.txt`.
3. Em cada `juridico.txt`, troque a linha do id antigo pela do id novo, com a tradução revista.
4. Rode `npm test`. Ele falha enquanto faltar ou sobrar id em algum idioma.

Sem tempo de traduzir, apague o `juridico.txt` do idioma: as quatro páginas voltam ao português e o teste passa.

**Conferência.** `src/shared/i18n/juridico.test.ts` compara cada tradução com o português: cobertura, marcadores, links, âncoras, números, incisos e siglas. Ele não julga o sentido. `e2e/leitura-idiomas.spec.ts` confere no navegador a estrutura, a direção, o aviso, o título, o hreflang, a rolagem em 375 e 1280 px, o `<noscript>` e que o texto longo não vai no JavaScript da home. Sem `IDIOMA_TESTE` ele cobre só os idiomas no ar; para os outros: `IDIOMA_TESTE=hi,ar,bn,ru,ur npm run test:e2e`.
