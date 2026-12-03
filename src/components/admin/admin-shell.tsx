"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Plus,
  Tags,
  Zap,
} from "lucide-react";

import { logoutAction } from "@/app/admin/actions";
import { cn } from "@/lib/cn";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/produtos", label: "Produtos", icon: Package, exact: false },
  { href: "/admin/categorias", label: "Categorias", icon: Tags, exact: false },
];

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-1">
      {NAV.map((item) => {
        const active = item.exact
          ? pathname === item.href
          : pathname.startsWith(item.href);
        const Icon = item.icon;

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
              active
                ? "bg-white/10 text-white"
                : "text-muted hover:bg-white/5 hover:text-white",
            )}
          >
            <Icon
              className={cn(
                "h-4 w-4",
                active ? "text-brand" : "text-muted-2 group-hover:text-white",
              )}
            />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center border-b border-line px-5">
        <Link href="/admin" className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand to-brand-soft shadow-[0_0_24px_-4px_rgba(254,44,85,0.8)]">
            <Zap className="h-5 w-5 text-white" fill="currentColor" />
          </span>
          <span className="text-lg font-semibold tracking-tight">
            Ecom<span className="text-brand">Fast</span>
          </span>
        </Link>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-5">
        <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-2">
          Painel
        </p>
        <NavLinks onNavigate={onNavigate} />

        <div className="mt-6 px-1">
          <Link
            href="/admin/produtos/novo"
            onClick={onNavigate}
            className="flex h-10 items-center justify-center gap-2 rounded-xl bg-brand text-sm font-semibold text-white transition-colors hover:bg-brand-soft"
          >
            <Plus className="h-4 w-4" />
            Nova oferta
          </Link>
        </div>

        <div className="mt-6 border-t border-line pt-4">
          <Link
            href="/"
            target="_blank"
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted transition-colors hover:bg-white/5 hover:text-white"
          >
            <ExternalLink className="h-4 w-4 text-muted-2" />
            Ver loja pública
          </Link>
        </div>
      </div>

      <div className="border-t border-line p-3">
        <div className="mb-3 flex items-center gap-3 rounded-xl px-2 py-1.5">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-aqua/30 to-brand/30 text-xs font-bold text-white">
            AD
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-white">Administrador</p>
            <p className="truncate text-[11px] text-muted-2">Equipe EcomFast</p>
          </div>
        </div>
        <form action={logoutAction}>
          <button
            type="submit"
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted transition-colors hover:bg-danger/10 hover:text-danger"
          >
            <LogOut className="h-4 w-4" />
            Sair
          </button>
        </form>
      </div>
    </div>
  );
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen bg-ink">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-line bg-ink-2 lg:block">
        <SidebarContent />
      </aside>

      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Fechar menu"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          />
          <aside className="absolute inset-y-0 left-0 w-72 border-r border-line bg-ink-2">
            <SidebarContent onNavigate={() => setOpen(false)} />
          </aside>
        </div>
      ) : null}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line glass px-4 sm:px-6 lg:hidden">
          <button
            type="button"
            aria-label="Abrir menu"
            onClick={() => setOpen(true)}
            className="grid h-10 w-10 place-items-center rounded-xl border border-line text-white"
          >
            <Menu className="h-5 w-5" />
          </button>
          <Link href="/admin" className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-brand to-brand-soft">
              <Zap className="h-4 w-4 text-white" fill="currentColor" />
            </span>
            <span className="font-semibold tracking-tight">
              Ecom<span className="text-brand">Fast</span>
            </span>
          </Link>
          <Link
            href="/"
            target="_blank"
            className="ml-auto grid h-10 w-10 place-items-center rounded-xl border border-line text-muted"
            aria-label="Ver loja"
          >
            <ExternalLink className="h-4 w-4" />
          </Link>
        </header>

        <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
          {children}
        </main>
      </div>
    </div>
  );
}
