"use client";

import { useParams } from "next/navigation";
import { useState } from "react";
import CopyButton from "@/components/CopyButton";
import PawLogo from "@/components/PawLogo";
import { ageLabel, type TagRecord } from "@/lib/schema";

type FormState = {
  mode: "profile" | "redirect";
  redirect_url: string;
  is_lost: boolean;
  pet_name: string;
  species: string;
  breed: string;
  sex: string;
  birth_date: string;
  photo_url: string;
  description: string;
  characteristics: string;
  owner_name: string;
  owner_phone: string;
  owner_whatsapp: string;
  owner_email: string;
  owner_address: string;
};

function Switch({
  checked,
  onChange,
  label,
  disabled,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <label
      className={`inline-flex items-center gap-2.5 ${
        disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer"
      }`}
    >
      <input
        type="checkbox"
        className="peer sr-only"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span className="relative h-6 w-11 shrink-0 rounded-full bg-stone-300 transition after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow-sm after:transition peer-checked:bg-emerald-500 peer-checked:after:translate-x-5" />
      <span className="text-sm font-medium text-stone-700">{label}</span>
    </label>
  );
}

function ModeOption({
  selected,
  onSelect,
  title,
  description,
  icon,
}: {
  selected: boolean;
  onSelect: () => void;
  title: string;
  description: string;
  icon: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={`flex gap-3.5 rounded-2xl border p-4 text-left transition ${
        selected
          ? "border-coral-400 bg-coral-50/60 ring-4 ring-coral-100"
          : "border-stone-200 bg-white hover:border-stone-300"
      }`}
    >
      <span
        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
          selected ? "border-coral-500" : "border-stone-300"
        }`}
      >
        {selected && <span className="h-2.5 w-2.5 rounded-full bg-coral-500" />}
      </span>
      <span>
        <span className="flex items-center gap-2 font-semibold text-stone-900">
          <span className={selected ? "text-coral-500" : "text-stone-400"}>
            {icon}
          </span>
          {title}
        </span>
        <span className="mt-1 block text-sm leading-relaxed text-stone-500">
          {description}
        </span>
      </span>
    </button>
  );
}

export default function ManageEditor({ initial }: { initial: TagRecord }) {
  const params = useParams<{ token: string }>();
  const privateToken = params.token;

  const [form, setForm] = useState<FormState>({
    mode: initial.mode,
    redirect_url: initial.redirect_url ?? "",
    is_lost: initial.is_lost,
    pet_name: initial.pet_name ?? "",
    species: initial.species ?? "",
    breed: initial.breed ?? "",
    sex: initial.sex ?? "",
    birth_date: initial.birth_date ?? "",
    photo_url: initial.photo_url ?? "",
    description: initial.description ?? "",
    characteristics: initial.characteristics ?? "",
    owner_name: initial.owner_name ?? "",
    owner_phone: initial.owner_phone ?? "",
    owner_whatsapp: initial.owner_whatsapp ?? "",
    owner_email: initial.owner_email ?? "",
    owner_address: initial.owner_address ?? "",
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const readOnly = !initial.active;

  const publicUrl = `${
    process.env.NEXT_PUBLIC_BASE_URL ||
    (typeof window !== "undefined" ? window.location.origin : "")
  }/p/${initial.public_token}`;

  const liveAge = ageLabel(form.birth_date || null);

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function onPhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      const img = new Image();
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = reject;
        img.src = dataUrl;
      });
      const max = 800;
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("canvas");
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      set("photo_url", canvas.toDataURL("image/jpeg", 0.82));
    } catch {
      setError("Não foi possível carregar a imagem.");
    }
  }

  async function save() {
    setError(null);
    setSaved(false);

    if (form.mode === "redirect") {
      const url = form.redirect_url.trim();
      if (!/^https?:\/\/\S+\.\S+/.test(url)) {
        setError(
          "Informe uma URL válida completa, começando com https:// (ex.: https://instagram.com/seupet).",
        );
        return;
      }
    }

    setSaving(true);
    try {
      const res = await fetch(`/api/manage/${privateToken}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          ...form,
          redirect_url: form.redirect_url.trim() || null,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(json.error || "Não foi possível salvar. Tente novamente.");
        return;
      }
      setSaved(true);
      setTimeout(() => setSaved(false), 3500);
    } catch {
      setError("Falha de conexão. Tente novamente.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <header className="sticky top-0 z-10 border-b border-stone-200/80 bg-white">
        <div className="mx-auto flex h-16 w-full max-w-4xl items-center justify-between px-5 sm:px-6">
          <div className="flex items-center gap-2 text-coral-500">
            <PawLogo className="h-7 w-7" />
            <span className="text-lg font-bold tracking-tight text-stone-900">
              PetTag
            </span>
          </div>
          <a
            href={publicUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
              <path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
            </svg>
            Ver página pública
          </a>
        </div>
      </header>

      <main className="mx-auto w-full max-w-4xl flex-1 px-5 py-8 sm:px-6 sm:py-10">
        {!initial.active && (
          <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700">
            Esta tag está desativada. As alterações estão bloqueadas — fale com
            a PetTag para reativá-la.
          </div>
        )}

        <section className="card flex flex-wrap items-center gap-5 p-6">
          <img
            src={form.photo_url || "/pet-bob.svg"}
            alt={`Foto de ${form.pet_name || "pet"}`}
            className="h-24 w-24 rounded-2xl border border-stone-200 object-cover"
          />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="truncate text-2xl font-bold text-stone-900">
                {form.pet_name || "Pet sem nome"}
              </h1>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                  initial.active
                    ? "bg-green-50 text-green-700"
                    : "bg-stone-100 text-stone-500"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    initial.active ? "bg-green-500" : "bg-stone-400"
                  }`}
                />
                {initial.active ? "Ativa" : "Inativa"}
              </span>
            </div>
            <p className="mt-1 truncate text-sm text-stone-500">
              {[form.species, form.breed, liveAge].filter(Boolean).join(" • ") ||
                "Complete as informações abaixo"}
            </p>
            <div className="mt-2.5 flex items-center gap-2 text-xs text-stone-500">
              <span>
                Tag:{" "}
                <span className="font-mono font-semibold text-stone-700">
                  {initial.label}
                </span>
              </span>
              <CopyButton value={initial.label} label="" className="!p-1 !border-transparent hover:!border-stone-300" />
            </div>
          </div>
          <Switch
            checked={form.is_lost}
            disabled={readOnly}
            onChange={(v) => set("is_lost", v)}
            label="Está perdido"
          />
        </section>

        <section className="card mt-6 p-6 sm:p-8">
          <h2 className="text-xl font-bold text-stone-900">
            Configuração da página pública
          </h2>
          <p className="mt-1 text-sm text-stone-500">
            Escolha o que acontece quando alguém escanear a tag.
          </p>

          <fieldset disabled={readOnly} className="mt-5 grid gap-3 sm:grid-cols-2">
            <ModeOption
              selected={form.mode === "profile"}
              onSelect={() => set("mode", "profile")}
              title="Página do pet"
              description="Exibe as informações cadastradas abaixo e permite que quem encontrar o pet entre em contato."
              icon={
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
                  <rect x="3" y="5" width="18" height="16" rx="2.5" />
                  <circle cx="12" cy="11" r="2.6" />
                  <path d="M6.5 19c.9-2.2 3-3.4 5.5-3.4s4.6 1.2 5.5 3.4" />
                  <path d="M8.5 2.5v2m7-2v2" />
                </svg>
              }
            />
            <ModeOption
              selected={form.mode === "redirect"}
              onSelect={() => set("mode", "redirect")}
              title="Redirecionar para uma URL"
              description="Ao acessar a tag, a pessoa é enviada diretamente para outro site (ex.: seu Instagram)."
              icon={
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
                  <path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" />
                  <path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7L12.2 19" />
                </svg>
              }
            />

            {form.mode === "redirect" && (
              <div className="sm:col-span-2">
                <label className="label" htmlFor="redirect_url">
                  URL de destino
                </label>
                <input
                  id="redirect_url"
                  type="url"
                  className="input"
                  placeholder="https://instagram.com/seupet"
                  value={form.redirect_url}
                  disabled={readOnly}
                  onChange={(e) => set("redirect_url", e.target.value)}
                />
                <p className="mt-1.5 text-xs text-stone-400">
                  Use o endereço completo, começando com https://
                </p>
              </div>
            )}
          </fieldset>

          <div className="mt-7 border-t border-stone-100 pt-6">
            <h3 className="font-semibold text-stone-900">Endereço da página</h3>
            <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center">
              <code className="flex-1 break-all rounded-xl bg-stone-50 px-4 py-3 font-mono text-[13px] text-stone-700 ring-1 ring-inset ring-stone-200">
                {publicUrl}
              </code>
              <CopyButton value={publicUrl} label="Copiar" className="btn-secondary shrink-0 justify-center" />
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-stone-400">
              Este endereço está gravado na tag NFC e no QR Code. Ele nunca muda
              — você pode alterar livremente o destino ou as informações exibidas
              por esta página.
            </p>
          </div>
        </section>

        <section
          className={`card mt-6 p-6 transition sm:p-8 ${
            form.mode === "redirect" ? "opacity-50" : ""
          }`}
          aria-hidden={form.mode === "redirect"}
        >
          <h2 className="text-xl font-bold text-stone-900">
            Informações do pet
          </h2>
          <p className="mt-1 text-sm text-stone-500">
            O que estiver preenchido aparece na página pública. Campos em branco
            ficam ocultos.
          </p>

          <fieldset disabled={readOnly || form.mode === "redirect"} className="mt-6 grid gap-5 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="pet_name">Nome</label>
              <input id="pet_name" className="input" placeholder="Bob" value={form.pet_name} onChange={(e) => set("pet_name", e.target.value)} />
            </div>
            <div>
              <label className="label" htmlFor="species">Espécie</label>
              <input id="species" className="input" placeholder="Cachorro" value={form.species} onChange={(e) => set("species", e.target.value)} />
            </div>
            <div>
              <label className="label" htmlFor="breed">Raça</label>
              <input id="breed" className="input" placeholder="Labrador Retriever" value={form.breed} onChange={(e) => set("breed", e.target.value)} />
            </div>
            <div>
              <label className="label" htmlFor="sex">Sexo</label>
              <select id="sex" className="input" value={form.sex} onChange={(e) => set("sex", e.target.value)}>
                <option value="">Não informar</option>
                <option value="macho">Macho</option>
                <option value="femea">Fêmea</option>
              </select>
            </div>
            <div>
              <label className="label" htmlFor="birth_date">Data de nascimento</label>
              <input id="birth_date" type="date" className="input" value={form.birth_date} onChange={(e) => set("birth_date", e.target.value)} />
              {liveAge && (
                <p className="mt-1.5 text-xs text-stone-400">
                  Aparece como: <strong>{liveAge}</strong> (calculado automaticamente)
                </p>
              )}
            </div>
            <div>
              <span className="label">Foto do pet</span>
              <div className="flex items-center gap-3">
                <img src={form.photo_url || "/pet-bob.svg"} alt="" className="h-12 w-12 rounded-xl border border-stone-200 object-cover" />
                <label className="btn-secondary cursor-pointer">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
                    <path d="M12 16V4m0 0 -4 4m4-4 4 4" />
                    <path d="M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
                  </svg>
                  {form.photo_url ? "Alterar foto" : "Enviar foto"}
                  <input type="file" accept="image/*" className="hidden" onChange={onPhotoChange} disabled={readOnly} />
                </label>
                {form.photo_url && (
                  <button
                    type="button"
                    className="text-xs font-medium text-red-500 hover:text-red-600"
                    onClick={() => set("photo_url", "")}
                    disabled={readOnly}
                  >
                    Remover
                  </button>
                )}
              </div>
            </div>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="description">Descrição</label>
              <textarea id="description" rows={3} className="input resize-y" placeholder="Conte um pouco sobre o pet..." value={form.description} onChange={(e) => set("description", e.target.value)} />
            </div>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="characteristics">Características</label>
              <textarea id="characteristics" rows={3} className="input resize-y" placeholder={"Mancha branca no peito\nColeira preta\nMuito dócil"} value={form.characteristics} onChange={(e) => set("characteristics", e.target.value)} />
              <p className="mt-1.5 text-xs text-stone-400">Uma característica por linha.</p>
            </div>
          </fieldset>
        </section>

        <section
          className={`card mt-6 p-6 transition sm:p-8 ${
            form.mode === "redirect" ? "opacity-50" : ""
          }`}
          aria-hidden={form.mode === "redirect"}
        >
          <h2 className="text-xl font-bold text-stone-900">
            Contato com o responsável
          </h2>
          <p className="mt-1 text-sm text-stone-500">
            Quem encontrar o pet usa esses dados para falar com você. Deixe em
            branco o que preferir não mostrar.
          </p>

          <fieldset disabled={readOnly || form.mode === "redirect"} className="mt-6 grid gap-5 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="owner_name">Seu nome</label>
              <input id="owner_name" className="input" placeholder="Maria Silva" value={form.owner_name} onChange={(e) => set("owner_name", e.target.value)} />
            </div>
            <div>
              <label className="label" htmlFor="owner_phone">Telefone</label>
              <input id="owner_phone" type="tel" className="input" placeholder="(17) 99999-9999" value={form.owner_phone} onChange={(e) => set("owner_phone", e.target.value)} />
            </div>
            <div>
              <label className="label" htmlFor="owner_whatsapp">WhatsApp</label>
              <input id="owner_whatsapp" type="tel" className="input" placeholder="(17) 99999-9999" value={form.owner_whatsapp} onChange={(e) => set("owner_whatsapp", e.target.value)} />
              <p className="mt-1.5 text-xs text-stone-400">Inclua DDD. Cria um botão direto de conversa.</p>
            </div>
            <div>
              <label className="label" htmlFor="owner_email">E-mail</label>
              <input id="owner_email" type="email" className="input" placeholder="voce@example.com" value={form.owner_email} onChange={(e) => set("owner_email", e.target.value)} />
            </div>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="owner_address">Endereço</label>
              <input id="owner_address" className="input" placeholder="São José do Rio Preto - SP" value={form.owner_address} onChange={(e) => set("owner_address", e.target.value)} />
            </div>
          </fieldset>
        </section>

        <div className="sticky bottom-0 mt-6 border-t border-stone-200/80 bg-stone-50/95 py-4 backdrop-blur">
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={save}
              disabled={saving || readOnly}
              className="btn-primary px-8 py-3"
            >
              {saving ? "Salvando..." : "Salvar alterações"}
            </button>
            {saved && (
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-green-600">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
                  <path d="M20 6 9 17l-5-5" />
                </svg>
                Alterações salvas
              </span>
            )}
            {error && <span className="text-sm font-medium text-red-600">{error}</span>}
          </div>
        </div>
      </main>
    </>
  );
}
