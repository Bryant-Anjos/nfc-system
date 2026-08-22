import { z } from "zod";

export type TagMode = "profile" | "redirect";

export interface TagRecord {
  id: number;
  label: string;
  active: boolean;
  mode: TagMode;
  redirect_url: string | null;
  is_lost: boolean;
  pet_name: string | null;
  species: string | null;
  breed: string | null;
  sex: "macho" | "femea" | null;
  birth_date: string | null;
  photo_url: string | null;
  description: string | null;
  characteristics: string | null;
  owner_name: string | null;
  owner_phone: string | null;
  owner_whatsapp: string | null;
  owner_email: string | null;
  owner_address: string | null;
  created_at: string;
  updated_at: string;
  public_token?: string;
}

const optionalText = (max = 500) =>
  z
    .string()
    .max(max)
    .transform((v) => v.trim())
    .transform((v) => (v.length === 0 ? null : v))
    .nullable()
    .optional();

export const manageUpdateSchema = z
  .object({
    mode: z.enum(["profile", "redirect"]).optional(),
    redirect_url: optionalText(2000),
    is_lost: z.boolean().optional(),
    pet_name: optionalText(80),
    species: optionalText(40),
    breed: optionalText(80),
    sex: z.enum(["macho", "femea", ""]).optional(),
    birth_date: optionalText(10),
    photo_url: optionalText(1_500_000),
    description: optionalText(2000),
    characteristics: optionalText(4000),
    owner_name: optionalText(120),
    owner_phone: optionalText(40),
    owner_whatsapp: optionalText(40),
    owner_email: optionalText(120),
    owner_address: optionalText(300),
  })
  .refine(
    (data) =>
      data.mode !== "redirect" ||
      (typeof data.redirect_url === "string" &&
        /^https?:\/\/\S+\.\S+/.test(data.redirect_url)),
    {
      message:
        "Informe uma URL válida (começando com http:// ou https://) para o modo redirecionamento.",
      path: ["redirect_url"],
    },
  );

export type ManageUpdate = z.infer<typeof manageUpdateSchema>;

export function ageLabel(birthDate: string | null): string | null {
  if (!birthDate) return null;
  const birth = new Date(`${birthDate}T00:00:00`);
  if (Number.isNaN(birth.getTime())) return null;

  const now = new Date();
  let years = now.getFullYear() - birth.getFullYear();
  let months = now.getMonth() - birth.getMonth();
  if (now.getDate() < birth.getDate()) months--;
  if (months < 0) {
    years--;
    months += 12;
  }

  if (years <= 0 && months <= 0) return null;
  if (years <= 0) return `${months} ${months === 1 ? "mês" : "meses"}`;
  if (months === 0) return `${years} ${years === 1 ? "ano" : "anos"}`;
  return `${years} ${years === 1 ? "ano" : "anos"} e ${months} ${
    months === 1 ? "mês" : "meses"
  }`;
}

export function whatsappLink(raw: string | null): string | null {
  if (!raw) return null;
  const digits = raw.replace(/\D/g, "");
  if (digits.length < 10 || digits.length > 13) return null;
  return `https://wa.me/${digits}`;
}

export function characteristicsList(raw: string | null): string[] {
  if (!raw) return [];
  return raw
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 20);
}
