import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import PawLogo from "@/components/PawLogo";
import ShareButton from "@/components/ShareButton";
import { getTagByPublicToken } from "@/lib/db";
import {
  ageLabel,
  characteristicsList,
  whatsappLink,
} from "@/lib/schema";
import { publicUrl } from "@/lib/urls";

const ROBOTS = {
  index: false,
  follow: false,
  noarchive: true,
};

type Props = { params: Promise<{ token: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { token } = await params;
  const tag = getTagByPublicToken(token);
  return {
    title: tag?.pet_name ? `${tag.pet_name}` : "Página do pet",
    robots: { ...ROBOTS, googleBot: ROBOTS },
  };
}

function InfoRow({
  icon,
  children,
}: {
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-3 text-stone-600">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-stone-100 text-stone-500">
        {icon}
      </span>
      <span className="text-[15px]">{children}</span>
    </div>
  );
}

async function loadTag(params: Props["params"]) {
  const { token } = await params;
  const tag = getTagByPublicToken(token);
  if (!tag || !tag.active) notFound();
  if (tag.mode === "redirect" && tag.redirect_url) {
    redirect(tag.redirect_url);
  }
  return tag;
}

const line = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

export default async function PublicPetPage({ params }: Props) {
  const tag = await loadTag(params);

  const name = tag.pet_name || "Pet";
  const age = ageLabel(tag.birth_date);
  const traits = characteristicsList(tag.characteristics);

  const wa = whatsappLink(tag.owner_whatsapp);
  const phone = tag.owner_phone?.trim() || null;
  const email = tag.owner_email?.trim() || null;
  const address = tag.owner_address?.trim() || null;
  const hasContact = Boolean(wa || phone || email || address);

  const shareUrl = publicUrl(tag.public_token!);

  return (
    <>
      <header className="border-b border-stone-200/80 bg-white">
        <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between px-5 sm:px-6">
          <div className="flex items-center gap-2 text-coral-500">
            <PawLogo className="h-6 w-6" />
            <span className="text-[17px] font-bold tracking-tight text-stone-900">
              PetTag
            </span>
          </div>
          <div className="flex items-center gap-1.5 rounded-full border border-stone-200 px-3 py-1.5 text-xs font-medium text-stone-500">
            <svg viewBox="0 0 24 24" {...line} className="h-3.5 w-3.5">
              <circle cx="12" cy="12" r="9" />
              <path d="M3.5 12h17M12 3a15 15 0 0 1 0 18 15 15 0 0 1 0-18z" />
            </svg>
            Português
            <svg viewBox="0 0 24 24" {...line} className="h-3 w-3">
              <path d="m6 9 6 6 6-6" />
            </svg>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-8 sm:px-6 sm:py-10">
        <section className="grid items-center gap-8 lg:grid-cols-[minmax(0,420px)_1fr]">
          <img
            src={tag.photo_url || "/pet-bob.svg"}
            alt={`Foto de ${name}`}
            className="aspect-square w-full rounded-[28px] border border-stone-200 object-cover shadow-md"
          />

          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-4xl font-extrabold tracking-tight text-stone-900 sm:text-5xl">
                {name}
              </h1>
              <svg viewBox="0 0 24 24" className="h-7 w-7 text-blue-500" aria-label="Verificado">
                <circle cx="12" cy="12" r="10" fill="currentColor" />
                <path d="m8.2 12.4 2.5 2.5 5.1-5.4" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>

            <div className="mt-6 grid gap-3.5 sm:grid-cols-2">
              {tag.species && (
                <InfoRow icon={<PawLogo className="h-4 w-4" />}>
                  {tag.species}
                </InfoRow>
              )}
              {tag.breed && (
                <InfoRow
                  icon={
                    <svg viewBox="0 0 24 24" {...line} className="h-4 w-4">
                      <path d="M4 19c0-4.4 3.6-8 8-8s8 3.6 8 8" />
                      <path d="M4 19h16" />
                    </svg>
                  }
                >
                  {tag.breed}
                </InfoRow>
              )}
              {age && (
                <InfoRow
                  icon={
                    <svg viewBox="0 0 24 24" {...line} className="h-4 w-4">
                      <rect x="4" y="9" width="16" height="11" rx="2" />
                      <path d="M8 9V7a4 4 0 0 1 8 0v2M12 13v3" />
                    </svg>
                  }
                >
                  {age}
                </InfoRow>
              )}
              {tag.sex && (
                <InfoRow
                  icon={
                    tag.sex === "macho" ? (
                      <svg viewBox="0 0 24 24" {...line} className="h-4 w-4">
                        <circle cx="10" cy="14" r="5" />
                        <path d="M14.5 9.5 20 4m-5 0h5v5" />
                      </svg>
                    ) : (
                      <svg viewBox="0 0 24 24" {...line} className="h-4 w-4">
                        <circle cx="12" cy="9" r="5" />
                        <path d="M12 14v7m-3.5-3.5h7" />
                      </svg>
                    )
                  }
                >
                  {tag.sex === "macho" ? "Macho" : "Fêmea"}
                </InfoRow>
              )}
            </div>

            {tag.description && (
              <p className="mt-6 leading-relaxed text-stone-600">
                {tag.description}
              </p>
            )}
          </div>
        </section>

        {tag.is_lost && (
          <section className="relative mt-8 overflow-hidden rounded-2xl border border-red-200 bg-red-50 p-6">
            <PawLogo className="pointer-events-none absolute -right-6 -top-8 h-40 w-40 rotate-12 text-red-100" />
            <div className="flex items-start gap-4">
              <svg viewBox="0 0 24 24" className="mt-0.5 h-7 w-7 shrink-0 text-red-500" {...line}>
                <path d="M12 3.5 22 20H2L12 3.5z" />
                <path d="M12 10v4.5m0 3h.01" strokeWidth="2" />
              </svg>
              <div>
                <p className="text-xl font-extrabold uppercase tracking-wide text-red-600">
                  {name} está perdido
                </p>
                <p className="mt-1 text-stone-700">
                  Se você encontrou {name}, por favor entre em contato com o
                  responsável.
                </p>
              </div>
            </div>
          </section>
        )}

        <section className="card mt-6 p-6 sm:p-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-xl font-bold text-stone-900">
                Como entrar em contato
              </h2>
              {tag.owner_name && (
                <p className="mt-1 text-sm text-stone-500">
                  Responsável: {tag.owner_name}
                </p>
              )}
            </div>

            {hasContact ? (
              <div className="flex w-full flex-col gap-3 sm:w-auto md:min-w-[260px]">
                {wa && (
                  <a
                    href={wa}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-600"
                  >
                    <svg viewBox="0 0 24 24" {...line} className="h-5 w-5">
                      <path d="M21 11.5a8.38 8.38 0 0 1-9.1 8.35 8.6 8.6 0 0 1-3.4-.85L3 20l1-5.1a8.38 8.38 0 0 1 .9-7.75A8.5 8.5 0 0 1 12.6 3.2 8.38 8.38 0 0 1 21 11.5z" />
                    </svg>
                    Falar pelo WhatsApp
                  </a>
                )}
                {phone && (
                  <a
                    href={`tel:${phone.replace(/[^\d+]/g, "")}`}
                    className="btn-secondary justify-center py-3"
                  >
                    <svg viewBox="0 0 24 24" {...line} className="h-4 w-4">
                      <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.13.96.36 1.9.7 2.8a2 2 0 0 1-.45 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.27a2 2 0 0 1 2.1-.45c.9.34 1.84.57 2.8.7A2 2 0 0 1 22 16.9z" />
                    </svg>
                    Ligar para {phone}
                  </a>
                )}
                {email && (
                  <a
                    href={`mailto:${email}`}
                    className="btn-secondary justify-center py-3"
                  >
                    <svg viewBox="0 0 24 24" {...line} className="h-4 w-4">
                      <rect x="2.5" y="5" width="19" height="14" rx="2.5" />
                      <path d="m3.5 7 8.5 6 8.5-6" />
                    </svg>
                    Enviar e-mail
                  </a>
                )}
                {address && (
                  <p className="flex items-start gap-2 text-sm text-stone-600">
                    <svg viewBox="0 0 24 24" {...line} className="mt-0.5 h-4 w-4 shrink-0">
                      <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0z" />
                      <circle cx="12" cy="10" r="3" />
                    </svg>
                    {address}
                  </p>
                )}
              </div>
            ) : (
              <p className="rounded-xl bg-stone-50 p-4 text-sm text-stone-500">
                Nenhuma informação de contato foi cadastrada pelo responsável.
              </p>
            )}
          </div>
        </section>

        {traits.length > 0 && (
          <section className="card mt-6 p-6 sm:p-8">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-green-50 text-green-600">
                <PawLogo className="h-4.5 w-4.5" />
              </span>
              <h2 className="text-lg font-bold text-stone-900">
                Características
              </h2>
            </div>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {traits.map((trait) => (
                <li key={trait} className="flex items-start gap-2.5 text-stone-700">
                  <svg viewBox="0 0 24 24" className="mt-0.5 h-4.5 w-4.5 shrink-0 text-blue-500" aria-hidden="true">
                    <circle cx="12" cy="12" r="10" fill="currentColor" opacity="0.15" />
                    <path d="m8.2 12.4 2.5 2.5 5.1-5.4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <span className="text-[15px]">{trait}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="mt-6 rounded-2xl border border-blue-100 bg-blue-50 p-6 sm:p-8">
          <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3.5">
              <svg viewBox="0 0 24 24" className="mt-0.5 h-6 w-6 shrink-0 text-blue-500" fill="currentColor">
                <path d="M12 21s-7.5-4.7-9.7-9A5.6 5.6 0 0 1 12 6.2 5.6 5.6 0 0 1 21.7 12c-2.2 4.3-9.7 9-9.7 9z" />
              </svg>
              <div>
                <h2 className="font-bold text-stone-900">
                  Ajude o {name} a voltar para casa
                </h2>
                <p className="mt-1 text-sm text-stone-600">
                  Compartilhe esta página com amigos e com a sua comunidade.
                </p>
              </div>
            </div>
            <ShareButton title={`${name} — PetTag`} text={`Ajude a encontrar ${name}!`} url={shareUrl} />
          </div>
        </section>

      </main>

      <footer className="border-t border-stone-200/80 bg-white py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-1.5 px-6 text-center">
          <span className="mb-1 flex h-9 w-9 items-center justify-center rounded-full bg-coral-500 text-white">
            <PawLogo className="h-5 w-5" />
          </span>
          <p className="text-sm font-medium text-stone-600">
            Página protegida por PetTag
          </p>
          <p className="text-xs text-stone-400">Conectando pets e pessoas ❤️</p>
        </div>
      </footer>
    </>
  );
}
