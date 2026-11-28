import { useEffect, useState } from "react";
import {
  AlertCircle,
  Briefcase,
  ExternalLink,
  FileText,
  GraduationCap,
  MapPin,
  X,
} from "lucide-react";
import type { FormasiItem, PersyaratanItem } from "../types/formasi";
import {
  formatGajiRange,
  formatNumber,
  getJenisFormasiBadgeClass,
  sanitizeRequirementHtml,
} from "../lib/format";
import { getInstansiLogoUrl } from "../lib/logos";

const HARDCODE_STR: PersyaratanItem = {
  id: "hardcode-str",
  nama: "Surat Tanda Register (STR) Tenaga Kesehatan",
  mandatory: 1,
  jabatan_id: null,
  lokasi_formasi_id: null,
  jenis_formasi_id: null,
  jenis_formasi_nama: null,
  wajib_label: "Wajib Sesuai SE Dirjen SDM Kesehatan Nomor HK.02.02/F/4023/2026",
};

const HARDCODE_DISABILITAS: PersyaratanItem[] = [
  {
    id: "hardcode-penyandang-disabilitas",
    nama: "Surat Keterangan Disabilitas dari Unit Kesehatan Pemerintah + Surat Disabilitas",
    mandatory: 1,
    jabatan_id: null,
    lokasi_formasi_id: null,
    jenis_formasi_id: "penyandang-disabilitas",
    jenis_formasi_nama: "PENYANDANG DISABILITAS",
  },
  {
    id: "hardcode-video-disabilitas",
    nama: "Link Video Disabilitas",
    mandatory: 1,
    jabatan_id: null,
    lokasi_formasi_id: null,
    jenis_formasi_id: "penyandang-disabilitas",
    jenis_formasi_nama: "PENYANDANG DISABILITAS",
  },
];

type ModalTab = "kualifikasi" | "persyaratan" | "deskripsi";

interface FormasiDetailModalProps {
  item: FormasiItem | null;
  onClose: () => void;
}

