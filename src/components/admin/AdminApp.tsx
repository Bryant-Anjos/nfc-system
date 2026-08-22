"use client";

import { useCallback, useEffect, useState } from "react";
import CopyButton from "@/components/CopyButton";
import PawLogo from "@/components/PawLogo";

interface AdminTag {
  id: number;
  label: string;
  active: boolean;
  mode: "profile" | "redirect";
  is_lost: boolean;
  pet_name: string | null;
  public_url: string;
  created_at: string;
  updated_at: string;
}

interface CreatedSecret {
  label: string;
  public_url: string;
  private_url: string;
}

function formatDate(iso: string): string {
  const d = new Date(iso.includes("T") ? iso : `${iso.replace(" ", "T")}Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export default function AdminApp() {
  const [loading, setLoading] = useState(true);
  const [authed, setAuthed] = useState(false);
  const [tags, setTags] = useState<AdminTag[]>([]);
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);
  const [creating, setCreating] = useState(false);
  const [secret, setSecret] = useState<CreatedSecret | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/tags");
    if (res.status === 401) {
      setAuthed(false);
      setTags([]);
      return;
    }
    const json = await res.json();
    setTags(json.tags ?? []);
    setAuthed(true);
  }, []);

  useEffect(() => {
    load().finally(() => setLoading(false));
  }, [load]);

  async function login(e: React.FormEvent) {
    e.preventDefault();
    setLoginError(null);
    setLoggingIn(true);
    try {
      const res = await fetch("/api/admin/session", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        setLoginError(json.error || "Não foi possível entrar.");
        return;
      }
      setPassword("");
      await load();
    } finally {
      setLoggingIn(false);
    }
  }

  async function logout() {
    await fetch("/api/admin/session", { method: "DELETE" });
    setAuthed(false);
    setTags([]);
    setSecret(null);
  }

  async function createTag() {
    setCreating(true);
    try {
      const res = await fetch("/api/admin/tags", { method: "POST" });
      if (res.ok) {
        const json = await res.json();
        setSecret({
          label: json.label,
          public_url: json.public_url,
          private_url: json.private_url,
        });
        await load();
      }
    } finally {
      setCreating(false);
    }
  }

  async function patchTag(id: number, action: string) {
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/tags/${id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action }),
      });
      if (!res.ok) return;
      const json = await res.json().catch(() => ({}));
      if (json.private_url) {
        const tag = tags.find((t) => t.id === id);
        setSecret({
          label: tag?.label ?? `#${id}`,
          public_url: tag?.public_url ?? "",
          private_url: json.private_url,
        });
      }
      await load();
    } finally {
      setBusyId(null);
    }
  }

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center text-stone-400">
        Carregando...
      </div>
    );
  }

  if (!authed) {
    return (
      <div className="flex flex-1 items-center justify-center px-6 py-16">
        <form onSubmit={login} className="card w-full max-w-sm p-8">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-coral-50 text-coral-500">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
              <rect x="4" y="11" width="16" height="10" rx="2.5" />
              <path d="M8 11V7a4 4 0 0 1 8 0v4" />
            </svg>
          </div>
          <h1 className="mt-5 text-center text-xl font-bold text-stone-900">
            PetTag — Administração
          </h1>
          <p className="mt-1 text-center text-sm text-stone-500">
            Área interna do operador. Acesso restrito.
          </p>
          <div className="mt-6">
            <label className="label" htmlFor="admin_password">Senha</label>
            <input
              id="admin_password"
              type="password"
              className="input"
              autoFocus
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          {loginError && (
            <p className="mt-3 text-sm font-medium text-red-600">{loginError}</p>
          )}
          <button type="submit" disabled={loggingIn || !password} className="btn-primary mt-5 w-full py-3">
            {loggingIn ? "Entrando..." : "Entrar"}
          </button>
        </form>
      </div>
    );
  }

  return (
    <>
      <header className="border-b border-stone-200/80 bg-white">
        <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between px-5 sm:px-6">
          <div className="flex items-center gap-2 text-coral-500">
            <PawLogo className="h-7 w-7" />
            <span className="text-lg font-bold tracking-tight text-stone-900">
              PetTag
              <span className="ml-2 rounded-md bg-stone-100 px-2 py-0.5 align-middle text-xs font-semibold text-stone-500">
                ADMIN
              </span>
            </span>
          </div>
          <button type="button" onClick={logout} className="btn-secondary">
            Sair
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-5 py-8 sm:px-6">
        {secret && (
          <div className="mb-8 rounded-2xl border-2 border-coral-300 bg-coral-50/70 p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-bold text-coral-700">
                  Tag {secret.label} criada! Guarde o link privado agora.
                </h2>
                <p className="mt-1 text-sm text-stone-600">
                  Por segurança, o link privado é exibido{" "}
                  <strong>apenas uma vez</strong>. Entregue-o ao comprador da tag
                  física.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSecret(null)}
                className="shrink-0 rounded-lg p-1.5 text-stone-400 hover:bg-white hover:text-stone-600"
                aria-label="Fechar"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="h-5 w-5">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="mt-4 space-y-3">
              {secret.public_url && (
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <span className="w-24 shrink-0 text-xs font-semibold uppercase text-stone-400">
                    Pública
                  </span>
                  <code className="min-w-0 flex-1 break-all rounded-lg bg-white px-3 py-2 font-mono text-[13px] ring-1 ring-stone-200">
                    {secret.public_url}
                  </code>
                  <CopyButton value={secret.public_url} className="shrink-0 justify-center" />
                </div>
              )}
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <span className="w-24 shrink-0 text-xs font-semibold uppercase text-coral-500">
                  Privada
                </span>
                <code className="min-w-0 flex-1 break-all rounded-lg bg-white px-3 py-2 font-mono text-[13px] ring-2 ring-coral-300">
                  {secret.private_url}
                </code>
                <CopyButton value={secret.private_url} className="!bg-coral-500 !text-white shrink-0 justify-center hover:!bg-coral-600" />
              </div>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-stone-900">Tags</h1>
          <button type="button" onClick={createTag} disabled={creating} className="btn-primary">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" className="h-4 w-4">
              <path d="M12 5v14M5 12h14" />
            </svg>
            {creating ? "Criando..." : "+ Criar nova tag"}
          </button>
        </div>

        <div className="mt-6 space-y-4">
          {tags.length === 0 && (
            <div className="card p-10 text-center text-stone-500">
              Nenhuma tag ainda. Crie a primeira para programar um NFC.
            </div>
          )}

          {tags.map((tag) => (
            <div key={tag.id} className="card p-5 sm:p-6">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <span className="font-mono text-lg font-bold tracking-wide text-stone-900">
                  {tag.label}
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                    tag.active
                      ? "bg-green-50 text-green-700"
                      : "bg-stone-100 text-stone-500"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      tag.active ? "bg-green-500" : "bg-stone-400"
                    }`}
                  />
                  {tag.active ? "Ativa" : "Inativa"}
                </span>
                <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-600">
                  {tag.mode === "redirect" ? "Redirecionar" : "Perfil do pet"}
                </span>
                {tag.is_lost && (
                  <span className="rounded-full bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-600">
                    PERDIDO
                  </span>
                )}
                <span className="text-xs text-stone-400">
                  criada em {formatDate(tag.created_at)}
                </span>
              </div>

              {tag.pet_name && (
                <p className="mt-1 text-sm text-stone-500">
                  Pet: <span className="font-medium text-stone-700">{tag.pet_name}</span>
                </p>
              )}

              <div className="mt-4 grid gap-3 lg:grid-cols-2">
                <div className="rounded-xl bg-stone-50 p-3.5 ring-1 ring-inset ring-stone-200">
                  <p className="text-xs font-semibold uppercase text-stone-400">
                    Página pública
                  </p>
                  <code className="mt-1 block truncate font-mono text-[13px] text-stone-700">
                    {tag.public_url}
                  </code>
                  <div className="mt-2.5 flex gap-2">
                    <a href={tag.public_url} target="_blank" rel="noopener noreferrer" className="btn-secondary !py-1.5 !text-xs">
                      Abrir
                    </a>
                    <CopyButton value={tag.public_url} label="Copiar" className="btn-secondary !py-1.5 !text-xs" />
                  </div>
                </div>

                <div className="rounded-xl bg-stone-50 p-3.5 ring-1 ring-inset ring-stone-200">
                  <p className="text-xs font-semibold uppercase text-stone-400">
                    Página privada
                  </p>
                  <code className="mt-1 block font-mono text-[13px] text-stone-400">
                    /manage/••••••••••••••••••••
                  </code>
                  <p className="mt-1 text-[11px] leading-snug text-stone-400">
                    Protegida por hash — visível apenas na criação ou ao
                    regenerar.
                  </p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2 border-t border-stone-100 pt-4">
                <button
                  type="button"
                  onClick={() => patchTag(tag.id, "regenerate-private")}
                  disabled={busyId === tag.id}
                  className="btn-secondary"
                >
                  Gerar novo link privado
                </button>
                {tag.active ? (
                  <button
                    type="button"
                    onClick={() => patchTag(tag.id, "deactivate")}
                    disabled={busyId === tag.id}
                    className="btn-danger"
                  >
                    Desativar tag
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => patchTag(tag.id, "activate")}
                    disabled={busyId === tag.id}
                    className="btn-secondary !text-green-700"
                  >
                    Reativar tag
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </main>
    </>
  );
}
