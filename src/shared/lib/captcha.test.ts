import { describe, expect, it } from "vitest";
import { novoDesafio, respostaCerta } from "./captcha";

describe("captcha local", () => {
  it("sorteia parcelas de 1 a 9", () => {
    expect(novoDesafio(() => 0)).toEqual({ a: 1, b: 1 });
    expect(novoDesafio(() => 0.999999)).toEqual({ a: 9, b: 9 });
  });

  it("aceita só a soma certa", () => {
    const d = { a: 7, b: 5 };
    expect(respostaCerta(d, "12")).toBe(true);
    expect(respostaCerta(d, " 12 ")).toBe(true);
    for (const errada of ["", "11", "75", "12a", "012", "doze", "1 2"]) expect(respostaCerta(d, errada)).toBe(false);
  });

  it("aceita algarismos de outros teclados", () => {
    for (const doze of ["١٢", "۱۲", "१२", "১২", "１２"]) expect(respostaCerta({ a: 7, b: 5 }, doze)).toBe(true);
  });
});
