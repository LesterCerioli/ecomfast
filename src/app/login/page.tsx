import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, BadgeCheck, Sparkles, Zap } from "lucide-react";

import { isAuthenticated } from "@/lib/auth";
import { LoginForm } from "./login-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Entrar",
  description: "Acesse o painel administrativo do EcomFast.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  if (await isAuthenticated()) {
    redirect("/admin");
  }

  const params = await searchParams;
  const next =
    typeof params.next === "string" && params.next.startsWith("/")
      ? params.next
      : "/admin";
  const showDemoHint = !process.env.ADMIN_PASSWORD;

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <aside className="relative hidden overflow-hidden border-r border-line bg-ink-2 p-12 lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute inset-0 grid-lines" />
        <div className="pointer-events-none absolute inset-0 grid-noise" />

        <Link href="/" className="relative flex items-center gap-2.5">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-brand to-brand-soft shadow-[0_0_28px_-4px_rgba(254,44,85,0.8)]">
            <Zap className="h-5 w-5 text-white" fill="currentColor" />
          </span>
          <span className="text-xl font-semibold tracking-tight">
            Ecom<span className="text-brand">Fast</span>
          </span>
        </Link>

        <div className="relative max-w-md">
          <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white/5 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-muted">
            <Sparkles className="h-3 w-3 text-brand" />
            Painel do creator
          </span>
          <h1 className="mt-5 text-4xl font-semibold leading-tight tracking-tight text-white">
            Publique achados virais em{" "}
            <span className="text-gradient">poucos cliques</span>.
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-muted">
            Cadastre anúncios do TikTok Shop, busque a imagem direto da URL e
            agende a publicação para o momento perfeito.
          </p>

          <ul className="mt-8 space-y-3 text-sm text-muted">
            <li className="flex items-center gap-3">
              <BadgeCheck className="h-4 w-4 text-aqua" />
              Cadastro com busca automática de imagem
            </li>
            <li className="flex items-center gap-3">
              <BadgeCheck className="h-4 w-4 text-aqua" />
              Agendamento de publicação
            </li>
            <li className="flex items-center gap-3">
              <BadgeCheck className="h-4 w-4 text-aqua" />
              Categorias e curadoria organizada
            </li>
          </ul>
        </div>

        <p className="relative text-xs text-muted-2">
          © {new Date().getFullYear()} EcomFast. Área restrita à equipe.
        </p>
      </aside>

      <main className="relative flex items-center justify-center px-4 py-12 sm:px-8">
        <div className="w-full max-w-sm">
          <Link
            href="/"
            className="mb-8 inline-flex items-center gap-1.5 text-xs font-medium text-muted transition-colors hover:text-white lg:hidden"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Voltar para a loja
          </Link>

          <div className="flex items-center gap-2.5 lg:hidden">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-brand to-brand-soft">
              <Zap className="h-5 w-5 text-white" fill="currentColor" />
            </span>
            <span className="text-xl font-semibold tracking-tight">
              Ecom<span className="text-brand">Fast</span>
            </span>
          </div>

          <h2 className="mt-6 text-2xl font-semibold tracking-tight text-white lg:mt-0">
            Bem-vindo de volta
          </h2>
          <p className="mt-2 text-sm text-muted">
            Entre com sua senha para gerenciar as ofertas publicadas.
          </p>

          <LoginForm next={next} showDemoHint={showDemoHint} />

          <p className="mt-6 text-center text-xs text-muted-2">
            <Link href="/" className="transition-colors hover:text-white">
              Ir para a loja pública
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
