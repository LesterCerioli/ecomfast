"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { LayoutDashboard, Menu, Search, X, Zap } from "lucide-react";

import { cn } from "@/lib/cn";

const LINKS = [
  { href: "/", label: "Início" },
  { href: "/produtos", label: "Ofertas" },
  { href: "/categorias", label: "Categorias" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-50 border-b border-line glass">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand to-brand-soft shadow-[0_0_24px_-4px_rgba(254,44,85,0.8)]">
            <Zap className="h-5 w-5 text-white" fill="currentColor" />
          </span>
          <span className="text-lg font-semibold tracking-tight">
            Ecom<span className="text-brand">Fast</span>
          </span>
          <span className="hidden rounded-full border border-line px-2 py-0.5 text-[10px] font-medium uppercase tracking-widest text-muted sm:inline">
            TikTok Shop
          </span>
        </Link>

        <nav className="ml-4 hidden items-center gap-1 md:flex">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "rounded-full px-3.5 py-2 text-sm font-medium transition-colors",
                isActive(link.href)
                  ? "bg-white/10 text-white"
                  : "text-muted hover:bg-white/5 hover:text-white",
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <form
          action="/produtos"
          className="ml-auto hidden w-full max-w-xs items-center gap-2 rounded-full border border-line bg-white/5 px-3.5 py-2 transition-colors focus-within:border-line-strong focus-within:bg-white/[0.07] lg:flex"
        >
          <Search className="h-4 w-4 shrink-0 text-muted" />
          <input
            name="q"
            type="search"
            placeholder="Buscar achados..."
            className="w-full bg-transparent text-sm text-white placeholder:text-muted-2 focus:outline-none"
          />
        </form>

        <div className="ml-auto flex items-center gap-2 lg:ml-2">
          <Link
            href="/admin"
            className="hidden items-center gap-2 rounded-full border border-line px-3.5 py-2 text-sm font-medium text-white transition-colors hover:border-line-strong hover:bg-white/5 sm:flex"
          >
            <LayoutDashboard className="h-4 w-4" />
            Painel
          </Link>

          <button
            type="button"
            aria-label={open ? "Fechar menu" : "Abrir menu"}
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
            className="grid h-10 w-10 place-items-center rounded-full border border-line text-white transition-colors hover:bg-white/5 md:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open ? (
        <div className="border-t border-line bg-ink/95 px-4 py-4 md:hidden">
          <form
            action="/produtos"
            className="mb-3 flex items-center gap-2 rounded-xl border border-line bg-white/5 px-3 py-2.5"
          >
            <Search className="h-4 w-4 text-muted" />
            <input
              name="q"
              type="search"
              placeholder="Buscar achados..."
              className="w-full bg-transparent text-sm text-white placeholder:text-muted-2 focus:outline-none"
            />
          </form>
          <nav className="flex flex-col gap-1">
            {LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                  isActive(link.href)
                    ? "bg-white/10 text-white"
                    : "text-muted hover:bg-white/5 hover:text-white",
                )}
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/admin"
              onClick={() => setOpen(false)}
              className="mt-1 flex items-center gap-2 rounded-xl border border-line px-3 py-2.5 text-sm font-medium text-white"
            >
              <LayoutDashboard className="h-4 w-4" />
              Painel administrativo
            </Link>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
