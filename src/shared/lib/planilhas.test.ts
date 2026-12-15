import { describe, expect, it } from "vitest";
import { combo, planilhas } from "../../content/planilhas";
import { site } from "../../content/site";
import { brl } from "./formato";
import { linkPedido, totalAvulso } from "./planilhas";

const texto = (link: string) => decodeURIComponent(link.split("text=")[1]);

describe("planilhas à venda", () => {
  it("o combo custa menos que as três avulsas", () => {
    expect(totalAvulso()).toBe(57);
    expect(combo.preco).toBeLessThan(totalAvulso());
  });

  it("cada planilha tem prévias com texto alternativo", () => {
    for (const p of planilhas) {
      expect(p.previas.length).toBeGreaterThan(0);
      for (const prev of p.previas) expect(prev.alt.length).toBeGreaterThan(10);
    }
  });
});

describe("linkPedido", () => {
  it("usa o número do site e a origem", () => {
    const link = linkPedido(planilhas[0]);
    expect(link.startsWith(`https://wa.me/${site.whatsapp}?text=`)).toBe(true);
    expect(texto(link)).toContain("origem: planilhas prontas");
  });

  it("cita o nome e o preço da planilha", () => {
    const p = planilhas[1];
    expect(texto(linkPedido(p))).toContain(`"${p.nome}" por ${brl(p.preco)}`);
  });

  it("o pedido do combo lista as três e o preço do combo", () => {
    const t = texto(linkPedido());
    for (const p of planilhas) expect(t).toContain(p.nome);
    expect(t).toContain(brl(combo.preco));
  });
});
