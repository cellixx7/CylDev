import { useEffect, useRef, useState, type FormEvent } from "react";
import { site } from "../../../content/site";
import { formulario as tf, orcamento } from "../../../content/textos";
import { botao, botaoCheio } from "../../../shared/estilos";
import { limparCarrinho } from "../../../shared/lib/carrinho-persistencia";
import { CaptchaRecusado, emailjsConfigurado, enviarContato, pareceSpam, TEMPO_MINIMO_MS } from "../../../shared/lib/emailjs";
import { validarTelefone } from "../../../shared/lib/telefone";
import { dadosEmailPedido, linkEmailPedido, linkWhatsappPedido, type Pedido } from "../../../shared/lib/pedido";
import { AvisoNovaAba } from "../../../shared/components/AvisoNovaAba";
import { CampoCaptcha, useCaptcha } from "../../../shared/components/Captcha";
import { rota } from "../../../shared/i18n/rota";

const t = orcamento.carrinho;
const origem = "negocios-carrinho";

/** O botão "Enviar pelo site" fica no rodapé do painel e envia este formulário pelo atributo `form`. */
export const ID_FORM_PEDIDO = "form-pedido";

const campo = "grid gap-1 text-base font-semibold";
// 16 px no campo: abaixo disso o Safari do iPhone dá zoom ao focar.
const entrada =
  "min-h-alvo rounded-pequeno border border-texto-suave bg-superficie px-3 py-2 text-base font-normal text-texto focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-foco";
const focoVisivel = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-foco";

export type EstadoEnvio = "pronto" | "enviando" | "falhou";

/** Folga para o relógio: o envio só é liberado quando a regra dos 3 s de emailjs.ts já passaria. */
const FOLGA_MS = 150;

/** Passados os 3 s mínimos desde `abertoEm`, o envio pode ser liberado. Reaproveita a regra de spam, sem alterá-la. */
export function envioLiberado(abertoEm: number, agora = Date.now()): boolean {
  return !pareceSpam("", abertoEm, agora);
}

/** Envio pelo site (EmailJS). As regras de spam (campo isca e 3 s mínimos) ficam em emailjs.ts, sem mudança. */
export function useEnvioPedido(pedido: Pedido) {
  const [estado, setEstado] = useState<EstadoEnvio>("pronto");
  const abertoEm = useRef(Date.now());
  const vazio = pedido.itens.length === 0;
  // O botão só habilita depois dos 3 s: quem usa o site de verdade nunca cai no descarte silencioso.
  const [liberado, setLiberado] = useState(false);
  const [erroTelefone, setErroTelefone] = useState("");
  const captcha = useCaptcha();
  useEffect(() => {
    const id = window.setTimeout(() => setLiberado(true), TEMPO_MINIMO_MS + FOLGA_MS);
    return () => window.clearTimeout(id);
  }, []);

  async function aoEnviar(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    if (vazio) return;
    // Enter num campo antes da hora: espera, sem descartar nada.
    if (!liberado || !envioLiberado(abertoEm.current)) return;
    const f = new FormData(ev.currentTarget);
    const valor = (nome: string) => String(f.get(nome) ?? "").trim();

    // Spam: finge sucesso para não ensinar o robô a contornar a proteção.
    if (pareceSpam(valor("site_empresa"), abertoEm.current)) {
      window.location.assign(rota("/obrigado/"));
      return;
    }

    const tel = validarTelefone(valor("whatsapp"));
    if (!tel.valido) {
      setErroTelefone(tel.erro);
      (ev.currentTarget.elements.namedItem("whatsapp") as HTMLInputElement | null)?.focus();
      return;
    }
    setErroTelefone("");

    const prova = captcha.prova();
    if (!prova) return;

    setEstado("enviando");
    try {
      await enviarContato(dadosEmailPedido(pedido, { nome: valor("nome"), whatsapp: tel.digitos }, origem), prova);
      // Envio confirmado: o pedido guardado sai, para a próxima visita começar vazia.
      limparCarrinho();
      window.location.assign(rota("/obrigado/"));
    } catch (erro) {
      if (erro instanceof CaptchaRecusado) {
        captcha.recusar();
        setEstado("pronto");
        return;
      }
      captcha.renovar();
      setEstado("falhou");
    }
  }

  return { estado, aoEnviar, liberado, captcha, erroTelefone, limparErroTelefone: () => setErroTelefone("") };
}

type DadosProps = {
  pedido: Pedido;
  estado: EstadoEnvio;
  aoEnviar: (ev: FormEvent<HTMLFormElement>) => void;
  /** Envio pelo site disponível. Sem EmailJS configurado, o formulário nem aparece. */
  envioAtivo?: boolean;
  /** Passaram os 3 s mínimos. Antes disso, aviso curto e envio desabilitado. */
  liberado?: boolean;
  /** Mensagem de erro do telefone (vazia quando está certo). */
  erroTelefone?: string;
  aoEditarTelefone?: () => void;
  /** Conta a resolver antes de enviar (vem de `useEnvioPedido`). */
  captcha?: ReturnType<typeof useCaptcha>;
};

