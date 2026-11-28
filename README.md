# Formasi CPNS Dashboard (v1.0.0)

Aplikasi eksplorasi, pencarian, dan perbandingan formasi Calon Pegawai Negeri Sipil (CPNS) terintegrasi dengan endpoint resmi BKN SSCASN.

## Fitur Utama

- **Fokus CPNS**: Filter terarah khusus formasi CPNS tanpa distraksi pengadaan lain.
- **Searchable Combobox**: Pencarian instan untuk Lokasi Penempatan dan Instansi dengan indikator kuota formasi per unit kerja.
- **Filter Minimal Gaji**: Menyaring formasi berdasarkan batas minimal rentang penghasilan bulanan.
- **Fitur Bandingkan Formasi (Side-by-Side Comparison)**: Membandingkan hingga 3 formasi secara berdampingan (kuota, gaji, batas usia, syarat STR, kualifikasi jurusan, dan dokumen administrasi).
- **Floating Compare Dock**: Bilah aksi mengambang yang responsif di bagian bawah layar.
- **Detail Formasi 3 Tab**:
  1. Kualifikasi Pendidikan & Jurusan
  2. Persyaratan & Dokumen Administrasi
  3. Uraian Tugas / Jobdesc
- **Dua Mode Tampilan**: Tampilan Tabel (*full-width*) dan Tampilan Kartu (*Card View*).
- **Responsive Mobile Layout**: Desain adaptif dengan swipeable tabs horizontal dan reflow yang ramah layar sentuh.
- **Sistem Bookmark**: Simpan formasi incaran langsung ke LocalStorage browser.

## Tech Stack

- **Framework**: React 19 + Vite + TypeScript
- **Styling**: Tailwind CSS v4 dengan CSS Variable theme palette
- **Icons**: Lucide React
- **Typography**: Hanken Grotesk (`font-sans`) & Space Grotesk (`font-display`)

## Menjalankan Project

```bash
# Install dependencies
npm install

# Jalankan server development
npm run dev

# Build untuk production
npm run build
```
