import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ManageEditor from "@/components/manage/ManageEditor";
import { getTagByPrivateToken } from "@/lib/db";

export const metadata: Metadata = {
  title: "Configurar tag",
  robots: {
    index: false,
    follow: false,
    noarchive: true,
    googleBot: { index: false, follow: false, noarchive: true },
  },
};

export default async function ManagePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const tag = getTagByPrivateToken(token);
  if (!tag) notFound();

  return <ManageEditor initial={tag} />;
}
