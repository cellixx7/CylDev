import { tarefasRapidas as t } from "../../content/textos";
import { AvisoNovaAba } from "../../shared/components/AvisoNovaAba";
import { Secao } from "../../shared/components/Secao";
import { botaoCheio } from "../../shared/estilos";
import { linkContato } from "../../shared/lib/whatsapp";

/** Quatro serviços pequenos, sem valor em reais na tela: o valor é fechado por escrito (docs/decisoes/idiomas.md). */
export function TarefasRapidas() {
  return (
    <Secao id="tarefas-rapidas" titulo={t.titulo} intro={t.intro}>
      <ul className="m-0 mt-6 grid list-none gap-4 p-0 md:grid-cols-2">
        {t.itens.map((o) => (
          <li key={o.id} className="rounded-padrao border border-linha bg-superficie p-5">
            <h3 className="mt-0">{o.nome}</h3>
            <p className="mt-0 mb-3 font-mono text-menor text-texto-suave">{o.valor}</p>
            <p>{o.texto}</p>
            <ul className="m-0 list-disc ps-5 text-texto-suave">
              {o.pontos.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
      <p className="mt-6 max-w-leitura text-texto-suave">{t.nota}</p>
      <p>
        <a className={botaoCheio} href={linkContato("negocios-tarefas-rapidas")} target="_blank" rel="noopener">
          {t.botao}
          <AvisoNovaAba />
        </a>
      </p>
    </Secao>
  );
}
