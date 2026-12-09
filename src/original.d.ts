// Importar com "?original" traz o módulo (e tudo o que ele importa de src/) com os textos em português, mesmo no build de
// outro idioma. Serve para o que chega ao Marcelo. Ver scripts/vite-idiomas.ts.
declare module "*/pedido?original" {
  const modulo: typeof import("./shared/lib/pedido");
  export = modulo;
}
declare module "*/mensagens?original" {
  const modulo: typeof import("./shared/lib/mensagens");
  export = modulo;
}
