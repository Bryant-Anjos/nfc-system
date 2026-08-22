import { beforeAll, describe, expect, it } from "vitest";
import { hashToken } from "../src/lib/tokens";

let db: typeof import("../src/lib/db");

beforeAll(async () => {
  process.env.PETTAG_DB_PATH = ":memory:";
  db = await import("../src/lib/db");
});

describe("db (sqlite)", () => {
  it("cria tag e encontra por token público", () => {
    const created = db.createTag();

    const byPublic = db.getTagByPublicToken(created.publicToken);
    expect(byPublic).not.toBeNull();
    expect(byPublic!.label).toBe(created.label);
    expect(byPublic!.active).toBe(true);
    expect(byPublic!.mode).toBe("profile");

    expect(db.getTagByPublicToken("nao-existe")).toBeNull();
  });

  it("encontra por token privado bruto, não pelo hash", () => {
    const created = db.createTag();

    const byPrivate = db.getTagByPrivateToken(created.privateToken);
    expect(byPrivate).not.toBeNull();
    expect(byPrivate!.id).toBe(created.id);

    expect(db.getTagByPrivateToken(hashToken(created.privateToken))).toBeNull();
  });

  it("atualiza campos e mapeia string vazia para null", () => {
    const created = db.createTag();

    db.updateTagById(created.id, {
      pet_name: "Bob",
      species: "Cachorro",
      sex: "",
      is_lost: true,
    });

    const tag = db.getTagById(created.id);
    expect(tag!.pet_name).toBe("Bob");
    expect(tag!.species).toBe("Cachorro");
    expect(tag!.sex).toBeNull();
    expect(tag!.is_lost).toBe(true);

    db.updateTagById(created.id, { pet_name: null });
    expect(db.getTagById(created.id)!.pet_name).toBeNull();
  });

  it("não aplica patch vazio", () => {
    const created = db.createTag();
    db.updateTagById(created.id, {});
    expect(db.getTagById(created.id)).not.toBeNull();
  });

  it("regenera link privado e invalida o antigo", () => {
    const created = db.createTag();
    const oldToken = created.privateToken;

    const newToken = db.regeneratePrivateToken(created.id);
    expect(newToken).not.toBe(oldToken);
    expect(newToken).toHaveLength(48);

    expect(db.getTagByPrivateToken(oldToken)).toBeNull();
    expect(db.getTagByPrivateToken(newToken)?.id).toBe(created.id);
  });

  it("ativa/desativa a tag", () => {
    const created = db.createTag();
    db.setTagActive(created.id, false);
    expect(db.getTagById(created.id)!.active).toBe(false);
    db.setTagActive(created.id, true);
    expect(db.getTagById(created.id)!.active).toBe(true);
  });

  it("lista inventário sem expor segredos", () => {
    db.createTag();
    const rows = db.listTags();
    expect(rows.length).toBeGreaterThan(0);

    for (const row of rows) {
      expect(row).toHaveProperty("public_token");
      expect(JSON.stringify(row)).not.toContain("private_token_hash");
    }
  });
});
