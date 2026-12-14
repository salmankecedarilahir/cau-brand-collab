"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePermission } from "@/hooks/use-permission";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import {
  Plus,
  Video,
  Calendar,
  Trash2,
  ArrowUpRight,
  Search,
  Megaphone,
  FolderKanban,
  Building2,
  Clock,
} from "lucide-react";

export interface CampaignItem {
  id: string;
  brandName: string;
  brandLogoUrl: string | null;
  campaignName: string;
  packageType: string | null;
  startDate: string;
  endDate: string;
  notes: string | null;
  videoCount: number;
  createdAt: string;
}

export function CampaignsClient({
  initialCampaigns,
}: {
  initialCampaigns?: CampaignItem[];
}) {
  const canWrite = usePermission("campaign:write");
  const canDelete = usePermission("campaign:delete");
  const [campaigns, setCampaigns] = useState<CampaignItem[]>(
    initialCampaigns ?? []
  );
  const [loading, setLoading] = useState(initialCampaigns === undefined);
  const [deleteTarget, setDeleteTarget] = useState<CampaignItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [nowTs] = useState<number>(() => Date.now());

  const loadCampaigns = useCallback(async () => {
    try {
      const res = await fetch("/api/campaigns");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load");
      setCampaigns(data.campaigns);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialCampaigns !== undefined) return;
    const timer = window.setTimeout(() => void loadCampaigns(), 0);
    return () => window.clearTimeout(timer);
  }, [initialCampaigns, loadCampaigns]);

  function openDeleteDialog(campaign: CampaignItem) {
    setDeleteTarget(campaign);
  }

  async function confirmDelete() {
    if (!deleteTarget) return;

    setIsDeleting(true);
    try {
      const res = await fetch(`/api/campaigns/${deleteTarget.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Delete failed");

      toast.success("Campaign berhasil dihapus");
      setDeleteTarget(null);
      await loadCampaigns();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Gagal menghapus campaign"
      );
    } finally {
      setIsDeleting(false);
    }
  }

  function formatDate(iso: string) {
    return new Date(iso).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  const totalVideos = useMemo(
    () => campaigns.reduce((sum, c) => sum + c.videoCount, 0),
    [campaigns]
  );

  const activePeriodCount = useMemo(() => {
    return campaigns.filter((c) => new Date(c.endDate).getTime() >= nowTs).length;
  }, [campaigns, nowTs]);

  const filteredCampaigns = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return campaigns;
    return campaigns.filter(
      (c) =>
        c.brandName.toLowerCase().includes(q) ||
        c.campaignName.toLowerCase().includes(q) ||
        (c.packageType ?? "").toLowerCase().includes(q)
    );
  }, [campaigns, searchQuery]);

  return (
    <div className="space-y-6">
      {/* Page Header Row */}
      <div className="flex items-end justify-between gap-6">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs text-[#6B7280]">
            <FolderKanban className="size-3.5" />
            <span>CAU Workspace</span>
            <span className="text-[#9CA3AF]">→</span>
            <span className="font-medium text-[#111214]">Campaigns</span>
          </div>
          <h1 className="text-[32px] font-medium tracking-tight text-[#111214] leading-tight">
            Campaign & Deliverable Tracker
          </h1>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <div className="relative">
            <Search className="size-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari brand atau campaign..."
              className="h-10 w-[230px] rounded-full bg-white border border-black/[0.06] pl-10 pr-4 text-xs text-[#111214] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#111214]/30 shadow-[0_1px_4px_rgba(17,18,20,0.03)]"
            />
          </div>

          {canWrite && (
            <Link href="/dashboard/campaigns/new">
              <Button className="h-10 px-5 rounded-full bg-[#111214] text-white hover:bg-[#111214]/90 text-xs font-medium gap-1.5 shadow-sm cursor-pointer">
                <Plus className="size-3.5" />
                New Campaign
              </Button>
            </Link>
          )}
        </div>
      </div>

      {/* Top 3-Card Bento KPI Strip */}
      <div className="grid grid-cols-12 gap-5">
        <div className="col-span-4 bento-card p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-[#111214]">
              Total Campaign
            </span>
            <span className="size-9 rounded-full bg-[#F4F5F7] text-[#111214] flex items-center justify-center">
              <Megaphone className="size-4" />
            </span>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-[36px] font-semibold tracking-tight text-[#111214] tabular-nums leading-none">
              {campaigns.length}
            </span>
            <span className="text-xs text-[#6B7280]">campaign kolaborasi</span>
          </div>
        </div>

        <div className="col-span-4 bento-card p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-[#111214]">
              Video Deliverables
            </span>
            <span className="px-2.5 py-1 rounded-full bg-[#E4FA7A] text-[11px] font-semibold text-[#111214]">
              Tercatat
            </span>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-[36px] font-semibold tracking-tight text-[#111214] tabular-nums leading-none">
              {totalVideos}
            </span>
            <span className="text-xs text-[#6B7280]">
              konten video terdata
            </span>
          </div>
        </div>

        <div className="col-span-4 rounded-[26px] bg-[#CFE7D9] border border-black/[0.05] p-6 flex flex-col justify-between shadow-[0_2px_16px_-6px_rgba(17,18,20,0.05)]">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-[#111214]">
              Periode Berjalan
            </span>
            <span className="size-9 rounded-full bg-white/80 text-[#111214] flex items-center justify-center">
              <Clock className="size-4" />
            </span>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-[36px] font-semibold tracking-tight text-[#111214] tabular-nums leading-none">
              {activePeriodCount}
            </span>
            <span className="text-xs text-[#1F2937]/75">
              campaign belum melewati tanggal akhir
            </span>
          </div>
        </div>
      </div>

      {/* Campaigns Bento Grid */}
      {loading ? (
        <div className="bento-card p-10 text-center text-sm text-[#6B7280]">
          Memuat data campaign...
        </div>
      ) : filteredCampaigns.length === 0 ? (
        <div className="bento-card py-14 px-6 text-center space-y-4">
          <div className="size-12 rounded-2xl bg-[#F4F5F7] mx-auto flex items-center justify-center text-[#6B7280]">
            <Megaphone className="size-6" />
          </div>
          <p className="text-sm text-[#6B7280]">
            {campaigns.length === 0
              ? "Belum ada campaign. Buat campaign pertama atau konversi dari Brief Tracker."
              : "Tidak ada campaign yang cocok dengan pencarian Anda."}
          </p>
          {campaigns.length === 0 && canWrite && (
            <Link href="/dashboard/campaigns/new">
              <Button className="rounded-full bg-[#111214] text-white hover:bg-[#111214]/90 h-10 px-5 text-xs cursor-pointer">
                <Plus className="mr-1.5 size-3.5" />
                Buat Campaign Pertama
              </Button>
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4">
          {filteredCampaigns.map((c) => (
            <div
              key={c.id}
              className="bento-card p-6 flex flex-col justify-between gap-4 hover:border-[#111214]/20 transition-all group"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 space-y-1.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="size-9 rounded-xl bg-[#EAEFF8] text-[#111214] flex items-center justify-center shrink-0">
                      <Building2 className="size-4" />
                    </span>
                    <Link
                      href={`/dashboard/campaigns/${c.id}`}
                      className="text-lg font-semibold text-[#111214] hover:underline truncate"
                    >
                      {c.brandName}
                    </Link>
                    {c.packageType && (
                      <span className="px-2.5 py-0.5 rounded-full bg-[#F4F5F7] text-[11px] font-medium text-[#374151]">
                        {c.packageType}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-[#4B5563] pl-11 line-clamp-1">
                    {c.campaignName}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {canDelete && (
                    <button
                      type="button"
                      onClick={() => openDeleteDialog(c)}
                      disabled={isDeleting && deleteTarget?.id === c.id}
                      title="Hapus campaign"
                      aria-label={`Hapus campaign ${c.campaignName}`}
                      className="size-9 rounded-full bg-[#F4F5F7] text-[#6B7280] hover:bg-red-50 hover:text-red-600 flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  )}
                  <Link
                    href={`/dashboard/campaigns/${c.id}`}
                    title="Lihat detail campaign"
                    className="size-9 rounded-full bg-[#F4F5F7] text-[#111214] group-hover:bg-[#111214] group-hover:text-white flex items-center justify-center transition-colors"
                  >
                    <ArrowUpRight className="size-4" />
                  </Link>
                </div>
              </div>

              {c.notes && (
                <p className="text-xs text-[#6B7280] line-clamp-2 leading-relaxed">
                  {c.notes}
                </p>
              )}

              <div className="flex items-center justify-between gap-3 pt-3 border-t border-black/[0.05] text-xs">
                <span className="inline-flex items-center gap-1.5 text-[#4B5563]">
                  <Calendar className="size-3.5 text-[#9CA3AF]" />
                  {formatDate(c.startDate)} → {formatDate(c.endDate)}
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E4FA7A]/75 text-[#111214] font-semibold tabular-nums">
                  <Video className="size-3.5" />
                  {c.videoCount} video
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Konfirmasi Hapus Campaign */}
      <Dialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && !isDeleting && setDeleteTarget(null)}
      >
        <DialogContent className="sm:max-w-[480px] rounded-[24px]">
          <DialogHeader>
            <DialogTitle>Hapus Campaign</DialogTitle>
            <DialogDescription>
              Yakin ingin menghapus campaign{" "}
              <span className="font-semibold text-foreground">
                &quot;{deleteTarget?.campaignName}&quot;
              </span>{" "}
              ({deleteTarget?.brandName})? Seluruh data video di dalamnya akan
              ikut terhapus permanen.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              className="rounded-full"
              onClick={() => setDeleteTarget(null)}
              disabled={isDeleting}
            >
              Batal
            </Button>
            <Button
              variant="destructive"
              className="rounded-full"
              onClick={confirmDelete}
              disabled={isDeleting}
            >
              {isDeleting ? "Menghapus..." : "Hapus Campaign"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
