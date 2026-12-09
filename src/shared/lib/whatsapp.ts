import { site } from "../../content/site";
import { dadosDoIdioma, idiomaOriginal, type CodigoIdioma } from "../i18n/idiomas";
import { idiomaAtual } from "../i18n/rota";

/** Monta o link wa.me com a mensagem codificada. O número fica só com dígitos. */
export function whatsappLink(numero: string, mensagem: string): string {
  const digitos = numero.replace(/\D/g, "");
  if (!digitos) throw new Error("Número de WhatsApp vazio.");
  const texto = mensagem.trim();
  return texto
    ? `https://wa.me/${digitos}?text=${encodeURIComponent(texto)}`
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

/** Link mailto do contato simples, com a origem no assunto. */
export function linkEmailContato(origem: string): string {
  return `mailto:${site.email}?subject=${encodeURIComponent(`Contato pelo site (origem: ${origemComIdioma(origem)})`)}`;
}