/** Dados de contato para o envio pelo site. Nome e WhatsApp com tipo, autocomplete e teclado certos. */
export function DadosDoPedido({ pedido, estado, aoEnviar, envioAtivo = emailjsConfigurado(), liberado = true, erroTelefone = "", aoEditarTelefone, captcha }: DadosProps) {
  if (!envioAtivo) return null;
  return (
    <section aria-labelledby="orc-dados-titulo">
      <h3 id="orc-dados-titulo" className="mb-1 text-medio font-bold">
        {t.dadosTitulo}
      </h3>
      <p className="mb-3 text-base text-texto-suave">{t.dadosNota}</p>
      <form id={ID_FORM_PEDIDO} className="grid gap-3" onSubmit={aoEnviar}>
        <p className="absolute -left-[9999px]" aria-hidden="true">
          <label>
            {tf.isca} <input name="site_empresa" tabIndex={-1} autoComplete="off" />
          </label>
        </p>
        <label className={campo}>
          <span>{t.nome}</span>
          <input className={entrada} name="nome" type="text" required maxLength={80} autoComplete="name" enterKeyHint="next" />
        </label>
        <label className={campo}>
          <span>{t.whatsapp}</span>
          <input
            className={entrada}
            name="whatsapp"
            type="tel"
            required
            inputMode="tel"
            autoComplete="tel"
            enterKeyHint="next"
            maxLength={20}
            aria-invalid={erroTelefone ? true : undefined}
            aria-describedby={erroTelefone ? "erro-telefone-pedido" : undefined}
            onChange={aoEditarTelefone}
          />
          {erroTelefone && (
            <span id="erro-telefone-pedido" className="text-base font-normal text-destaque" role="alert">
              {erroTelefone}
            </span>
          )}
        </label>
        {captcha && <CampoCaptcha captcha={captcha} />}
        {!liberado && (
          <p className="m-0 text-base text-texto-suave" role="status">
            {t.aguarde}
          </p>
        )}
        {estado === "falhou" && (
          <div className="border-l-[3px] border-destaque bg-realce p-3" role="alert">
            <p className="mb-2">{t.falhou}</p>
            <p className="m-0 flex flex-wrap gap-3">
              <a className={botao} href={linkWhatsappPedido(pedido, origem) ?? "#"} target="_blank" rel="noopener">
                WhatsApp
                <AvisoNovaAba />
              </a>
              <a className={botao} href={linkEmailPedido(pedido, origem) ?? `mailto:${site.email}`}>
                {site.email}
              </a>
            </p>
          </div>
        )}
      </form>
      <p className="mt-3 mb-0 text-menor text-texto-suave">{t.privacidade}</p>
      <p className="mt-2 mb-0 text-menor text-texto-suave" data-aceite>
        {t.aceite.antes}{" "}
        <a className="py-3" href={rota("/termos/")}>
          {t.aceite.termosLink}
        </a>{" "}
        {t.aceite.meio}{" "}
        <a className="py-3" href={rota("/privacidade/")}>
          {t.privacidadeLink}
        </a>
        . {t.aceite.depois} {t.aceite.desistenciaAntes}{" "}
        <a className="py-3" href={rota("/termos/#arrependimento")}>
          {t.aceite.desistenciaLink}
        </a>
        .
      </p>
    </section>
  );
}

type AcoesProps = {
  pedido: Pedido;
  estado: EstadoEnvio;
  /** Teclado aberto no celular: só o botão de enviar fica, para não tomar a tela. */
  compacto?: boolean;
  /** Envio pelo site disponível. Sem EmailJS configurado, ficam só WhatsApp e e-mail. */
  envioAtivo?: boolean;
  liberado?: boolean;
};

/**
 * As duas formas de fechar, com o mesmo peso visual (mesmo botão cheio, mesma largura e altura):
 * pelo site e direto no WhatsApp (link wa.me, que abre o app no celular).
 */
export function AcoesDoPedido({ pedido, estado, compacto = false, envioAtivo = emailjsConfigurado(), liberado = true }: AcoesProps) {
  const link = linkWhatsappPedido(pedido, origem);
  const linkEmail = envioAtivo ? null : linkEmailPedido(pedido, origem);
  const vazio = pedido.itens.length === 0;
  const base = `${botaoCheio} w-full cursor-pointer justify-center text-center font-[inherit] ${focoVisivel} disabled:cursor-not-allowed disabled:opacity-50`;
  return (
    <div className="grid gap-2 min-[26rem]:grid-cols-2">
      {envioAtivo && (
        <button className={base} type="submit" form={ID_FORM_PEDIDO} disabled={vazio || !liberado || estado === "enviando"}>
          {estado === "enviando" ? t.enviando : t.enviar}
        </button>
      )}
      {link ? (
        <a className={`${base} ${compacto ? "max-md:hidden" : ""}`} href={link} target="_blank" rel="noopener">
          {t.whatsappBotao}
          <AvisoNovaAba />
        </a>
      ) : (
        <button type="button" className={`${base} ${compacto ? "max-md:hidden" : ""}`} disabled>
          {t.whatsappBotao}
        </button>
      )}
      {linkEmail && (
        <a className={`${base} ${compacto ? "max-md:hidden" : ""}`} href={linkEmail}>
          {t.emailBotao}
        </a>
      )}
    </div>
  );
}
