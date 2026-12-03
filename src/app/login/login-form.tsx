"use client";

import { useActionState, useState } from "react";
import { Eye, EyeOff, Loader2, Lock, LogIn } from "lucide-react";

import { loginAction, type LoginState } from "@/app/admin/actions";

const initialState: LoginState = {};

export function LoginForm({
  next,
  showDemoHint,
}: {
  next: string;
  showDemoHint: boolean;
}) {
  const [state, formAction, pending] = useActionState(loginAction, initialState);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <form action={formAction} className="mt-8 space-y-4">
      <input type="hidden" name="next" value={next} />

      <div>
        <label
          htmlFor="password"
          className="mb-2 block text-sm font-medium text-white"
        >
          Senha de administrador
        </label>
        <div className="flex items-center gap-2 rounded-xl border border-line bg-white/5 px-3.5 py-3 transition-colors focus-within:border-line-strong">
          <Lock className="h-4 w-4 shrink-0 text-muted" />
          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            required
            autoFocus
            autoComplete="current-password"
            placeholder="Digite sua senha"
            className="w-full bg-transparent text-sm text-white placeholder:text-muted-2 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setShowPassword((value) => !value)}
            aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
            className="shrink-0 text-muted transition-colors hover:text-white"
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" />
            ) : (
              <Eye className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {state.error ? (
        <p className="rounded-xl border border-danger/30 bg-danger/10 px-3.5 py-2.5 text-sm text-danger">
          {state.error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand text-sm font-semibold text-white shadow-[0_18px_40px_-20px_rgba(254,44,85,0.95)] transition-all hover:bg-brand-soft disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Entrando...
          </>
        ) : (
          <>
            <LogIn className="h-4 w-4" />
            Entrar no painel
          </>
        )}
      </button>

      {showDemoHint ? (
        <p className="rounded-xl border border-line bg-white/5 px-3.5 py-2.5 text-xs text-muted">
          Ambiente de demonstração. Senha padrão:{" "}
          <code className="rounded bg-black/40 px-1.5 py-0.5 font-mono text-[11px] text-aqua">
            admin123
          </code>
        </p>
      ) : null}
    </form>
  );
}
