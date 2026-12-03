"use client";

import { useActionState, useEffect, useRef } from "react";
import { CheckCircle2, Loader2, Plus } from "lucide-react";

import {
  createCategoryAction,
  type CategoryFormState,
} from "@/app/admin/actions";

const initialState: CategoryFormState = {};

export function CategoryForm() {
  const [state, formAction, pending] = useActionState(
    createCategoryAction,
    initialState,
  );
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.nonce) {
      formRef.current?.reset();
    }
  }, [state.nonce]);

  return (
    <form ref={formRef} action={formAction} className="space-y-4">
      <div className="grid grid-cols-[72px_1fr] gap-3">
        <div>
          <label
            htmlFor="emoji"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted"
          >
            Ícone
          </label>
          <input
            id="emoji"
            name="emoji"
            maxLength={8}
            placeholder="🛍️"
            className="w-full rounded-xl border border-line bg-white/5 px-3 py-2.5 text-center text-lg text-white placeholder:text-muted-2 transition-colors focus:border-line-strong focus:outline-none"
          />
        </div>
        <div>
          <label
            htmlFor="name"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted"
          >
            Nome da categoria
          </label>
          <input
            id="name"
            name="name"
            required
            maxLength={48}
            placeholder="Ex.: Pet Shop"
            className="w-full rounded-xl border border-line bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder:text-muted-2 transition-colors focus:border-line-strong focus:outline-none"
          />
        </div>
      </div>

      {state.error ? (
        <p className="rounded-xl border border-danger/30 bg-danger/10 px-3.5 py-2.5 text-xs text-danger">
          {state.error}
        </p>
      ) : null}

      {state.ok ? (
        <p className="flex items-center gap-2 rounded-xl border border-success/30 bg-success/10 px-3.5 py-2.5 text-xs text-success">
          <CheckCircle2 className="h-3.5 w-3.5" />
          Categoria criada com sucesso.
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-brand text-sm font-semibold text-white transition-colors hover:bg-brand-soft disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Plus className="h-4 w-4" />
        )}
        {pending ? "Criando..." : "Criar categoria"}
      </button>
    </form>
  );
}
