import Link from "next/link";
import { Zap } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-line bg-ink-2">
      <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr] lg:px-8">
        <div>
          <Link href="/" className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand to-brand-soft">
              <Zap className="h-5 w-5 text-white" fill="currentColor" />
            </span>
            <span className="text-lg font-semibold tracking-tight">
              Ecom<span className="text-brand">Fast</span>
            </span>
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
            Curadoria diária de promoções do TikTok Shop. Descubra achados
            virais, compare preços e aproveite antes que acabe.
          </p>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-widest text-muted-2">
            Navegar
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link href="/produtos" className="text-muted transition-colors hover:text-white">
                Todas as ofertas
              </Link>
            </li>
            <li>
              <Link href="/categorias" className="text-muted transition-colors hover:text-white">
                Categorias
              </Link>
            </li>
            <li>
              <Link href="/produtos?sort=discount" className="text-muted transition-colors hover:text-white">
                Maiores descontos
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-widest text-muted-2">
            Administração
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link href="/admin" className="text-muted transition-colors hover:text-white">
                Painel
              </Link>
            </li>
            <li>
              <Link href="/admin/produtos/novo" className="text-muted transition-colors hover:text-white">
                Cadastrar anúncio
              </Link>
            </li>
            <li>
              <Link href="/admin/categorias" className="text-muted transition-colors hover:text-white">
                Gerenciar categorias
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-muted-2 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} EcomFast. Todos os direitos reservados.</p>
          <p className="max-w-xl sm:text-right">
            A EcomFast participa do programa de afiliados do TikTok Shop. Preços e
            disponibilidade podem mudar sem aviso prévio.
          </p>
        </div>
      </div>
    </footer>
  );
}
