import { site } from "../../content/site";
import { emailjsConfigurado } from "../lib/emailjs";
import { comum, negocios } from "../../content/textos";
import { linkContato } from "../lib/whatsapp";
import { botao, rotuloPequeno } from "../estilos";
import { Formulario } from "./Formulario";
import { AvisoNovaAba } from "./AvisoNovaAba";


type Props = { origem: string; comFormulario?: boolean };

const t = negocios.contato;

/** WhatsApp, e-mail e formulário com o mesmo peso. */
export function Contatos({ origem, comFormulario = true }: Props) {
  const assunto = encodeURIComponent(`Contato pelo site (origem: ${origem})`);
  return (
    <div className="mt-6 grid gap-6 md:grid-cols-2 md:gap-x-9">
      <div>
        <h3 className={rotuloPequeno}>{t.whatsapp}</h3>
        <a className={botao} href={linkContato(origem)} target="_blank" rel="noopener">
          <bdi dir="ltr">{formatarTelefone(site.whatsapp)}</bdi>
          <AvisoNovaAba />
        </a>
      </div>
      <div>
        <h3 className={rotuloPequeno}>{t.email}</h3>
        <a className={botao} href={`mailto:${site.email}?subject=${assunto}`}>
          {site.email}
        </a>
      </div>
      <p className="m-0 text-base text-texto-suave md:col-span-full">{comum.tempoResposta}</p>
      {comFormulario && emailjsConfigurado() && (
        <div className="md:col-span-full md:max-w-xl">
          <h3 className={rotuloPequeno}>{t.formulario}</h3>
          <Formulario origem={origem} />
        </div>
      )}
    </div>
  );
}

function formatarTelefone(numero: string): string {
  const m = numero.match(/^55(\d{2})(\d{5})(\d{4})$/);
  return m ? `(${m[1]}) ${m[2]}-${m[3]}` : numero;
}
