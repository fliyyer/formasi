import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowUpDown,
  Bookmark,
  Briefcase,
  Building2,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  Eye,
  Filter,
  Flame,
  LayoutGrid,
  MapPin,
  RefreshCw,
  RotateCcw,
  Scale,
  Search,
  Table2,
  TrendingUp,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { CompareFormasiModal } from "./components/CompareFormasiModal";
import { FormasiDetailModal } from "./components/FormasiDetailModal";
import { FormasiSkeleton } from "./components/FormasiSkeleton";
import { SearchableSelect } from "./components/SearchableSelect";
import { UpdatePage } from "./components/UpdatePage";
import {
  formatGajiRange,
  formatNumber,
  formatRupiahCompact,
  getJenisFormasiBadgeClass,
  parseJurusanList,
} from "./lib/format";
import { getInstansiLogoUrl } from "./lib/logos";
import type { FormasiItem, SpfResponse } from "./types/formasi";

const PAGE_SIZE_OPTIONS = [10, 20, 50, 100];
const SAVED_STORAGE_KEY = "cpns-saved-formasi-ids";
const VIEW_MODE_STORAGE_KEY = "cpns-view-mode";
const CURRENT_YEAR = new Date().getFullYear();

type QuickTab = "all" | "saved" | "big-quota" | "high-salary";
type ViewMode = "table" | "card";
type SortOption =
  | "instansi-asc"
  | "nama-asc"
  | "kuota-desc"
  | "gaji-desc"
  | "gaji-asc";

async function fetchCpnsData(): Promise<FormasiItem[]> {
  const endpoints = [
    "/data/spf.json.gz",
    "/data/spf.json",
    "/api/spf",
    "https://api-rekrutmen.bkn.go.id/portal/api/spf",
  ];

  let lastError = "Gagal mengambil data formasi CPNS.";

  for (const url of endpoints) {
    try {
      const res = await fetch(url, {
        headers: url.endsWith(".gz") ? {} : { Accept: "application/json" },
      });
      if (!res.ok) {
        lastError = `HTTP ${res.status} dari ${url}`;
        continue;
      }

      let json: SpfResponse;
      if (url.endsWith(".gz") && res.body && "DecompressionStream" in window) {
        const decompressedStream = res.body.pipeThrough(
          new DecompressionStream("gzip")
        );
        json = (await new Response(decompressedStream).json()) as SpfResponse;
      } else {
        json = (await res.json()) as SpfResponse;
      }

      if (json && !json.error && Array.isArray(json.data)) {
        return json.data.filter((item) => item.jenis_pengadaan === "CPNS");
      }
      lastError = json?.message || "Format respons API BKN tidak sesuai.";
    } catch (err) {
      lastError = err instanceof Error ? err.message : lastError;
    }
  }

  throw new Error(lastError);
}

