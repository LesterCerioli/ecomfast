import Link from "next/link";
import { ArrowLeft, Compass, Zap } from "lucide-react";

export default function NotFound() {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4">
      <div className="pointer-events-none absolute inset-0 grid-lines" />
      <div className="pointer-events-none absolute inset-0 grid-noise" />

      <div className="relative w-full max-w-md text-center">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 rounded-full border border-line bg-white/5 px-4 py-2"
        >
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-gradient-to-br from-brand to-brand-soft">
            <Zap className="h-4 w-4 text-white" fill="currentColor" />
          </span>
          <span className="text-sm font-semibold tracking-tight">
            Ecom<span className="text-brand">Fast</span>
          </span>
        </Link>

        <p className="mt-10 text-7xl font-bold tracking-tight text-white/10">
          404
        </p>
        <h1 className="-mt-4 text-2xl font-semibold tracking-tight text-white">
          Essa oferta não existe
        </h1>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-muted">
          A página que você procura pode ter sido removida, expirada ou nunca
          existido. Que tal explorar as ofertas ativas?
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/produtos"
            className="inline-flex h-11 items-center gap-2 rounded-full bg-brand px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-soft"
          >
            <Compass className="h-4 w-4" />
            Explorar ofertas
          </Link>
          <Link
            href="/"
            className="inline-flex h-11 items-center gap-2 rounded-full border border-line px-5 text-sm font-medium text-white transition-colors hover:bg-white/5"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar ao início
          </Link>
        </div>
      </div>
    </div>
  );
}
