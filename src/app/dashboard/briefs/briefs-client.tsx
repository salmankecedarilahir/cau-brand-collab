"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { usePermission } from "@/hooks/use-permission";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
  Plus,
  Calendar,
  Trash2,
  ArrowUpRight,
  Building2,
  Inbox,
  MessageSquare,
  CheckCircle2,
  Rocket,
  Archive as ArchiveIcon,
  CircleCheck,
  Search,
  ShieldCheck,
  Lock,
  Sparkles,
  FolderKanban,
  UserCheck,
} from "lucide-react";
import { notifyBriefsUpdated } from "@/lib/client-cache";

type BriefStatus =
  | "INQUIRY"
  | "NEGOTIATING"
  | "CONFIRMED"
  | "ACTIVE"
  | "DONE"
  | "ARCHIVED";

export interface BriefItem {
  id: string;
  brandName: string;
  brandContact: string | null;
  inquiryDate: string;
  source: string | null;
  status: BriefStatus;
  campaignName: string | null;
  packageType: string | null;
  customPrice?: number | null;
  startDate: string | null;
  endDate: string | null;
  assignedTo: string | null;
  campaignId: string | null;
  campaign: { id: string; campaignName: string; brandName: string } | null;
  createdAt: string;
  updatedAt: string;
}

const STATUS_CONFIG: Record<
  BriefStatus,
  {
    label: string;
    short: string;
    pillClass: string;
    icon: React.ElementType;
  }
> = {
  INQUIRY: {
    label: "Inquiry",
    short: "INQ",
    pillClass: "bg-[#EAEFF8] text-[#1E3A8A]",
    icon: Inbox,
  },
  NEGOTIATING: {
    label: "Negotiating",
    short: "NEG",
    pillClass: "bg-amber-100/90 text-amber-900",
    icon: MessageSquare,
  },
  CONFIRMED: {
    label: "Confirmed",
    short: "CNF",
    pillClass: "bg-purple-100/80 text-purple-900",
    icon: CheckCircle2,
  },
  ACTIVE: {
    label: "Active",
    short: "ACT",
    pillClass: "bg-[#E4FA7A] text-[#111214]",
    icon: Rocket,
  },
  DONE: {
    label: "Done",
    short: "DON",
    pillClass: "bg-[#CFE7D9] text-[#14532D]",
    icon: CircleCheck,
  },
  ARCHIVED: {
    label: "Archived",
    short: "ARC",
    pillClass: "bg-[#ECEEF2] text-[#6B7280]",
    icon: ArchiveIcon,
  },
};

const STATUS_ORDER: BriefStatus[] = [
  "INQUIRY",
  "NEGOTIATING",
  "CONFIRMED",
  "ACTIVE",
  "DONE",
  "ARCHIVED",
];

