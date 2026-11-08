export function firstSentence(text: string) {
  const trimmed = text.trim();
  const match = trimmed.match(/^.+?[.!?](?=\s|$)/);
  return match ? match[0] : trimmed;
}

export function formatPrice(value: string | number | null | undefined) {
  if (value === null || value === undefined) return "Price on request";
  const raw = String(value).trim();
  if (!raw) return "Price on request";
  if (raw.startsWith("$")) return raw;
  const numeric = Number(raw.replace(/,/g, ""));
  if (!Number.isNaN(numeric) && /^[\d,]+(\.\d+)?$/.test(raw)) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(numeric);
  }
  return raw;
}

export function workCount(count: number) {
  return count === 1 ? "1 work" : `${count} works`;
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/['"]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
