import { createTag, getDb, updateTagById } from "../lib/db";
import { privateUrl, publicUrl } from "../lib/urls";

function fourYearsAgoIso(): string {
  const d = new Date();
  d.setFullYear(d.getFullYear() - 4);
  return d.toISOString().slice(0, 10);
}

function main() {
  getDb();

  const created = createTag();
  updateTagById(created.id, {
    pet_name: "Bob",
    species: "Cachorro",
    breed: "Labrador Retriever",
    sex: "macho",
    birth_date: fourYearsAgoIso(),
    description:
      "Muito dócil, adora crianças e outros cachorros. Estava passeando no parque quando desapareceu.",
    characteristics:
      "Mancha branca no peito\nColeira preta com plaquinha\nMuito sociável com pessoas",
    owner_name: "Maria Silva",
    owner_phone: "(17) 99999-9999",
    owner_whatsapp: "(17) 99999-9999",
    owner_email: "maria@example.com",
    owner_address: "São José do Rio Preto - SP",
  });

  console.log("──────────────────────────────────────────────");
  console.log("Tag demo criada!");
  console.log(`Label da tag:      ${created.label}`);
  console.log(`URL pública (NFC): ${publicUrl(created.publicToken)}`);
  console.log("");
  console.log("Grave esta URL pública no NFC e no QR Code.");
  console.log("");
  console.log("URL privada (dono):");
  console.log(`${privateUrl(created.privateToken)}`);
  console.log("");
  console.log("⚠️  Guarde o link privado — ele NÃO será exibido novamente.");
  console.log("──────────────────────────────────────────────");
}

main();
