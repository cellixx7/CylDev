import { useEffect, useMemo, useState } from "react";
import { idiomaAtual } from "../../../shared/i18n/rota";
import type { DadosContato } from "../../../shared/lib/emailjs";
import type { Respostas } from "../../../shared/lib/orcamento";
import * as daPagina from "../../../shared/lib/pedido";
import type { Pedido } from "../../../shared/lib/pedido";

type BibliotecaPedido = Pick<typeof daPagina, "montarPedido" | "linkWhatsappPedido" | "linkEmailPedido" | "dadosEmailPedido">;

const origem = "negocios-carrinho";

/** O pedido como chega ao Marcelo, por cada caminho. */
export type Envio = {
  linkWhatsapp: string | null;
  linkEmail: string | null;
  dadosEmail: (contato: { nome: string; whatsapp: string }) => DadosContato;
};

export function envioDoPedido(pedido: Pedido, lib: BibliotecaPedido = daPagina): Envio {
  return {
    linkWhatsapp: lib.linkWhatsappPedido(pedido, origem),
    linkEmail: lib.linkEmailPedido(pedido, origem),
    dadosEmail: (contato) => lib.dadosEmailPedido(pedido, contato, origem),
  };
}

/** O mesmo pedido (ids, respostas e observações) remontado com os textos de `lib`. O que a pessoa digitou não muda. */
export function envioRemontado(pedido: Pedido, respostas: Record<string, Respostas>, lib: BibliotecaPedido): Envio {
  return envioDoPedido(lib.montarPedido(pedido.itens.map((i) => i.id), respostas, pedido.observacoes), lib);
}

/**
 * O carrinho aparece no idioma da página, mas o pedido chega ao Marcelo em português. Fora do português, os textos originais
 * ficam num arquivo à parte, baixado só quando o carrinho tem algum serviço (não pesa na home). `null` enquanto ele não chega.
 * Se o arquivo falhar, o pedido sai com os textos da página: melhor chegar em outro idioma do que não chegar.
 */
export function useEnvioEmPortugues(pedido: Pedido, respostas: Record<string, Respostas>): Envio | null {
  const [lib, setLib] = useState<BibliotecaPedido | null>(idiomaAtual === "pt" ? daPagina : null);
  const vazio = pedido.itens.length === 0;
  useEffect(() => {
    if (lib || vazio) return;
    let ativo = true;
    const usar = (l: BibliotecaPedido) => {
      if (ativo) setLib(l);
    };
    import("../../../shared/lib/pedido?original").then(usar, () => usar(daPagina));
    // Arquivo que não chega nem falha: os botões de enviar não podem ficar esperando para sempre.
    const limite = window.setTimeout(() => usar(daPagina), 8000);
    return () => {
      ativo = false;
      window.clearTimeout(limite);
    };
  }, [lib, vazio]);
  return useMemo(() => {
    if (!lib) return null;
    return lib === daPagina ? envioDoPedido(pedido) : envioRemontado(pedido, respostas, lib);
  }, [lib, pedido, respostas]);
}
