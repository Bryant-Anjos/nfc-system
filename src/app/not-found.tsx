import Link from "next/link";
import PawLogo from "@/components/PawLogo";

export default function NotFound() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 py-24 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-coral-50 text-coral-500">
        <PawLogo className="h-8 w-8" />
      </div>
      <h1 className="mt-6 text-2xl font-bold text-stone-900">
        Página não encontrada
      </h1>
      <p className="mt-2 max-w-sm text-stone-500">
        O endereço acessado não existe ou esta tag não está mais ativa. Verifique
        o link impresso na tag do pet.
      </p>
      <Link href="/" className="btn-primary mt-8">
        Ir para o início
      </Link>
    </div>
  );
}
