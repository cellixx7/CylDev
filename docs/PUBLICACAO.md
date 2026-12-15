# Pacote de publicação (develop para main)

Lista curta para o dia de publicar. O que depende só do Marcelo está marcado. Fluxo de branches em `decisoes/fluxo-de-branches.md`.

## 1. Antes do merge para a main

- [ ] CI verde na `develop` (check `verificar`: typecheck, testes, build, e2e).
- [ ] `CHANGELOG.md`: mover "Não publicado" para a data da publicação.
- [ ] Conferir a flag `site.mostrarComunidade` em `src/content/site.ts` (hoje `false`: a Comunidade fica sem link a partir de Negócios).
- [ ] Conferir `site.urlPadrao` (nome do site na Netlify) e `pilotoValeAte` / `vagasPiloto10` em `src/content/orcamento.ts`.
- [ ] Horas dos bots: enquanto `horasProvisorias` existir, o site mostra "prazo a combinar" (não precisa mexer para publicar).

## 2. Variáveis da Netlify (Marcelo)

Site configuration > Environment variables. A função `netlify/functions/enviar.mts` exige as cinco; se faltar qualquer uma ela responde 503, e `desafio.mts` exige `CAPTCHA_SECRET`.

| Variável | Onde pegar |
| --- | --- |
| `EMAILJS_SERVICE_ID` | EmailJS > Email Services |
| `EMAILJS_TEMPLATE_ID` | EmailJS > Email Templates |
| `EMAILJS_PUBLIC_KEY` | EmailJS > Account > API keys |
| `EMAILJS_PRIVATE_KEY` | EmailJS > Account > API keys |
| `CAPTCHA_SECRET` | texto aleatório longo, só na Netlify |

## 3. EmailJS (Marcelo)

- Account > Security: ligar o uso da API por aplicações que não são navegador (o "Client-side" que ainda falta trocar). Sem isso o EmailJS recusa a chamada da função e o formulário dá erro 502.
- Só depois da versão nova na `main`: exigir a chave privada ("Use Private Key"). Antes disso o site antigo para de enviar.
- Template: acrescentar `{{aceite}}` (opcional; o aceite já vai no resumo em `{{mensagem}}`).

## 4. Netlify e GitHub (Marcelo)

- Production branch = `main`; deploy previews e branch deploys conforme `decisoes/fluxo-de-branches.md`.
- Fazer o merge `develop` para `main` uma vez só (cada merge gasta um build de produção).
- Depois de publicar: testar o envio de um pedido real pelo site e conferir o e-mail e o filtro "nunca enviar para o spam" no Gmail.

## 5. Jurídico (Marcelo)

Textos não são parecer jurídico. Revisão de 15/12/2026 em `decisoes/juridico.md`. Itens que só você decide: prazos de `prazosDosTermos`, cláusulas novas e a revisão de advogado. Rotina de cumprir o prometido (apagar pedidos com mais de 12 meses, apagar cópias de arquivos, usar `MODELO-PROPOSTA.md`) está em `PENDENCIAS.md`.
