export interface PersyaratanItem {
  id: string;
  nama: string;
  mandatory: number;
  jabatan_id: string | null;
  lokasi_formasi_id: string | null;
  jenis_formasi_id: string | null;
  jenis_formasi_nama: string | null;
  wajib_label?: string;
}

export interface FormasiItem {
  id: string;
  event_id: string;
  nama_event: string;
  rekrutmen_id: string;
  periode: number;
  instansi: string;
  jenis_pengadaan: string;
  jenis_formasi: string;
  jabatan_kode: string;
  nama_jabatan: string;
  lokasi_formasi: string;
  jumlah: number;
  usia_min: number;
  usia_max: number;
  penghasilan_min: number | null;
  penghasilan_max: number | null;
  group_pendidikan: string | null;
  nama_pendidikan: string | null;
  jobdesc: string | null;
  is_butuh_str: string | null;
  is_disabilitas: string | null;
  persyaratan: PersyaratanItem[];
}

export interface SpfResponse {
  status: number;
  error: boolean;
  message: string;
  data: FormasiItem[];
}
