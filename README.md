# Sistem Informasi Manajemen Kolaborasi Brand Berbasis Web — Circle Anak UPN (DSRM)

Repositori ini merupakan **fondasi awal** pengembangan artefak untuk proposal skripsi:

> **Pengembangan Sistem Informasi Manajemen Kolaborasi Brand Berbasis Web pada Circle Anak UPN Menggunakan Design Science Research Methodology (DSRM)**  
> **Penyusun:** Salman Rafi (NIM 2310512052) · S1 Sistem Informasi, Fakultas Ilmu Komputer, UPN "Veteran" Jakarta

---

## Ruang Lingkup Repositori (Sesuai Subbab 3.1.6 Proposal)

### Sudah Tersedia di Fondasi Awal
- **Autentikasi & RBAC dasar:** Login NextAuth, sesi tervalidasi, manajemen pengguna, dan peran `ADMIN`, `EDITOR`, `VIEWER` beserta redaksi field sensitif (`brief:readSensitive`) bagi `VIEWER`.
- **Manajemen Brief & Siklus Status:** Pencatatan *inquiry* brand, status (`INQUIRY` → `NEGOTIATING` → `CONFIRMED` → `ACTIVE` → `DONE` → `ARCHIVED`), dan konversi brief menjadi kampanye.
- **Kampanye & Video Kampanye:** Pencatatan kampanye aktif, daftar video luaran, dan ekspor laporan PDF kampanye.
- **Master Data Kolaborasi:** Brand, Kontak PIC Brand, Paket, Sumber Lead, Staff, dan Peran Tim.
- **Roadmap DSRM (`/dashboard/roadmap`):** Ringkasan transparan pemisahan fondasi awal vs modul tahap pengembangan.

### Belum Diimplementasikan (Fokus Pengembangan Kegiatan 6 DSRM)
1. Modul **Tugas & Penugasan PIC** eksplisit per kolaborasi.
2. Pemisahan **tenggat internal vs tenggat brand** beserta notifikasi/pengingat.
3. Alur **review, revisi berversi, dan persetujuan (approval)** konten.
4. Modul **Contribution Plan & invoice kolaborasi** dengan pembatasan RBAC ketat.
5. **Ringkasan operasional** lintas kolaborasi.

### Sengaja Dikeluarkan dari Ruang Lingkup (Batasan Masalah 3 & 4)
Analitik TikTok, analisis *engagement* otomatis, rekomendasi konten, *scraping*, AI/ML, presensi, *leaderboard*, gamifikasi, serta pembukuan kas umum, dana abadi, dan pengelolaan aset.

---

## Stack Pengembangan (Tabel 3.5 Proposal)
- **Web Full-Stack:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS
- **Database & ORM:** PostgreSQL + Prisma ORM
- **Autentikasi & Validasi:** NextAuth v5 + Zod

---

## Menjalankan Secara Lokal

### Cara Tercepat (Windows — 1 Klik, 100% Offline)
Cukup klik dua kali **`MULAI_DEMO.bat`** atau jalankan di PowerShell:
```powershell
cd C:\Games\cau-brand-collab
.\start-demo.ps1
```
Script otomatis menyalakan PostgreSQL 17 lokal (`.pgdata` pada port `5435`), menjalankan `pnpm dev`, dan membuka `http://localhost:3000`. Untuk mematikan database lokal selesai demo, jalankan `.\stop-demo.ps1`.

### Cara Manual (PostgreSQL Lokal / Docker)

1. Salin `.env.example` menjadi `.env` dan sesuaikan `DATABASE_URL` ke PostgreSQL lokal Anda.
2. Buat database lokal `cau_brand_collab` di PostgreSQL.
3. Instal dependensi, dorong skema, dan isi **data dummy anonim**:

```bash
pnpm install
pnpm db:push
pnpm db:seed
pnpm dev
```

4. Buka `http://localhost:3000`.

### Akun Demo Lokal (Data Dummy Anonim)
| Peran | Email | Password | Hak Akses Utama |
|---|---|---|---|
| `ADMIN` | `admin@cau.local` | `DemoSempro2026!` | Kelola penuh Brief, Campaign, Master Data, dan Manajemen User |
| `EDITOR` | `editor@cau.local` | `DemoSempro2026!` | Kelola Brief, Campaign, Master Data (tanpa Manajemen User / hapus master) |
| `VIEWER` | `viewer@cau.local` | `DemoSempro2026!` | Baca saja; nilai `customPrice` dan `internalNotes` Brief disembunyikan oleh RBAC |
