import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, LayoutGrid } from "lucide-react";

import { CategoryCard } from "@/components/site/category-card";
import { getCategoriesWithCounts } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Categorias",
  description:
    "Navegue pelas categorias de ofertas do TikTok Shop selecionadas pelo EcomFast.",
};

export default function CategoriesPage() {
  const categories = getCategoriesWithCounts();
  const total = categories.reduce(
    (sum, category) => sum + category.productCount,
    0,
  );

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="relative overflow-hidden rounded-3xl border border-line bg-gradient-to-br from-surface via-ink-2 to-surface p-8 sm:p-10">
        <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-brand/15 blur-3xl" />
        <div className="relative max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white/5 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-muted">
            <LayoutGrid className="h-3 w-3 text-aqua" />
            Explore por categoria
          </span>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Encontre seu próximo achado
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
            {total} {total === 1 ? "oferta ativa" : "ofertas ativas"} distribuídas
            em {categories.length}{" "}
            {categories.length === 1 ? "categoria" : "categorias"}. Escolha a que
            combina com você.
          </p>
        </div>
      </div>

      {categories.length > 0 ? (
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <CategoryCard key={category.id} category={category} />
          ))}
        </div>
      ) : (
        <div className="mt-8 rounded-3xl border border-dashed border-line bg-surface/50 px-6 py-16 text-center">
          <p className="text-sm text-muted">
            Nenhuma categoria cadastrada ainda.
          </p>
        </div>
      )}

      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-surface/60 px-5 py-4">
        <p className="text-sm text-muted">
          Quer ver tudo de uma vez? Explore o catálogo completo.
        </p>
        <Link
          href="/produtos"
          className="group inline-flex items-center gap-1.5 text-sm font-semibold text-white transition-colors hover:text-brand-soft"
        >
          Ver todas as ofertas
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </div>
  );
}
