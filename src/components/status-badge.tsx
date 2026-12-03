import { cn } from "@/lib/cn";
import type { ProductDisplayStatus } from "@/lib/types";

const LABELS: Record<ProductDisplayStatus, string> = {
  published: "Publicado",
  scheduled: "Agendado",
  draft: "Rascunho",
};

const STYLES: Record<ProductDisplayStatus, string> = {
  published: "border-success/30 bg-success/10 text-success",
  scheduled: "border-warning/30 bg-warning/10 text-warning",
  draft: "border-line bg-white/5 text-muted",
};

export function StatusBadge({
  status,
  className,
}: {
  status: ProductDisplayStatus;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold",
        STYLES[status],
        className,
      )}
    >
      <span
        className={cn(
          "h-1.5 w-1.5 rounded-full",
          status === "published"
            ? "bg-success"
            : status === "scheduled"
              ? "bg-warning"
              : "bg-muted-2",
        )}
      />
      {LABELS[status]}
    </span>
  );
}
