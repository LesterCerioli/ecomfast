const brl = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

const dateTime = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

const shortDate = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "short",
});

export function formatBRL(cents: number): string {
  return brl.format(cents / 100);
}

export function discountPercent(
  priceCents: number,
  originalPriceCents: number | null | undefined,
): number | null {
  if (!originalPriceCents || originalPriceCents <= priceCents) return null;
  return Math.round(((originalPriceCents - priceCents) / originalPriceCents) * 100);
}

export function formatDateTime(ms: number): string {
  return dateTime.format(new Date(ms));
}

export function formatShortDate(ms: number): string {
  return shortDate.format(new Date(ms));
}

export function toDateTimeLocalValue(ms: number | null): string {
  if (!ms) return "";
  const date = new Date(ms);
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate(),
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function relativeTime(ms: number): string {
  const diff = Date.now() - ms;
  const minutes = Math.round(diff / 60000);
  if (minutes < 1) return "agora";
  if (minutes < 60) return `há ${minutes} min`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `há ${hours} h`;
  const days = Math.round(hours / 24);
  if (days < 30) return `há ${days} d`;
  return formatShortDate(ms);
}
