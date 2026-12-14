import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient, BriefStatus, Role, StaffType } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding dummy/anonymous data for CAU Brand Collaboration System...");

  const passwordHash = await bcrypt.hash("DemoSempro2026!", 10);

  // 1. Demo Users (3 RBAC roles: ADMIN, EDITOR, VIEWER)
  const adminUser = await prisma.user.upsert({
    where: { email: "admin@cau.local" },
    update: { name: "R2 — Team Manager (Admin)", role: Role.ADMIN, isActive: true, mustChangePassword: false },
    create: {
      email: "admin@cau.local",
      name: "R2 — Team Manager (Admin)",
      passwordHash,
      role: Role.ADMIN,
      isActive: true,
      mustChangePassword: false,
    },
  });

  const editorUser = await prisma.user.upsert({
    where: { email: "editor@cau.local" },
    update: { name: "R1 — Co-Founder & Talent (Editor)", role: Role.EDITOR, isActive: true, mustChangePassword: false },
    create: {
      email: "editor@cau.local",
      name: "R1 — Co-Founder & Talent (Editor)",
      passwordHash,
      role: Role.EDITOR,
      isActive: true,
      mustChangePassword: false,
    },
  });

  await prisma.user.upsert({
    where: { email: "viewer@cau.local" },
    update: { name: "Anggota CAU (Viewer)", role: Role.VIEWER, isActive: true, mustChangePassword: false },
    create: {
      email: "viewer@cau.local",
      name: "Anggota CAU (Viewer)",
      passwordHash,
      role: Role.VIEWER,
      isActive: true,
      mustChangePassword: false,
    },
  });

  // 2. Master Staff (anonymous)
  const staffR2 = await prisma.staff.upsert({
    where: { normalizedName: "r2 team manager" },
    update: { userId: adminUser.id, isActive: true },
    create: {
      name: "R2 (Team Manager)",
      normalizedName: "r2 team manager",
      nickname: "R2",
      email: "admin@cau.local",
      type: StaffType.INTERNAL,
      userId: adminUser.id,
    },
  });

  const staffR1 = await prisma.staff.upsert({
    where: { normalizedName: "r1 co-founder & talent" },
    update: { userId: editorUser.id, isActive: true },
    create: {
      name: "R1 (Co-Founder & Talent)",
      normalizedName: "r1 co-founder & talent",
      nickname: "R1",
      email: "editor@cau.local",
      type: StaffType.INTERNAL,
      userId: editorUser.id,
    },
  });

  const staffEditor = await prisma.staff.upsert({
    where: { normalizedName: "anggota produksi 1" },
    update: { isActive: true },
    create: {
      name: "Anggota Produksi 1",
      normalizedName: "anggota produksi 1",
      nickname: "Editor 1",
      type: StaffType.INTERNAL,
    },
  });

  await prisma.staff.upsert({
    where: { normalizedName: "anggota produksi 2" },
    update: { isActive: true },
    create: {
      name: "Anggota Produksi 2",
      normalizedName: "anggota produksi 2",
      nickname: "Talent 2",
      type: StaffType.INTERNAL,
    },
  });

  // 3. Master Team Roles
  const roles = [
    { name: "Brand Manager", desc: "Narahubung utama brand, brief, dan pelaporan kampanye." },
    { name: "Scriptwriter", desc: "Penyusunan naskah dan alur cerita konten kolaborasi." },
    { name: "Talent", desc: "Pemeran utama di depan layar saat pengambilan gambar." },
    { name: "Video Editor", desc: "Penyuntingan video dan tindak lanjut poin revisi." },
  ];
  for (const r of roles) {
    await prisma.teamRole.upsert({
      where: { normalizedName: r.name.toLowerCase() },
      update: { description: r.desc, isActive: true },
      create: { name: r.name, normalizedName: r.name.toLowerCase(), description: r.desc },
    });
  }

  // 4. Master Lead Sources
  const srcTikTok = await prisma.leadSource.upsert({
    where: { normalizedName: "tiktok dm" },
    update: {},
    create: { name: "TikTok DM", normalizedName: "tiktok dm", description: "Permintaan kolaborasi melalui akun TikTok CAU" },
  });
  const srcWA = await prisma.leadSource.upsert({
    where: { normalizedName: "whatsapp" },
    update: {},
    create: { name: "WhatsApp", normalizedName: "whatsapp", description: "Kontak langsung via tautan partnership di bio" },
  });
  const srcIG = await prisma.leadSource.upsert({
    where: { normalizedName: "instagram dm" },
    update: {},
    create: { name: "Instagram DM", normalizedName: "instagram dm", description: "Permintaan awal melalui pesan Instagram" },
  });

  // 5. Master Packages
  const pkgSingle = await prisma.package.upsert({
    where: { normalizedName: "paket single video" },
    update: {},
    create: {
      name: "Paket Single Video",
      normalizedName: "paket single video",
      basePrice: BigInt(2500000),
      defaultDeliverables: "1 Video TikTok (45-60 detik) + 1x revisi minor",
      defaultViewsGuarantee: 25000,
      description: "Paket kolaborasi satu video pendek untuk promosi produk kampus.",
    },
  });
  const pkgBundle = await prisma.package.upsert({
    where: { normalizedName: "paket campaign bundle" },
    update: {},
    create: {
      name: "Paket Campaign Bundle",
      normalizedName: "paket campaign bundle",
      basePrice: BigInt(6000000),
      defaultDeliverables: "2 Video TikTok + 1 Reels Mirroring + Laporan Kampanye H+7",
      defaultViewsGuarantee: 60000,
      description: "Paket kolaborasi multi-konten untuk kampanye peluncuran produk.",
    },
  });

  // 6. Master Brands & Contacts (100% Dummy / Anonim)
  const brandA = await prisma.brand.upsert({
    where: { normalizedName: "brand a elektronik kampus" },
    update: {},
    create: {
      name: "Brand A — Elektronik Kampus",
      normalizedName: "brand a elektronik kampus",
      industry: "Teknologi & Perangkat Mahasiswa",
      notes: "Data simulasi anonim untuk demonstrasi seminar proposal.",
    },
  });
  const brandB = await prisma.brand.upsert({
    where: { normalizedName: "brand b kuliner mahasiswa" },
    update: {},
    create: {
      name: "Brand B — Kuliner Mahasiswa",
      normalizedName: "brand b kuliner mahasiswa",
      industry: "Makanan & Minuman",
      notes: "Data simulasi anonim untuk demonstrasi seminar proposal.",
    },
  });
  const brandC = await prisma.brand.upsert({
    where: { normalizedName: "brand c aplikasi belajar" },
    update: {},
    create: {
      name: "Brand C — Aplikasi Belajar",
      normalizedName: "brand c aplikasi belajar",
      industry: "EdTech",
      notes: "Data simulasi anonim untuk demonstrasi seminar proposal.",
    },
  });

  const contactA = await prisma.brandContact.upsert({
    where: { brandId_normalizedName: { brandId: brandA.id, normalizedName: "pic brand a" } },
    update: {},
    create: {
      brandId: brandA.id,
      name: "PIC Brand A",
      normalizedName: "pic brand a",
      position: "Partnership Executive",
      email: "pic-a@example.local",
      phone: "0812-0000-0001",
      isPrimary: true,
    },
  });
  const contactB = await prisma.brandContact.upsert({
    where: { brandId_normalizedName: { brandId: brandB.id, normalizedName: "pic brand b" } },
    update: {},
    create: {
      brandId: brandB.id,
      name: "PIC Brand B",
      normalizedName: "pic brand b",
      position: "Marketing Specialist",
      email: "pic-b@example.local",
      phone: "0812-0000-0002",
      isPrimary: true,
    },
  });

  // 7. Sample Campaigns & Briefs (idempotent check by campaignName)
  let campA = await prisma.campaign.findFirst({
    where: { campaignName: "Kampanye Back-to-Campus Laptop Mahasiswa" },
  });
  if (!campA) {
    campA = await prisma.campaign.create({
      data: {
        brandId: brandA.id,
        packageId: pkgBundle.id,
        campaignName: "Kampanye Back-to-Campus Laptop Mahasiswa",
        startDate: new Date("2026-10-05"),
        endDate: new Date("2026-10-25"),
        notes: "Contoh kolaborasi aktif (data simulasi anonim) dengan peminjaman unit demo.",
        videos: {
          create: [
            {
              videoTitle: "Review Laptop Mahasiswa untuk Tugas & Editing Ringan",
              videoUrl: "https://example.com/demo-video-1",
              postedAt: new Date("2026-10-15"),
              durationSeconds: 58,
              views: BigInt(48200),
              likes: BigInt(3150),
              comments: BigInt(124),
              shares: BigInt(210),
              saves: BigInt(430),
              watchTimeAvgSec: 19.4,
              notes: "Tayang sesuai jadwal pasca 1 putaran revisi minor.",
            },
          ],
        },
      },
    });
  }

  let campB = await prisma.campaign.findFirst({
    where: { campaignName: "Promo Menu Hemat Akhir Bulan" },
  });
  if (!campB) {
    campB = await prisma.campaign.create({
      data: {
        brandId: brandB.id,
        packageId: pkgSingle.id,
        campaignName: "Promo Menu Hemat Akhir Bulan",
        startDate: new Date("2026-09-10"),
        endDate: new Date("2026-09-22"),
        notes: "Contoh kolaborasi selesai (data simulasi anonim).",
        videos: {
          create: [
            {
              videoTitle: "Challenge Makan Hemat Anak Kampus",
              videoUrl: "https://example.com/demo-video-2",
              postedAt: new Date("2026-09-18"),
              durationSeconds: 47,
              views: BigInt(32900),
              likes: BigInt(2180),
              comments: BigInt(78),
              shares: BigInt(145),
              saves: BigInt(260),
              watchTimeAvgSec: 16.2,
              notes: "Laporan kampanye diserahkan H+7 pascatayang.",
            },
          ],
        },
      },
    });
  }

  // Sample Briefs across lifecycle statuses
  const existingBriefs = await prisma.brief.count();
  if (existingBriefs === 0) {
    await prisma.brief.create({
      data: {
        brandId: brandA.id,
        brandContactId: contactA.id,
        leadSourceId: srcTikTok.id,
        packageId: pkgBundle.id,
        inquiryDate: new Date("2026-10-01"),
        status: BriefStatus.ACTIVE,
        campaignName: "Kampanye Back-to-Campus Laptop Mahasiswa",
        description: "Pembuatan video soft-selling perangkat laptop untuk aktivitas kuliah mahasiswa.",
        customPrice: 6000000,
        deliverables: "2 Video TikTok + 1 Reels Mirroring",
        startDate: new Date("2026-10-05"),
        endDate: new Date("2026-10-25"),
        viewsGuarantee: 60000,
        requirements: "Wajib menyebutkan 3 fitur utama produk dan mencantumkan tagar kampanye.",
        internalNotes: "Catatan sensitif internal: target draf internal H-5 sebelum tanggal tayang brand.",
        brandNotes: "Review brand melalui agensi membutuhkan estimasi 2 hari kerja.",
        campaignId: campA.id,
        assignees: {
          create: [{ staffId: staffR2.id }, { staffId: staffR1.id }, { staffId: staffEditor.id }],
        },
      },
    });

    await prisma.brief.create({
      data: {
        brandId: brandB.id,
        brandContactId: contactB.id,
        leadSourceId: srcWA.id,
        packageId: pkgSingle.id,
        inquiryDate: new Date("2026-10-12"),
        status: BriefStatus.CONFIRMED,
        campaignName: "Peluncuran Varian Minuman Baru Kampus",
        description: "Konsep wawancara singkat mahasiswa di sekitar kampus untuk mencicipi varian baru.",
        customPrice: 2750000,
        deliverables: "1 Video TikTok (45-60 detik)",
        startDate: new Date("2026-10-20"),
        endDate: new Date("2026-11-02"),
        viewsGuarantee: 30000,
        requirements: "Pengambilan gambar di area outdoor kampus dengan pencahayaan terang.",
        internalNotes: "Catatan sensitif internal: siap dikonversi menjadi Campaign setelah jadwal shooting dikunci.",
        brandNotes: "Produk sampel dikirim H-3 sebelum produksi.",
        assignees: {
          create: [{ staffId: staffR2.id }, { staffId: staffR1.id }],
        },
      },
    });

    await prisma.brief.create({
      data: {
        brandId: brandC.id,
        leadSourceId: srcIG.id,
        packageId: pkgSingle.id,
        inquiryDate: new Date("2026-10-16"),
        status: BriefStatus.NEGOTIATING,
        campaignName: "Kampanye Persiapan UTS Aplikasi Belajar",
        description: "Konten sketsa komedi ringan mengenai persiapan ujian mahasiswa.",
        customPrice: 2500000,
        deliverables: "1 Video TikTok + tautan promo di bio",
        startDate: new Date("2026-11-01"),
        endDate: new Date("2026-11-14"),
        internalNotes: "Catatan sensitif internal: sedang negosiasi revisi SOW dan rate card.",
        assignees: {
          create: [{ staffId: staffR2.id }],
        },
      },
    });

    await prisma.brief.create({
      data: {
        brandId: brandB.id,
        brandContactId: contactB.id,
        leadSourceId: srcWA.id,
        packageId: pkgSingle.id,
        inquiryDate: new Date("2026-09-05"),
        status: BriefStatus.DONE,
        campaignName: "Promo Menu Hemat Akhir Bulan",
        description: "Kolaborasi promo bulanan produk kuliner dekat kampus.",
        customPrice: 2500000,
        deliverables: "1 Video TikTok",
        startDate: new Date("2026-09-10"),
        endDate: new Date("2026-09-22"),
        campaignId: campB.id,
        assignees: {
          create: [{ staffId: staffR2.id }, { staffId: staffEditor.id }],
        },
      },
    });
  }

  console.log("Seed selesai! Akun demo lokal:");
  console.log("  ADMIN  : admin@cau.local  / DemoSempro2026!");
  console.log("  EDITOR : editor@cau.local / DemoSempro2026!");
  console.log("  VIEWER : viewer@cau.local / DemoSempro2026!");
}

main()
  .catch((e) => {
    console.error("Seed gagal:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
