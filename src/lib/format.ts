const numberId = new Intl.NumberFormat("id-ID");

export function formatCount(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return "0";
  if (value >= 1_000_000_000) return `${numberId.format(Number((value / 1_000_000_000).toFixed(1)))} M`;
  if (value >= 1_000_000) return `${numberId.format(Number((value / 1_000_000).toFixed(1)))} jt`;
  if (value >= 1_000) return `${numberId.format(Number((value / 1_000).toFixed(1)))} rb`;
  return numberId.format(value);
}

export function rupiah(value: number): string {
  return `Rp ${numberId.format(Math.max(0, Math.round(value)))}`;
}

export function hashCode(text: string): number {
  let hash = 0;
  for (let i = 0; i < text.length; i += 1) hash = (hash * 31 + text.charCodeAt(i)) | 0;
  return Math.abs(hash);
}

export function clockNow(): string {
  return new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit" }).format(new Date());
}

export function extractHashtags(text: string): string[] {
  return [...new Set((text.match(/#[\p{L}\p{N}_]+/gu) ?? []).map((tag) => tag.toLowerCase()))];
}

export function normalizeTags(caption: string, extra: string[]): string[] {
  const fromCaption = extractHashtags(caption);
  const fromExtra = extra.map((tag) => `#${tag.replace(/^#/, "").toLowerCase()}`).filter((tag) => tag.length > 1);
  return [...new Set([...fromCaption, ...fromExtra])];
}

export function initials(name: string): string {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase() ?? "").join("");
}
