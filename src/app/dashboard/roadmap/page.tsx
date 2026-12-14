import { requirePagePermission } from "@/lib/page-auth";
import { CheckCircle2, Clock, Ban, ClipboardList } from "lucide-react";

const FOUNDATION_MODULES = [
  {
    name: "Autentikasi & RBAC Dasar",
    detail:
      "Login NextAuth, sesi aman, manajemen pengguna, dan pembagian peran ADMIN, EDITOR, VIEWER.",
  },
  {
    name: "Manajemen Brief & Siklus Status",
    detail:
      "Pencatatan inquiry brand, siklus status (INQUIRY → ACTIVE → DONE/ARCHIVED), redaksi field sensitif bagi VIEWER, dan konversi brief ke kampanye.",
  },
  {
    name: "Kampanye & Video Kampanye",
    detail:
      "Pencatatan proyek kolaborasi aktif, daftar luaran video, serta ekspor laporan PDF kampanye.",
  },
  {
    name: "Master Data Kolaborasi",
    detail:
      "Data terstruktur Brand, Kontak PIC Brand, Paket, Sumber Lead, Staff, dan Peran Tim.",
  },
];

const PLANNED_MODULES = [
  {
    name: "Modul Tugas & Penugasan PIC Eksplisit",
    ref: "Tabel 3.3 · Pengalaman berbeda R1 vs R2",
    detail:
      "Pemecahan tugas kolaborasi (naskah, shooting, editing, QC) dengan PIC tercatat eksplisit sambil tetap membolehkan diskusi informal awal di WhatsApp.",
  },
  {
    name: "Status Progres, Dua Jenis Tenggat, & Notifikasi",
    ref: "Tabel 3.3 · R1 (pengingat pribadi) vs R2 (Sheets)",
    detail:
      "Pencatatan terpisah antara tenggat internal tim dan tenggat tayang dari brand, lengkap dengan pengingat/notifikasi prioritas.",
  },
  {
    name: "Alur Review, Revisi Berversi, & Persetujuan (Approval)",
    ref: "Tabel 3.3 · R1 & R2",
    detail:
      "Riwayat versi revisi terurut, pencatatan poin revisi internal/brand, serta penanda status persetujuan final siap tayang.",
  },
  {
    name: "Contribution Plan & Invoice Kolaborasi (RBAC Ketat)",
    ref: "Tabel 3.3 · Sensitivitas R2",
    detail:
      "Pencatatan alokasi kontribusi, pembagian fee, biaya produksi, dan invoice per kolaborasi dengan pembatasan akses berbasis peran.",
  },
  {
    name: "Ringkasan Operasional Lintas Kolaborasi",
    ref: "Subbab 1.3 & 3.1.6 · Fitur Pendukung",
    detail:
      "Ringkasan proyek aktif, tugas mendekati tenggat, dan antrean review agar prioritas tindak lanjut terlihat dalam satu layar.",
  },
];

const OUT_OF_SCOPE = [
  "Analitik TikTok, analisis engagement otomatis, rekomendasi konten, dan scraping.",
  "Machine learning, deep learning, semantic search, prediksi konten, dan penugasan berbasis AI.",
  "Presensi kehadiran, leaderboard, dan gamifikasi.",
  "Pembukuan kas umum organisasi, dana abadi, dan pengelolaan aset.",
];

