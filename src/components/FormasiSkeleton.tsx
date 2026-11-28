import type { FC } from "react";

interface FormasiSkeletonProps {
  viewMode: "table" | "card";
  count?: number;
}

export const FormasiSkeleton: FC<FormasiSkeletonProps> = ({
  viewMode,
  count = 6,
}) => {
  return (
    <div className="space-y-4">
      {/* Loading Status Indicator */}
      <div className="flex items-center justify-between rounded-xl border border-blue-100 bg-blue-50/70 px-4 py-3 text-xs sm:text-sm text-blue-900 shadow-xs">
        <div className="flex items-center gap-2.5">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-blue-400 opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-primary" />
          </span>
          <span className="font-semibold text-slate-800">
            Sedang mengambil &amp; menyinkronkan data formasi resmi BKN...
          </span>
        </div>
        <span className="hidden text-xs text-slate-500 sm:inline">
          Edge Cache &amp; Fallback Siap
        </span>
      </div>

      {viewMode === "table" ? (
        /* Table Skeleton */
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
              <tbody className="divide-y divide-slate-100">
                {Array.from({ length: count }).map((_, idx) => (
                  <tr key={idx} className="animate-pulse">
                    {/* Jabatan & Instansi */}
                    <td className="px-5 py-4">
                      <div className="flex items-start gap-3.5">
                        <div className="h-11 w-11 shrink-0 rounded-xl bg-slate-200" />
                        <div className="min-w-0 flex-1">
                          <div className="h-4.5 w-52 rounded-md bg-slate-200" />
                          <div className="mt-2 h-3.5 w-36 rounded bg-slate-100" />
                          <div className="mt-2.5 flex gap-2">
                            <div className="h-4.5 w-16 rounded-md bg-slate-100" />
                            <div className="h-4.5 w-20 rounded-md bg-slate-100" />
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Lokasi */}
                    <td className="px-5 py-4">
                      <div className="h-4 w-40 rounded bg-slate-200" />
                      <div className="mt-1.5 h-3 w-24 rounded bg-slate-100" />
                    </td>

                    {/* Pendidikan */}
                    <td className="px-5 py-4">
                      <div className="h-5 w-32 rounded-full bg-slate-100" />
                      <div className="mt-1.5 h-3 w-20 rounded bg-slate-100" />
                    </td>

                    {/* Kuota */}
                    <td className="px-5 py-4 text-right">
                      <div className="ml-auto h-7 w-12 rounded-lg bg-slate-200" />
                      <div className="ml-auto mt-1 h-3 w-8 rounded bg-slate-100" />
                    </td>

                    {/* Range Gaji */}
                    <td className="px-5 py-4 text-right">
                      <div className="ml-auto h-4.5 w-28 rounded bg-slate-200" />
                      <div className="ml-auto mt-1 h-3 w-16 rounded bg-slate-100" />
                    </td>

                    {/* Aksi */}
                    <td className="px-5 py-4 text-right">
                      <div className="ml-auto flex items-center justify-end gap-1.5">
                        <div className="h-8 w-16 rounded-lg bg-slate-200" />
                        <div className="h-8 w-8 rounded-lg bg-slate-100" />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Card Skeleton */
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: count }).map((_, idx) => (
            <div
              key={idx}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 animate-pulse"
            >
              <div>
                {/* Header Pills & Action */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 shrink-0 rounded-xl bg-slate-200" />
                    <div className="space-y-1.5">
                      <div className="flex gap-1.5">
                        <div className="h-4.5 w-14 rounded-md bg-slate-100" />
                        <div className="h-4.5 w-16 rounded-md bg-slate-100" />
                      </div>
                      <div className="h-3.5 w-28 rounded bg-slate-100" />
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <div className="h-8 w-8 rounded-lg bg-slate-100" />
                    <div className="h-8 w-8 rounded-lg bg-slate-100" />
                  </div>
                </div>

                {/* Title & Instansi */}
                <div className="mt-3.5 space-y-2">
                  <div className="h-5 w-4/5 rounded-md bg-slate-200" />
                  <div className="h-4 w-3/5 rounded bg-slate-100" />
                </div>

                {/* Meta details */}
                <div className="mt-4 space-y-2.5 border-t border-slate-100 pt-3">
                  <div className="flex items-center gap-2">
                    <div className="h-4 w-4 shrink-0 rounded-full bg-slate-200" />
                    <div className="h-3.5 w-44 rounded bg-slate-100" />
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-4 w-4 shrink-0 rounded-full bg-slate-200" />
                    <div className="h-3.5 w-36 rounded bg-slate-100" />
                  </div>
                </div>

                {/* Salary & Quota Box */}
                <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50 p-3.5">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="h-3 w-16 rounded bg-slate-200" />
                      <div className="mt-1.5 h-4.5 w-28 rounded bg-slate-200" />
                    </div>
                    <div className="h-7 w-12 rounded-lg bg-slate-200" />
                  </div>
                </div>
              </div>

              {/* Card Footer Button */}
              <div className="mt-5 border-t border-slate-100 pt-3.5">
                <div className="h-10 w-full rounded-xl bg-slate-200" />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
