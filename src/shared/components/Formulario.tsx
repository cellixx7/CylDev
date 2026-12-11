import { useEffect, useRef, useState, type FormEvent } from "react";
import { site } from "../../content/site";
import { formulario as t } from "../../content/textos";
import { CaptchaRecusado, enviarContato, pareceSpam, TEMPO_MINIMO_MS, type DadosContato } from "../lib/emailjs";
import { validarTelefone } from "../lib/telefone";
import { linkContato } from "../lib/whatsapp";
import { botao, botaoCheio } from "../estilos";
import { AvisoNovaAba } from "./AvisoNovaAba";
import { CampoCaptcha, useCaptcha } from "./Captcha";
import { rota } from "../i18n/rota";

const campo =
  "grid gap-1 font-semibold";
const entrada =
  "min-h-alvo rounded-pequeno border border-texto-suave bg-superficie px-3 py-2 font-normal text-texto";
const radio = "m-[3px_3px_3px_4px] accent-destaque";

type Estado = "pronto" | "enviando" | "falhou";

type Props = {
  origem: string;
  /** Resumo do pedido (vem da calculadora). Vai antes da mensagem, que passa a ser opcional. */
  resumo?: string;
  /** Pacote, tamanho e estimativa já em texto, para o e-mail. */
  detalhes?: Pick<DadosContato, "pacote" | "tamanho" | "estimativa">;
};

/** Formulário de contato enviado pelo EmailJS. Se falhar, mostra WhatsApp e e-mail. */
export function Formulario({ origem, resumo, detalhes }: Props) {
  const [preferencia, setPreferencia] = useState<"whatsapp" | "email">("whatsapp");
  const [estado, setEstado] = useState<Estado>("pronto");
  const abertoEm = useRef(Date.now());
  const [erroTelefone, setErroTelefone] = useState("");
  const captcha = useCaptcha();
  // O botão só habilita depois dos 3 s (como no carrinho): quem usa o site de verdade nunca cai no descarte silencioso.
  const [liberado, setLiberado] = useState(false);
  useEffect(() => {
    const id = window.setTimeout(() => setLiberado(true), TEMPO_MINIMO_MS + 150);
    return () => window.clearTimeout(id);
  }, []);

  async function aoEnviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    // Enter num campo antes da hora (ex.: preenchimento automático): espera, sem descartar a mensagem.
    if (!liberado) return;
    const f = new FormData(e.currentTarget);
    const valor = (nome: string) => String(f.get(nome) ?? "").trim();

    // Spam: finge sucesso para não ensinar o robô a contornar a proteção.
    if (pareceSpam(valor("site_empresa"), abertoEm.current)) {
      window.location.assign(rota("/obrigado/"));
      return;
    }

    let contato = valor(preferencia);
    if (preferencia === "whatsapp") {
      const tel = validarTelefone(contato);
      if (!tel.valido) {
        setErroTelefone(tel.erro);
        (e.currentTarget.elements.namedItem("whatsapp") as HTMLInputElement | null)?.focus();
        return;
      }
      setErroTelefone("");
      contato = tel.digitos;
    }

    const prova = captcha.prova();
    if (!prova) return;

    setEstado("enviando");
    try {
      await enviarContato({
        nome: valor("nome"),
        preferencia,
        contato,
        assunto: preferencia === "email" ? valor("assunto") : "",
        mensagem: [resumo, valor("mensagem")].filter(Boolean).join("\n\n"),
        origem,
        ...detalhes,
      }, prova);
      window.location.assign(rota("/obrigado/"));
    } catch (erro) {
      // Prova recusada: outro desafio, sem perder o que foi escrito.
      if (erro instanceof CaptchaRecusado) {
        captcha.recusar();
        setEstado("pronto");
        return;
      }
      captcha.renovar();
      setEstado("falhou");
    }
  }

  return (
    <form className="grid gap-4" onSubmit={aoEnviar}>
      <p className="absolute -left-[9999px]" aria-hidden="true">
        <label>
          {t.isca} <input name="site_empresa" tabIndex={-1} autoComplete="off" />
        </label>
      </p>
      <label className={campo}>
        <span>{t.nome}</span>
        <input className={entrada} name="nome" required maxLength={80} autoComplete="name" />
      </label>
      <fieldset className="m-0 flex flex-wrap gap-x-6 gap-y-2 border-0 p-0">
        <legend className="mb-2 w-full px-[2px] font-semibold">{t.preferencia}</legend>
        <label className="inline-flex min-h-alvo items-center gap-2">
          <input
            className={radio}
            type="radio"
            name="preferencia"
            value="whatsapp"
            checked={preferencia === "whatsapp"}
            onChange={() => setPreferencia("whatsapp")}
          />{" "}
          {t.porWhatsapp}
        </label>
        <label className="inline-flex min-h-alvo items-center gap-2">
          <input
            className={radio}
            type="radio"
            name="preferencia"
            value="email"
            checked={preferencia === "email"}
            onChange={() => setPreferencia("email")}
          />{" "}
          {t.porEmail}
        </label>
      </fieldset>
      {preferencia === "whatsapp" ? (
        <label className={campo}>
          <span>{t.whatsapp}</span>
          <input
            className={entrada}
            name="whatsapp"
            type="tel"
            required
            inputMode="tel"
            autoComplete="tel"
            maxLength={20}
            aria-invalid={erroTelefone ? true : undefined}
            aria-describedby={erroTelefone ? "erro-telefone" : undefined}
            onChange={() => setErroTelefone("")}
          />
          {erroTelefone && (
            <span id="erro-telefone" className="font-normal text-destaque" role="alert">
              {erroTelefone}
            </span>
          )}
        </label>
      ) : (
        <>
          <label className={campo}>
            <span>{t.email}</span>
            <input className={entrada} name="email" type="email" required maxLength={120} autoComplete="email" />
          </label>
          <label className={campo}>
            <span>{t.assunto}</span>
            <input className={entrada} name="assunto" maxLength={120} />
          </label>
        </>
      )}
      {resumo && (
        <div className="border-l-[3px] border-destaque bg-realce px-3 py-2 text-base">
          <p className="m-0 font-semibold">{t.resumo}</p>
          <p className="m-0 text-texto-suave" aria-live="polite">
            {resumo}
          </p>
        </div>
      )}
      <label className={campo}>
        <span>{resumo ? t.mensagemOpcional : t.mensagem}</span>
        <textarea
          className={`${entrada} resize`}
          name="mensagem"
          rows={resumo ? 3 : 4}
          required={!resumo}
          maxLength={2000}
        />
      </label>
      <CampoCaptcha captcha={captcha} />
      <button className={`${botaoCheio} cursor-pointer justify-self-start disabled:cursor-wait disabled:opacity-60`} type="submit" disabled={estado === "enviando" || !liberado}>
        {estado === "enviando" ? t.enviando : t.enviar}
      </button>
      <p className="m-0 text-menor text-texto-suave">
        {t.privacidade}{" "}
        <a className="py-3" href={rota("/privacidade/")}>
          {t.privacidadeLink}
        </a>
      </p>
      {estado === "falhou" && (
        <div className="border-l-[3px] border-destaque bg-realce p-3" role="alert">
          <p>{t.falhou}</p>
          <p className="mt-2 flex flex-wrap gap-3">
            <a className={botao} href={linkContato(origem, resumo)} target="_blank" rel="noopener">
              WhatsApp
              <AvisoNovaAba />
            </a>
            <a className={botao} href={`mailto:${site.email}`}>
              {site.email}
            </a>
          </p>
        </div>
      )}
    </form>
  );
}