export default async function RoadmapPage() {
  await requirePagePermission("brief:read");

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex items-end justify-between gap-6">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs text-[#6B7280]">
            <ClipboardList className="size-3.5" />
            <span>CAU Workspace</span>
            <span className="text-[#9CA3AF]">→</span>
            <span className="font-medium text-[#111214]">Roadmap DSRM</span>
          </div>
          <h1 className="text-[32px] font-medium tracking-tight text-[#111214] leading-tight">
            Status Fondasi &amp; Rencana Pengembangan
          </h1>
          <p className="text-xs text-[#6B7280] max-w-3xl">
            Pemetaan transparan antara fondasi awal yang sudah tersedia sebelum
            seminar proposal (Subbab 3.1.6) dengan modul inti yang akan dibangun
            dan dievaluasi pada Kegiatan 6–8 DSRM.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="px-3.5 py-1.5 rounded-full bg-[#E4FA7A] text-xs font-semibold text-[#111214]">
            Subbab 3.1.6 · DSRM
          </span>
          <span className="px-3.5 py-1.5 rounded-full bg-white border border-black/[0.06] text-xs font-medium text-[#374151]">
            Status Sempro
          </span>
        </div>
      </div>

      {/* Bento 12-col Summary Strip */}
      <div className="grid grid-cols-12 gap-5">
        <div className="col-span-4 rounded-[24px] bg-[#CFE7D9] border border-black/[0.05] p-6">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#14532D]">
            Fondasi Awal
          </div>
          <div className="text-3xl font-semibold tracking-tight tabular-nums text-[#111214] mt-2">
            {FOUNDATION_MODULES.length} Modul
          </div>
          <div className="text-xs text-[#1F2937]/75 mt-1">
            Tersedia &amp; siap didemokan pada repositori ini
          </div>
        </div>
        <div className="col-span-4 rounded-[24px] bg-[#EAEFF8] border border-black/[0.05] p-6">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#1E3A8A]">
            Fokus Kegiatan 6 DSRM
          </div>
          <div className="text-3xl font-semibold tracking-tight tabular-nums text-[#111214] mt-2">
            {PLANNED_MODULES.length} Modul Inti
          </div>
          <div className="text-xs text-[#374151] mt-1">
            Dirancang &amp; dibangun iteratif pascasempro
          </div>
        </div>
        <div className="col-span-4 bento-card p-6">
          <div className="text-xs font-semibold uppercase tracking-wider text-rose-700">
            Batasan Masalah 3 &amp; 4
          </div>
          <div className="text-3xl font-semibold tracking-tight tabular-nums text-[#111214] mt-2">
            {OUT_OF_SCOPE.length} Area
          </div>
          <div className="text-xs text-[#6B7280] mt-1">
            Dikeluarkan dari ruang lingkup artefak penelitian
          </div>
        </div>
      </div>

      {/* Section 1: Foundation Modules */}
      <section className="bento-card p-6 space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="flex items-center gap-2 text-base font-semibold text-[#111214]">
              <CheckCircle2 className="size-5 text-emerald-700" />
              Sudah Tersedia di Fondasi Awal (Repositori Ini)
            </h2>
            <p className="text-xs text-[#6B7280] mt-1">
              Berfungsi sebagai pijakan teknis agar fase pengembangan fokus pada
              masalah koordinasi CAU.
            </p>
          </div>
          <span className="px-3 py-1 rounded-full bg-[#CFE7D9] text-xs font-semibold text-[#14532D] shrink-0">
            Aktif &amp; Teruji
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3.5">
          {FOUNDATION_MODULES.map((m) => (
            <div
              key={m.name}
              className="rounded-2xl border border-black/[0.05] bg-[#F8F9FB] p-4 space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-sm text-[#111214]">
                  {m.name}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#CFE7D9] text-[#14532D] text-[10px] font-semibold">
                  Tersedia
                </span>
              </div>
              <p className="text-xs text-[#6B7280] leading-relaxed">
                {m.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Section 2: Planned Modules (Kegiatan 6 DSRM) */}
      <section className="bento-card p-6 space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="flex items-center gap-2 text-base font-semibold text-[#111214]">
              <Clock className="size-5 text-amber-700" />
              Belum Diimplementasikan — Fokus Pengembangan Skripsi (Kegiatan 6
              DSRM)
            </h2>
            <p className="text-xs text-[#6B7280] mt-1">
              Modul inti hasil triangulasi wawancara R1 &amp; R2 yang akan
              dirancang (Use Case, Activity, ERD, Wireframe) dan dibangun secara
              prototipe iteratif pascasempro.
            </p>
          </div>
          <span className="px-3 py-1 rounded-full bg-[#E4FA7A] text-xs font-semibold text-[#111214] shrink-0">
            Pascasempro
          </span>
        </div>

        <div className="space-y-3">
          {PLANNED_MODULES.map((m) => (
            <div
              key={m.name}
              className="rounded-2xl border border-black/[0.05] bg-[#EAEFF8]/55 p-4 space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="font-semibold text-sm text-[#111214]">
                  {m.name}
                </span>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-white border border-black/[0.06] text-[10px] font-medium text-[#374151]">
                    {m.ref}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#E4FA7A] text-[#111214] text-[10px] font-semibold">
                    Tahap Pengembangan
                  </span>
                </div>
              </div>
              <p className="text-xs text-[#4B5563] leading-relaxed">
                {m.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Section 3: Out of Scope */}
      <section className="bento-card p-6 space-y-3">
        <div>
          <h2 className="flex items-center gap-2 text-base font-semibold text-[#111214]">
            <Ban className="size-5 text-rose-600" />
            Di Luar Ruang Lingkup Penelitian (Batasan Masalah 3 &amp; 4)
          </h2>
          <p className="text-xs text-[#6B7280] mt-1">
            Sengaja dikeluarkan dari repositori ini agar fokus artefak dan
            evaluasi tetap tajam.
          </p>
        </div>

        <ul className="grid grid-cols-2 gap-2.5 pt-1">
          {OUT_OF_SCOPE.map((item) => (
            <li
              key={item}
              className="rounded-2xl bg-[#F8F9FB] border border-black/[0.05] px-4 py-3 text-xs text-[#4B5563] leading-relaxed flex items-start gap-2"
            >
              <span className="mt-1 size-1.5 rounded-full bg-rose-500 shrink-0" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
