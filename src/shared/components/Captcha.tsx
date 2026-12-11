import { useState } from "react";
import { formulario as t } from "../../content/textos";
import { novoDesafio, respostaCerta } from "../lib/captcha";

/** Estado da conta. Resposta errada sorteia outra, para não dar para tentar uma por uma na mesma. */
export function useCaptcha() {
  const [desafio, setDesafio] = useState(() => novoDesafio());
  const [errou, setErrou] = useState(false);

  /** `true` libera o envio. Se errar, limpa o campo, foca nele e troca a conta. */
  function conferir(form: HTMLFormElement): boolean {
    const campo = form.elements.namedItem("captcha") as HTMLInputElement | null;
    if (campo && respostaCerta(desafio, campo.value)) {
      setErrou(false);
      return true;
    }
    if (campo) {
      campo.value = "";
      campo.focus();
    }
    setDesafio(novoDesafio());
    setErrou(true);
    return false;
  }

  return { desafio, errou, conferir, limparErro: () => setErrou(false) };
}

type Props = {
  captcha: ReturnType<typeof useCaptcha>;
  /** Classes do rótulo e do campo, iguais às dos outros campos do formulário. */
  classeRotulo: string;
  classeCampo: string;
  idErro: string;
};

export function CampoCaptcha({ captcha, classeRotulo, classeCampo, idErro }: Props) {
  const { a, b } = captcha.desafio;
  return (
    <label className={classeRotulo}>
      <span>{t.captcha(a, b)}</span>
      <input
        className={classeCampo}
        name="captcha"
        type="text"
        required
        inputMode="numeric"
        autoComplete="off"
        maxLength={4}
        aria-invalid={captcha.errou ? true : undefined}
        aria-describedby={captcha.errou ? idErro : undefined}
        onChange={captcha.limparErro}
      />
      {captcha.errou && (
        <span id={idErro} className="text-base font-normal text-destaque" role="alert">
          {t.captchaErrado}
        </span>
      )}
    </label>
  );
}
