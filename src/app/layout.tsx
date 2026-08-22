import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "PetTag — Identificação para pets",
    template: "%s | PetTag",
  },
  description:
    "Tags NFC e QR Code para identificação de pets. Quem encontrar o seu pet escaneia a tag e entra em contato com você.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body className="flex min-h-screen flex-col">{children}</body>
    </html>
  );
}
