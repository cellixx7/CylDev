// Conteúdo que vai direto no HTML da home, sem depender do JavaScript: <noscript> e dados estruturados (JSON-LD).
// Usado pelo plugin `seo` do vite.config.ts no build e pelo hero (preço de partida). Tudo sai de src/content/.
import { en } from "../../content/en";
import { servicosDa, type Servico } from "../../content/servicos";
import { site } from "../../content/site";
import { comum, negocios as t, paginaDeTexto, type PaginaDeTexto } from "../../content/textos";
import { brl } from "./formato";
import { identificacaoPrestador } from "./prestador";
import { partesDoTexto } from "./texto-rico";

/** Menor preço de partida entre os pacotes de Negócios (fixo ou "a partir de"), direto de servicos.ts. */
export function precoDePartida(lista: Servico[] = servicosDa("negocios")): { nome: string; valor: number } {
  const pacotes = lista.flatMap((s) => (s.preco.tipo === "fixo" || s.preco.tipo === "aPartirDe" ? [{ nome: s.nome, valor: s.preco.valor }] : []));
  if (pacotes.length === 0) throw new Error("Nenhum pacote de Negócios com preço.");
  return pacotes.reduce((a, b) => (b.valor < a.valor ? b : a));
}

/** Escapa texto para HTML (conteúdo e atributos). */
export function escaparHtml(texto: string): string {
  return texto.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/**
 * JSON-LD `ProfessionalService` da home. Só dados que já estão no site: nome, descrição, contatos e os pacotes
 * de Negócios com o preço de tabela (fixo vira `price`, "a partir de" vira `minPrice`, sob consulta vai sem preço).
 */
export function jsonLdNegocios(url: string): Record<string, unknown> {
  const partida = precoDePartida();
  return {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: site.nome,
    alternateName: site.marcaComunidade,
    description: `${t.apresentacao.titulo} ${t.apresentacao.subtitulo}`,
    url: `${url}/`,
    image: `${url}/og-negocios-v2.png`,
    telephone: `+${site.whatsapp}`,
    email: site.email,
    areaServed: { "@type": "Country", name: "Brasil" },
    availableLanguage: "pt-BR",
    ...(site.perfis.length > 0 ? { sameAs: site.perfis } : {}),
    knowsAbout: ["Ajuste e organização de planilhas", "Painéis de dados", "Automação em Excel e Python", "Criação de sites e landing pages", "Sistemas sob medida"],
    priceRange: t.apresentacao.aPartirDe(brl(partida.valor)),
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Serviços",
      itemListElement: servicosDa("negocios")
        .filter((s) => s.disponivel)
        .map((s) => ({
          "@type": "Offer",
          itemOffered: { "@type": "Service", name: s.nome, description: s.resultado },
          ...(s.preco.tipo === "sobConsulta"
            ? {}
            : {
                priceSpecification: {
                  "@type": "PriceSpecification",
                  priceCurrency: "BRL",
                  ...(s.preco.tipo === "fixo" ? { price: s.preco.valor } : { minPrice: s.preco.valor }),
                },
              }),
        })),
    },
  };
}

/** JSON-LD `WebSite`: diz ao Google que o nome do site é "CylDev" (nome do site nos resultados de busca). */
export function jsonLdSite(url: string): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: site.marcaComunidade,
    alternateName: [site.nome],
    url: `${url}/`,
    inLanguage: "pt-BR",
  };
}

/** `<script type="application/ld+json">` pronto para o <head>. `<` vira `\u003c` para o JSON não fechar a tag. */
export function scriptJsonLd(dados: Record<string, unknown>): string {
  return `<script type="application/ld+json">${JSON.stringify(dados).replace(/</g, "\\u003c")}</script>`;
}

/**
 * `<noscript>` da home: frase principal, preço de partida e contatos. Classes do Tailwind só as que o site já usa
 * (o Tailwind não lê este arquivo como HTML; classe nova aqui sairia sem estilo).
 */
export function noscriptNegocios(): string {
  const partida = precoDePartida();
  const e = escaparHtml;
  const link = `class="inline-flex min-h-alvo items-center"`;
  const linhaPartida = `${t.apresentacao.partida(partida.nome)} ${t.apresentacao.aPartirDe(brl(partida.valor))}.`;
  return [
    `<noscript>`,
    `<main id="conteudo" class="mx-auto max-w-hero px-margem pt-6 pb-14">`,
    `<p><strong>${e(site.marcaComunidade)}</strong> · ${e(site.nome)}</p>`,
    `<h1>${e(t.apresentacao.titulo)}</h1>`,
    `<p>${e(t.apresentacao.subtitulo)}</p>`,
    `<p>${e(t.apresentacao.texto)}</p>`,
    `<p><strong>${e(linhaPartida)}</strong></p>`,
    `<p>${e(t.semJs.aviso)}</p>`,
    `<ul>`,
    `<li><a ${link} href="https://wa.me/${e(site.whatsapp.replace(/\D/g, ""))}">${e(t.semJs.whatsapp)}</a></li>`,
    `<li><a ${link} href="mailto:${e(site.email)}">${e(t.semJs.email)}</a> (${e(site.email)})</li>`,
    `<li><a ${link} href="/como-funciona/">${e(t.semJs.comoFunciona)}</a></li>`,
    `</ul>`,
    rodapeSemJs(),
    `</main>`,
    `</noscript>`,
  ].join("\n");
}

