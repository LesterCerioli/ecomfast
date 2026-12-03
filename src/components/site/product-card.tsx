/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { ArrowUpRight, ImageOff } from "lucide-react";

import { discountPercent, formatBRL } from "@/lib/format";
import type { Product } from "@/lib/types";

export function ProductCard({
  product,
  eager = false,
}: {
  product: Product;
  eager?: boolean;
}) {
  const discount = discountPercent(product.priceCents, product.originalPriceCents);
  const href = `/produtos/${product.slug}`;

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-3xl border border-line card-sheen transition-all duration-300 hover:-translate-y-1 hover:border-line-strong hover:shadow-[0_28px_70px_-34px_rgba(254,44,85,0.55)]">
      <Link
        href={href}
        className="relative block aspect-square overflow-hidden bg-[#f3f3f5]"
        aria-label={product.title}
      >
        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.title}
            loading={eager ? "eager" : "lazy"}
            className="h-full w-full object-cover transition-transform duration-500 will-change-transform group-hover:scale-[1.05]"
          />
        ) : (
          <span className="flex h-full w-full flex-col items-center justify-center gap-2 text-[#a3a3ad]">
            <ImageOff className="h-8 w-8" />
            <span className="text-xs font-medium">Sem imagem</span>
          </span>
        )}

        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-3">
          {discount ? (
            <span className="rounded-full bg-brand px-2.5 py-1 text-xs font-bold text-white shadow-[0_6px_20px_-6px_rgba(254,44,85,0.9)]">
              -{discount}%
            </span>
          ) : (
            <span />
          )}
          {product.featured ? (
            <span className="rounded-full bg-black/55 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-white backdrop-blur">
              Em alta
            </span>
          ) : null}
        </div>
      </Link>

      <div className="flex flex-1 flex-col gap-2.5 p-4">
        {product.categoryName ? (
          <Link
            href={`/categorias/${product.categorySlug}`}
            className="w-fit text-[11px] font-medium uppercase tracking-wider text-muted-2 transition-colors hover:text-aqua"
          >
            {product.categoryName}
          </Link>
        ) : null}

        <h3 className="line-clamp-2 min-h-[2.6em] text-sm font-semibold leading-snug text-white">
          <Link href={href} className="transition-colors hover:text-brand-soft">
            {product.title}
          </Link>
        </h3>

        <div className="mt-auto pt-1">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className="text-xl font-bold tracking-tight text-white">
              {formatBRL(product.priceCents)}
            </span>
            {product.originalPriceCents ? (
              <span className="text-xs text-muted-2 line-through">
                {formatBRL(product.originalPriceCents)}
              </span>
            ) : null}
          </div>

          <Link
            href={href}
            className="mt-3 flex h-10 items-center justify-center gap-1.5 rounded-xl border border-line bg-white/5 text-sm font-semibold text-white transition-colors group-hover:border-transparent group-hover:bg-brand"
          >
            Ver oferta
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
