import { NextResponse, type NextRequest } from "next/server";
import { getTagByPrivateToken, updateTagById } from "@/lib/db";
import { manageUpdateSchema } from "@/lib/schema";

type Ctx = { params: Promise<{ token: string }> };

export async function GET(_req: NextRequest, ctx: Ctx) {
  const { token } = await ctx.params;
  const tag = getTagByPrivateToken(token);
  if (!tag) {
    return NextResponse.json({ error: "Não encontrado" }, { status: 404 });
  }
  return NextResponse.json({ tag });
}

export async function PATCH(req: NextRequest, ctx: Ctx) {
  const { token } = await ctx.params;
  const tag = getTagByPrivateToken(token);
  if (!tag) {
    return NextResponse.json({ error: "Não encontrado" }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }

  const parsed = manageUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message ?? "Dados inválidos",
        issues: parsed.error.issues.map((i) => ({
          path: i.path.join("."),
          message: i.message,
        })),
      },
      { status: 400 },
    );
  }
  const data = parsed.data;

  const nextMode =
    data.mode !== undefined ? data.mode : tag.mode;
  const nextRedirect =
    data.redirect_url !== undefined ? data.redirect_url : tag.redirect_url;

  if (nextMode === "redirect") {
    if (!nextRedirect) {
      return NextResponse.json(
        { error: "Informe a URL de destino do redirecionamento." },
        { status: 400 },
      );
    }
    try {
      const dest = new URL(nextRedirect);
      if (!/^https?:$/.test(dest.protocol)) {
        throw new Error("protocol");
      }
      const reqHost = req.headers.get("host");
      if (reqHost && dest.host === reqHost) {
        return NextResponse.json(
          {
            error:
              "A URL de destino não pode ser a própria PetTag (isso criaria um loop).",
          },
          { status: 400 },
        );
      }
    } catch {
      return NextResponse.json(
        {
          error:
            "Informe uma URL válida completa, começando com https:// (ex.: https://instagram.com/seupet).",
        },
        { status: 400 },
      );
    }
  }

  updateTagById(tag.id, data);

  const updated = getTagByPrivateToken(token);
  return NextResponse.json({ ok: true, tag: updated });
}
