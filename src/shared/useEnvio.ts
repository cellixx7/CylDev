import { useEffect, useRef, useState } from "react";
import { rota } from "./i18n/rota";
import { avisarAoSair, EnvioIncerto, enviarContato, type DadosContato } from "./lib/emailjs";

/** "incerto": não houve resposta, então o envio pode ter chegado ou não. */
export type EstadoEnvio = "pronto" | "enviando" | "falhou" | "incerto";

/**
 * Envio do formulário de contato e do carrinho: um de cada vez, com aviso ao sair no meio e ida para /obrigado/ no fim.
 * A trava é um ref, e não o estado: dois envios no mesmo instante chegam antes de a tela desabilitar o botão.
 */
export function useEnvio() {
  const [estado, setEstado] = useState<EstadoEnvio>("pronto");
  const ocupado = useRef(false);
  const concluido = useRef(false);
  const duvida = useRef(false);

  // "Voltar" depois do sucesso pode trazer a página guardada na memória, ainda em "Enviando…" e com o pedido já enviado.
  useEffect(() => {
    const aoVoltar = (e: PageTransitionEvent) => {
      if (e.persisted && concluido.current) window.location.reload();
    };
    window.addEventListener("pageshow", aoVoltar);
    return () => window.removeEventListener("pageshow", aoVoltar);
  }, []);

  async function enviar(dados: DadosContato, aoConcluir?: () => void) {
    if (ocupado.current) return;
    ocupado.current = true;
    setEstado("enviando");
    const pararDeAvisar = avisarAoSair();
    try {
      await enviarContato({ ...dados, reenvio: duvida.current });
    } catch (e) {
      const incerto = e instanceof EnvioIncerto;
      if (incerto) duvida.current = true;
      ocupado.current = false;
      setEstado(incerto ? "incerto" : "falhou");
      return;
    } finally {
      pararDeAvisar();
    }
    concluido.current = true;
    aoConcluir?.();
    window.location.assign(rota("/obrigado/"));
  }

  return { estado, enviar };
}

/**
 * Campo obrigatório só com espaços passa no `required` do navegador. Esvazia esses campos e deixa o próprio navegador
 * apontar o que falta, no idioma dele. Devolve `true` quando está tudo preenchido.
 */
export function conferirObrigatorios(form: HTMLFormElement, nomes: string[]): boolean {
  for (const nome of nomes) {
    const campo = form.elements.namedItem(nome);
    if ((campo instanceof HTMLInputElement || campo instanceof HTMLTextAreaElement) && campo.required && campo.value.trim() === "") campo.value = "";
  }
  return form.reportValidity();
}

/** Ref do aviso de falha: ao aparecer, ele vem para a parte visível da tela. Função fixa, para rodar uma vez só. */
export const trazerParaATela = (el: HTMLElement | null) => el?.scrollIntoView({ block: "nearest" });
