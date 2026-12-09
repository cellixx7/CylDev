import { describe, expect, it } from "vitest";
import { LIMITE_MAILTO, linkEmailContato, mailtoLink, mensagemComOrigem, origemComIdioma, whatsappLink } from "./whatsapp";

const corpo = (link: string) => decodeURIComponent(link.split("&body=")[1] ?? "");

describe("mailtoLink", () => {
  it("usa a primeira versão que cabe", () => {
    expect(corpo(mailtoLink("a@b.com", "Oi", ["curto", "menor"]))).toBe("curto");
    expect(corpo(mailtoLink("a@b.com", "Oi", ["x".repeat(5000), "menor"]))).toBe("menor");
    expect(mailtoLink("a@b.com", "Oi", [""])).toBe("mailto:a@b.com?subject=Oi");
  });

  it("se nenhuma cabe, corta no limite, sem partir emoji, e avisa", () => {
    const link = mailtoLink("a@b.com", "Oi", ["😀ç".repeat(1000)]);
    expect(link.length).toBeLessThanOrEqual(LIMITE_MAILTO);
    expect(link.length).toBeGreaterThan(LIMITE_MAILTO - 30);
    expect(corpo(link)).toMatch(/^(😀ç)+😀?… \(texto cortado/u);
  });

  it("o contato simples leva o que a pessoa escreveu", () => {
    expect(corpo(linkEmailContato("negocios", "Quero um site"))).toBe("Quero um site");
  });
});

describe("whatsappLink", () => {
  it("monta o link com a mensagem codificada", () => {
    expect(whatsappLink("5561996291118", "Oi")).toBe("https://wa.me/5561996291118?text=Oi");
  });

  it("codifica acentos", () => {
    const link = whatsappLink("5561996291118", "Orçamento de região");
    expect(link).toBe("https://wa.me/5561996291118?text=Or%C3%A7amento%20de%20regi%C3%A3o");
    expect(decodeURIComponent(link.split("text=")[1])).toBe("Orçamento de região");
  });

  it("codifica aspas, & e quebra de linha", () => {
    const msg = 'Pacote "Painel" & extras\nsegunda linha';
    const link = whatsappLink("5561996291118", msg);
    expect(link).toContain("%22Painel%22");
    expect(link).toContain("%26");
    expect(link).toContain("%0A");
    expect(decodeURIComponent(link.split("text=")[1])).toBe(msg);
  });

  it("limpa o número e omite texto vazio", () => {
    expect(whatsappLink("+55 (61) 99629-1118", "  ")).toBe("https://wa.me/5561996291118");
  });

  it("metade de um emoji não derruba o link", () => {
    expect(decodeURIComponent(whatsappLink("5561996291118", "oi \uD83D fim 😀"))).toContain("oi \uFFFD fim 😀");
  });

  it("recusa número vazio", () => {
    expect(() => whatsappLink("abc", "Oi")).toThrow();
  });
});

describe("mensagemComOrigem", () => {
  it("escreve a origem na mensagem", () => {
    expect(mensagemComOrigem("negocios")).toBe("Oi, Marcelo! Vim pelo site (origem: negocios).");
  });

  it("acrescenta o complemento em nova linha", () => {
    expect(mensagemComOrigem("negocios-painel", "Quero um painel.")).toBe(
      "Oi, Marcelo! Vim pelo site (origem: negocios-painel).\nQuero um painel.",
    );
  });
});

describe("origemComIdioma", () => {
  it("em português fica só a origem; nos outros idiomas, o nome do idioma em português vai junto", () => {
    expect(origemComIdioma("negocios")).toBe("negocios");
    expect(origemComIdioma("negocios", "en")).toBe("negocios, idioma: inglês");
    expect(origemComIdioma("negocios", "zh")).toBe("negocios, idioma: chinês");
  });
});
