import type { Preco } from "../../content/servicos";
import { brl } from "./formato";

/** Preço do serviço em texto: "R$ 450", "a partir de R$ 450", "sob consulta". */
export function textoPreco(preco: Preco, formatar: (v: number) => string = brl): string {
  switch (preco.tipo) {
    case "fixo":
      return formatar(preco.valor);
    case "aPartirDe":
      return `a partir de ${formatar(preco.valor)}`;
    case "sobConsulta":
      return "sob consulta";
  }
}
