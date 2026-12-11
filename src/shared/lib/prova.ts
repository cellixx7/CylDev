// A parte do navegador na prova de trabalho (a conferência está em netlify/lib/desafio.ts).
// Usa o SHA-256 do próprio navegador, em lotes, para a página não travar enquanto calcula.

const LOTE = 256;

function zerosNoComeco(hash: Uint8Array): number {
  let zeros = 0;
  for (const byte of hash) {
    if (byte !== 0) return zeros + Math.clz32(byte) - 24;
    zeros += 8;
  }
  return zeros;
}

/** Acha o primeiro número que faz o SHA-256 de "token.número" começar com `bits` zeros. */
export async function resolverProva(token: string, bits: number): Promise<number> {
  const texto = new TextEncoder();
  for (let inicio = 0; ; inicio += LOTE) {
    const hashes = await Promise.all(Array.from({ length: LOTE }, (_, i) => crypto.subtle.digest("SHA-256", texto.encode(`${token}.${inicio + i}`))));
    const achou = hashes.findIndex((h) => zerosNoComeco(new Uint8Array(h)) >= bits);
    if (achou >= 0) return inicio + achou;
  }
}
