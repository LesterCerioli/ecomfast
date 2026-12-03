/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import Link from "next/link";
import {
  CheckCircle2,
  Package,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";

import { DeleteButton } from "@/components/admin/delete-button";
import { StatusBadge } from "@/components/status-badge";
import { deleteProductAction } from "@/app/admin/actions";
import { cn } from "@/lib/cn";
import {
  formatBRL,
  formatDateTime,
  relativeTime,
} from "@/lib/format";
import { getAdminProducts, getDashboardStats } from "@/lib/queries";
import {
  getDisplayStatus,
  type ProductFilter,
} from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Produtos",
};

const FILTERS: Array<{ value: ProductFilter; label: string }> = [
  { value: "all", label: "Todos" },
  { value: "published", label: "Publicados" },
  { value: "scheduled", label: "Agendados" },
  { value: "draft", label: "Rascunhos" },
];

function buildHref(filter: ProductFilter, q?: string): string {
  const params = new URLSearchParams();
  if (filter !== "all") params.set("status", filter);
  if (q) params.set("q", q);
  const query = params.toString();
  return query ? `/admin/produtos?${query}` : "/admin/produtos";
}

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{
    status?: string;
    q?: string;
    salvo?: string;
    removido?: string;
  }>;
}) {
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim() : "";
  const filter: ProductFilter = FILTERS.some(
    (item) => item.value === params.status,
  )
    ? (params.status as ProductFilter)
    : "all";

  const products = getAdminProducts(filter, q);
  const stats = getDashboardStats();

  const counts: Record<ProductFilter, number> = {
    all: stats.total,
    published: stats.published,
    scheduled: stats.scheduled,
    draft: stats.drafts,
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-brand">
            Catálogo
          </p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-white">
            Produtos
          </h1>
          <p className="mt-2 text-sm text-muted">
            Gerencie anúncios, preços, imagens e agendamentos de publicação.
          </p>
        </div>
        <Link
          href="/admin/produtos/novo"
          className="inline-flex h-11 items-center gap-2 rounded-full bg-brand px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-soft"
        >
          <Plus className="h-4 w-4" />
          Nova oferta
        </Link>
      </div>

      {params.salvo ? (
        <div className="flex items-center gap-2 rounded-xl border border-success/30 bg-success/10 px-4 py-3 text-sm text-success">
          <CheckCircle2 className="h-4 w-4" />
          Oferta salva com sucesso.
        </div>
      ) : null}

      {params.removido ? (
        <div className="flex items-center gap-2 rounded-xl border border-line bg-white/5 px-4 py-3 text-sm text-muted">
          <Trash2 className="h-4 w-4" />
          Oferta removida.
        </div>
      ) : null}

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="no-scrollbar -mx-1 flex items-center gap-2 overflow-x-auto px-1 pb-1">
          {FILTERS.map((item) => (
            <Link
              key={item.value}
              href={buildHref(item.value, q)}
              className={cn(
                "inline-flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-2 text-sm font-medium transition-colors",
                filter === item.value
                  ? "border-white/20 bg-white text-ink"
                  : "border-line bg-white/5 text-muted hover:border-line-strong hover:text-white",
              )}
            >
              {item.label}
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[10px] font-semibold",
                  filter === item.value
                    ? "bg-black/10 text-ink"
                    : "bg-white/10 text-muted",
                )}
              >
                {counts[item.value]}
              </span>
            </Link>
          ))}
        </div>

        <form
          action="/admin/produtos"
          className="flex items-center gap-2 rounded-full border border-line bg-white/5 px-3.5 py-2 transition-colors focus-within:border-line-strong lg:w-72"
        >
          {filter !== "all" ? (
            <input type="hidden" name="status" value={filter} />
          ) : null}
          <Search className="h-4 w-4 shrink-0 text-muted" />
          <input
            name="q"
            type="search"
            defaultValue={q}
            placeholder="Buscar produto..."
            className="w-full bg-transparent text-sm text-white placeholder:text-muted-2 focus:outline-none"
          />
        </form>
      </div>

      <div className="overflow-hidden rounded-2xl border border-line bg-surface">
        <div className="hidden grid-cols-[minmax(0,1fr)_140px_140px_96px] gap-4 border-b border-line px-5 py-3 text-[10px] font-semibold uppercase tracking-wider text-muted-2 md:grid">
          <span>Produto</span>
          <span>Preço</span>
          <span>Status</span>
          <span className="text-right">Ações</span>
        </div>

        {products.length > 0 ? (
          <ul className="divide-y divide-line">
            {products.map((product) => {
              const status = getDisplayStatus(product);
              return (
                <li
                  key={product.id}
                  className="grid gap-3 px-4 py-4 md:grid-cols-[minmax(0,1fr)_140px_140px_96px] md:items-center md:gap-4 md:px-5"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-[#f3f3f5]">
                      {product.imageUrl ? (
                        <img
                          src={product.imageUrl}
                          alt={product.title}
                          className="h-full w-full object-cover"
                        />
                      ) : null}
                    </span>
                    <div className="min-w-0">
                      <Link
                        href={`/admin/produtos/${product.id}`}
                        className="block truncate text-sm font-medium text-white transition-colors hover:text-brand-soft"
                      >
                        {product.title}
                      </Link>
                      <p className="mt-0.5 truncate text-xs text-muted">
                        {product.categoryName ?? "Sem categoria"} ·{" "}
                        {relativeTime(product.createdAt)}
                      </p>
                      {status === "scheduled" ? (
                        <p className="mt-0.5 text-xs text-warning">
                          Agendado para {formatDateTime(product.publishAt ?? 0)}
                        </p>
                      ) : null}
                    </div>
                  </div>

                  <div className="flex items-baseline gap-2 md:block">
                    <span className="text-sm font-semibold text-white">
                      {formatBRL(product.priceCents)}
                    </span>
                    {product.originalPriceCents ? (
                      <span className="text-xs text-muted-2 line-through md:mt-0.5 md:block">
                        {formatBRL(product.originalPriceCents)}
                      </span>
                    ) : null}
                  </div>

                  <div>
                    <StatusBadge status={status} />
                  </div>

                  <div className="flex items-center gap-1.5 md:justify-end">
                    <Link
                      href={`/admin/produtos/${product.id}`}
                      aria-label={`Editar ${product.title}`}
                      title="Editar"
                      className="grid h-8 w-8 place-items-center rounded-lg border border-line text-muted transition-colors hover:border-line-strong hover:text-white"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </Link>
                    <DeleteButton
                      action={deleteProductAction}
                      id={product.id}
                      confirmMessage={`Excluir a oferta "${product.title}"? Essa ação não pode ser desfeita.`}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <span className="grid h-12 w-12 place-items-center rounded-xl border border-line bg-white/5 text-muted">
              <Package className="h-5 w-5" />
            </span>
            <h2 className="mt-4 text-sm font-semibold text-white">
              Nenhum produto encontrado
            </h2>
            <p className="mt-1.5 max-w-sm text-sm text-muted">
              {q
                ? `Não encontramos resultados para “${q}”.`
                : "Cadastre sua primeira oferta para começar."}
            </p>
            <Link
              href="/admin/produtos/novo"
              className="mt-5 inline-flex h-10 items-center gap-2 rounded-full bg-brand px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-soft"
            >
              <Plus className="h-4 w-4" />
              Nova oferta
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
