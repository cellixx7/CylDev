// Captcha local: uma conta de somar, sem serviço de fora. Barra robô que preenche formulário no automático;
// não barra quem chama a API do EmailJS direto, porque os ids são públicos (docs/decisoes/emailjs-e-privacidade.md).

export type Desafio = { a: number; b: number };

/** Parcelas de 1 a 9, para dar para fazer de cabeça. `sorteio` devolve um número em [0, 1). */
export function novoDesafio(sorteio: () => number = Math.random): Desafio {
  const parcela = () => 1 + Math.floor(sorteio() * 9);
  return { a: parcela(), b: parcela() };
}

/** Zeros dos algarismos que outros teclados digitam: árabe, persa/urdu, hindi, bengali e largura cheia. */
const ZEROS = [0x0660, 0x06f0, 0x0966, 0x09e6, 0xff10];

function comAlgarismosComuns(texto: string): string {
  return texto.replace(/\p{Nd}/gu, (d) => {
    const codigo = d.codePointAt(0)!;
    const zero = ZEROS.find((z) => codigo >= z && codigo <= z + 9);
    return zero === undefined ? d : String(codigo - zero);
  });
}

export function respostaCerta({ a, b }: Desafio, texto: string): boolean {
  const limpo = comAlgarismosComuns(texto).trim();
  return /^\d{1,2}$/.test(limpo) && Number(limpo) === a + b;
}
