import { useEffect } from "react";
import {
  Briefcase,
  Building2,
  FileText,
  GraduationCap,
  MapPin,
  Scale,
  Users,
  Wallet,
  X,
} from "lucide-react";
import type { FormasiItem } from "../types/formasi";
import {
  formatGajiRange,
  formatNumber,
  getJenisFormasiBadgeClass,
  parseJurusanList,
  sanitizeRequirementHtml,
} from "../lib/format";
import { getInstansiLogoUrl } from "../lib/logos";

interface CompareFormasiModalProps {
  items: FormasiItem[];
  isOpen: boolean;
  onClose: () => void;
  onRemoveItem: (id: string) => void;
}

export function CompareFormasiModal({
  items,
  isOpen,
  onClose,
  onRemoveItem,
}: CompareFormasiModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-3 sm:p-6 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="compare-modal-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-6xl flex-col rounded-2xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Modal */}
        <div className="flex shrink-0 items-center justify-between border-b border-slate-200 px-6 py-4.5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
              <Scale className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="compare-modal-title"
                className="font-display text-lg font-bold text-slate-900 sm:text-xl"
              >
                Bandingkan Formasi CPNS ({items.length}/3)
              </h2>
              <p className="text-xs text-slate-500 sm:text-sm">
                Perbandingan berdampingan kuota, estimasi gaji, kualifikasi, batas usia, dan persyaratan berkas.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup perbandingan"
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-800 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {items.length === 0 ? (
            <div className="py-16 text-center">
              <Scale className="mx-auto h-12 w-12 text-slate-300 mb-3" />
              <p className="text-base font-semibold text-slate-700">
                Belum ada formasi yang dipilih untuk dibandingkan
              </p>
              <p className="text-sm text-slate-500 mt-1">
                Pilih hingga 3 formasi dengan mengklik tombol "Bandingkan" pada tabel atau kartu formasi.
              </p>
            </div>
          ) : (
            <div
              className={`grid gap-5 ${
                items.length === 1
                  ? "grid-cols-1 max-w-lg mx-auto"
                  : items.length === 2
                  ? "grid-cols-1 md:grid-cols-2"
                  : "grid-cols-1 md:grid-cols-3"
              }`}
            >
              {items.map((item) => {
                const jurusan = parseJurusanList(item.nama_pendidikan);
                const hasStr = String(item.is_butuh_str) === "1";

                return (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/50 p-5 transition-all hover:border-primary-border"
                  >
                    <div className="space-y-4">
                      {/* Top Action & Badge */}
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white p-1.5 shadow-xs">
                            <img
                              src={getInstansiLogoUrl(item.instansi, item.nama_event)}
                              alt={item.instansi}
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
                            </div>
                            <span className="mt-1 block truncate font-mono text-[11px] text-slate-500">
                              {item.jabatan_kode}
                            </span>
                          </div>
                        </div>
                        <button
                          type="button"
                          title="Hapus dari perbandingan"
                          onClick={() => onRemoveItem(item.id)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors shrink-0"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>

                      {/* Jabatan & Instansi */}
                      <div>
                        <h3 className="font-display text-lg font-bold leading-snug text-slate-900">
                          {item.nama_jabatan}
                        </h3>
                        <div className="mt-1 flex items-center gap-1.5 text-sm font-medium text-slate-600">
                          <Building2 className="h-4 w-4 shrink-0 text-slate-400" />
                          <span>{item.instansi}</span>
                        </div>
                      </div>

                      {/* Metric 1: Kuota & Range Gaji */}
                      <div className="grid grid-cols-2 gap-2.5 rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs">
                        <div>
                          <div className="flex items-center gap-1 text-xs font-medium text-slate-500">
                            <Users className="h-3.5 w-3.5 text-primary" />
                            <span>Kuota</span>
                          </div>
                          <div className="font-display mt-1 text-base font-bold text-primary tabular-nums">
                            {formatNumber(item.jumlah)}{" "}
                            <span className="text-xs font-normal text-slate-500">
                              kursi
                            </span>
                          </div>
                        </div>

                        <div>
                          <div className="flex items-center gap-1 text-xs font-medium text-slate-500">
                            <Wallet className="h-3.5 w-3.5 text-emerald-600" />
                            <span>Estimasi Gaji</span>
                          </div>
                          <div className="mt-1 text-sm font-bold text-slate-900 tabular-nums">
                            {formatGajiRange(
                              item.penghasilan_min,
                              item.penghasilan_max,
                              true
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Metric 2: Batas Usia & STR */}
                      <div className="grid grid-cols-2 gap-2.5 rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs">
                        <div>
                          <div className="text-xs font-medium text-slate-500">
                            Batas Usia
                          </div>
                          <div className="mt-1 text-sm font-bold text-slate-800 tabular-nums">
                            {item.usia_min} – {item.usia_max} thn
                          </div>
                        </div>

                        <div>
                          <div className="text-xs font-medium text-slate-500">
                            Syarat STR
                          </div>
                          <div className="mt-1">
                            {hasStr ? (
                              <span className="inline-block rounded bg-amber-50 px-2 py-0.5 text-xs font-bold text-amber-800">
                                Wajib STR
                              </span>
                            ) : (
                              <span className="inline-block rounded bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-800">
                                Tanpa STR
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Lokasi Penempatan */}
                      <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs">
                        <div className="flex items-center gap-1 text-xs font-semibold text-slate-500 mb-1">
                          <MapPin className="h-3.5 w-3.5 text-primary" />
                          <span>Lokasi Penempatan</span>
                        </div>
                        <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                          {item.lokasi_formasi}
                        </p>
                      </div>

                      {/* Kualifikasi Pendidikan */}
                      <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs">
                        <div className="flex items-center justify-between gap-1 mb-1.5">
                          <div className="flex items-center gap-1 text-xs font-semibold text-slate-500">
                            <GraduationCap className="h-3.5 w-3.5 text-primary" />
                            <span>Pendidikan</span>
                          </div>
                          {item.group_pendidikan && (
                            <span className="rounded bg-secondary-soft px-2 py-0.5 text-xs font-semibold text-secondary">
                              {item.group_pendidikan}
                            </span>
                          )}
                        </div>

                        {jurusan.length > 0 ? (
                          <div className="max-h-36 overflow-y-auto space-y-1 pr-1 text-xs text-slate-700">
                            {jurusan.map((j, idx) => (
                              <div
                                key={idx}
                                className="flex items-start gap-1.5 rounded bg-slate-50 px-2 py-1"
                              >
                                <span className="text-primary font-bold">•</span>
                                <span className="leading-snug">{j}</span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-xs text-slate-500">
                            Tidak ada syarat jurusan spesifik.
                          </p>
                        )}
                      </div>

                      {/* Persyaratan Dokumen Administrasi */}
                      <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs">
                        <div className="flex items-center justify-between text-xs font-semibold text-slate-500 mb-2">
                          <div className="flex items-center gap-1">
                            <FileText className="h-3.5 w-3.5 text-primary" />
                            <span>Dokumen Persyaratan</span>
                          </div>
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-700">
                            {item.persyaratan?.length ?? 0} Berkas
                          </span>
                        </div>

                        {item.persyaratan && item.persyaratan.length > 0 ? (
                          <div className="max-h-36 overflow-y-auto space-y-1.5 pr-1">
                            {item.persyaratan.map((req, idx) => (
                              <div
                                key={req.id ?? idx}
                                className="flex items-start gap-1.5 text-xs text-slate-700"
                              >
                                <span className="font-bold text-primary mt-0.5">
                                  {idx + 1}.
                                </span>
                                <div
                                  className="leading-snug flex-1"
                                  dangerouslySetInnerHTML={{
                                    __html: sanitizeRequirementHtml(req.nama),
                                  }}
                                />
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-xs text-slate-500">
                            Tidak ada dokumen khusus yang dicantumkan.
                          </p>
                        )}
                      </div>

                      {/* Deskripsi Pekerjaan */}
                      {item.jobdesc && (
                        <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs">
                          <div className="flex items-center gap-1 text-xs font-semibold text-slate-500 mb-1">
                            <Briefcase className="h-3.5 w-3.5 text-primary" />
                            <span>Uraian Tugas</span>
                          </div>
                          <p className="text-xs text-slate-700 leading-relaxed line-clamp-4 hover:line-clamp-none transition-all">
                            {item.jobdesc}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