export function FormasiDetailModal({
  item,
  onClose,
}: FormasiDetailModalProps) {
  const [activeTab, setActiveTab] = useState<ModalTab>("kualifikasi");
  const [prevItemId, setPrevItemId] = useState<string | null>(null);

  if (item && item.id !== prevItemId) {
    setPrevItemId(item.id);
    setActiveTab("kualifikasi");
  }

  useEffect(() => {
    if (!item) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [item, onClose]);

  if (!item) return null;

  const requirements: PersyaratanItem[] = [
    ...(item.persyaratan ?? []),
    ...(String(item.is_butuh_str) === "1" ? [HARDCODE_STR] : []),
    ...(item.jenis_formasi === "PENYANDANG DISABILITAS"
      ? HARDCODE_DISABILITAS
      : []),
  ];

  const jurusanList = item.nama_pendidikan
    ? item.nama_pendidikan
        .split("/")
        .map((j) => j.trim())
        .filter(Boolean)
    : [];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-formasi-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-2xl flex-col rounded-2xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Modal */}
        <div className="relative overflow-hidden border-b border-slate-200 bg-white px-4 py-4 sm:px-6 sm:py-5">
          <img
            src="/assets/indo_2.svg"
            alt=""
            aria-hidden="true"
            className="pointer-events-none select-none absolute -right-6 -bottom-6 h-40 w-auto opacity-[0.06]"
          />
          <div className="relative flex items-start gap-3.5 sm:gap-4">
            <div className="flex h-14 w-14 sm:h-16 sm:w-16 shrink-0 items-center justify-center rounded-2xl border border-slate-200 bg-white p-2 shadow-xs">
              <img
                src={getInstansiLogoUrl(item.instansi, item.nama_event)}
                alt={item.instansi}
                className="h-full w-full object-contain"
              />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 pb-1.5">
                <span className={`inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-bold ${getJenisFormasiBadgeClass(item.jenis_formasi)}`}>
                  {item.jenis_formasi}
                </span>
                <span className="inline-flex items-center rounded-md bg-rose-50 px-2.5 py-0.5 text-xs font-bold text-rose-700">
                  {item.jenis_pengadaan}
                </span>
                <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs text-slate-700">
                  {item.jabatan_kode}
                </span>
              </div>
              <h2
                id="modal-formasi-title"
                className="font-display text-lg font-bold leading-snug text-slate-900 sm:text-2xl"
              >
                {item.nama_jabatan}
              </h2>
              <p className="mt-1 text-xs font-semibold text-slate-700 sm:text-base">
                {item.instansi}
              </p>
              {item.nama_event && (
                <p className="mt-0.5 text-xs text-slate-500 font-medium">
                  {item.nama_event}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup detail"
              className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-800 focus-visible:outline-2 focus-visible:outline-primary shrink-0"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Info Ringkas & Tab Content (Scrollable) */}
        <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5">
          <div className="space-y-4">
            {/* Alert Transparansi API */}
            <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs text-amber-950 sm:text-sm">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <div>
                <span className="font-bold">
                  Jumlah Pelamar &amp; Posisi Kosong belum tersedia di API BKN.
                </span>{" "}
                Endpoint publik <code className="rounded bg-amber-100/80 px-1 py-0.5 font-mono text-xs">portal/api/spf</code>{" "}
                hanya menyediakan kuota formasi (<code className="rounded bg-amber-100/80 px-1 py-0.5 font-mono text-xs">jumlah</code>).
              </div>
            </div>

            {/* 3 Metric Cards */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-primary-border bg-primary-soft/60 p-4">
                <div className="text-xs font-medium text-slate-600 sm:text-sm">
                  Kuota Formasi
                </div>
                <div className="font-display mt-1 text-xl font-bold text-primary tabular-nums">
                  {formatNumber(item.jumlah)} kursi
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="text-xs font-medium text-slate-600 sm:text-sm">
                  Estimasi Range Gaji
                </div>
                <div className="mt-1 text-base font-bold text-slate-900 tabular-nums">
                  {formatGajiRange(item.penghasilan_min, item.penghasilan_max)}
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="text-xs font-medium text-slate-600 sm:text-sm">
                  Rentang Usia
                </div>
                <div className="mt-1 text-base font-bold text-slate-900 tabular-nums">
                  {item.usia_min} – {item.usia_max} tahun
                </div>
              </div>
            </div>

            {/* Lokasi Penempatan */}
            <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm text-slate-700">
              <MapPin className="h-4 w-4 shrink-0 text-primary" />
              <span>
                <strong className="text-slate-900">Lokasi Penempatan:</strong>{" "}
                {item.lokasi_formasi}
              </span>
            </div>

            {/* 3 Tabs Navigation (Horizontal swipeable on mobile) */}
            <div className="border-b border-slate-200 pt-2">
              <div className="flex gap-1.5 overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden flex-nowrap">
                <button
                  type="button"
                  onClick={() => setActiveTab("kualifikasi")}
                  className={`inline-flex whitespace-nowrap items-center gap-2 border-b-2 px-3.5 py-2.5 text-xs font-semibold transition-colors sm:px-4 sm:py-3 sm:text-base ${
                    activeTab === "kualifikasi"
                      ? "border-primary text-primary"
                      : "border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-800"
                  }`}
                >
                  <GraduationCap className="h-4 w-4" />
                  1. Kualifikasi
                  {jurusanList.length > 0 && (
                    <span className="rounded-full bg-primary-soft px-2 py-0.5 text-xs font-bold text-primary">
                      {jurusanList.length}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab("persyaratan")}
                  className={`inline-flex whitespace-nowrap items-center gap-2 border-b-2 px-3.5 py-2.5 text-xs font-semibold transition-colors sm:px-4 sm:py-3 sm:text-base ${
                    activeTab === "persyaratan"
                      ? "border-primary text-primary"
                      : "border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-800"
                  }`}
                >
                  <FileText className="h-4 w-4" />
                  2. Persyaratan
                  {requirements.length > 0 && (
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-700">
                      {requirements.length}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab("deskripsi")}
                  className={`inline-flex whitespace-nowrap items-center gap-2 border-b-2 px-3.5 py-2.5 text-xs font-semibold transition-colors sm:px-4 sm:py-3 sm:text-base ${
                    activeTab === "deskripsi"
                      ? "border-primary text-primary"
                      : "border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-800"
                  }`}
                >
                  <Briefcase className="h-4 w-4" />
                  3. Deskripsi Pekerjaan
                </button>
              </div>
            </div>

            {/* Tab 1: Kualifikasi Pendidikan */}
            {activeTab === "kualifikasi" && (
              <div className="space-y-3.5 pt-1">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 sm:text-sm">
                    Kualifikasi Pendidikan &amp; Jurusan
                  </h3>
                  {jurusanList.length > 0 && (
                    <span className="text-xs text-slate-600 sm:text-sm">
                      Total <strong className="text-slate-900">{jurusanList.length}</strong> jurusan memenuhi syarat
                    </span>
                  )}
                </div>

                {item.group_pendidikan && (
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-slate-600">
                      Jenjang:
                    </span>
                    <span className="inline-block rounded-md border border-secondary-border bg-secondary-soft px-3 py-1 text-sm font-semibold text-secondary">
                      {item.group_pendidikan}
                    </span>
                  </div>
                )}

                {jurusanList.length > 0 ? (
                  <div className="flex max-h-72 flex-wrap gap-2 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                    {jurusanList.map((jurusan, idx) => (
                      <span
                        key={idx}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 shadow-2xs sm:text-sm"
                      >
                        {jurusan}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-500">
                    Tidak ada rincian kualifikasi pendidikan khusus untuk formasi ini.
                  </p>
                )}
              </div>
            )}

            {/* Tab 2: Persyaratan Administrasi */}
            {activeTab === "persyaratan" && (
              <div className="space-y-3.5 pt-1">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 sm:text-sm">
                    Dokumen &amp; Persyaratan Administrasi
                  </h3>
                  <span className="text-xs font-semibold text-slate-600 sm:text-sm">
                    {requirements.length} Dokumen
                  </span>
                </div>

                {requirements.length > 0 ? (
                  <ol className="space-y-2.5">
                    {requirements.map((req, idx) => (
                      <li
                        key={req.id ?? idx}
                        className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm sm:text-base"
                      >
                        <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-soft text-xs font-bold text-primary sm:text-sm">
                          {idx + 1}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div
                            className="leading-relaxed text-slate-800"
                            dangerouslySetInnerHTML={{
                              __html: sanitizeRequirementHtml(req.nama),
                            }}
                          />
                          {req.mandatory === 1 && (
                            <span className="mt-2 inline-block rounded-md bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-800">
                              {req.wajib_label ??
                                (req.jenis_formasi_nama
                                  ? `Wajib (${req.jenis_formasi_nama})`
                                  : "Wajib")}
                            </span>
                          )}
                        </div>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p className="text-sm text-slate-500">
                    Tidak ada dokumen persyaratan khusus yang terlampir.
                  </p>
                )}
              </div>
            )}

            {/* Tab 3: Deskripsi Pekerjaan */}
            {activeTab === "deskripsi" && (
              <div className="space-y-3.5 pt-1">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 sm:text-sm">
                  Tugas &amp; Deskripsi Pekerjaan
                </h3>
                {item.jobdesc ? (
                  <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                    <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700 sm:text-base">
                      {item.jobdesc}
                    </p>
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500">
                    Deskripsi tugas pekerjaan belum dicantumkan oleh instansi terkait.
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Footer Modal */}
        <div className="flex shrink-0 flex-col-reverse sm:flex-row items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/80 px-4 py-3.5 sm:px-6">
          <div className="text-xs text-slate-500 text-center sm:text-left">
            Pendaftaran &amp; unggah dokumen hanya melalui SSCASN resmi
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-100 transition-colors w-full sm:w-auto"
            >
              Tutup
            </button>
            <a
              href="https://daftar-sscasn.bkn.go.id/login"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs sm:text-sm font-bold text-white shadow-xs hover:bg-primary-hover transition-colors w-full sm:w-auto"
            >
              Daftar di SSCASN
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
