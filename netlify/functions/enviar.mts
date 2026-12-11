// Confere o captcha e só então chama o EmailJS. Os ids e a chave privada ficam nas variáveis da Netlify
// (docs/emailjs-template.md), nunca no JavaScript do site.
import { conferirDesafio } from "../lib/desafio";

const ENDPOINT = "https://api.emailjs.com/api/v1.0/email/send";
const MAXIMO_CORPO = 60_000;

/** Só estes campos seguem para o template: a função não repassa o que mais vier. */
const CAMPOS = ["nome", "preferencia", "contato", "assunto", "mensagem", "origem", "pacote", "tamanho", "estimativa", "total", "observacoes", "aviso_valor", "aceite"];

const texto = (valor: unknown) => (typeof valor === "string" ? valor.slice(0, 10_000) : "");

function limpar(params: Record<string, unknown>) {
  const itens = Array.isArray(params.itens) ? params.itens.slice(0, 20) : [];
  return {
    ...Object.fromEntries(CAMPOS.map((c) => [c, texto(params[c])])),
    itens: itens.map((i) => {
      const item = (i ?? {}) as Record<string, unknown>;
      return { titulo: texto(item.titulo), valor: texto(item.valor), respostas: texto(item.respostas) };
    }),
  };
}

const responder = (status: number) => new Response(null, { status, headers: { "Cache-Control": "no-store" } });

export default async function enviar(pedido: Request): Promise<Response> {
  if (pedido.method !== "POST") return responder(405);
  const { CAPTCHA_SECRET, EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, EMAILJS_PUBLIC_KEY, EMAILJS_PRIVATE_KEY } = process.env;
  if (!CAPTCHA_SECRET || !EMAILJS_SERVICE_ID || !EMAILJS_TEMPLATE_ID || !EMAILJS_PUBLIC_KEY || !EMAILJS_PRIVATE_KEY) return responder(503);

  const bruto = await pedido.text();
  if (bruto.length > MAXIMO_CORPO) return responder(413);
  let corpo: { prova?: { token?: unknown; resposta?: unknown }; params?: Record<string, unknown> };
  try {
    corpo = JSON.parse(bruto);
  } catch {
    return responder(400);
  }
  const params = corpo?.params;
  if (!params || !texto(params.nome).trim() || !texto(params.contato).trim()) return responder(400);
  if (!conferirDesafio(corpo.prova?.token, corpo.prova?.resposta, CAPTCHA_SECRET)) return responder(403);

  const resposta = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      service_id: EMAILJS_SERVICE_ID,
      template_id: EMAILJS_TEMPLATE_ID,
      user_id: EMAILJS_PUBLIC_KEY,
      accessToken: EMAILJS_PRIVATE_KEY,
      template_params: limpar(params),
    }),
  }).catch(() => null);
  if (!resposta?.ok) {
    console.error("EmailJS recusou o envio:", resposta?.status ?? "sem resposta");
    return responder(502);
  }
  return responder(200);
}

export const config = {
  path: "/api/enviar",
  rateLimit: { windowLimit: 5, windowSize: 60, aggregateBy: ["ip", "domain"] },
};
