// Captcha por prova de trabalho: o navegador precisa achar um número que faça o SHA-256 de "token.número" começar
// com `bits` zeros. Leva cerca de 1 segundo para quem envia um pedido e fica caro para quem quer enviar milhares.
// Encarece o robô, não o impede: por isso a função de envio também limita pedidos por IP.
import { createHash, createHmac, randomUUID, timingSafeEqual } from "node:crypto";

export const VALIDADE_MS = 10 * 60_000;
/** Cada bit a mais dobra o trabalho. Com 16, são em média 65 mil tentativas. */
export const BITS = 16;

export type Desafio = { token: string; bits: number };

function assinar(segredo: string, dados: string): string {
  return createHmac("sha256", segredo).update(dados).digest("base64url");
}

export function criarDesafio(segredo: string, agora = Date.now(), bits = BITS): Desafio {
  const dados = `${agora + VALIDADE_MS}.${bits}.${randomUUID()}`;
  return { token: `${dados}.${assinar(segredo, dados)}`, bits };
}

function zerosNoComeco(hash: Buffer): number {
  let zeros = 0;
  for (const byte of hash) {
    if (byte !== 0) return zeros + Math.clz32(byte) - 24;
    zeros += 8;
  }
  return zeros;
}

/**
 * Cada token vale um envio. A memória é de cada instância da função, então não é garantia;
 * o resto fica com a validade de 10 minutos e o limite de pedidos por IP.
 */
const usados = new Map<string, number>();

export function conferirDesafio(token: unknown, resposta: unknown, segredo: string, agora = Date.now()): boolean {
  if (typeof token !== "string" || !Number.isSafeInteger(resposta) || (resposta as number) < 0) return false;
  const [expiraTexto, bitsTexto, id, assinatura, sobra] = token.split(".");
  if (!assinatura || sobra !== undefined) return false;
  const esperada = Buffer.from(assinar(segredo, `${expiraTexto}.${bitsTexto}.${id}`));
  const recebida = Buffer.from(assinatura);
  if (esperada.length !== recebida.length || !timingSafeEqual(esperada, recebida)) return false;
  const expira = Number(expiraTexto);
  if (agora > expira) return false;
  if (zerosNoComeco(createHash("sha256").update(`${token}.${resposta}`).digest()) < Number(bitsTexto)) return false;
  for (const [outro, ate] of usados) if (agora > ate) usados.delete(outro);
  if (usados.has(id)) return false;
  usados.set(id, expira);
  return true;
}
