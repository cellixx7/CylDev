import { criarDesafio } from "../lib/desafio";

export default async function desafio(): Promise<Response> {
  const segredo = process.env.CAPTCHA_SECRET;
  if (!segredo) return new Response("CAPTCHA_SECRET não configurado", { status: 503 });
  return Response.json(criarDesafio(segredo), { headers: { "Cache-Control": "no-store" } });
}

export const config = {
  path: "/api/desafio",
  rateLimit: { windowLimit: 20, windowSize: 60, aggregateBy: ["ip", "domain"] },
};
