import { useRef, useState } from "react";
import { formulario as t } from "../../content/textos";
import { botao, focoVisivel } from "../estilos";
import type { Prova } from "../lib/emailjs";
import { resolverProva } from "../lib/prova";

type Estado = "parado" | "verificando" | "pronto" | "falhou";
type Erro = "" | "marque" | "venceu";

/** "Não sou um robô": ao marcar, o navegador busca um desafio no servidor e faz a conta sozinho. */
export function useCaptcha() {
  const [estado, setEstado] = useState<Estado>("parado");
  const [erro, setErro] = useState<Erro>("");
  const resolvida = useRef<Prova | null>(null);
  /** Muda a cada reinício: uma conta antiga que termine atrasada é ignorada. */
  const rodada = useRef(0);

  async function verificar() {
    const minha = ++rodada.current;
    resolvida.current = null;
    setErro("");
    setEstado("verificando");
    try {
      const r = await fetch("/api/desafio", { cache: "no-store" });
      if (!r.ok) throw new Error(String(r.status));
      const { token, bits } = (await r.json()) as { token: string; bits: number };
      const resposta = await resolverProva(token, bits);
      if (minha !== rodada.current) return;
      resolvida.current = { token, resposta };
      setEstado("pronto");
    } catch {
      if (minha === rodada.current) setEstado("falhou");
    }
  }

  function reiniciar() {
    rodada.current++;
    resolvida.current = null;
    setEstado("parado");
  }

  return {
    estado,
    erro,
    verificar: () => void verificar(),
    /** O token vale um envio: depois de enviar (ou tentar), a caixa volta desmarcada. */
    renovar: () => {
      setErro("");
      reiniciar();
    },
    /** O servidor recusou (em geral porque passaram os 10 minutos). */
    recusar: () => {
      reiniciar();
      setErro("venceu");
    },
    /** `null` quando a verificação ainda não terminou (e avisa se a caixa nem foi marcada). */
    prova: (): Prova | null => {
      if (!resolvida.current && estado === "parado") setErro("marque");
      return resolvida.current;
    },
  };
}

export function CampoCaptcha({ captcha }: { captcha: ReturnType<typeof useCaptcha> }) {
  const { estado, erro } = captcha;
  return (
    <div data-captcha>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-pequeno border border-texto-suave bg-superficie px-3 py-1">
        <label
          className="flex min-h-alvo cursor-pointer items-center gap-3 text-base font-semibold"
          // Sem tirar o foco do campo anterior: no carrinho, o rodapé reapareceria no meio do toque e o clique fecharia o painel.
          onMouseDown={(e) => e.preventDefault()}
        >
          <input
            type="checkbox"
            className={`size-5 cursor-pointer accent-destaque ${focoVisivel}`}
            checked={estado === "verificando" || estado === "pronto"}
            onChange={() => {
              if (estado === "parado" || estado === "falhou") captcha.verificar();
            }}
          />
          {t.captchaRotulo}
        </label>
        <span className="text-menor text-texto-suave" role="status">
          {estado === "verificando" ? t.captchaVerificando : estado === "pronto" ? t.captchaPronto : ""}
        </span>
      </div>
      {estado === "falhou" && (
        <p className="mt-2 mb-0 flex flex-wrap items-center gap-3 text-base" role="alert">
          {t.captchaFalhou}
          <button type="button" className={`${botao} cursor-pointer font-[inherit] ${focoVisivel}`} onClick={captcha.verificar}>
            {t.captchaTentar}
          </button>
        </p>
      )}
      {erro && (
        <p className="mt-2 mb-0 text-base text-destaque" role="alert">
          {erro === "marque" ? t.captchaMarque : t.captchaVenceu}
        </p>
      )}
    </div>
  );
}
