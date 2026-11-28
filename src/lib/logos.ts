// Utility to resolve official BKN agency logos matching SSCASN portal

const E_LOGOS = [
  { match: "Pendidikan Tinggi", file: "pancasila.webp" },
  { match: "Dalam Negeri", file: "logokemendagri.webp" },
  { match: "Keuangan", file: "logo_kemenkeu.webp" },
  { match: "Pertahanan", file: "logo_kemhan.webp" },
  { match: "Kepegawaian Negara", file: "logo_bkn.webp" },
  { match: "Siber dan Sandi", file: "logo_bssn.webp" },
  { match: "Koperasi", file: "logo_kemenkop.webp" },
  { match: "Pendayagunaan Aparatur", file: "logo_kemenpanrb.webp" },
  { match: "Komunikasi dan Digital", file: "logo_komdigi.webp" },
  { match: "Sekretariat Negara", file: "logo_setneg.webp" },
  { match: "Kementerian Sosial", file: "logo_kemensos.webp" },
];

const N_LOGOS = [
  {
    match: "Badan Pengawasan Keuangan dan Pembangunan",
    file: "logo_badan_pengawasan_keuangan_dan_pembangunan_bpkp.webp",
  },
  {
    match: "Badan Pemeriksa Keuangan",
    file: "logo_badan_pemeriksa_keuangan_bpk.webp",
  },
  {
    match: "Badan Gizi Nasional",
    file: "logo_badan_gizi_nasional_bgn.webp",
  },
  {
    match: "Badan Intelijen Negara",
    file: "logo_badan_intelijen_negara_bin.webp",
  },
  {
    match: "Badan Pusat Statistik",
    file: "logo_badan_pusat_statistik_bps.webp",
  },
  {
    match: "Badan Siber dan Sandi Negara",
    file: "logo_badan_siber_dan_sandi_negara_bssn.webp",
  },
  {
    match: "Kejaksaan Republik Indonesia",
    file: "logo_kejaksaan_agung_kejagung.webp",
  },
  {
    match: "Kementerian Agama",
    file: "logo_kementerian_agama_kemenag.webp",
  },
  {
    match: "Kementerian Hak Asasi Manusia",
    file: "logo_kementerian_hak_asasi_manusia_kemenham.webp",
  },
  {
    match: "Kementerian Hukum",
    file: "logo_kementerian_hukum_kemenkum.webp",
  },
  {
    match: "Kementerian Imigrasi dan Pemasyarakatan",
    file: "logo_kementerian_imigrasi_dan_pemasyarakatan_kemenimipas.webp",
  },
  {
    match: "Kementerian Kehutanan",
    file: "logo_kementerian_kehutanan_kemenhut.webp",
  },
  {
    match: "Kementerian Kelautan dan Perikanan",
    file: "logo_kementerian_kelautan_dan_perikanan_kkp.webp",
  },
  {
    match:
      "Kementerian Kependudukan Dan Pembangunan Keluarga/Badan Kependudukan Dan Keluarga Berencana Nasional",
    file: "logo_kementerian_kependudukan_dan_pembangunan_keluarga_kemendukbangga.webp",
  },
  {
    match: "Kementerian Kesehatan",
    file: "logo_kementerian_kesehatan_kemenkes.webp",
  },
  {
    match: "Kementerian Keuangan",
    file: "logo_kementerian_keuangan_kemenkeu.webp",
  },
  {
    match: "Kementerian Koperasi",
    file: "logo_kementerian_koperasi_kemenkop.webp",
  },
  {
    match: "Kementerian Luar Negeri",
    file: "logo_kementerian_luar_negeri_kemlu.webp",
  },
  {
    match: "Kementerian Pemuda dan Olahraga",
    file: "logo_kementerian_pemuda_dan_olahraga_kemenpora.webp",
  },
  {
    match: "Kementerian Pendidikan Dasar dan Menengah",
    file: "logo_kementerian_pendidikan_dasar_dan_menengah_kemendikdasmen.webp",
  },
  {
    match: "Kementerian Pendidikan Tinggi, Sains, dan Teknologi",
    file: "logo_kementerian_pendidikan_tinggi_sains_dan_teknologi_kemdiktisaintek.webp",
  },
  {
    match: "Kementerian Pertanian",
    file: "logo_kementerian_pertanian_kementan.webp",
  },
  {
    match: "Kepolisian Negara",
    file: "logo_kepolisian_negara_republik_indonesia_polri.webp",
  },
  {
    match: "Mahkamah Agung RI",
    file: "logo_mahkamah_agung_ma.webp",
  },
];

const DEFAULT_LOGO = "/assets/logos/pancasila.webp";

/**
 * Returns the local logo URL for a given agency name and event name.
 * Uses local bundled webp assets with fallback to pancasila.webp.
 */
export function getInstansiLogoUrl(instansi: string, nama_event = ""): string {
  if (!instansi) return DEFAULT_LOGO;
  const a = instansi.toLowerCase();

  if (/casn nasional|phtc/i.test(nama_event)) {
    const found = N_LOGOS.find((item) => a.includes(item.match.toLowerCase()));
    if (found) {
      return `/assets/logos/casn_phtc_2026/${found.file}`;
    }
    return DEFAULT_LOGO;
  }

  const found = E_LOGOS.find((item) => a.includes(item.match.toLowerCase()));
  if (found) {
    return `/assets/logos/${found.file}`;
  }

  // Also check N_LOGOS as secondary fallback
  const secondary = N_LOGOS.find((item) => a.includes(item.match.toLowerCase()));
  if (secondary) {
    return `/assets/logos/casn_phtc_2026/${secondary.file}`;
  }

  return DEFAULT_LOGO;
}
