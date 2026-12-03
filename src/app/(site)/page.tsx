/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Flame,
  LayoutGrid,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from "lucide-react";

import { CategoryCard } from "@/components/site/category-card";
import { ProductCard } from "@/components/site/product-card";
import { SectionHeading } from "@/components/site/section-heading";
import { discountPercent, formatBRL } from "@/lib/format";
import {
  getCategoriesWithCounts,
  getFeaturedProducts,
  getLatestPublicProducts,
  getPublicProductsCount,
} from "@/lib/queries";

export const dynamic = "force-dynamic";

const TRUST_ITEMS = [
  {
    icon: BadgeCheck,
    title: "Curadoria real",
    description: "Cada oferta é revisada antes de entrar no ar.",
  },
  {
    icon: TrendingUp,
    title: "Preço de creator",
    description: "Descontos e cupons selecionados do TikTok Shop.",
  },
  {
    icon: ShieldCheck,
    title: "Compra segura",
    description: "Você finaliza direto na plataforma oficial.",
  },
];

export default function HomePage() {
  const featured = getFeaturedProducts(4);
  const latest = getLatestPublicProducts(8);
  const categories = getCategoriesWithCounts();
  const totalProducts = getPublicProductsCount();

  const spotlight = featured[0] ?? latest[0] ?? null;
  const spotlightDiscount = spotlight
    ? discountPercent(spotlight.priceCents, spotlight.originalPriceCents)
    : null;
  const sideProducts = featured.slice(1, 3);

  return (
    <div>
      <section className="relative overflow-hidden border-b border-line">
        <div className="pointer-events-none absolute inset-0 grid-lines" />
        <div className="pointer-events-none absolute inset-0 grid-noise" />
        <div className="relative mx-auto grid w-full max-w-7xl gap-14 px-4 py-16 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:px-8 lg:py-24">
          <div className="animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white/5 px-3.5 py-1.5 text-xs font-medium text-muted">
              <Sparkles className="h-3.5 w-3.5 text-brand" />
              Curadoria diária do TikTok Shop
            </span>

            <h1 className="mt-5 text-4xl font-semibold leading-[1.05] tracking-tight text-white sm:text-5xl lg:text-6xl">
              Achados virais com{" "}
              <span className="text-gradient">preço de creator</span>.
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
              O EcomFast garimpa as melhores promoções do TikTok Shop e publica
              só o que vale a pena. Descubra tendências, compare preços e
              aproveite antes de todo mundo.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/produtos"
                className="group inline-flex h-12 items-center gap-2 rounded-full bg-brand px-6 text-sm font-semibold text-white shadow-[0_18px_40px_-18px_rgba(254,44,85,0.9)] transition-all hover:bg-brand-soft hover:shadow-[0_20px_50px_-16px_rgba(254,44,85,0.9)]"
              >
                Explorar ofertas
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link
                href="/categorias"
                className="inline-flex h-12 items-center gap-2 rounded-full border border-line bg-white/5 px-6 text-sm font-semibold text-white transition-colors hover:border-line-strong hover:bg-white/10"
              >
                <LayoutGrid className="h-4 w-4" />
                Ver categorias
              </Link>
            </div>

            <dl className="mt-10 grid max-w-md grid-cols-3 gap-4 border-t border-line pt-6">
              <div>
                <dt className="text-xs text-muted-2">Ofertas ativas</dt>
                <dd className="mt-1 text-2xl font-semibold tracking-tight text-white">
                  {totalProducts}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-2">Categorias</dt>
                <dd className="mt-1 text-2xl font-semibold tracking-tight text-white">
                  {categories.length}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-2">Atualização</dt>
                <dd className="mt-1 text-2xl font-semibold tracking-tight text-white">
                  Diária
                </dd>
              </div>
            </dl>
          </div>

          {spotlight ? (
            <div className="relative animate-fade-up">
              <div className="pointer-events-none absolute -inset-10 rounded-[3rem] bg-gradient-to-tr from-brand/25 via-transparent to-aqua/20 blur-3xl" />

              <div className="relative grid grid-cols-2 gap-3 pb-14 sm:gap-4">
                <Link
                  href={`/produtos/${spotlight.slug}`}
                  className="group col-span-2 overflow-hidden rounded-3xl border border-line bg-surface shadow-[0_30px_80px_-40px_rgba(0,0,0,0.9)]"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-[#f3f3f5]">
                    {spotlight.imageUrl ? (
                      <img
                        src={spotlight.imageUrl}
                        alt={spotlight.title}
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                      />
                    ) : null}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />

                    <div className="absolute left-4 top-4 flex items-center gap-2">
                      {spotlightDiscount ? (
                        <span className="rounded-full bg-brand px-3 py-1 text-xs font-bold text-white">
                          -{spotlightDiscount}%
                        </span>
                      ) : null}
                      <span className="inline-flex items-center gap-1 rounded-full bg-black/55 px-3 py-1 text-[11px] font-medium text-white backdrop-blur">
                        <Flame className="h-3 w-3 text-brand-soft" />
                        Mais desejado
                      </span>
                    </div>

                    <div className="absolute inset-x-4 bottom-4">
                      <p className="text-[11px] font-medium uppercase tracking-wider text-white/60">
                        {spotlight.categoryName ?? "TikTok Shop"}
                      </p>
                      <p className="mt-1 line-clamp-1 text-base font-semibold text-white">
                        {spotlight.title}
                      </p>
                      <div className="mt-1.5 flex items-baseline gap-2">
                        <span className="text-xl font-bold text-white">
                          {formatBRL(spotlight.priceCents)}
                        </span>
                        {spotlight.originalPriceCents ? (
                          <span className="text-xs text-white/50 line-through">
                            {formatBRL(spotlight.originalPriceCents)}
                          </span>
                        ) : null}
                      </div>
                    </div>
                  </div>
                </Link>

                {sideProducts.map((product) => (
                  <Link
                    key={product.id}
                    href={`/produtos/${product.slug}`}
                    className="group overflow-hidden rounded-2xl border border-line bg-surface"
                  >
                    <div className="relative aspect-square overflow-hidden bg-[#f3f3f5]">
                      {product.imageUrl ? (
                        <img
                          src={product.imageUrl}
                          alt={product.title}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : null}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                      <div className="absolute inset-x-3 bottom-3">
                        <p className="line-clamp-1 text-xs font-medium text-white">
                          {product.title}
                        </p>
                        <p className="text-sm font-bold text-white">
                          {formatBRL(product.priceCents)}
                        </p>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>

              <div className="absolute bottom-0 left-1/2 hidden -translate-x-1/2 animate-float items-center gap-2 rounded-full border border-line bg-ink/90 px-4 py-2 text-xs font-medium text-white shadow-xl backdrop-blur sm:flex">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-success" />
                </span>
                Ofertas atualizadas hoje
              </div>
            </div>
          ) : null}
        </div>
      </section>

      <section className="border-b border-line bg-ink-2/60">
        <div className="mx-auto grid w-full max-w-7xl gap-4 px-4 py-6 sm:grid-cols-3 sm:px-6 lg:px-8">
          {TRUST_ITEMS.map((item) => (
            <div key={item.title} className="flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-line bg-white/5 text-aqua">
                <item.icon className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-semibold text-white">{item.title}</p>
                <p className="text-xs leading-relaxed text-muted">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {categories.length > 0 ? (
        <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Navegue por estilo"
            title="Categorias em destaque"
            description="Encontre o próximo achado filtrando pelo que você mais gosta."
            href="/categorias"
          />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {categories.slice(0, 6).map((category) => (
              <CategoryCard key={category.id} category={category} />
            ))}
          </div>
        </section>
      ) : null}

      {featured.length > 0 ? (
        <section className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Seleção da semana"
            title="Ofertas em alta"
            description="Os produtos que mais chamaram atenção na curadoria do EcomFast."
            href="/produtos"
          />
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {featured.map((product, index) => (
              <ProductCard key={product.id} product={product} eager={index < 2} />
            ))}
          </div>
        </section>
      ) : null}

      <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-line bg-gradient-to-br from-brand/20 via-surface to-aqua/10 p-8 sm:p-12">
          <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-brand/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-20 -left-10 h-56 w-56 rounded-full bg-aqua/10 blur-3xl" />

          <div className="relative max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-white/70">
              <Sparkles className="h-3 w-3 text-brand-soft" />
              Não perca
            </span>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Os achados mais virais, em um só lugar.
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
              Novas promoções entram todos os dias. Salve o EcomFast e volte
              sempre para conferir o que chegou de novo no TikTok Shop.
            </p>
            <Link
              href="/produtos"
              className="group mt-7 inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-ink transition-transform hover:-translate-y-0.5"
            >
              Ver todas as ofertas
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </section>

      {latest.length > 0 ? (
        <section className="mx-auto w-full max-w-7xl px-4 pb-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Acabou de chegar"
            title="Recém publicados"
            description="As últimas ofertas aprovadas pela nossa curadoria."
            href="/produtos"
            linkLabel="Ver catálogo"
          />
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {latest.slice(0, 8).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
