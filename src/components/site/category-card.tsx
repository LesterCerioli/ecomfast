import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import type { CategoryWithCount } from "@/lib/types";

export function CategoryCard({ category }: { category: CategoryWithCount }) {
  return (
    <Link
      href={`/categorias/${category.slug}`}
      className="group relative flex items-center gap-4 overflow-hidden rounded-2xl border border-line card-sheen p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-line-strong"
    >
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-line bg-white/5 text-2xl transition-colors group-hover:border-brand/40 group-hover:bg-brand/10">
        {category.emoji ?? "🛍️"}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold text-white">
          {category.name}
        </span>
        <span className="block text-xs text-muted">
          {category.productCount}{" "}
          {category.productCount === 1 ? "oferta" : "ofertas"}
        </span>
      </span>
      <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-2 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand" />
    </Link>
  );
}
