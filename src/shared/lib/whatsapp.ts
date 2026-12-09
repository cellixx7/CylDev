import { site } from "../../content/site";
import { dadosDoIdioma, idiomaOriginal, type CodigoIdioma } from "../i18n/idiomas";
import { idiomaAtual } from "../i18n/rota";

/** Como encodeURIComponent, mas sem lançar erro com metade de um emoji (texto cortado no meio ou colado com defeito). */
export function codificar(texto: string): string {
  return encodeURIComponent(texto.replace(/\p{Surrogate}/gu, "\uFFFD"));
}

/** Monta o link wa.me com a mensagem codificada. O número fica só com dígitos. */
export function whatsappLink(numero: string, mensagem: string): string {
  const digitos = numero.replace(/\D/g, "");
  if (!digitos) throw new Error("Número de WhatsApp vazio.");
  const texto = mensagem.trim();
  return texto
    ? `https://wa.me/${digitos}?text=${codificar(texto)}`
    : `https://wa.me/${digitos}`;
}

/**
 * Origem do contato e, fora do português, o idioma da página em que a pessoa estava ("negocios-carrinho, idioma: inglês").
 * Todo caminho que chega ao Marcelo (WhatsApp, EmailJS e mailto) passa por aqui.
 */
export function origemComIdioma(origem: string, idioma: CodigoIdioma = idiomaAtual): string {
  return idioma === idiomaOriginal ? origem : `${origem}, idioma: ${dadosDoIdioma(idioma).nomePt}`;
}

/** Mensagem padrão com a origem escrita, para o Marcelo saber de onde veio o contato. */
export function mensagemComOrigem(origem: string, complemento?: string): string {
  const base = `Oi, Marcelo! Vim pelo site (origem: ${origemComIdioma(origem)}).`;
  return complemento ? `${base}\n${complemento}` : base;
}

export function linkContato(origem: string, complemento?: string): string {
  return whatsappLink(site.whatsapp, mensagemComOrigem(origem, complemento));
}

/** Link mailto do contato simples, com a origem no assunto e, se houver, o que a pessoa escreveu. */
export function linkEmailContato(origem: string, mensagem = ""): string {
  return mailtoLink(site.email, `Contato pelo site (origem: ${origemComIdioma(origem)})`, [mensagem]);
}

/**
 * Tamanho máximo de um link mailto. No Windows o navegador não abre endereços de outro programa com mais de ~2.000 caracteres:
 * o clique não faz nada, sem aviso.
 */
export const LIMITE_MAILTO = 2000;

const CORTADO = "… (texto cortado: não coube no e-mail)";

/** Link mailto com a primeira versão do corpo que couber em LIMITE_MAILTO. Se nenhuma couber, a última vai cortada, com aviso. */
export function mailtoLink(email: string, assunto: string, corpos: string[]): string {
  const base = `mailto:${email}?subject=${codificar(assunto)}`;
  const montar = (corpo: string) => (corpo ? `${base}&body=${codificar(corpo)}` : base);
  const cabe = (corpo: string) => montar(corpo).length <= LIMITE_MAILTO;
  const inteiro = corpos.find(cabe);
  if (inteiro !== undefined) return montar(inteiro);
  // Por caractere inteiro (um emoji ocupa duas posições), na maior quantidade que couber.
  const letras = [...(corpos.at(-1) ?? "")];
  let menor = 0;
  let maior = letras.length;
  while (menor < maior) {
    const meio = Math.ceil((menor + maior) / 2);
    if (cabe(letras.slice(0, meio).join("") + CORTADO)) menor = meio;
    else maior = meio - 1;
  }
  return montar(letras.slice(0, menor).join("") + CORTADO);
}
