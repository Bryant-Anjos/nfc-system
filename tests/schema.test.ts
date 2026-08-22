import { describe, expect, it } from "vitest";
import { ageLabel } from "../src/lib/schema";

function isoYearsAgo(years: number, months = 0): string {
  const d = new Date();
  d.setFullYear(d.getFullYear() - years);
  d.setMonth(d.getMonth() - months);
  return d.toISOString().slice(0, 10);
}

describe("ageLabel", () => {
  it("retorna null para datas ausentes ou inválidas", () => {
    expect(ageLabel(null)).toBeNull();
    expect(ageLabel("")).toBeNull();
    expect(ageLabel("nao-e-data")).toBeNull();
  });

  it("formata anos", () => {
    expect(ageLabel(isoYearsAgo(4))).toMatch(/^4 anos/);
  });

  it("formata meses quando menor de 1 ano", () => {
    const label = ageLabel(isoYearsAgo(0, 6));
    expect(label).toContain("meses");
    expect(label).not.toContain("ano");
  });

  it("formata anos e meses", () => {
    const label = ageLabel(isoYearsAgo(1, 2));
    expect(label).toBe("1 ano e 2 meses");
  });

  it("retorna null para data futura", () => {
    const future = new Date();
    future.setFullYear(future.getFullYear() + 1);
    expect(ageLabel(future.toISOString().slice(0, 10))).toBeNull();
  });
});
