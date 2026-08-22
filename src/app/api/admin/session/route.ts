import { NextResponse, type NextRequest } from "next/server";
import {
  checkPassword,
  clearSessionCookie,
  setSessionCookie,
} from "@/lib/auth";

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }

  const password = (body as { password?: unknown })?.password;
  if (!checkPassword(password)) {
    return NextResponse.json(
      { error: "Senha incorreta." },
      { status: 401 },
    );
  }

  await setSessionCookie();
  return NextResponse.json({ ok: true });
}

export async function DELETE() {
  await clearSessionCookie();
  return NextResponse.json({ ok: true });
}
