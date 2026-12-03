import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, FolderOpen, Tags } from "lucide-react";

import { CategoryForm } from "@/components/admin/category-form";
import { DeleteButton } from "@/components/admin/delete-button";
import { deleteCategoryAction } from "@/app/admin/actions";
import { getCategoriesWithCounts } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Categorias",
};

export default function AdminCategoriesPage() {
  const categories = getCategoriesWithCounts();

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-brand">
          Organização
        </p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-white">
          Categorias
        </h1>
        <p className="mt-2 text-sm text-muted">
          Crie categorias para organizar as ofertas e facilitar a navegação na
          loja.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
        <section className="h-fit rounded-2xl border border-line bg-surface p-5">
          <div className="mb-5 flex items-center gap-2">
            <Tags className="h-4 w-4 text-brand" />
            <h2 className="text-sm font-semibold text-white">Nova categoria</h2>
          </div>
          <CategoryForm />
          <p className="mt-4 text-xs leading-relaxed text-muted-2">
            Ao excluir uma categoria, os produtos vinculados continuam no
            catálogo, mas ficam sem categoria.
          </p>
        </section>

        <section className="overflow-hidden rounded-2xl border border-line bg-surface">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <div>
              <h2 className="text-sm font-semibold text-white">
                Categorias cadastradas
              </h2>
              <p className="text-xs text-muted">
                {categories.length}{" "}
                {categories.length === 1 ? "categoria" : "categorias"}
              </p>
            </div>
            <FolderOpen className="h-4 w-4 text-muted-2" />
          </div>

          {categories.length > 0 ? (
            <ul className="divide-y divide-line">
              {categories.map((category) => (
                <li
                  key={category.id}
                  className="flex items-center gap-3 px-4 py-3.5 sm:px-5"
                >
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-line bg-white/5 text-lg">
                    {category.emoji ?? "🛍️"}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-white">
                      {category.name}
                    </p>
                    <p className="text-xs text-muted">
                      /{category.slug} · {category.productCount}{" "}
                      {category.productCount === 1 ? "oferta ativa" : "ofertas ativas"}
                    </p>
                  </div>
                  <Link
                    href={`/categorias/${category.slug}`}
                    target="_blank"
                    className="hidden items-center gap-1 text-xs font-medium text-muted transition-colors hover:text-white sm:flex"
                  >
                    Ver
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <DeleteButton
                    action={deleteCategoryAction}
                    id={category.id}
                    confirmMessage={`Excluir a categoria "${category.name}"? Os produtos vinculados ficarão sem categoria.`}
                  />
                </li>
              ))}
            </ul>
          ) : (
            <div className="px-5 py-14 text-center text-sm text-muted">
              Nenhuma categoria cadastrada.
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
