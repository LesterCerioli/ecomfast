/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import {
  ArrowLeft,
  BadgeCheck,
  ChevronRight,
  ExternalLink,
  ShieldCheck,
  Tag,
  Truck,
} from "lucide-react";

import { ProductCard } from "@/components/site/product-card";
import { discountPercent, formatBRL } from "@/lib/format";
import {
  getPublicProductBySlug,
  getRelatedProducts,
} from "@/lib/queries";

export const dynamic = "force-dynamic";

const getProduct = cache(getPublicProductBySlug);

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = getProduct(slug);

  if (!product) {
    return { title: "Oferta não encontrada" };
  }

  return {
    title: product.title,
    description:
      product.description ??
      `Confira a oferta de ${product.title} selecionada pelo EcomFast.`,
    openGraph: {
      title: product.title,
      description:
        product.description ??
        `Confira a oferta de ${product.title} no EcomFast.`,
      images: product.imageUrl ? [{ url: product.imageUrl }] : undefined,
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getProduct(slug);

  if (!product) {
    notFound();
  }

  const discount = discountPercent(product.priceCents, product.originalPriceCents);
  const related = getRelatedProducts(product, 4);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.description ?? undefined,
    image: product.imageUrl ?? undefined,
    category: product.categoryName ?? undefined,
    offers: {
      "@type": "Offer",
      price: (product.priceCents / 100).toFixed(2),
      priceCurrency: "BRL",
      availability: "https://schema.org/InStock",
      url: product.affiliateUrl,
    },
  };

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <nav className="flex flex-wrap items-center gap-1.5 text-xs text-muted-2">
        <Link href="/" className="transition-colors hover:text-white">
          Início
        </Link>
        <ChevronRight className="h-3 w-3" />
        <Link href="/produtos" className="transition-colors hover:text-white">
          Ofertas
        </Link>
        {product.categorySlug ? (
          <>
            <ChevronRight className="h-3 w-3" />
            <Link
              href={`/categorias/${product.categorySlug}`}
              className="transition-colors hover:text-white"
            >
              {product.categoryName}
            </Link>
          </>
        ) : null}
        <ChevronRight className="h-3 w-3" />
        <span className="max-w-[16rem] truncate text-muted">
          {product.title}
        </span>
      </nav>

      <div className="mt-6 grid gap-10 lg:grid-cols-2 lg:gap-14">
        <div>
          <div className="relative aspect-square overflow-hidden rounded-3xl border border-line bg-[#f3f3f5]">
            {product.imageUrl ? (
              <img
                src={product.imageUrl}
                alt={product.title}
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="flex h-full w-full items-center justify-center text-sm text-[#9a9aa4]">
                Imagem indisponível
              </span>
            )}

            <div className="absolute left-4 top-4 flex items-center gap-2">
              {discount ? (
                <span className="rounded-full bg-brand px-3 py-1.5 text-sm font-bold text-white shadow-lg">
                  -{discount}%
                </span>
              ) : null}
              {product.featured ? (
                <span className="rounded-full bg-black/60 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur">
                  Em alta
                </span>
              ) : null}
            </div>
          </div>

          <div className="mt-3 flex items-center gap-2 rounded-2xl border border-line bg-surface/60 px-4 py-3 text-xs text-muted">
            <BadgeCheck className="h-4 w-4 shrink-0 text-aqua" />
            Oferta verificada pela curadoria do EcomFast. Imagem e preço podem
            variar na página oficial.
          </div>
        </div>

        <div className="lg:sticky lg:top-24 lg:self-start">
          {product.categoryName ? (
            <Link
              href={`/categorias/${product.categorySlug}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white/5 px-3 py-1 text-xs font-medium text-muted transition-colors hover:text-white"
            >
              <Tag className="h-3 w-3" />
              {product.categoryName}
            </Link>
          ) : null}

          <h1 className="mt-4 text-3xl font-semibold leading-tight tracking-tight text-white sm:text-4xl">
            {product.title}
          </h1>

          {product.description ? (
            <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">
              {product.description}
            </p>
          ) : null}

          <div className="mt-7 rounded-2xl border border-line bg-surface p-5">
            <p className="text-xs font-medium uppercase tracking-widest text-muted-2">
              Preço promocional
            </p>
            <div className="mt-1.5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="text-4xl font-bold tracking-tight text-white">
                {formatBRL(product.priceCents)}
              </span>
              {product.originalPriceCents ? (
                <span className="text-sm text-muted-2 line-through">
                  {formatBRL(product.originalPriceCents)}
                </span>
              ) : null}
              {discount ? (
                <span className="rounded-full bg-success/15 px-2.5 py-1 text-xs font-semibold text-success">
                  Economize {discount}%
                </span>
              ) : null}
            </div>
            <p className="mt-2 text-xs text-muted-2">
              Preço e disponibilidade sujeitos a alteração no TikTok Shop.
            </p>

            <a
              href={product.affiliateUrl}
              target="_blank"
              rel="noopener noreferrer sponsored"
              className="group mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand text-sm font-semibold text-white shadow-[0_18px_40px_-20px_rgba(254,44,85,0.95)] transition-all hover:bg-brand-soft"
            >
              Comprar no TikTok Shop
              <ExternalLink className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>

            <Link
              href="/produtos"
              className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-line text-sm font-medium text-white transition-colors hover:bg-white/5"
            >
              <ArrowLeft className="h-4 w-4" />
              Continuar explorando
            </Link>
          </div>

          <ul className="mt-6 grid gap-3 text-sm">
            <li className="flex items-start gap-3 text-muted">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-success" />
              Compra finalizada com segurança na plataforma oficial do TikTok Shop.
            </li>
            <li className="flex items-start gap-3 text-muted">
              <Truck className="mt-0.5 h-4 w-4 shrink-0 text-aqua" />
              Frete, prazos e cupons definidos diretamente pelo vendedor.
            </li>
            <li className="flex items-start gap-3 text-muted">
              <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-soft" />
              O EcomFast pode receber comissão por compras realizadas via links
              de afiliado.
            </li>
          </ul>
        </div>
      </div>

      {related.length > 0 ? (
        <section className="mt-20 border-t border-line pt-10">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-brand">
                Você também vai gostar
              </p>
              <h2 className="mt-1 text-2xl font-semibold tracking-tight text-white">
                Ofertas relacionadas
              </h2>
            </div>
            <Link
              href={
                product.categorySlug
                  ? `/categorias/${product.categorySlug}`
                  : "/produtos"
              }
              className="text-sm font-medium text-muted transition-colors hover:text-white"
            >
              Ver categoria
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
