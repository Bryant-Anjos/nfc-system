import Link from "next/link";
import PawLogo from "@/components/PawLogo";

export default function Home() {
  return (
    <>
      <header className="border-b border-stone-200/80 bg-white">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-6">
          <div className="flex items-center gap-2.5 text-coral-500">
            <PawLogo className="h-7 w-7" />
            <span className="text-lg font-bold tracking-tight text-stone-900">
              PetTag
            </span>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <section className="mx-auto w-full max-w-6xl px-6 pb-20 pt-16 sm:pt-24">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-coral-200 bg-coral-50 px-3.5 py-1.5 text-xs font-semibold text-coral-600">
              <PawLogo className="h-3.5 w-3.5" />
              Identificação inteligente para pets
            </span>
            <h1 className="mt-6 text-4xl font-extrabold leading-tight tracking-tight text-stone-900 sm:text-5xl">
              Quem encontrar o seu pet fala com você em segundos
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-stone-500">
              A tag PetTag combina NFC e QR Code. Basta aproximar o celular ou
              apontar a câmera para que quem encontrou o seu pet acesse a página
              com as informações de contato que você escolheu.
            </p>
          </div>

          <div className="mt-14 grid gap-5 sm:grid-cols-3">
            {[
              {
                step: "1",
                title: "Escaneie a tag",
                text: "Aproxime o celular da tag NFC ou leia o QR Code impresso nela.",
                icon: (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
                    <rect x="7" y="2.5" width="10" height="19" rx="2.5" />
                    <path d="M11 18.5h2" />
                  </svg>
                ),
              },
              {
                step: "2",
                title: "Veja a página do pet",
                text: "Nome, foto, características e tudo que o responsável cadastrou.",
                icon: (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
                    <circle cx="12" cy="12" r="9" />
                    <path d="M9.2 9.8h.01M14.8 9.8h.01" strokeWidth="2.6" />
                    <path d="M8.4 13.6c.9 1.4 2.15 2.2 3.6 2.2s2.7-.8 3.6-2.2" />
                  </svg>
                ),
              },
              {
                step: "3",
                title: "Fale com o responsável",
                text: "WhatsApp, ligação ou e-mail — do jeito que o dono preferir.",
                icon: (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
                    <path d="M21 11.5a8.38 8.38 0 0 1-9.1 8.35 8.6 8.6 0 0 1-3.4-.85L3 20l1-5.1a8.38 8.38 0 0 1 .9-7.75A8.5 8.5 0 0 1 12.6 3.2 8.38 8.38 0 0 1 21 11.5z" />
                  </svg>
                ),
              },
            ].map((item) => (
              <div key={item.step} className="card p-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-coral-50 text-coral-500">
                  {item.icon}
                </div>
                <h3 className="mt-4 font-semibold text-stone-900">
                  {item.step}. {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-stone-500">
                  {item.text}
                </p>
              </div>
            ))}
          </div>

          <div className="card mx-auto mt-14 max-w-3xl p-8 text-center">
            <h2 className="text-xl font-bold text-stone-900">
              Simples para você, seguro para o seu pet
            </h2>
            <div className="mt-6 grid gap-6 text-sm text-stone-500 sm:grid-cols-3">
              <div>
                <p className="font-semibold text-stone-800">Sem cadastro</p>
                <p className="mt-1 leading-relaxed">
                  Cada tag tem um link privado exclusivo de configuração.
                </p>
              </div>
              <div>
                <p className="font-semibold text-stone-800">Você controla</p>
                <p className="mt-1 leading-relaxed">
                  Só aparece publicamente o que você preencher.
                </p>
              </div>
              <div>
                <p className="font-semibold text-stone-800">Modo redirecionar</p>
                <p className="mt-1 leading-relaxed">
                  Aponte a tag para qualquer site, como seu Instagram.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-12 text-center">
            <Link href="/admin" className="btn-secondary">
              Área do operador PetTag
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-stone-200/80 bg-white py-8 text-center text-sm text-stone-400">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-2 px-6">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-coral-500 text-white">
            <PawLogo className="h-5 w-5" />
          </span>
          <span>Conectando pets e pessoas ❤️</span>
        </div>
      </footer>
    </>
  );
}
