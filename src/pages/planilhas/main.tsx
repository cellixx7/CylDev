import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "../../styles/tailwind.css";
import "../../styles/tema-negocios.css";
import { combo, planilhas, textosPlanilhas as t, type Planilha } from "../../content/planilhas";
import { CabecalhoNegocios } from "../../shared/components/cabecalho/CabecalhoNegocios";
import { ContatoRodape, Rodape } from "../../shared/components/Rodape";
import { Secao } from "../../shared/components/Secao";
import { negocios } from "../../content/textos";
import { botao, botaoCheio, rotuloFicticio } from "../../shared/estilos";
import { rota } from "../../shared/i18n/rota";
import { brl } from "../../shared/lib/formato";
import { linkPedido, origemPlanilhas, totalAvulso } from "../../shared/lib/planilhas";
import { AvisoNovaAba } from "../../shared/components/AvisoNovaAba";

const lista = "m-0 grid list-disc gap-1 pl-[1.2em] text-base";
const subtitulo = "mt-6 mb-2 text-medio";

function Produto({ p }: { p: Planilha }) {
  return (
    <Secao id={p.id} titulo={p.nome} intro={p.subtitulo}>
      <article className="mt-6 grid gap-8 pc:grid-cols-2" data-testid={`planilha-${p.id}`}>
        <div>
          <h3 className={subtitulo + " mt-0"}>{p.titulo}</h3>
          <h4 className="mb-2 text-base font-semibold">{t.reconhece}</h4>
          <ul className={lista}>
            {p.reconhece.map((i) => (
              <li key={i}>{i}</li>
            ))}
          </ul>
          <h4 className="mt-6 mb-2 text-base font-semibold">{t.recebe}</h4>
          <ul className={lista}>
            {p.recebe.map((i) => (
              <li key={i}>{i}</li>
            ))}
          </ul>
          <h4 className="mt-6 mb-2 text-base font-semibold">{t.paraQuem}</h4>
          <p className="m-0">{p.paraQuem}</p>
          {p.observacao && <p className="mt-4 mb-0 text-texto-suave">{p.observacao}</p>}
          <p className="mt-6 mb-0 flex flex-wrap items-center gap-x-6 gap-y-3">
            <span className="font-mono text-grande font-semibold" data-testid={`preco-${p.id}`}>
              {brl(p.preco)}
            </span>
            <a className={botaoCheio} href={linkPedido(p)} target="_blank" rel="noopener" data-testid={`pedir-${p.id}`}>
              {t.comprar}
              <AvisoNovaAba />
            </a>
          </p>
        </div>
        <div>
          <p className="mb-2 text-base font-semibold">
            {t.previas} <span className={rotuloFicticio}>{t.rotuloPrevia}</span>
          </p>
          <div className="grid gap-4">
            {p.previas.map((img) => (
              <figure key={img.arquivo} className="m-0 overflow-hidden rounded-padrao border border-linha bg-superficie">
                <img
                  src={`/planilhas/${img.arquivo}`}
                  width={img.largura}
                  height={img.altura}
                  alt={img.alt}
                  loading="lazy"
                  decoding="async"
                  className="block h-auto w-full"
                />
              </figure>
            ))}
          </div>
        </div>
      </article>
    </Secao>
  );
}

function Pagina() {
  return (
    <>
      <CabecalhoNegocios />
      <main id="conteudo">
        <div className="mx-auto max-w-hero px-margem pt-14">
          <h1>{t.titulo}</h1>
          <p className="max-w-leitura text-texto-suave">{t.intro}</p>
          <nav aria-label="Planilhas" className="flex flex-wrap gap-3">
            {planilhas.map((p) => (
              <a key={p.id} className={botao} href={`#${p.id}`}>
                {p.nome}
              </a>
            ))}
          </nav>
        </div>
        {planilhas.map((p) => (
          <Produto key={p.id} p={p} />
        ))}
        <Secao id="combo" titulo={t.comboTitulo} intro={t.comboTexto}>
          <p className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
            <span className="font-mono text-grande font-semibold" data-testid="preco-combo">
              {brl(combo.preco)}
            </span>
            <span className="text-texto-suave">
              {t.comboDe} <s>{brl(totalAvulso())}</s>
            </span>
            <a className={botaoCheio} href={linkPedido()} target="_blank" rel="noopener" data-testid="pedir-combo">
              {t.comboComprar}
              <AvisoNovaAba />
            </a>
          </p>
        </Secao>
        <Secao id="como-comprar" titulo={t.comoComprarTitulo}>
          <ol className="m-0 mt-4 grid max-w-leitura gap-2 pl-[1.2em] text-base">
            {t.comoComprar.map((passo) => (
              <li key={passo}>{passo}</li>
            ))}
          </ol>
          <p className="mt-4 max-w-leitura text-texto-suave">
            {t.comoComprarNota}{" "}
            <a className="inline-block min-h-alvo leading-[44px]" href={rota("/termos/")}>
              {t.termos}
            </a>
          </p>
        </Secao>
      </main>
      <Rodape ponte={{ ...negocios.ponte, href: "/comunidade/" }}>
        <ContatoRodape origem={origemPlanilhas} />
      </Rodape>
    </>
  );
}

createRoot(document.getElementById("raiz")!).render(
  <StrictMode>
    <Pagina />
  </StrictMode>,
);