/** Identificação de quem presta o serviço e links das páginas de leitura, para o HTML sem JavaScript. */
function rodapeSemJs(): string {
  const e = escaparHtml;
  const link = `class="inline-flex min-h-alvo items-center"`;
  const links = [
    ["/termos/", comum.rodape.termos],
    ["/privacidade/", comum.privacidadeLink],
    ["/perguntas/", comum.rodape.perguntas],
    ["/acessibilidade/", comum.rodape.acessibilidade],
  ];
  return [
    `<p class="text-texto-suave">${e(`${comum.rodape.prestador} ${identificacaoPrestador().join(" · ")}`)}</p>`,
    `<p>${links.map(([href, rotulo]) => `<a ${link} href="${href}">${e(rotulo)}</a>`).join(" ")}</p>`,
  ].join("\n");
}

/** Texto com links `[rótulo](endereço)` em HTML escapado. */
function htmlDoTexto(texto: string): string {
  return partesDoTexto(texto)
    .map((p) => (p.href ? `<a href="${escaparHtml(p.href)}">${escaparHtml(p.texto)}</a>` : escaparHtml(p.texto)))
    .join("");
}

/**
 * `<noscript>` de uma página de leitura (Termos, privacidade, perguntas, acessibilidade): o texto inteiro, para
 * quem está sem JavaScript e para robôs que não o executam. Um texto jurídico não pode depender de script para ser lido.
 * Mesmo conteúdo e mesma ordem do componente PaginaTexto.
 */
export function noscriptPaginaTexto(pagina: PaginaDeTexto): string {
  const e = escaparHtml;
  const paragrafos = (textos: string[] = []) => textos.map((p) => `<p>${htmlDoTexto(p)}</p>`);
  return [
    `<noscript>`,
    `<main id="conteudo" class="mx-auto max-w-leitura px-margem py-16">`,
    `<h1>${e(pagina.titulo)}</h1>`,
    `<p class="text-texto-suave">${e(pagina.atualizado)}</p>`,
    ...paragrafos(pagina.intro),
    ...pagina.secoes.flatMap((s, i) => [
      `<h2 id="${e(s.id)}">${e(pagina.numerada ? `${i + 1}. ${s.titulo}` : s.titulo)}</h2>`,
      ...paragrafos(s.texto),
      ...(s.itens ? [`<ul class="m-0 grid list-disc gap-2 pl-[1.2em]">`, ...s.itens.map((item) => `<li>${htmlDoTexto(item)}</li>`), `</ul>`] : []),
      ...paragrafos(s.depois),
      ...(s.blocos ?? []).flatMap((b) => [`<h3>${e(b.titulo)}</h3>`, ...paragrafos(b.texto)]),
    ]),
    `<p><a class="inline-flex min-h-alvo items-center" href="/">${e(paginaDeTexto.voltar)}</a></p>`,
    rodapeSemJs(),
    `</main>`,
    `</noscript>`,
  ].join("\n");
}

/** <noscript> da página em inglês (/en/): ofertas, preços de partida e contato, para quem lê sem JavaScript. */
export function noscriptEn(): string {
  const e = escaparHtml;
  return [
    `<noscript>`,
    `<main id="conteudo" class="mx-auto max-w-hero px-margem pt-6 pb-14">`,
    `<h1>${e(en.hero.title)}</h1>`,
    `<p>${e(en.hero.subtitle)}</p>`,
    `<ul>`,
    ...en.offers.items.map((o) => `<li><strong>${e(o.name)}</strong>, ${e(en.offers.from)} $${o.priceUsd}. ${e(o.text)}</li>`),
    `</ul>`,
    `<p><a href="mailto:${e(en.email)}">${e(en.contact.button)}</a> (${e(en.email)})</p>`,
    `<p><a href="/" hreflang="pt-BR" lang="pt-BR">${e(en.nav.portuguese.label)}</a></p>`,
    `</main>`,
    `</noscript>`,
  ].join("\n");
}
