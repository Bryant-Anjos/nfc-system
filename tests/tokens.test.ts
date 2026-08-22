import { describe, expect, it } from "vitest";
import {
  PRIVATE_TOKEN_LENGTH,
  PUBLIC_TOKEN_LENGTH,
  generateToken,
  hashToken,
} from "../src/lib/tokens";

describe("generateToken", () => {
  it("gera token com o tamanho solicitado", () => {
    expect(generateToken(PUBLIC_TOKEN_LENGTH)).toHaveLength(20);
    expect(generateToken(PRIVATE_TOKEN_LENGTH)).toHaveLength(48);
  });

  it("usa apenas base62", () => {
    for (let i = 0; i < 50; i++) {
      expect(generateToken(32)).toMatch(/^[A-Za-z0-9]{32}$/);
    }
  });

  it("gera tokens únicos", () => {
    const tokens = new Set(Array.from({ length: 500 }, () => generateToken()));
    expect(tokens.size).toBe(500);
  });
});

describe("hashToken", () => {
  it("é determinístico (SHA-256 hex)", () => {
    const known =
      "46070d4bf934fb0d4b06d9e2c46e346944e322444900a435d7d9a95e6d7435f5";
    expect(hashToken("teste")).toBe(known);
    expect(hashToken("teste")).toBe(hashToken("teste"));
  });

  it("tem 64 caracteres e diferencia entradas", () => {
    expect(hashToken("a")).toHaveLength(64);
    expect(hashToken("a")).not.toBe(hashToken("b"));
  });
});