export function App() {
  const [items, setItems] = useState<FormasiItem[]>([]);
  const [fetchedAt, setFetchedAt] = useState<Date | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentRoute, setCurrentRoute] = useState<"home" | "update">(() => {
    if (typeof window !== "undefined" && window.location.pathname === "/update") {
      return "update";
    }
    return "home";
  });

  const navigateTo = (route: "home" | "update") => {
    setCurrentRoute(route);
    if (typeof window !== "undefined") {
      const targetPath = route === "update" ? "/update" : "/";
      if (window.location.pathname !== targetPath) {
        window.history.pushState(null, "", targetPath);
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  useEffect(() => {
    const handlePopState = () => {
      setCurrentRoute(
        window.location.pathname === "/update" ? "update" : "home"
      );
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const [quickTab, setQuickTab] = useState<QuickTab>("all");
  const [viewMode, setViewMode] = useState<ViewMode>(() => {
    if (typeof window === "undefined") return "table";
    try {
      const saved = window.localStorage.getItem(VIEW_MODE_STORAGE_KEY);
      if (saved === "table" || saved === "card") return saved;
    } catch {
      // ignore
    }
    // Default: Card on mobile (<768px), Table on desktop (>=768px)
    return window.innerWidth < 768 ? "card" : "table";
  });

  const handleViewModeChange = (mode: ViewMode) => {
    setViewMode(mode);
    try {
      window.localStorage.setItem(VIEW_MODE_STORAGE_KEY, mode);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(VIEW_MODE_STORAGE_KEY);
      if (saved === "table" || saved === "card") return;
    } catch {
      // ignore
    }

    const handleResize = () => {
      const mode = window.innerWidth < 768 ? "card" : "table";
      setViewMode(mode);
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);
  const [savedIds, setSavedIds] = useState<string[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const raw = window.localStorage.getItem(SAVED_STORAGE_KEY);
      const parsed = raw ? (JSON.parse(raw) as unknown) : [];
      return Array.isArray(parsed)
        ? parsed.filter((x): x is string => typeof x === "string")
        : [];
    } catch {
      return [];
    }
  });

  const [search, setSearch] = useState("");
  const [instansiFilter, setInstansiFilter] = useState("");
  const [lokasiFilter, setLokasiFilter] = useState("");
  const [jenisFormasiFilter, setJenisFormasiFilter] = useState("");
  const [pendidikanFilter, setPendidikanFilter] = useState("");
  const [minSalary, setMinSalary] = useState<number>(0);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [isCompareOpen, setIsCompareOpen] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>("instansi-asc");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [selectedItem, setSelectedItem] = useState<FormasiItem | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchCpnsData();
      setItems(data);
      setFetchedAt(new Date());
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Terjadi kesalahan tak terduga."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetchCpnsData()
      .then((data) => {
        if (!active) return;
        setItems(data);
        setFetchedAt(new Date());
        setError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : "Terjadi kesalahan tak terduga."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  function toggleSaved(id: string) {
    setSavedIds((prev) => {
      const next = prev.includes(id)
        ? prev.filter((x) => x !== id)
        : [...prev, id];
      try {
        window.localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  }

  function toggleCompare(id: string) {
    setCompareIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((x) => x !== id);
      }
      if (prev.length >= 3) {
        alert("Maksimal 3 formasi untuk perbandingan. Hapus salah satu terlebih dahulu.");
        return prev;
      }
      return [...prev, id];
    });
  }

  const savedSet = useMemo(() => new Set(savedIds), [savedIds]);
  const compareSet = useMemo(() => new Set(compareIds), [compareIds]);

  const compareItems = useMemo(
    () => items.filter((i) => compareIds.includes(i.id)),
    [items, compareIds]
  );

  const instansiOptions = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of items) {
      counts.set(item.instansi, (counts.get(item.instansi) || 0) + 1);
    }
    return Array.from(counts.keys())
      .sort((a, b) => a.localeCompare(b, "id"))
      .map((inst) => ({
        label: inst,
        value: inst,
        count: counts.get(inst) || 0,
      }));
  }, [items]);

  const lokasiOptions = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of items) {
      counts.set(item.lokasi_formasi, (counts.get(item.lokasi_formasi) || 0) + 1);
    }
    return Array.from(counts.keys())
      .sort((a, b) => a.localeCompare(b, "id"))
      .map((lok) => ({
        label: lok,
        value: lok,
        count: counts.get(lok) || 0,
      }));
  }, [items]);

  const jenisFormasiOptions = useMemo(() => {
    return Array.from(new Set(items.map((i) => i.jenis_formasi))).sort((a, b) =>
      a.localeCompare(b, "id")
    );
  }, [items]);

  const pendidikanOptions = useMemo(() => {
    return Array.from(
      new Set(
        items
          .map((i) => i.group_pendidikan)
          .filter((v): v is string => Boolean(v && v.trim()))
      )
    ).sort((a, b) => a.localeCompare(b, "id"));
  }, [items]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = items.filter((item) => {
      if (quickTab === "saved" && !savedSet.has(item.id)) return false;
      if (quickTab === "big-quota" && item.jumlah < 500) return false;
      if (
        quickTab === "high-salary" &&
        (item.penghasilan_max ?? item.penghasilan_min ?? 0) <= 10_000_000
      ) {
        return false;
      }
      if (
        minSalary > 0 &&
        (item.penghasilan_max ?? item.penghasilan_min ?? 0) < minSalary
      ) {
        return false;
      }
      if (instansiFilter && item.instansi !== instansiFilter) return false;
      if (lokasiFilter && item.lokasi_formasi !== lokasiFilter) return false;
      if (jenisFormasiFilter && item.jenis_formasi !== jenisFormasiFilter) {
        return false;
      }
      if (pendidikanFilter && item.group_pendidikan !== pendidikanFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.nama_jabatan.toLowerCase().includes(q) ||
        item.instansi.toLowerCase().includes(q) ||
        item.lokasi_formasi.toLowerCase().includes(q) ||
        item.jabatan_kode.toLowerCase().includes(q) ||
        (item.nama_pendidikan?.toLowerCase().includes(q) ?? false)
      );
    });

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case "instansi-asc": {
          const cmp = a.instansi.localeCompare(b.instansi, "id");
          if (cmp !== 0) return cmp;
          return a.nama_jabatan.localeCompare(b.nama_jabatan, "id");
        }
        case "nama-asc":
          return a.nama_jabatan.localeCompare(b.nama_jabatan, "id");
        case "kuota-desc":
          return b.jumlah - a.jumlah;
        case "gaji-desc":
          return (
            (b.penghasilan_max ?? b.penghasilan_min ?? 0) -
            (a.penghasilan_max ?? a.penghasilan_min ?? 0)
          );
        case "gaji-asc":
          return (
            (a.penghasilan_min ?? Number.MAX_SAFE_INTEGER) -
            (b.penghasilan_min ?? Number.MAX_SAFE_INTEGER)
          );
      }
    });
  }, [
    items,
    quickTab,
    savedSet,
    instansiFilter,
    lokasiFilter,
    jenisFormasiFilter,
    pendidikanFilter,
    minSalary,
    search,
    sortBy,
  ]);

  const summary = useMemo(() => {
    let totalKuota = 0;
    let minGaji: number | null = null;
    let maxGaji: number | null = null;
    const instansiSet = new Set<string>();

    for (const item of filtered) {
      totalKuota += item.jumlah ?? 0;
      instansiSet.add(item.instansi);
      if (item.penghasilan_min !== null && item.penghasilan_min > 0) {
        minGaji =
          minGaji === null
            ? item.penghasilan_min
            : Math.min(minGaji, item.penghasilan_min);
      }
      if (item.penghasilan_max !== null && item.penghasilan_max > 0) {
        maxGaji =
          maxGaji === null
            ? item.penghasilan_max
            : Math.max(maxGaji, item.penghasilan_max);
      }
    }

    return {
      totalKuota,
      totalInstansi: instansiSet.size,
      minGaji,
      maxGaji,
    };
  }, [filtered]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const pagedItems = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, currentPage, pageSize]);

  const hasActiveFilter =
    quickTab !== "all" ||
    search.trim() !== "" ||
    instansiFilter !== "" ||
    lokasiFilter !== "" ||
    jenisFormasiFilter !== "" ||
    pendidikanFilter !== "" ||
    minSalary > 0;

  function resetFilters() {
    setQuickTab("all");
    setSearch("");
    setInstansiFilter("");
    setLokasiFilter("");
    setJenisFormasiFilter("");
    setPendidikanFilter("");
    setMinSalary(0);
    setSortBy("instansi-asc");
    setPage(1);
  }

  if (currentRoute === "update") {
    return (
      <UpdatePage
        onBack={() => navigateTo("home")}
        instansiCount={summary.totalInstansi || 9}
        formasiCount={items.length || 1108}
      />
    );
  }

  return (
    <div className="min-h-screen w-full bg-[#F4F7FB] text-slate-900">
      {/* Header */}
      <header className="w-full border-b border-slate-200 bg-white">
        <div className="flex w-full flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-white shadow-xs">
              <Briefcase className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-base font-bold tracking-tight text-slate-900 sm:text-lg">
                  Daftar Formasi CPNS
                </h1>
                <span className="inline-flex items-center rounded-md border border-primary-border bg-primary-soft px-2 py-0.5 text-[11px] font-bold text-primary">
                  CASN 2026
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium">
                Cari jabatan, cek kesesuaian jurusan, dan bandingkan estimasi penghasilan dengan mudah.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
            {fetchedAt && (
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600">
                <Clock className="h-3.5 w-3.5 text-slate-400" />
                Update{" "}
                {fetchedAt.toLocaleTimeString("id-ID", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}{" "}
                WIB
              </span>
            )}
            <a
              href="https://sscasn.bkn.go.id"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50 transition-colors"
            >
              Portal Resmi
              <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
            </a>
            <button
              type="button"
              onClick={() => void loadData()}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
              />
              Muat Ulang
            </button>
          </div>
        </div>
      </header>

      <main
        className={`w-full space-y-5 px-4 py-6 sm:px-6 lg:px-8 ${
          compareIds.length > 0 ? "pb-28 sm:pb-24" : ""
        }`}
      >

        {/* 4 Summary Cards */}
        <section
          aria-label="Ringkasan formasi CPNS"
          className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4"
        >
          <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
              <Users className="h-6 w-6" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-medium text-slate-500">
                Total Kuota Tersedia
              </div>
              {loading ? (
                <div className="mt-1.5 h-7 w-28 animate-pulse rounded bg-slate-200" />
              ) : (
                <div className="mt-0.5 flex items-baseline gap-1.5 tabular-nums">
                  <span className="font-display text-2xl font-bold text-slate-900">
                    {formatNumber(summary.totalKuota)}
                  </span>
                  <span className="text-sm font-medium text-slate-500">kursi</span>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-secondary-soft text-secondary">
              <Building2 className="h-6 w-6" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-medium text-slate-500">
                Instansi Terdata
              </div>
              {loading ? (
                <div className="mt-1.5 h-7 w-24 animate-pulse rounded bg-slate-200" />
              ) : (
                <div className="mt-0.5 flex items-baseline gap-1.5 tabular-nums">
                  <span className="font-display text-2xl font-bold text-slate-900">
                    {formatNumber(summary.totalInstansi)}
                  </span>
                  <span className="text-sm font-medium text-slate-500">Instansi</span>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <Wallet className="h-6 w-6" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-medium text-slate-500">
                Rentang Penghasilan
              </div>
              {loading ? (
                <div className="mt-1.5 h-7 w-36 animate-pulse rounded bg-slate-200" />
              ) : (
                <div className="mt-0.5 font-display text-xl font-bold text-slate-900 tabular-nums">
                  {summary.minGaji !== null || summary.maxGaji !== null
                    ? `${formatRupiahCompact(summary.minGaji)} – ${formatRupiahCompact(summary.maxGaji)}`
                    : "Tidak dicantumkan"}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-start gap-4 rounded-xl border border-amber-200 bg-amber-50/70 p-5 shadow-2xs">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
              <AlertCircle className="h-6 w-6" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold text-amber-950">
                Data Pelamar &amp; Kosong
              </div>
              <p className="mt-0.5 text-xs leading-relaxed text-amber-900 sm:text-sm">
                Belum tersedia dari API BKN. Data akan tampil otomatis saat
                sinkron.
              </p>
            </div>
          </div>
        </section>

        {/* Filter & View Switcher Card */}
        <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-2xs">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2 overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden flex-nowrap py-1">
              <button
                type="button"
                onClick={() => {
                  setQuickTab("all");
                  setPage(1);
                }}
                className={`inline-flex shrink-0 whitespace-nowrap items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors ${
                  quickTab === "all"
                    ? "bg-primary text-white"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <LayoutGrid className="h-4 w-4" />
                Semua Formasi
              </button>

              <button
                type="button"
                onClick={() => {
                  setQuickTab("saved");
                  setPage(1);
                }}
                className={`inline-flex shrink-0 whitespace-nowrap items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors ${
                  quickTab === "saved"
                    ? "bg-primary text-white"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <Bookmark className="h-4 w-4" />
                Tersimpan ({savedIds.length})
              </button>

              <button
                type="button"
                onClick={() => {
                  setQuickTab("big-quota");
                  setPage(1);
                }}
                className={`inline-flex shrink-0 whitespace-nowrap items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors ${
                  quickTab === "big-quota"
                    ? "bg-primary text-white"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <Flame className="h-4 w-4" />
                Kuota Besar (&ge;500)
              </button>

              <button
                type="button"
                onClick={() => {
                  setQuickTab("high-salary");
                  setPage(1);
                }}
                className={`inline-flex shrink-0 whitespace-nowrap items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors ${
                  quickTab === "high-salary"
                    ? "bg-primary text-white"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <TrendingUp className="h-4 w-4" />
                Gaji Tinggi (&gt;10 jt)
              </button>

              {compareIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => setIsCompareOpen(true)}
                  className="inline-flex shrink-0 whitespace-nowrap items-center gap-2 rounded-lg border border-primary-border bg-primary-soft px-3.5 py-2 text-sm font-bold text-primary transition-colors hover:bg-primary hover:text-white"
                >
                  <Scale className="h-4 w-4" />
                  Bandingkan ({compareIds.length})
                </button>
              )}
            </div>

            <div className="inline-flex shrink-0 self-start sm:self-auto rounded-lg border border-slate-200 bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => handleViewModeChange("table")}
                className={`inline-flex items-center gap-2 rounded-md px-3.5 py-1.5 text-sm font-semibold transition-colors ${
                  viewMode === "table"
                    ? "bg-white text-primary shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Table2 className="h-4 w-4" />
                Tabel
              </button>
              <button
                type="button"
                onClick={() => handleViewModeChange("card")}
                className={`inline-flex items-center gap-2 rounded-md px-3.5 py-1.5 text-sm font-semibold transition-colors ${
                  viewMode === "card"
                    ? "bg-white text-primary shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <LayoutGrid className="h-4 w-4" />
                Kartu
              </button>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3.5 md:grid-cols-12 md:items-end">
            <div className="md:col-span-12 lg:col-span-3">
              <label
                htmlFor="search-formasi"
                className="mb-1.5 block text-sm font-semibold text-slate-700"
              >
                Cari Jabatan, Jurusan, atau Kode
              </label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="search-formasi"
                  type="text"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Contoh: Auditor, Hukum, Informatika, JF00..."
                  className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-primary focus:outline-2 focus:outline-primary/20"
                />
                {search && (
                  <button
                    type="button"
                    aria-label="Hapus kata kunci pencarian"
                    onClick={() => {
                      setSearch("");
                      setPage(1);
                    }}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>

            <div className="md:col-span-6 lg:col-span-3">
              <SearchableSelect
                id="filter-instansi"
                label="Instansi"
                placeholder="Semua Instansi"
                searchPlaceholder="Ketik nama instansi..."
                value={instansiFilter}
                onChange={(val) => {
                  setInstansiFilter(val);
                  setPage(1);
                }}
                options={instansiOptions}
                allLabel="Semua Instansi"
              />
            </div>

            <div className="md:col-span-6 lg:col-span-2">
              <SearchableSelect
                id="filter-lokasi"
                label="Lokasi Penempatan"
                placeholder="Semua Lokasi"
                searchPlaceholder="Ketik nama kota, unit, daerah..."
                value={lokasiFilter}
                onChange={(val) => {
                  setLokasiFilter(val);
                  setPage(1);
                }}
                options={lokasiOptions}
                allLabel="Semua Lokasi"
              />
            </div>

            <div className="md:col-span-4 lg:col-span-2">
              <label
                htmlFor="filter-gaji"
                className="mb-1.5 block text-sm font-semibold text-slate-700"
              >
                Minimal Gaji
              </label>
              <select
                id="filter-gaji"
                value={minSalary}
                onChange={(e) => {
                  setMinSalary(Number(e.target.value));
                  setPage(1);
                }}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-primary focus:outline-2 focus:outline-primary/20"
              >
                <option value={0}>Semua Nominal</option>
                <option value={5000000}>&ge; Rp 5 Juta / bln</option>
                <option value={8000000}>&ge; Rp 8 Juta / bln</option>
                <option value={10000000}>&ge; Rp 10 Juta / bln</option>
                <option value={15000000}>&ge; Rp 15 Juta / bln</option>
                <option value={20000000}>&ge; Rp 20 Juta / bln</option>
              </select>
            </div>

            <div className="md:col-span-4 lg:col-span-1">
              <label
                htmlFor="filter-jenjang"
                className="mb-1.5 block text-sm font-semibold text-slate-700"
              >
                Jenjang
              </label>
              <select
                id="filter-jenjang"
                value={pendidikanFilter}
                onChange={(e) => {
                  setPendidikanFilter(e.target.value);
                  setPage(1);
                }}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-primary focus:outline-2 focus:outline-primary/20"
              >
                <option value="">Semua</option>
                {pendidikanOptions.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-4 lg:col-span-1">
              <label
                htmlFor="filter-jenis"
                className="mb-1.5 block text-sm font-semibold text-slate-700"
              >
                Jenis
              </label>
              <select
                id="filter-jenis"
                value={jenisFormasiFilter}
                onChange={(e) => {
                  setJenisFormasiFilter(e.target.value);
                  setPage(1);
                }}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-primary focus:outline-2 focus:outline-primary/20"
              >
                <option value="">Semua</option>
                {jenisFormasiOptions.map((jf) => (
                  <option key={jf} value={jf}>
                    {jf}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Active Filter Chips */}
          {hasActiveFilter && (
            <div className="mt-3.5 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
              <span className="text-xs font-semibold text-slate-500">
                Filter Aktif:
              </span>
              {search && (
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-primary-border bg-primary-soft px-2.5 py-1 text-xs font-medium text-primary">
                  <span>Pencarian: "{search}"</span>
                  <button
                    type="button"
                    aria-label="Hapus filter pencarian"
                    onClick={() => {
                      setSearch("");
                      setPage(1);
                    }}
                    className="rounded hover:bg-primary/10 p-0.5"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              )}
              {instansiFilter && (
                <span className="inline-flex max-w-[260px] items-center gap-1.5 rounded-lg border border-primary-border bg-primary-soft px-2.5 py-1 text-xs font-medium text-primary">
                  <span className="truncate">Instansi: {instansiFilter}</span>
                  <button
                    type="button"
                    aria-label="Hapus filter instansi"
                    onClick={() => {
                      setInstansiFilter("");
                      setPage(1);
                    }}
                    className="shrink-0 rounded hover:bg-primary/10 p-0.5"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              )}
              {lokasiFilter && (
                <span className="inline-flex max-w-[260px] items-center gap-1.5 rounded-lg border border-primary-border bg-primary-soft px-2.5 py-1 text-xs font-medium text-primary">
                  <span className="truncate">Lokasi: {lokasiFilter}</span>
                  <button
                    type="button"
                    aria-label="Hapus filter lokasi"
                    onClick={() => {
                      setLokasiFilter("");
                      setPage(1);
                    }}
                    className="shrink-0 rounded hover:bg-primary/10 p-0.5"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              )}
              {minSalary > 0 && (
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-primary-border bg-primary-soft px-2.5 py-1 text-xs font-medium text-primary">
                  <span>Min. Gaji: &ge; {formatRupiahCompact(minSalary)}/bln</span>
                  <button
                    type="button"
                    aria-label="Hapus filter minimal gaji"
                    onClick={() => {
                      setMinSalary(0);
                      setPage(1);
                    }}
                    className="rounded hover:bg-primary/10 p-0.5"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              )}
              {jenisFormasiFilter && (
                <span className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold ${getJenisFormasiBadgeClass(jenisFormasiFilter)}`}>
                  <span>Jenis: {jenisFormasiFilter}</span>
                  <button
                    type="button"
                    aria-label="Hapus filter jenis"
                    onClick={() => {
                      setJenisFormasiFilter("");
                      setPage(1);
                    }}
                    className="rounded hover:bg-black/10 p-0.5 transition-colors"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              )}
              {pendidikanFilter && (
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-primary-border bg-primary-soft px-2.5 py-1 text-xs font-medium text-primary">
                  <span>Jenjang: {pendidikanFilter}</span>
                  <button
                    type="button"
                    aria-label="Hapus filter jenjang"
                    onClick={() => {
                      setPendidikanFilter("");
                      setPage(1);
                    }}
                    className="rounded hover:bg-primary/10 p-0.5"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              )}
              <button
                type="button"
                onClick={resetFilters}
                className="text-xs font-semibold text-slate-500 hover:text-rose-600 transition-colors ml-1"
              >
                Hapus Semua
              </button>
            </div>
          )}

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5 border-t border-slate-100 pt-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-primary-border bg-primary-soft px-3.5 py-1.5 text-xs font-bold text-primary tabular-nums sm:text-sm">
                <Filter className="h-4 w-4" />
                Menampilkan {formatNumber(filtered.length)} dari{" "}
                {formatNumber(items.length)} formasi
              </span>
              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm font-semibold text-primary hover:bg-primary-soft"
                >
                  <RotateCcw className="h-4 w-4" />
                  Reset Filter
                </button>
              )}
            </div>

            <div className="flex items-center gap-2.5">
              <label htmlFor="sort-formasi" className="text-sm font-medium text-slate-500">
                Urutkan:
              </label>
              <div className="relative">
                <ArrowUpDown className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <select
                  id="sort-formasi"
                  value={sortBy}
                  onChange={(e) => {
                    setSortBy(e.target.value as SortOption);
                    setPage(1);
                  }}
                  className="rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3.5 text-sm font-medium text-slate-800 focus:border-primary focus:outline-2 focus:outline-primary/20"
                >
                  <option value="instansi-asc">Instansi A–Z (Alfabetis)</option>
                  <option value="nama-asc">Nama Jabatan A–Z</option>
                  <option value="kuota-desc">Kuota Terbanyak</option>
                  <option value="gaji-desc">Gaji Tertinggi</option>
                  <option value="gaji-asc">Gaji Terendah</option>
                </select>
              </div>
            </div>
          </div>
        </section>

        {/* Error */}
        {error && (
          <div
            role="alert"
            className="flex flex-col items-start justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900 sm:flex-row sm:items-center"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={() => void loadData()}
              className="rounded-lg border border-rose-300 bg-white px-3 py-1.5 text-xs font-semibold text-rose-900 hover:bg-rose-100"
            >
              Coba Lagi
            </button>
          </div>
        )}

        {/* Loading */}
        {loading && <FormasiSkeleton viewMode={viewMode} count={8} />}

        {/* Empty */}
        {!loading && !error && pagedItems.length === 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
            <p className="font-display text-base font-bold text-slate-800">
              Tidak ada formasi CPNS yang cocok
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Coba ubah kata kunci pencarian atau reset filter yang aktif.
            </p>
            {hasActiveFilter && (
              <button
                type="button"
                onClick={resetFilters}
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-primary-hover"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Filter
              </button>
            )}
          </div>
        )}

        {/* Table View */}
        {!loading && !error && pagedItems.length > 0 && viewMode === "table" && (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[960px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/90 text-xs font-bold uppercase tracking-wider text-slate-600">
                    <th className="whitespace-nowrap px-5 py-4">Nama Jabatan &amp; Instansi</th>
                    <th className="whitespace-nowrap px-5 py-4">Lokasi Penempatan</th>
                    <th className="whitespace-nowrap px-5 py-4">Kualifikasi Pendidikan</th>
                    <th className="whitespace-nowrap px-5 py-4 text-right">Kuota</th>
                    <th className="whitespace-nowrap px-5 py-4 text-right">Range Gaji</th>
                    <th className="whitespace-nowrap px-5 py-4 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {pagedItems.map((item) => {
                    const isSaved = savedSet.has(item.id);
                    const isCompared = compareSet.has(item.id);
                    const jurusan = parseJurusanList(item.nama_pendidikan);

                    return (
                      <tr
                        key={item.id}
                        onClick={() => setSelectedItem(item)}
                        className="cursor-pointer transition-colors hover:bg-primary-soft/40"
                      >
                        <td className="px-5 py-4 align-top">
                          <div className="flex items-start gap-3.5">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white p-1.5 shadow-2xs">
                              <img
                                src={getInstansiLogoUrl(item.instansi, item.nama_event)}
                                alt={item.instansi}
                                loading="lazy"
                                className="h-full w-full object-contain"
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="text-base font-bold leading-snug text-slate-900">
                                {item.nama_jabatan}
                              </div>
                              <div
                                title={item.instansi}
                                className="mt-1 flex max-w-[320px] items-center gap-1.5 text-sm font-medium text-slate-600"
                              >
                                <span className="truncate">{item.instansi}</span>
                              </div>
                              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                                <span className={`inline-flex whitespace-nowrap items-center rounded-md px-2.5 py-0.5 text-xs font-bold ${getJenisFormasiBadgeClass(item.jenis_formasi)}`}>
                                  {item.jenis_formasi}
                                </span>
                                {item.nama_event && (
                                  <span className="inline-flex whitespace-nowrap items-center rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
                                    {item.nama_event}
                                  </span>
                                )}
                                <span className="whitespace-nowrap rounded-md bg-slate-100 px-2.5 py-0.5 font-mono text-xs text-slate-600">
                                  {item.jabatan_kode}
                                </span>
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 align-top text-sm text-slate-700">
                          <div
                            title={item.lokasi_formasi}
                            className="flex max-w-[240px] items-center gap-1.5 xl:max-w-[320px]"
                          >
                            <MapPin className="h-4 w-4 shrink-0 text-primary" />
                            <span className="truncate leading-relaxed">{item.lokasi_formasi}</span>
                          </div>
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 align-top">
                          {item.group_pendidikan && (
                            <span className="inline-block whitespace-nowrap rounded-md border border-secondary-border bg-secondary-soft px-2.5 py-1 text-xs font-semibold text-secondary">
                              {item.group_pendidikan}
                            </span>
                          )}
                          {jurusan.length > 0 && (
                            <div className="mt-2 flex items-center gap-1.5">
                              <span
                                title={jurusan[0]}
                                className="inline-block max-w-[200px] truncate rounded-md bg-slate-100 px-2.5 py-1 text-xs text-slate-700 xl:max-w-[240px]"
                              >
                                {jurusan[0]}
                              </span>
                              {jurusan.length > 1 && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedItem(item);
                                  }}
                                  title="Klik untuk melihat semua kualifikasi jurusan"
                                  className="inline-flex whitespace-nowrap items-center rounded-md border border-primary-border bg-primary-soft px-2 py-1 text-xs font-bold text-primary transition-colors hover:bg-primary hover:text-white"
                                >
                                  +{jurusan.length - 1} lainnya
                                </button>
                              )}
                            </div>
                          )}
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 text-right align-top">
                          <span className="inline-flex items-baseline gap-1 rounded-lg bg-primary-soft px-3 py-1.5 tabular-nums">
                            <span className="font-display text-base font-bold text-primary">
                              {formatNumber(item.jumlah)}
                            </span>
                            <span className="text-xs font-medium text-primary/80">
                              kursi
                            </span>
                          </span>
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 text-right align-top tabular-nums">
                          <div className="text-base font-bold text-slate-900">
                            {formatGajiRange(
                              item.penghasilan_min,
                              item.penghasilan_max,
                              true
                            )}
                          </div>
                          <div className="mt-0.5 text-xs text-slate-500">
                            Estimasi / bln
                          </div>
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 text-right align-top">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              title={
                                isCompared
                                  ? "Keluarkan dari perbandingan"
                                  : "Bandingkan formasi ini (maks. 3)"
                              }
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleCompare(item.id);
                              }}
                              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                                isCompared
                                  ? "border-primary bg-primary text-white shadow-xs"
                                  : "border-slate-200 bg-white text-slate-600 hover:border-primary hover:text-primary"
                              }`}
                            >
                              <Scale className="h-3.5 w-3.5" />
                              {isCompared ? "Dibandingkan" : "Bandingkan"}
                            </button>
                            <button
                              type="button"
                              aria-label={
                                isSaved
                                  ? "Hapus dari tersimpan"
                                  : "Simpan formasi"
                              }
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleSaved(item.id);
                              }}
                              className={`rounded-lg border p-2 transition-colors ${
                                isSaved
                                  ? "border-primary bg-primary-soft text-primary"
                                  : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                              }`}
                            >
                              <Bookmark
                                className={`h-4 w-4 ${isSaved ? "fill-current" : ""}`}
                              />
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedItem(item);
                              }}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-semibold text-slate-700 transition-colors hover:border-primary hover:text-primary"
                            >
                              <Eye className="h-4 w-4" />
                              Detail
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Card View */}
        {!loading && !error && pagedItems.length > 0 && viewMode === "card" && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {pagedItems.map((item) => {
              const isSaved = savedSet.has(item.id);
              const isCompared = compareSet.has(item.id);
              const jurusan = parseJurusanList(item.nama_pendidikan);
              return (
                <div
                  key={item.id}
                  onClick={() => setSelectedItem(item)}
                  className="flex cursor-pointer flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 transition-all hover:border-primary-border hover:shadow-sm"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white p-1.5 shadow-2xs">
                          <img
                            src={getInstansiLogoUrl(item.instansi, item.nama_event)}
                            alt={item.instansi}
                            loading="lazy"
                            className="h-full w-full object-contain"
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap gap-1.5">
                            <span className={`rounded-md px-2 py-0.5 text-xs font-bold ${getJenisFormasiBadgeClass(item.jenis_formasi)}`}>
                              {item.jenis_formasi}
                            </span>
                            <span className="rounded-md bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-700">
                              {item.jenis_pengadaan}
                            </span>
                            {item.group_pendidikan && (
                              <span className="rounded-md border border-secondary-border bg-secondary-soft px-2 py-0.5 text-[10px] font-semibold text-secondary">
                                {item.group_pendidikan}
                              </span>
                            )}
                          </div>
                          <p
                            className="mt-1 truncate text-xs font-semibold text-slate-500"
                            title={item.instansi}
                          >
                            {item.instansi}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          title={
                            isCompared
                              ? "Keluarkan dari perbandingan"
                              : "Bandingkan formasi ini (maks. 3)"
                          }
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleCompare(item.id);
                          }}
                          className={`rounded-lg border p-2 transition-colors ${
                            isCompared
                              ? "border-primary bg-primary text-white"
                              : "border-slate-200 text-slate-400 hover:border-primary hover:text-primary"
                          }`}
                        >
                          <Scale className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          aria-label={
                            isSaved ? "Hapus dari tersimpan" : "Simpan formasi"
                          }
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleSaved(item.id);
                          }}
                          className={`rounded-lg border p-2 transition-colors ${
                            isSaved
                              ? "border-primary bg-primary-soft text-primary"
                              : "border-slate-200 text-slate-400 hover:text-slate-700"
                          }`}
                        >
                          <Bookmark
                            className={`h-4 w-4 ${isSaved ? "fill-current" : ""}`}
                          />
                        </button>
                      </div>
                    </div>

                    <h3 className="mt-3.5 text-lg font-bold leading-snug text-slate-900">
                      {item.nama_jabatan}
                    </h3>
                    <p className="mt-1.5 flex items-center gap-1.5 text-sm text-slate-600">
                      <MapPin className="h-4 w-4 shrink-0 text-primary" />
                      <span>{item.lokasi_formasi}</span>
                    </p>

                    {jurusan.length > 0 && (
                      <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
                        <span
                          title={jurusan[0]}
                          className="inline-block max-w-[220px] truncate rounded-md bg-slate-100 px-2.5 py-1 text-xs text-slate-700"
                        >
                          {jurusan[0]}
                        </span>
                        {jurusan.length > 1 && (
                          <span className="rounded-md border border-primary-border bg-primary-soft px-2 py-0.5 text-xs font-bold text-primary">
                            +{jurusan.length - 1} lainnya
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5">
                    <div>
                      <div className="text-xs font-medium text-slate-500">Kuota</div>
                      <div className="font-display mt-0.5 text-base font-bold text-primary tabular-nums">
                        {formatNumber(item.jumlah)} kursi
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs font-medium text-slate-500">
                        Estimasi Gaji
                      </div>
                      <div className="font-display mt-0.5 text-base font-bold text-slate-900 tabular-nums">
                        {formatGajiRange(
                          item.penghasilan_min,
                          item.penghasilan_max,
                          true
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {!loading && !error && filtered.length > 0 && (
          <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-3.5 sm:flex-row">
            <div className="text-sm text-slate-600 tabular-nums">
              Menampilkan{" "}
              <span className="font-bold text-slate-900">
                {(currentPage - 1) * pageSize + 1}–
                {Math.min(currentPage * pageSize, filtered.length)}
              </span>{" "}
              dari{" "}
              <span className="font-bold text-slate-900">
                {formatNumber(filtered.length)}
              </span>{" "}
              formasi CPNS
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <select
                aria-label="Jumlah baris per halaman"
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setPage(1);
                }}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 focus:border-primary focus:outline-none"
              >
                {PAGE_SIZE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt} / hal
                  </option>
                ))}
              </select>

              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => setPage(Math.max(1, currentPage - 1))}
                aria-label="Halaman sebelumnya"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
                Prev
              </button>

              <span className="px-2 text-sm font-semibold text-slate-700 tabular-nums">
                {currentPage} / {totalPages}
              </span>

              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() => setPage(Math.min(totalPages, currentPage + 1))}
                aria-label="Halaman berikutnya"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* Floating Compare Dock */}
        {compareIds.length > 0 && (
          <aside
            aria-label="Bilah perbandingan formasi"
            className="fixed bottom-4 sm:bottom-6 left-1/2 z-40 flex -translate-x-1/2 w-[calc(100%-2rem)] sm:w-auto max-w-lg items-center justify-between sm:justify-start gap-2.5 sm:gap-3.5 rounded-2xl border border-primary-border bg-slate-900/95 px-4 py-3 sm:px-5 text-white shadow-2xl backdrop-blur-md"
          >
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-white">
                <Scale className="h-4 w-4" />
              </div>
              <div className="text-xs sm:text-sm font-medium">
                <span className="font-bold text-white">{compareIds.length}/3</span> Dipilih
              </div>
            </div>

            <div className="h-5 w-px bg-slate-700 hidden sm:block" />

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsCompareOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3 sm:px-4 py-2 text-xs sm:text-sm font-bold text-white shadow-sm hover:bg-primary-hover transition-colors"
              >
                Lihat Bandingkan
              </button>

              <button
                type="button"
                onClick={() => setCompareIds([])}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
                title="Bersihkan perbandingan"
                aria-label="Bersihkan pilihan perbandingan"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </aside>
        )}
      </main>

      <footer className="mt-16 border-t border-slate-200 bg-white text-slate-600">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">

          {/* Links & Brand Info */}
          <div className="grid grid-cols-1 gap-8 md:grid-cols-12 lg:gap-12 pb-8 border-b border-slate-200">
            <div className="md:col-span-6 lg:col-span-5 space-y-3">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-white shadow-xs">
                  <Building2 className="h-5 w-5" />
                </div>
                <div className="font-display font-bold text-lg text-slate-900">
                  Formasi CPNS Dashboard
                </div>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed max-w-md">
                Eksplorasi formasi CPNS BKN dengan filter cerdas, komparasi berdampingan, dan informasi kualifikasi yang transparan untuk memudahkan langkah karier Anda.
              </p>
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                Data Publik BKN Terkoneksi
              </div>
            </div>

            <div className="md:col-span-3 lg:col-span-3 space-y-3">
              <h5 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                Tautan Resmi Pemerintah
              </h5>
              <ul className="space-y-2 text-sm">
                <li>
                  <a
                    href="https://sscasn.bkn.go.id"
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex items-center gap-1.5 text-slate-600 hover:text-primary transition-colors"
                  >
                    Portal SSCASN BKN
                    <ExternalLink className="h-3 w-3 text-slate-400" />
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.bkn.go.id"
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex items-center gap-1.5 text-slate-600 hover:text-primary transition-colors"
                  >
                    Badan Kepegawaian Negara
                    <ExternalLink className="h-3 w-3 text-slate-400" />
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.menpan.go.id"
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex items-center gap-1.5 text-slate-600 hover:text-primary transition-colors"
                  >
                    Kementerian PAN-RB
                    <ExternalLink className="h-3 w-3 text-slate-400" />
                  </a>
                </li>
                <li>
                  <a
                    href="https://helpdesk-sscasn.bkn.go.id"
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex items-center gap-1.5 text-slate-600 hover:text-primary transition-colors"
                  >
                    Helpdesk SSCASN
                    <ExternalLink className="h-3 w-3 text-slate-400" />
                  </a>
                </li>
              </ul>
            </div>

            <div className="md:col-span-3 lg:col-span-4 space-y-3">
              <h5 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                Legalitas & Hak Cipta
              </h5>
              <p className="text-xs text-slate-500 leading-relaxed">
                Hak cipta nama instansi, logo kementerian/lembaga, serta ketentuan jabatan adalah milik instansi pemerintah Republik Indonesia terkait.
              </p>
              <p className="text-xs text-slate-500 leading-relaxed">
                Platform ini tidak berafiliasi secara komersial dengan BKN. Gunakan sebagai alat bantu referensi sebelum mendaftar di portal resmi.
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <div>
              © {CURRENT_YEAR} Formasi CPNS Dashboard <span onClick={() => navigateTo("update")} className="cursor-default select-none">• Versi 1.0.0</span>
            </div>
            <div className="text-slate-400 text-center sm:text-right">
              Dibangun dengan standar aksesibilitas, UX responsif, dan perlindungan privasi.
            </div>
          </div>
        </div>
      </footer>

      <FormasiDetailModal
        item={selectedItem}
        onClose={() => setSelectedItem(null)}
      />

      <CompareFormasiModal
        items={compareItems}
        isOpen={isCompareOpen}
        onClose={() => setIsCompareOpen(false)}
        onRemoveItem={(id) => setCompareIds((prev) => prev.filter((x) => x !== id))}
      />
    </div>
  );
}

export default App;
