import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";

import { ProductCard } from "@/components/site/product-card";
import {
  getCategoryBySlug,
  getPublicProducts,
} from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);

  if (!category) return { title: "Categoria não encontrada" };

  return {
    title: category.name,
    description: `Ofertas de ${category.name} selecionadas do TikTok Shop pelo EcomFast.`,
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);

  if (!category) notFound();

  const products = getPublicProducts({ category: slug });

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <nav className="flex flex-wrap items-center gap-1.5 text-xs text-muted-2">
        <Link href="/" className="transition-colors hover:text-white">
          Início
        </Link>
        <ChevronRight className="h-3 w-3" />
        <Link href="/categorias" className="transition-colors hover:text-white">
          Categorias
        </Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-muted">{category.name}</span>
      </nav>

      <header className="mt-6 flex flex-wrap items-center gap-4">
        <span className="grid h-16 w-16 place-items-center rounded-2xl border border-line bg-gradient-to-br from-white/10 to-white/[0.02] text-3xl">
          {category.emoji ?? "🛍️"}
        </span>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-brand">
            Categoria
          </p>
          <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            {category.name}
          </h1>
          <p className="mt-1 text-sm text-muted">
            {products.length}{" "}
            {products.length === 1 ? "oferta ativa" : "ofertas ativas"} no TikTok
            Shop
          </p>
        </div>
      </header>

      {products.length > 0 ? (
        <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {products.map((product, index) => (
            <ProductCard key={product.id} product={product} eager={index < 4} />
          ))}
        </div>
      ) : (
        <div className="mt-10 rounded-3xl border border-dashed border-line bg-surface/50 px-6 py-16 text-center">
          <h2 className="text-lg font-semibold text-white">
            Nenhuma oferta publicada
          </h2>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted">
            Ainda não há promoções ativas nesta categoria. Volte em breve ou
            explore outras ofertas.
          </p>
          <Link
            href="/produtos"
            className="mt-6 inline-flex h-10 items-center rounded-full bg-brand px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-soft"
          >
            Ver todas as ofertas
          </Link>
        </div>
      )}
    </div>
  );
}
