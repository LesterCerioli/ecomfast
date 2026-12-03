import type { Metadata } from "next";
import Link from "next/link";
import { Search, SlidersHorizontal, X } from "lucide-react";

import { ProductCard } from "@/components/site/product-card";
import { cn } from "@/lib/cn";
import { getCategoriesWithCounts, getPublicProducts } from "@/lib/queries";
import type { PublicProductOptions } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Ofertas",
  description:
    "Explore todas as promoções do TikTok Shop selecionadas pelo EcomFast.",
};

type Sort = NonNullable<PublicProductOptions["sort"]>;

const SORT_OPTIONS: Array<{ value: Sort; label: string }> = [
  { value: "recent", label: "Mais recentes" },
  { value: "discount", label: "Maior desconto" },
  { value: "price-asc", label: "Menor preço" },
  { value: "price-desc", label: "Maior preço" },
];

function normalizeSort(value: string | undefined): Sort {
  return SORT_OPTIONS.some((option) => option.value === value)
    ? (value as Sort)
    : "recent";
}

function buildHref(input: {
  q?: string;
  categoria?: string;
  sort?: Sort;
}): string {
  const params = new URLSearchParams();
  if (input.q) params.set("q", input.q);
  if (input.categoria) params.set("categoria", input.categoria);
  if (input.sort && input.sort !== "recent") params.set("sort", input.sort);
  const query = params.toString();
  return query ? `/produtos?${query}` : "/produtos";
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    categoria?: string;
    sort?: string;
  }>;
}) {
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim() : "";
  const categoria =
    typeof params.categoria === "string" ? params.categoria : undefined;
  const sort = normalizeSort(params.sort);

  const products = getPublicProducts({ q, category: categoria, sort });
  const categories = getCategoriesWithCounts();
  const activeCategory = categories.find(
    (category) => category.slug === categoria,
  );

  const hasFilters = Boolean(q || categoria || sort !== "recent");

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-2">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-brand">
          Catálogo EcomFast
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          {activeCategory ? activeCategory.name : "Todas as ofertas"}
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-muted">
          {activeCategory
            ? `Promoções selecionadas de ${activeCategory.name.toLowerCase()} no TikTok Shop.`
            : "Promoções selecionadas do TikTok Shop, atualizadas pela nossa curadoria."}
        </p>
      </div>

      <div className="mt-8 flex flex-col gap-4">
        <form
          action="/produtos"
          className="flex flex-col gap-3 sm:flex-row sm:items-center"
        >
          <div className="flex flex-1 items-center gap-2 rounded-full border border-line bg-white/5 px-4 py-3 transition-colors focus-within:border-line-strong">
            <Search className="h-4 w-4 shrink-0 text-muted" />
            <input
              name="q"
              type="search"
              defaultValue={q}
              placeholder="Buscar por produto, marca ou categoria..."
              className="w-full bg-transparent text-sm text-white placeholder:text-muted-2 focus:outline-none"
            />
            {categoria ? (
              <input type="hidden" name="categoria" value={categoria} />
            ) : null}
            {sort !== "recent" ? (
              <input type="hidden" name="sort" value={sort} />
            ) : null}
          </div>
          <button
            type="submit"
            className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-brand px-6 text-sm font-semibold text-white transition-colors hover:bg-brand-soft"
          >
            Buscar
          </button>
        </form>

        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
            <Link
              href={buildHref({ q, sort })}
              className={cn(
                "shrink-0 rounded-full border px-3.5 py-2 text-sm font-medium transition-colors",
                !categoria
                  ? "border-white/20 bg-white text-ink"
                  : "border-line bg-white/5 text-muted hover:border-line-strong hover:text-white",
              )}
            >
              Todas
            </Link>
            {categories.map((category) => (
              <Link
                key={category.id}
                href={buildHref({ q, categoria: category.slug, sort })}
                className={cn(
                  "shrink-0 rounded-full border px-3.5 py-2 text-sm font-medium transition-colors",
                  categoria === category.slug
                    ? "border-white/20 bg-white text-ink"
                    : "border-line bg-white/5 text-muted hover:border-line-strong hover:text-white",
                )}
              >
                <span className="mr-1.5">{category.emoji}</span>
                {category.name}
              </Link>
            ))}
          </div>

          <div className="flex shrink-0 items-center gap-2 text-sm text-muted">
            <SlidersHorizontal className="h-4 w-4 shrink-0" />
            <span className="hidden shrink-0 sm:inline">Ordenar:</span>
            <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto">
              {SORT_OPTIONS.map((option) => (
                <Link
                  key={option.value}
                  href={buildHref({ q, categoria, sort: option.value })}
                  className={cn(
                    "shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
                    sort === option.value
                      ? "bg-white/10 text-white"
                      : "text-muted-2 hover:text-white",
                  )}
                >
                  {option.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-y border-line py-3">
        <p className="text-sm text-muted">
          <span className="font-semibold text-white">{products.length}</span>{" "}
          {products.length === 1 ? "oferta encontrada" : "ofertas encontradas"}
          {q ? (
            <>
              {" "}
              para <span className="text-white">“{q}”</span>
            </>
          ) : null}
        </p>
        {hasFilters ? (
          <Link
            href="/produtos"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted transition-colors hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
            Limpar filtros
          </Link>
        ) : null}
      </div>

      {products.length > 0 ? (
        <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {products.map((product, index) => (
            <ProductCard key={product.id} product={product} eager={index < 4} />
          ))}
        </div>
      ) : (
        <div className="mt-10 flex flex-col items-center justify-center rounded-3xl border border-dashed border-line bg-surface/50 px-6 py-20 text-center">
          <span className="grid h-14 w-14 place-items-center rounded-2xl border border-line bg-white/5 text-muted">
            <Search className="h-6 w-6" />
          </span>
          <h2 className="mt-5 text-lg font-semibold text-white">
            Nenhuma oferta encontrada
          </h2>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted">
            Tente outro termo de busca ou explore todas as categorias disponíveis.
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