export function BriefsClient({
  initialBriefs,
}: {
  initialBriefs?: BriefItem[];
}) {
  const { data: session } = useSession();
  const canWrite = usePermission("brief:write");
  const canDelete = usePermission("brief:delete");
  const canReadSensitive = usePermission("brief:readSensitive");
  const [briefs, setBriefs] = useState<BriefItem[]>(initialBriefs ?? []);
  const [loading, setLoading] = useState(initialBriefs === undefined);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<BriefStatus | "ALL">("ALL");

  const loadBriefs = useCallback(async () => {
    try {
      const res = await fetch("/api/briefs");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load");
      setBriefs(data.briefs);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialBriefs !== undefined) return;
    const timer = window.setTimeout(() => void loadBriefs(), 0);
    return () => window.clearTimeout(timer);
  }, [initialBriefs, loadBriefs]);

  async function handleDelete(id: string, brandName: string) {
    if (!confirm("Hapus brief untuk " + brandName + "?")) return;

    setDeleting(id);
    try {
      const res = await fetch("/api/briefs/" + id, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Delete failed");
      toast.success("Brief berhasil dihapus");
      notifyBriefsUpdated();
      await loadBriefs();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Delete failed");
    } finally {
      setDeleting(null);
    }
  }

  function formatDate(iso: string) {
    return new Date(iso).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  function formatCompactRupiah(amount: number) {
    if (amount >= 1_000_000_000) {
      return `Rp ${(amount / 1_000_000_000).toFixed(1)}M`;
    }
    if (amount >= 1_000_000) {
      return `Rp ${(amount / 1_000_000).toFixed(1)} jt`;
    }
    return `Rp ${amount.toLocaleString("id-ID")}`;
  }

  // Group all briefs by status for accurate KPI metrics
  const allGrouped = useMemo(() => {
    const map: Record<BriefStatus, BriefItem[]> = {
      INQUIRY: [],
      NEGOTIATING: [],
      CONFIRMED: [],
      ACTIVE: [],
      DONE: [],
      ARCHIVED: [],
    };
    briefs.forEach((b) => map[b.status].push(b));
    return map;
  }, [briefs]);

  const totalBriefs = briefs.length;
  const totalActive = briefs.filter(
    (b) => b.status !== "ARCHIVED" && b.status !== "DONE"
  ).length;
  const linkedCount = briefs.filter((b) => b.campaign !== null).length;
  const doneCount = allGrouped.DONE.length;

  const activePct =
    totalBriefs > 0 ? Math.round((totalActive / totalBriefs) * 100) : 0;
  const linkedPct =
    totalBriefs > 0 ? Math.round((linkedCount / totalBriefs) * 100) : 0;

  const totalEstimatedValue = useMemo(() => {
    if (!canReadSensitive) return null;
    return briefs.reduce((acc, b) => acc + (b.customPrice ?? 0), 0);
  }, [briefs, canReadSensitive]);

  const maxStatusCount = Math.max(
    1,
    ...STATUS_ORDER.map((s) => allGrouped[s].length)
  );
  const dominantStatus = useMemo(() => {
    let best: BriefStatus = "ACTIVE";
    let bestCount = -1;
    for (const st of STATUS_ORDER) {
      const c = allGrouped[st].length;
      if (c > bestCount) {
        bestCount = c;
        best = st;
      }
    }
    return best;
  }, [allGrouped]);

  // Filtered briefs for directory list
  const filteredBriefs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return briefs.filter((b) => {
      if (statusFilter !== "ALL" && b.status !== statusFilter) return false;
      if (!q) return true;
      return (
        b.brandName.toLowerCase().includes(q) ||
        (b.campaignName ?? "").toLowerCase().includes(q) ||
        (b.assignedTo ?? "").toLowerCase().includes(q) ||
        (b.packageType ?? "").toLowerCase().includes(q)
      );
    });
  }, [briefs, searchQuery, statusFilter]);

  const filteredGrouped = useMemo(() => {
    const map: Record<BriefStatus, BriefItem[]> = {
      INQUIRY: [],
      NEGOTIATING: [],
      CONFIRMED: [],
      ACTIVE: [],
      DONE: [],
      ARCHIVED: [],
    };
    filteredBriefs.forEach((b) => map[b.status].push(b));
    return map;
  }, [filteredBriefs]);

  const activeRole = session?.user?.role ?? "VIEWER";

  return (
    <div className="space-y-6">
      {/* Page Header Row (Breadcrumb + Title + Pill Search & Actions) */}
      <div className="flex items-end justify-between gap-6">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs text-[#6B7280]">
            <FolderKanban className="size-3.5" />
            <span>CAU Workspace</span>
            <span className="text-[#9CA3AF]">→</span>
            <span className="font-medium text-[#111214]">Brief Tracker</span>
          </div>
          <h1 className="text-[32px] font-medium tracking-tight text-[#111214] leading-tight">
            Brand Collaboration Dashboard
          </h1>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <div className="relative">
            <Search className="size-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari brand, campaign, PIC..."
              className="h-10 w-[240px] rounded-full bg-white border border-black/[0.06] pl-10 pr-4 text-xs text-[#111214] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#111214]/30 shadow-[0_1px_4px_rgba(17,18,20,0.03)]"
            />
          </div>

          {canWrite && (
            <Link href="/dashboard/briefs/new">
              <Button className="h-10 px-5 rounded-full bg-[#111214] text-white hover:bg-[#111214]/90 text-xs font-medium gap-1.5 shadow-sm cursor-pointer">
                <Plus className="size-3.5" />
                New Brief
              </Button>
            </Link>
          )}
        </div>
      </div>

      {/* Top 3-Column Bento Summary Row (Reference 174932.jpg Architecture — 100% Real DB Data) */}
      <div className="grid grid-cols-12 gap-5 items-stretch">
        {/* Col 1 (3 cols): Ice-Lavender Workspace & RBAC Feature Card */}
        <div className="col-span-3 rounded-[26px] bg-[#EAEFF8] border border-black/[0.05] p-6 flex flex-col justify-between shadow-[0_2px_16px_-6px_rgba(17,18,20,0.05)]">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-[#111214]">
                RBAC Workspace
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#E4FA7A] px-2.5 py-0.5 text-[11px] font-semibold text-[#111214]">
                <Sparkles className="size-3" />
                {activeRole}
              </span>
            </div>

            <div className="rounded-2xl bg-white/75 border border-black/[0.04] p-4 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#6B7280]">Deal Aktif</span>
                <span className="font-semibold text-[#111214] tabular-nums">
                  {totalActive} brief
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#6B7280]">Selesai (Done)</span>
                <span className="font-semibold text-[#111214] tabular-nums">
                  {doneCount} brief
                </span>
              </div>
              <div className="flex items-center justify-between text-xs pt-1 border-t border-black/[0.05]">
                <span className="text-[#6B7280]">Data Harga</span>
                <span className="inline-flex items-center gap-1 font-medium text-[#111214]">
                  {canReadSensitive ? (
                    <>
                      <ShieldCheck className="size-3.5 text-emerald-700" />
                      Terbuka
                    </>
                  ) : (
                    <>
                      <Lock className="size-3.5 text-amber-700" />
                      Diredaksi
                    </>
                  )}
                </span>
              </div>
            </div>
          </div>

          <div className="pt-5">
            <Link
              href="/dashboard/roadmap"
              className="group flex items-center justify-between w-full h-11 pl-4 pr-1.5 rounded-full bg-white border border-black/[0.05] text-xs font-medium text-[#111214] hover:border-[#111214]/25 transition-colors shadow-xs"
            >
              <span>Roadmap DSRM</span>
              <span className="size-8 rounded-full bg-[#111214] text-white flex items-center justify-center group-hover:scale-105 transition-transform">
                <ArrowUpRight className="size-4" />
              </span>
            </Link>
          </div>
        </div>

        {/* Col 2 (4 cols): White Bento Card — Pipeline Distribution Bar Chart */}
        <div className="col-span-4 bento-card p-6 flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <div className="text-sm font-semibold text-[#111214]">
                Distribusi Status Brief
              </div>
              <div className="text-xs text-[#6B7280] mt-0.5">
                Klik bar untuk memfilter daftar
              </div>
            </div>
            {statusFilter !== "ALL" ? (
              <button
                type="button"
                onClick={() => setStatusFilter("ALL")}
                className="h-8 px-3 rounded-full bg-[#F4F5F7] text-[11px] font-medium text-[#111214] hover:bg-[#E4FA7A] transition-colors cursor-pointer"
              >
                Reset
              </button>
            ) : (
              <Link
                href="/dashboard/campaigns"
                title="Buka halaman Campaigns"
                className="size-8 rounded-full bg-[#F4F5F7] hover:bg-[#111214] hover:text-white text-[#4B5563] flex items-center justify-center transition-colors"
              >
                <ArrowUpRight className="size-4" />
              </Link>
            )}
          </div>

          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-[36px] font-semibold tracking-tight text-[#111214] tabular-nums leading-none">
              {totalBriefs}
            </span>
            <span className="text-xs text-[#6B7280]">total brief tercatat</span>
          </div>

          {/* Rounded-Pill Bar Chart (Reference Activity Card Style) */}
          <div className="grid grid-cols-6 gap-2.5 items-end pt-5 h-[132px]">
            {STATUS_ORDER.map((status) => {
              const count = allGrouped[status].length;
              const isSelected = statusFilter === status;
              const isHighlight =
                statusFilter === "ALL"
                  ? status === dominantStatus && count > 0
                  : isSelected;
              const heightPct =
                count === 0
                  ? 14
                  : Math.max(28, Math.round((count / maxStatusCount) * 100));

              return (
                <button
                  key={status}
                  type="button"
                  onClick={() =>
                    setStatusFilter(isSelected ? "ALL" : status)
                  }
                  className="flex flex-col items-center justify-end h-full gap-1.5 group cursor-pointer"
                  title={`${STATUS_CONFIG[status].label}: ${count} brief`}
                >
                  <span
                    className={
                      "px-2 py-0.5 rounded-full text-[10px] font-semibold tabular-nums transition-all " +
                      (isHighlight
                        ? "bg-[#E4FA7A] text-[#111214] shadow-xs"
                        : "text-[#6B7280] group-hover:text-[#111214]")
                    }
                  >
                    {count}
                  </span>
                  <div className="w-full flex-1 flex items-end">
                    <div
                      style={{ height: `${heightPct}%` }}
                      className={
                        "w-full rounded-[12px] transition-all duration-200 " +
                        (isHighlight
                          ? "bg-[#E4FA7A] border border-[#111214]/10"
                          : "bg-[#EFEFF2] group-hover:bg-[#E2E4E9]")
                      }
                    />
                  </div>
                  <span
                    className={
                      "text-[10px] font-medium tracking-wide " +
                      (isHighlight ? "text-[#111214] font-semibold" : "text-[#9CA3AF]")
                    }
                  >
                    {STATUS_CONFIG[status].short}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Col 3 (5 cols): Split White Conversion Card + Mint Value / RBAC Card */}
        <div className="col-span-5 grid grid-cols-12 gap-4 items-stretch">
          {/* Left White Half: Conversion & Pipeline Split */}
          <div className="col-span-7 bento-card p-6 flex flex-col justify-between">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-sm font-semibold text-[#111214]">
                  Konversi Pipeline
                </div>
                <div className="text-xs text-[#6B7280] mt-0.5">
                  Brief terhubung ke Campaign
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-[#F4F5F7] text-[11px] font-semibold text-[#111214] tabular-nums">
                {linkedCount}/{totalBriefs}
              </span>
            </div>

            <div className="my-3">
              <div className="text-[34px] font-semibold tracking-tight text-[#111214] tabular-nums leading-none">
                {linkedPct}%
              </div>
              <div className="text-xs text-[#6B7280] mt-1">
                rasio konversi ke campaign aktif
              </div>
            </div>

            {/* Dual Rounded Pill Progress Bars (Reference Virtual Cards Style) */}
            <div className="space-y-2.5">
              <div className="flex items-center gap-3">
                <span className="text-[11px] text-[#6B7280] w-16 shrink-0">
                  Aktif
                </span>
                <div className="flex-1 h-7 rounded-full bg-[#F4F5F7] p-1 flex items-center">
                  <div
                    style={{ width: `${Math.max(activePct, 18)}%` }}
                    className="h-full rounded-full bg-[#EAEFF8] px-2.5 flex items-center text-[11px] font-semibold text-[#111214] tabular-nums transition-all"
                  >
                    {activePct}%
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-[11px] text-[#6B7280] w-16 shrink-0">
                  Campaign
                </span>
                <div className="flex-1 h-7 rounded-full bg-[#F4F5F7] p-1 flex items-center">
                  <div
                    style={{ width: `${Math.max(linkedPct, 18)}%` }}
                    className="h-full rounded-full bg-[#CFE7D9] px-2.5 flex items-center text-[11px] font-semibold text-[#111214] tabular-nums transition-all"
                  >
                    {linkedPct}%
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Mint Half (#CFE7D9): Sensitive Value (ADMIN/EDITOR) or RBAC Shield (VIEWER) */}
          <div className="col-span-5 rounded-[26px] bg-[#CFE7D9] border border-black/[0.05] p-5 flex flex-col justify-between shadow-[0_2px_16px_-6px_rgba(17,18,20,0.05)]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#14532D]">
                {canReadSensitive ? "Nilai Brief" : "RBAC Guard"}
              </span>
              <div className="size-8 rounded-full bg-white/80 flex items-center justify-center text-[#111214]">
                {canReadSensitive ? (
                  <ShieldCheck className="size-4" />
                ) : (
                  <Lock className="size-4" />
                )}
              </div>
            </div>

            <div className="my-4">
              {canReadSensitive && totalEstimatedValue !== null ? (
                <>
                  <div className="text-[26px] font-semibold tracking-tight text-[#111214] tabular-nums leading-tight">
                    {formatCompactRupiah(totalEstimatedValue)}
                  </div>
                  <div className="text-[11px] text-[#1F2937]/75 mt-1">
                    Total estimasi deal tercatat
                  </div>
                </>
              ) : (
                <>
                  <div className="text-base font-semibold text-[#111214] leading-snug">
                    Harga Diredaksi
                  </div>
                  <div className="text-[11px] text-[#1F2937]/75 mt-1 leading-relaxed">
                    Field nilai deal disembunyikan oleh server untuk role VIEWER.
                  </div>
                </>
              )}
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-black/[0.08] text-[11px] text-[#1F2937]/80">
              <span>{canReadSensitive ? "Sensitif" : "Read-Only"}</span>
              <span className="font-semibold text-[#111214]">{activeRole}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Filter Pills Bar */}
      <div className="flex items-center justify-between gap-4 pt-1">
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => setStatusFilter("ALL")}
            className={
              "h-9 px-4 rounded-full text-xs font-medium transition-all cursor-pointer " +
              (statusFilter === "ALL"
                ? "bg-[#111214] text-white shadow-xs"
                : "bg-white text-[#4B5563] border border-black/[0.06] hover:text-[#111214]")
            }
          >
            Semua ({totalBriefs})
          </button>
          {STATUS_ORDER.map((status) => {
            const count = allGrouped[status].length;
            const active = statusFilter === status;
            return (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(active ? "ALL" : status)}
                className={
                  "h-9 px-3.5 rounded-full text-xs font-medium transition-all cursor-pointer inline-flex items-center gap-1.5 " +
                  (active
                    ? "bg-[#111214] text-white shadow-xs"
                    : "bg-white text-[#4B5563] border border-black/[0.06] hover:text-[#111214]")
                }
              >
                <span>{STATUS_CONFIG[status].label}</span>
                <span
                  className={
                    "text-[11px] tabular-nums " +
                    (active ? "text-[#E4FA7A]" : "text-[#9CA3AF]")
                  }
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="text-xs text-[#6B7280] tabular-nums shrink-0">
          Menampilkan {filteredBriefs.length} dari {totalBriefs} brief
        </div>
      </div>

      {/* Briefs Directory */}
      {loading ? (
        <div className="bento-card p-10 text-center text-sm text-[#6B7280]">
          Memuat data brief...
        </div>
      ) : filteredBriefs.length === 0 ? (
        <div className="bento-card py-14 px-6 text-center space-y-4">
          <div className="size-12 rounded-2xl bg-[#F4F5F7] mx-auto flex items-center justify-center text-[#6B7280]">
            <Inbox className="size-6" />
          </div>
          <div className="space-y-1">
            <div className="text-sm font-semibold text-[#111214]">
              {briefs.length === 0
                ? "Belum ada brief tercatat"
                : "Tidak ada brief yang cocok dengan filter"}
            </div>
            <p className="text-xs text-[#6B7280]">
              {briefs.length === 0
                ? "Mulai catat inquiry kolaborasi brand pertama Anda."
                : "Coba ubah kata kunci pencarian atau reset filter status."}
            </p>
          </div>
          {briefs.length === 0 && canWrite && (
            <Link href="/dashboard/briefs/new">
              <Button className="rounded-full bg-[#111214] text-white hover:bg-[#111214]/90 h-10 px-5 text-xs cursor-pointer">
                <Plus className="mr-1.5 size-3.5" />
                Buat Brief Pertama
              </Button>
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {STATUS_ORDER.map((status) => {
            const briefsInStatus = filteredGrouped[status];
            if (briefsInStatus.length === 0) return null;

            const config = STATUS_CONFIG[status];
            const Icon = config.icon;

            return (
              <section key={status} className="space-y-3">
                <div className="flex items-center gap-2 px-1">
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${config.pillClass}`}
                  >
                    <Icon className="size-3.5" />
                    {config.label}
                  </span>
                  <span className="text-xs font-medium text-[#6B7280] tabular-nums">
                    {briefsInStatus.length} item
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {briefsInStatus.map((b) => (
                    <div
                      key={b.id}
                      className="bento-card p-5 flex flex-col justify-between gap-4 hover:border-[#111214]/20 transition-all group"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 space-y-1.5">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="size-8 rounded-xl bg-[#F4F5F7] text-[#111214] flex items-center justify-center shrink-0">
                              <Building2 className="size-4" />
                            </span>
                            <Link
                              href={"/dashboard/briefs/" + b.id}
                              className="text-base font-semibold text-[#111214] hover:underline truncate"
                            >
                              {b.brandName}
                            </Link>
                            {b.packageType && (
                              <span className="px-2.5 py-0.5 rounded-full bg-[#F4F5F7] text-[11px] font-medium text-[#374151]">
                                {b.packageType}
                              </span>
                            )}
                            {b.campaign && (
                              <span className="px-2.5 py-0.5 rounded-full bg-[#CFE7D9] text-[11px] font-semibold text-[#14532D]">
                                Campaign Linked
                              </span>
                            )}
                          </div>
                          {b.campaignName && (
                            <p className="text-xs text-[#6B7280] pl-10 line-clamp-1">
                              {b.campaignName}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          {canDelete && (
                            <button
                              type="button"
                              onClick={() => handleDelete(b.id, b.brandName)}
                              disabled={deleting === b.id}
                              title="Hapus brief"
                              aria-label={`Hapus brief ${b.brandName}`}
                              className="size-9 rounded-full bg-[#F4F5F7] text-[#6B7280] hover:bg-red-50 hover:text-red-600 flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50"
                            >
                              <Trash2 className="size-4" />
                            </button>
                          )}
                          <Link
                            href={"/dashboard/briefs/" + b.id}
                            title="Lihat detail brief"
                            className="size-9 rounded-full bg-[#F4F5F7] text-[#111214] group-hover:bg-[#111214] group-hover:text-white flex items-center justify-center transition-colors"
                          >
                            <ArrowUpRight className="size-4" />
                          </Link>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-3 pt-3 border-t border-black/[0.05] text-xs text-[#6B7280] flex-wrap">
                        <div className="flex items-center gap-3 flex-wrap">
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="size-3.5 text-[#9CA3AF]" />
                            {formatDate(b.inquiryDate)}
                          </span>
                          {b.source && (
                            <span className="px-2 py-0.5 rounded-full bg-[#F4F5F7] text-[11px] text-[#374151]">
                              {b.source}
                            </span>
                          )}
                          {b.assignedTo && (
                            <span className="inline-flex items-center gap-1 text-[#374151]">
                              <UserCheck className="size-3.5 text-[#9CA3AF]" />
                              {b.assignedTo}
                            </span>
                          )}
                        </div>

                        {canReadSensitive && b.customPrice != null && (
                          <span className="font-semibold text-[#111214] tabular-nums bg-[#E4FA7A]/70 px-2.5 py-0.5 rounded-full text-[11px]">
                            Rp {b.customPrice.toLocaleString("id-ID")}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
