import { useState } from "react";
import {
  ArrowLeft,
  KeyRound,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  ShieldCheck,
  Database,
  Eye,
  EyeOff,
  Trash2,
} from "lucide-react";

interface UpdatePageProps {
  onBack: () => void;
  instansiCount?: number;
  formasiCount?: number;
}

const STORAGE_KEY = "cpns_gh_sync_token";
const REPO_OWNER = "fliyyer";
const REPO_NAME = "formasi";
const WORKFLOW_ID = "sync-bkn.yml";

export function UpdatePage({
  onBack,
  instansiCount = 9,
  formasiCount = 1108,
}: UpdatePageProps) {
  const [token, setToken] = useState(() => {
    if (typeof window === "undefined") return "";
    try {
      return localStorage.getItem(STORAGE_KEY) || "";
    } catch {
      return "";
    }
  });
  const [showToken, setShowToken] = useState(false);
  const [isSaved, setIsSaved] = useState(() => {
    if (typeof window === "undefined") return false;
    try {
      return Boolean(localStorage.getItem(STORAGE_KEY));
    } catch {
      return false;
    }
  });
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{
    type: "idle" | "success" | "error" | "loading";
    message: string;
    details?: string;
    time?: string;
  }>({
    type: "idle",
    message: "",
  });

  const handleSaveToken = () => {
    const trimmed = token.trim();
    if (!trimmed) return;
    try {
      localStorage.setItem(STORAGE_KEY, trimmed);
      setIsSaved(true);
      setStatus({
        type: "success",
        message: "Token berhasil disimpan di browser lokal Anda.",
      });
    } catch {
      setStatus({
        type: "error",
        message: "Gagal menyimpan token di localStorage.",
      });
    }
  };

  const handleClearToken = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
      setToken("");
      setIsSaved(false);
      setStatus({
        type: "idle",
        message: "Token telah dihapus dari browser.",
      });
    } catch {
      // ignore
    }
  };

  const handleTriggerSync = async () => {
    const activeToken = token.trim();
    if (!activeToken) {
      setStatus({
        type: "error",
        message: "Silakan masukkan GitHub Personal Access Token terlebih dahulu.",
      });
      return;
    }

    setLoading(true);
    setStatus({
      type: "loading",
      message: "Menghubungi GitHub API untuk memicu workflow sinkronisasi BKN...",
    });

    try {
      // Automatically save to local storage if not saved yet
      if (!isSaved) {
        try {
          localStorage.setItem(STORAGE_KEY, activeToken);
          setIsSaved(true);
        } catch {
          // ignore
        }
      }

      const res = await fetch(
        `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/actions/workflows/${WORKFLOW_ID}/dispatches`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${activeToken}`,
            Accept: "application/vnd.github.v3+json",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ ref: "main" }),
        }
      );

      if (res.status === 204 || res.ok) {
        setStatus({
          type: "success",
          message: "Trigger Sinkronisasi Berhasil Dikirim!",
          details:
            "GitHub Actions workflow 'Sync BKN Formasi Data' sedang berjalan. Data BKN live sedang diunduh, divalidasi, dan di-commit. Website Anda akan otomatis ter-update oleh Cloudflare Pages dalam waktu ~1 menit.",
          time: new Date().toLocaleTimeString("id-ID"),
        });
      } else {
        const errorText = await res.text();
        let errMsg = `GitHub API merespons dengan HTTP ${res.status}`;
        if (res.status === 401) {
          errMsg = "Token tidak valid atau telah kadaluarsa (HTTP 401).";
        } else if (res.status === 404) {
          errMsg =
            "Workflow atau repositori tidak ditemukan (HTTP 404). Pastikan izin token memiliki scope 'repo' atau 'actions:write'.";
        }
        setStatus({
          type: "error",
          message: errMsg,
          details: errorText,
        });
      }
    } catch (err) {
      setStatus({
        type: "error",
        message: "Gagal menghubungkan ke server GitHub.",
        details: err instanceof Error ? err.message : "Kesalahan jaringan tak terduga.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      {/* Header bar */}
      <header className="border-b border-slate-200 bg-white shadow-xs">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-4 sm:px-6">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus:outline-2 focus:outline-primary/20"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Dashboard
          </button>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-800">
            <span className="h-2 w-2 rounded-full bg-blue-600 animate-pulse" />
            Panel Sinkronisasi
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <div className="mb-8">
          <h1 className="font-heading text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Sinkronisasi Data Formasi BKN
          </h1>
          <p className="mt-2 text-sm text-slate-600 sm:text-base">
            Picu pembaruan data formasi CPNS live dari server resmi BKN langsung ke repositori GitHub dan Cloudflare Pages Anda.
          </p>
        </div>

        {/* Status Snapshot Info */}
        <section className="mb-6 rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <Database className="h-4 w-4 text-primary" />
            Status Snapshot Data Saat Ini
          </div>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-lg border border-slate-100 bg-slate-50/80 p-3.5">
              <span className="text-xs font-medium text-slate-500">Total Instansi CPNS</span>
              <p className="mt-1 font-mono text-xl font-bold text-slate-900">{instansiCount} Instansi</p>
            </div>
            <div className="rounded-lg border border-slate-100 bg-slate-50/80 p-3.5">
              <span className="text-xs font-medium text-slate-500">Total Formasi Terdaftar</span>
              <p className="mt-1 font-mono text-xl font-bold text-slate-900">{formasiCount.toLocaleString("id-ID")} Formasi</p>
            </div>
            <div className="rounded-lg border border-slate-100 bg-slate-50/80 p-3.5">
              <span className="text-xs font-medium text-slate-500">Jadwal Auto-Sync Cron</span>
              <p className="mt-1 text-sm font-semibold text-emerald-700">Setiap 4 Jam Otomatis</p>
            </div>
          </div>
        </section>

        {/* GitHub PAT Configuration */}
        <section className="mb-6 rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 text-base font-bold text-slate-900">
                <KeyRound className="h-5 w-5 text-amber-600" />
                GitHub Personal Access Token (PAT)
              </div>
              <p className="mt-1 text-xs text-slate-500 sm:text-sm">
                Token disimpan privat di penyimpanan lokal (localStorage) browser Anda. Tidak dikirim ke server pihak ketiga mana pun.
              </p>
            </div>
            {isSaved && (
              <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 border border-emerald-200">
                <ShieldCheck className="h-3.5 w-3.5" />
                Tersimpan
              </span>
            )}
          </div>

          <div className="mt-5 space-y-3">
            <div className="relative">
              <input
                type={showToken ? "text" : "password"}
                value={token}
                onChange={(e) => {
                  setToken(e.target.value);
                  setIsSaved(false);
                }}
                placeholder="ghp_xxxxxxxxxxxxxxxxxxxx atau github_pat_xxxxxxxx"
                className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-3.5 pr-20 font-mono text-sm text-slate-800 placeholder:text-slate-400 focus:border-primary focus:outline-2 focus:outline-primary/20"
              />
              <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setShowToken(!showToken)}
                  className="rounded p-1 text-slate-400 hover:text-slate-600 focus:outline-hidden"
                  title={showToken ? "Sembunyikan Token" : "Tampilkan Token"}
                >
                  {showToken ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
              <a
                href="https://github.com/settings/tokens/new?scopes=repo,workflow&description=Sync+BKN+Formasi+Trigger"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-blue-700 hover:underline"
              >
                Buat Token Baru di GitHub (Izin: repo & workflow)
                <ExternalLink className="h-3 w-3" />
              </a>

              <div className="flex items-center gap-2">
                {isSaved && (
                  <button
                    type="button"
                    onClick={handleClearToken}
                    className="inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50 transition"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Hapus Token
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleSaveToken}
                  disabled={!token.trim()}
                  className="rounded-md border border-slate-300 bg-slate-100 px-3 py-1 font-semibold text-slate-700 hover:bg-slate-200 disabled:opacity-50 transition"
                >
                  Simpan Token
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Trigger Button & Execution */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Picu Eksekusi Sinkronisasi
              </h2>
              <p className="mt-1 text-xs text-slate-500 sm:text-sm">
                Akan memicu workflow GitHub Actions untuk menarik data resmi terbaru dari portal SSCASN BKN.
              </p>
            </div>
            <button
              onClick={handleTriggerSync}
              disabled={loading || !token.trim()}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-800 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-2 focus:outline-blue-500/30"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
              {loading ? "Memicu Workflow..." : "Sinkronkan BKN Sekarang"}
            </button>
          </div>

          {/* Feedback & Status Box */}
          {status.type !== "idle" && (
            <div
              className={`mt-6 rounded-lg border p-4 text-sm leading-relaxed ${
                status.type === "loading"
                  ? "border-blue-200 bg-blue-50 text-blue-900"
                  : status.type === "success"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-950"
                  : "border-rose-200 bg-rose-50 text-rose-950"
              }`}
            >
              <div className="flex items-start gap-2.5">
                {status.type === "loading" && (
                  <RefreshCw className="h-5 w-5 shrink-0 text-blue-600 animate-spin mt-0.5" />
                )}
                {status.type === "success" && (
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 mt-0.5" />
                )}
                {status.type === "error" && (
                  <AlertCircle className="h-5 w-5 shrink-0 text-rose-600 mt-0.5" />
                )}
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold">{status.message}</p>
                    {status.time && (
                      <span className="text-xs font-mono text-emerald-700">
                        {status.time}
                      </span>
                    )}
                  </div>
                  {status.details && (
                    <p className="mt-1.5 text-xs text-slate-700 sm:text-sm">
                      {status.details}
                    </p>
                  )}
                  {status.type === "success" && (
                    <div className="mt-3">
                      <a
                        href={`https://github.com/${REPO_OWNER}/${REPO_NAME}/actions`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-md bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 transition"
                      >
                        Pantau Proses Sinkronisasi di GitHub Actions
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
