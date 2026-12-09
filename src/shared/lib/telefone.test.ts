import { describe, expect, it } from "vitest";
import { validarTelefone } from "./telefone";

describe("validarTelefone", () => {
  it("aceita número formatado, com ou sem 55", () => {
    expect(validarTelefone("(61) 99629-1118")).toEqual({ valido: true, digitos: "5561996291118" });
    expect(validarTelefone("+55 61 99629-1118")).toEqual({ valido: true, digitos: "5561996291118" });
    expect(validarTelefone("61 3333-4444")).toEqual({ valido: true, digitos: "556133334444" });
    expect(validarTelefone("5561996291118")).toEqual({ valido: true, digitos: "5561996291118" });
  });

  it("DDD 55 de 10 dígitos não perde o prefixo", () => {
    expect(validarTelefone("5533334444")).toEqual({ valido: true, digitos: "555533334444" });
  });

  it("rejeita vazio, só sinais, poucos e muitos dígitos", () => {
    for (const t of ["", "   ", "()-+ ", "(61) 9999", "123456789", "61996291118999", "5561996291118999"]) {
      expect(validarTelefone(t).valido, t).toBe(false);
    }
  });

  it("rejeita DDD fora de 11 a 99", () => {
    expect(validarTelefone("(01) 99629-1118").valido).toBe(false);
    expect(validarTelefone("(10) 3333-4444").valido).toBe(false);
  });

  it("número de outro país, com + ou 00, vai como foi digitado, sem o 55", () => {
    expect(validarTelefone("+1 (212) 555-0123")).toEqual({ valido: true, digitos: "12125550123" });
    expect(validarTelefone("+34 612 345 678")).toEqual({ valido: true, digitos: "34612345678" });
    expect(validarTelefone("0044 7911 123456")).toEqual({ valido: true, digitos: "447911123456" });
    expect(validarTelefone("+86 138 0013 8000")).toEqual({ valido: true, digitos: "8613800138000" });
    for (const t of ["+1 212", "+0 212 555 0123", "+1234567890123456", "+55 61 9999", "+55 01 99629-1118"]) expect(validarTelefone(t).valido, t).toBe(false);
  });

  it("fora do português, o código do país é obrigatório", () => {
    for (const t of ["212 555 0123", "(61) 99629-1118", "1 212 555 0123"]) {
      const r = validarTelefone(t, true);
      expect(r.valido, t).toBe(false);
      if (!r.valido) expect(r.erro).toMatch(/código do país/);
    }
    expect(validarTelefone("+55 61 99629-1118", true)).toEqual({ valido: true, digitos: "5561996291118" });
    expect(validarTelefone("5561996291118", true)).toEqual({ valido: true, digitos: "5561996291118" });
    expect(validarTelefone("+33 6 12 34 56 78", true)).toEqual({ valido: true, digitos: "33612345678" });
  });

  it("marca invisível colada dos contatos não transforma número de fora em brasileiro", () => {
    expect(validarTelefone("\u202A+1 212 555 0123\u202C")).toEqual({ valido: true, digitos: "12125550123" });
    expect(validarTelefone("\u200E+55 61 99629-1118")).toEqual({ valido: true, digitos: "5561996291118" });
  });

  it("aceita os algarismos do teclado de cada idioma", () => {
    for (const n of ["+٩٧١ ٥٠ ١٢٣ ٤٥٦٧", "+۹۷۱ ۵۰ ۱۲۳ ۴۵۶۷", "+९७१ ५० १२३ ४५६७", "+৯৭১ ৫০ ১২৩ ৪৫৬৭", "＋９７１ ５０ １２３ ４５６７"]) {
      expect(validarTelefone(n, true), n).toEqual({ valido: true, digitos: "971501234567" });
    }
  });

  it("o (0) de um número de fora não entra", () => {
    expect(validarTelefone("+44 (0)7911 123456")).toEqual({ valido: true, digitos: "447911123456" });
  });

  it("recusa número brasileiro com dígito a mais ou de outro país sem o +", () => {
    for (const n of ["1 212 555 0123", "(61) 19629-1118", "(61) 9629-1118", "(61) 1333-4444"]) expect(validarTelefone(n).valido, n).toBe(false);
  });

  it("a mensagem de erro é legível", () => {
    const r = validarTelefone("12");
    expect(r.valido).toBe(false);
    if (!r.valido) expect(r.erro).toMatch(/DDD/);
  });
});
