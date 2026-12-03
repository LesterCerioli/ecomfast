/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  CircleDollarSign,
  Eye,
  FileText,
  Package,
  Percent,
  Plus,
  Tags,
} from "lucide-react";

import { StatusBadge } from "@/components/status-badge";
import { formatBRL, formatDateTime, relativeTime } from "@/lib/format";
import {
  getDashboardStats,
  getRecentProducts,
  getUpcomingProducts,
} from "@/lib/queries";
import { getDisplayStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

export default function AdminDashboardPage() {
  const stats = getDashboardStats();
  const recent = getRecentProducts(6);
  const upcoming = getUpcomingProducts(5);

  const cards = [
    {
      label: "Total de produtos",
      value: stats.total,
      icon: Package,
      tone: "text-white",
    },
    {
      label: "Publicados",
      value: stats.published,
      icon: Eye,
      tone: "text-success",
    },
    {
      label: "Agendados",
      value: stats.scheduled,
      icon: CalendarClock,
      tone: "text-warning",
    },
    {
      label: "Rascunhos",
      value: stats.drafts,
      icon: FileText,
      tone: "text-muted",
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-brand">
            Visão geral
          </p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-white">
            Dashboard
          </h1>
          <p className="mt-2 text-sm text-muted">
            Acompanhe as ofertas, agendamentos e a curadoria do EcomFast.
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

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map((card) => (
          <div
            key={card.label}
            className="rounded-2xl border border-line card-sheen p-4 sm:p-5"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-muted">{card.label}</p>
              <card.icon className={`h-4 w-4 ${card.tone}`} />
            </div>
            <p className="mt-3 text-3xl font-semibold tracking-tight text-white">
              {card.value}
            </p>
          </div>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="flex items-center gap-3 rounded-2xl border border-line card-sheen p-4">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand/10 text-brand">
            <Percent className="h-5 w-5" />
          </span>
          <div>
            <p className="text-xs text-muted">Desconto médio</p>
            <p className="text-xl font-semibold text-white">
              {stats.averageDiscount}%
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-2xl border border-line card-sheen p-4">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-aqua/10 text-aqua">
            <Tags className="h-5 w-5" />
          </span>
          <div>
            <p className="text-xs text-muted">Categorias</p>
            <p className="text-xl font-semibold text-white">{stats.categories}</p>
          </div>
        </div>
        <Link
          href="/admin/categorias"
          className="group flex items-center gap-3 rounded-2xl border border-line card-sheen p-4 transition-colors hover:border-line-strong"
        >
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-white/5 text-white">
            <CircleDollarSign className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <p className="text-xs text-muted">Gerenciar</p>
            <p className="text-sm font-semibold text-white">Categorias</p>
          </div>
          <ArrowRight className="ml-auto h-4 w-4 text-muted-2 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.55fr_1fr]">
        <section className="rounded-2xl border border-line bg-surface">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <div>
              <h2 className="text-sm font-semibold text-white">
                Últimos cadastros
              </h2>
              <p className="text-xs text-muted">Produtos adicionados recentemente</p>
            </div>
            <Link
              href="/admin/produtos"
              className="inline-flex items-center gap-1 text-xs font-medium text-muted transition-colors hover:text-white"
            >
              Ver todos
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recent.length > 0 ? (
            <ul className="divide-y divide-line">
              {recent.map((product) => {
                const status = getDisplayStatus(product);
                return (
                  <li key={product.id}>
                    <Link
                      href={`/admin/produtos/${product.id}`}
                      className="flex items-center gap-3 px-5 py-3.5 transition-colors hover:bg-white/[0.03]"
                    >
                      <span className="h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-[#f3f3f5]">
                        {product.imageUrl ? (
                          <img
                            src={product.imageUrl}
                            alt={product.title}
                            className="h-full w-full object-cover"
                          />
                        ) : null}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-white">
                          {product.title}
                        </span>
                        <span className="block text-xs text-muted">
                          {product.categoryName ?? "Sem categoria"} ·{" "}
                          {relativeTime(product.createdAt)}
                        </span>
                      </span>
                      <span className="hidden text-sm font-semibold text-white sm:block">
                        {formatBRL(product.priceCents)}
                      </span>
                      <StatusBadge status={status} className="shrink-0" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="px-5 py-12 text-center text-sm text-muted">
              Nenhum produto cadastrado ainda.
            </div>
          )}
        </section>

        <div className="space-y-6">
          <section className="rounded-2xl border border-line bg-surface">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <div>
                <h2 className="text-sm font-semibold text-white">
                  Próximas publicações
                </h2>
                <p className="text-xs text-muted">Agendamentos automáticos</p>
              </div>
              <CalendarClock className="h-4 w-4 text-warning" />
            </div>

            {upcoming.length > 0 ? (
              <ul className="divide-y divide-line">
                {upcoming.map((product) => (
                  <li key={product.id} className="px-5 py-3.5">
                    <Link
                      href={`/admin/produtos/${product.id}`}
                      className="block"
                    >
                      <p className="truncate text-sm font-medium text-white">
                        {product.title}
                      </p>
                      <p className="mt-0.5 text-xs text-warning">
                        {formatDateTime(product.publishAt ?? 0)}
                      </p>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="px-5 py-10 text-center text-sm text-muted">
                Nenhuma publicação agendada.
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-line bg-gradient-to-br from-brand/15 via-surface to-aqua/10 p-5">
            <h2 className="text-sm font-semibold text-white">
              Pronto para publicar?
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-muted">
              Cadastre a URL do produto, busque a imagem automaticamente e
              agende a melhor hora para aparecer na loja.
            </p>
            <Link
              href="/admin/produtos/novo"
              className="mt-4 inline-flex h-10 items-center gap-2 rounded-full bg-white px-4 text-sm font-semibold text-ink transition-transform hover:-translate-y-0.5"
            >
              <Plus className="h-4 w-4" />
              Criar anúncio
            </Link>
          </section>
        </div>
      </div>
    </div>
  );
}
