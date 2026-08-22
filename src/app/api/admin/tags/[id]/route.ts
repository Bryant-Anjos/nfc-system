import { NextResponse, type NextRequest } from "next/server";
import { isAuthenticated } from "@/lib/auth";
import { getTagById, regeneratePrivateToken, setTagActive } from "@/lib/db";
import { privateUrl } from "@/lib/urls";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: NextRequest, ctx: Ctx) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  const { id: rawId } = await ctx.params;
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0 || !getTagById(id)) {
    return NextResponse.json({ error: "Tag não encontrada" }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }

  const action = (body as { action?: unknown })?.action;

  switch (action) {
    case "regenerate-private": {
      const privateToken = regeneratePrivateToken(id);
      return NextResponse.json({
        ok: true,
        private_url: privateUrl(privateToken),
      });
    }
    case "deactivate":
      setTagActive(id, false);
      return NextResponse.json({ ok: true });
    case "activate":
      setTagActive(id, true);
      return NextResponse.json({ ok: true });
    default:
      return NextResponse.json({ error: "Ação inválida" }, { status: 400 });
  }
}
