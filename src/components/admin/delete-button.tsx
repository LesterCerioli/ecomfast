"use client";

import { useFormStatus } from "react-dom";
import { Loader2, Trash2 } from "lucide-react";

import { cn } from "@/lib/cn";

function SubmitButton({
  label,
  iconOnly,
}: {
  label: string;
  iconOnly: boolean;
}) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex items-center justify-center gap-1.5 rounded-lg border border-line text-xs font-medium text-muted transition-colors hover:border-danger/40 hover:bg-danger/10 hover:text-danger disabled:cursor-not-allowed disabled:opacity-60",
        iconOnly ? "h-8 w-8" : "h-9 px-3",
      )}
    >
      {pending ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
      ) : (
        <Trash2 className="h-3.5 w-3.5" />
      )}
      {iconOnly ? null : label}
    </button>
  );
}

export function DeleteButton({
  action,
  id,
  confirmMessage,
  label = "Excluir",
  iconOnly = true,
}: {
  action: (formData: FormData) => void | Promise<void>;
  id: number;
  confirmMessage: string;
  label?: string;
  iconOnly?: boolean;
}) {
  return (
    <form
      action={action}
      onSubmit={(event) => {
        if (!window.confirm(confirmMessage)) {
          event.preventDefault();
        }
      }}
    >
      <input type="hidden" name="id" value={id} />
      <SubmitButton label={label} iconOnly={iconOnly} />
    </form>
  );
}
