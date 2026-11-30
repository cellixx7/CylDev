import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "../../styles/tailwind.css";
import "../../styles/tema-negocios.css";
import { en, linkEmailEn } from "../../content/en";
import { Secao } from "../../shared/components/Secao";
import { botao, botaoCheio, focoVisivel } from "../../shared/estilos";

const usd = (valor: number) => `$${valor}`;
const card = "rounded-padrao border border-linha bg-superficie p-5";

function Cabecalho() {
  return (
    <header className="mx-auto flex max-w-site items-center justify-between gap-4 px-margem py-3">
      <a className={`inline-flex min-h-alvo items-center font-titulo font-bold text-texto no-underline ${focoVisivel}`} href="/en/">
        {en.nav.brand}
      </a>
      <nav aria-label="Main" className="flex flex-wrap items-center justify-end gap-x-5">
        {[en.nav.offers, en.nav.how, en.nav.faq, en.nav.contact].map((l) => (
          <a key={l.href} className="inline-flex min-h-alvo items-center" href={l.href}>
            {l.label}
          </a>
        ))}
        <a className="inline-flex min-h-alvo items-center" href={en.nav.portuguese.href} hrefLang="pt-BR" lang="pt-BR" aria-label={en.nav.portugueseLabel}>
          {en.nav.portuguese.label}
        </a>
      </nav>
    </header>
  );
}

function Hero() {
  return (
    <section className="mx-auto max-w-hero px-margem pt-10 pb-6" aria-labelledby="hero-title">
      <p className="m-0 font-mono text-menor text-texto-suave">{en.hero.kicker}</p>
      <h1 id="hero-title" className="max-w-leitura">
        {en.hero.title}
      </h1>
      <p className="max-w-leitura text-medio text-texto-suave">{en.hero.subtitle}</p>
      <p className="flex flex-wrap gap-3">
        <a className={botaoCheio} href={linkEmailEn()}>
          {en.hero.cta}
        </a>
        <a className={botao} href="#offers">
          {en.hero.ctaSecondary}
        </a>
      </p>
    </section>
  );
}

function Ofertas() {
  return (
    <Secao id="offers" titulo={en.offers.title} intro={en.offers.intro}>
      <ul className="m-0 mt-6 grid list-none gap-4 p-0 md:grid-cols-3">
        {en.offers.items.map((o) => (
          <li key={o.id} className={card}>
            <p className="m-0 font-mono text-menor text-texto-suave">{o.tag}</p>
            <h3 className="mt-1">{o.name}</h3>
            <p className="m-0 font-mono text-medio">
              <span className="text-menor text-texto-suave">{en.offers.from} </span>
              {usd(o.priceUsd)}
            </p>
            <p>{o.text}</p>
            <ul className="m-0 list-disc pl-5 text-texto-suave">
              {o.bullets.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
      <p className="max-w-leitura text-texto-suave">{en.offers.note}</p>
    </Secao>
  );
}

function Como() {
  return (
    <Secao id="how" titulo={en.how.title}>
      <ol className="m-0 mt-6 grid list-none gap-4 p-0 md:grid-cols-2">
        {en.how.steps.map((s, i) => (
          <li key={s.title} className={card}>
            <p className="m-0 font-mono text-menor text-texto-suave">{String(i + 1).padStart(2, "0")}</p>
            <h3 className="mt-1">{s.title}</h3>
            <p className="m-0">{s.text}</p>
          </li>
        ))}
      </ol>
    </Secao>
  );
}

function Sobre() {
  return (
    <Secao id="about" titulo={en.about.title}>
      <p className="max-w-leitura">{en.about.text}</p>
      <p className="max-w-leitura text-texto-suave">{en.about.honest}</p>
    </Secao>
  );
}

function Perguntas() {
  return (
    <Secao id="faq" titulo={en.faq.title}>
      <dl className="m-0 mt-4 max-w-leitura">
        {en.faq.items.map((f) => (
          <div key={f.q} className="border-t border-linha py-4">
            <dt className="font-semibold">{f.q}</dt>
            <dd className="m-0 mt-1 text-texto-suave">{f.a}</dd>
          </div>
        ))}
      </dl>
    </Secao>
  );
}

function Contato() {
  return (
    <Secao id="contact" titulo={en.contact.title} intro={en.contact.intro}>
      <p>
        <a className={botaoCheio} href={linkEmailEn()}>
          {en.contact.button}
        </a>
      </p>
      <p className="max-w-leitura text-texto-suave">
        {en.email}. {en.contact.note}
      </p>
    </Secao>
  );
}

function Rodape() {
  return (
    <footer className="mx-auto max-w-site border-t border-linha px-margem pt-9 pb-14 text-base text-texto-suave">
      <p className="m-0">{en.footer.who}</p>
      <p className="m-0">{en.footer.note}</p>
      <p className="m-0">
        <a className="inline-flex min-h-alvo items-center" href={en.nav.portuguese.href} hrefLang="pt-BR" lang="pt-BR">
          {en.nav.portuguese.label}
        </a>
      </p>
    </footer>
  );
}

createRoot(document.getElementById("raiz")!).render(
  <StrictMode>
    <Cabecalho />
    <main id="conteudo">
      <Hero />
      <Ofertas />
      <Como />
      <Sobre />
      <Perguntas />
      <Contato />
    </main>
    <Rodape />
  </StrictMode>,
);
