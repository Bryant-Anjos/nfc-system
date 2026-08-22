import { NextResponse, type NextRequest } from "next/server";
import { isAuthenticated } from "@/lib/auth";
import { createTag, listTags } from "@/lib/db";
import { publicUrl, privateUrl } from "@/lib/urls";

export async function GET() {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }
  return NextResponse.json({
    tags: listTags().map((tag) => ({
      ...tag,
      public_url: publicUrl(tag.public_token),
    })),
  });
}

export async function POST(req: NextRequest) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  const created = createTag();

  return NextResponse.json(
    {
      id: created.id,
      label: created.label,
      public_url: publicUrl(created.publicToken),
      private_url: privateUrl(created.privateToken),
      origin: req.nextUrl.origin,
    },
    { status: 201 },
  );
}
