import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { requirePagePermission } from "@/lib/page-auth";
import { CheckCircle2, Clock, Ban } from "lucide-react";

const FOUNDATION_MODULES = [
  {
    name: "Autentikasi & RBAC Dasar",
    detail: "Login NextAuth, sesi aman, manajemen pengguna, dan pembagian peran ADMIN, EDITOR, VIEWER.",
  },
  {
    name: "Manajemen Brief & Siklus Status",
    detail: "Pencatatan inquiry brand, siklus status (INQUIRY → ACTIVE → DONE/ARCHIVED), redaksi field sensitif bagi VIEWER, dan konversi brief ke kampanye.",
  },
  {
    name: "Kampanye & Video Kampanye",
    detail: "Pencatatan proyek kolaborasi aktif, daftar luaran video, serta ekspor laporan PDF kampanye.",
  },
  {
    name: "Master Data Kolaborasi",
    detail: "Data terstruktur Brand, Kontak PIC Brand, Paket, Sumber Lead, Staff, dan Peran Tim.",
  },
];

const PLANNED_MODULES = [
  {
    name: "Modul Tugas & Penugasan PIC Eksplisit",
    ref: "Tabel 3.3 · Pengalaman berbeda R1 vs R2",
    detail: "Pemecahan tugas kolaborasi (naskah, shooting, editing, QC) dengan PIC tercatat eksplisit sambil tetap membolehkan diskusi informal awal di WhatsApp.",
  },
  {
    name: "Status Progres, Dua Jenis Tenggat, & Notifikasi",
    ref: "Tabel 3.3 · R1 (pengingat pribadi) vs R2 (Sheets)",
    detail: "Pencatatan terpisah antara tenggat internal tim dan tenggat tayang dari brand, lengkap dengan pengingat/notifikasi prioritas.",
  },
  {
    name: "Alur Review, Revisi Berversi, & Persetujuan (Approval)",
    ref: "Tabel 3.3 · R1 & R2",
    detail: "Riwayat versi revisi terurut, pencatatan poin revisi internal/brand, serta penanda status persetujuan final siap tayang.",
  },
  {
    name: "Contribution Plan & Invoice Kolaborasi (RBAC Ketat)",
    ref: "Tabel 3.3 · Sensitivitas R2",
    detail: "Pencatatan alokasi kontribusi, pembagian fee, biaya produksi, dan invoice per kolaborasi dengan pembatasan akses berbasis peran.",
  },
  {
    name: "Ringkasan Operasional Lintas Kolaborasi",
    ref: "Subbab 1.3 & 3.1.6 · Fitur Pendukung",
    detail: "Ringkasan proyek aktif, tugas mendekati tenggat, dan antrean review agar prioritas tindak lanjut terlihat dalam satu layar.",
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
    <div className="container mx-auto py-8 max-w-5xl space-y-6">
      <div>
        <div className="flex items-center gap-2 mb-2">
          <Badge variant="secondary">Subbab 3.1.6 · DSRM</Badge>
          <Badge variant="outline">Status Seminar Proposal</Badge>
        </div>
        <h1 className="text-3xl font-bold tracking-tight">
          Status Fondasi Repositori &amp; Rencana Pengembangan
        </h1>
        <p className="text-muted-foreground mt-1">
          Pemetaan transparan antara fondasi awal yang sudah tersedia sebelum seminar proposal
          dengan modul inti yang akan dibangun dan dievaluasi pada Kegiatan 6–8 DSRM.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
            Sudah Tersedia di Fondasi Awal (Repositori Ini)
          </CardTitle>
          <CardDescription>
            Berfungsi sebagai pijakan teknis agar fase pengembangan fokus pada masalah koordinasi CAU.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-2">
          {FOUNDATION_MODULES.map((m) => (
            <div key={m.name} className="rounded-lg border p-4 bg-muted/20">
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="font-semibold text-sm">{m.name}</span>
                <Badge className="bg-emerald-600 text-white text-[10px]">Tersedia</Badge>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">{m.detail}</p>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card className="border-amber-300/70">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Clock className="h-5 w-5 text-amber-600" />
            Belum Diimplementasikan — Fokus Pengembangan Skripsi (Kegiatan 6 DSRM)
          </CardTitle>
          <CardDescription>
            Modul inti hasil triangulasi wawancara R1 &amp; R2 yang akan dirancang (Use Case, Activity, ERD, Wireframe) dan dibangun secara prototipe iteratif pascasempro.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {PLANNED_MODULES.map((m) => (
            <div key={m.name} className="rounded-lg border border-amber-200/80 bg-amber-50/40 dark:bg-amber-950/20 p-4">
              <div className="flex items-center justify-between gap-2 flex-wrap mb-1">
                <span className="font-semibold text-sm">{m.name}</span>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-[10px]">{m.ref}</Badge>
                  <Badge variant="outline" className="border-amber-500 text-amber-700 text-[10px]">
                    Tahap Pengembangan
                  </Badge>
                </div>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">{m.detail}</p>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Ban className="h-5 w-5 text-rose-600" />
            Di Luar Ruang Lingkup Penelitian (Batasan Masalah 3 &amp; 4)
          </CardTitle>
          <CardDescription>
            Sengaja dikeluarkan dari repositori ini agar fokus artefak dan evaluasi tetap tajam.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="list-disc pl-5 space-y-1.5 text-sm text-muted-foreground">
            {OUT_OF_SCOPE.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
