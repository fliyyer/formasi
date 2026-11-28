export function formatNumber(value: number): string {
  return new Intl.NumberFormat("id-ID").format(value);
}

export function formatRupiah(value: number | null): string {
  if (value === null || Number.isNaN(value)) return "-";
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatRupiahCompact(value: number | null): string {
  if (value === null || Number.isNaN(value)) return "-";
  if (value >= 1_000_000) {
    const jt = value / 1_000_000;
    const formatted = Number.isInteger(jt)
      ? jt.toString()
      : jt.toFixed(1).replace(".", ",");
    return `Rp ${formatted} jt`;
  }
  return formatRupiah(value);
}

export function formatGajiRange(
  min: number | null,
  max: number | null,
  compact = false
): string {
  const fmt = compact ? formatRupiahCompact : formatRupiah;
  if (min !== null && max !== null) {
    if (min === max) return fmt(min);
    return `${fmt(min)} – ${fmt(max)}`;
  }
  if (min !== null) return `Mulai ${fmt(min)}`;
  if (max !== null) return `Hingga ${fmt(max)}`;
  return "Tidak dicantumkan";
}

export function parseJurusanList(raw: string | null): string[] {
  if (!raw) return [];
  return raw
    .split("/")
    .map((s) => s.trim())
    .filter(Boolean);
}

export function sanitizeRequirementHtml(raw: string): string {
  const allowed = new Set([
    "b",
    "strong",
    "i",
    "em",
    "u",
    "br",
    "p",
    "ul",
    "ol",
    "li",
  ]);
  return raw
    .replace(/<[a-z/][^>]*>/gi, (tag) => {
      const match = tag.match(/^<\s*(\/?)\s*([a-z0-9]+)/i);
      if (match && allowed.has(match[2].toLowerCase())) {
        return `<${match[1]}${match[2].toLowerCase()}>`;
      }
      return "";
    })
    .replace(/\r?\n/g, "<br>");
}

export function getJenisFormasiBadgeClass(jenis: string): string {
  const norm = jenis ? jenis.trim().toUpperCase() : "";

  if (norm.includes("LULUSAN TERBAIK") || norm.includes("CUMLAUDE")) {
    return "border border-amber-300 bg-amber-50 text-amber-900";
  }
  if (norm.includes("DISABILITAS")) {
    return "border border-purple-200 bg-purple-50 text-purple-900";
  }
  if (
    norm.includes("PAPUA") ||
    norm.includes("KALIMANTAN") ||
    norm.includes("3T") ||
    norm.includes("DIASPORA")
  ) {
    return "border border-emerald-200 bg-emerald-50 text-emerald-900";
  }
  // Default: UMUM
  return "border border-blue-200/80 bg-blue-50 text-blue-800";
}

