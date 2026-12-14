"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { signOut, useSession } from "next-auth/react";
import {
  Megaphone,
  Inbox,
  LogOut,
  KeyRound,
  Database,
  Users,
  ClipboardList,
  Plus,
  ShieldCheck,
} from "lucide-react";
import type { Session } from "next-auth";
import type { Role } from "@prisma/client";

import { ChangePasswordDialog } from "@/components/dashboard/change-password-dialog";
import { can, type Permission } from "@/lib/permissions";
import { DEFAULT_LOGIN_REDIRECT } from "@/lib/safe-callback-url";

interface BriefStats {
  active: number;
}

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
  badge?: number;
  permission?: Permission;
}

function initialsFromName(name: string | null | undefined): string {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/).slice(0, 2);
  return parts.map((p) => p[0]?.toUpperCase() ?? "").join("") || "?";
}

function rolePillStyle(role: Role): string {
  if (role === "ADMIN") return "bg-[#111214] text-white";
  if (role === "EDITOR") return "bg-[#E4FA7A] text-[#111214]";
  return "bg-[#EAEFF8] text-[#374151]";
}

export function DesktopShell({
  user,
  initialActiveBriefs,
  children,
}: {
  user: Session["user"];
  initialActiveBriefs?: number;
  children: React.ReactNode;
}) {
  const { data: liveSession } = useSession();
  const activeUser = liveSession?.user ?? user;
  const pathname = usePathname();
  const [briefStats, setBriefStats] = useState<BriefStats>({
    active: initialActiveBriefs ?? 0,
  });
  const [pwDialogOpen, setPwDialogOpen] = useState(false);
  const prevPathRef = useRef<string | null>(null);

  useEffect(() => {
    const prevPath = prevPathRef.current;
    prevPathRef.current = pathname;

    const isInitialMount = prevPath === null;
    if (isInitialMount && initialActiveBriefs !== undefined) {
      return;
    }

    const involvesBriefs =
      pathname.startsWith("/dashboard/briefs") ||
      (prevPath !== null && prevPath.startsWith("/dashboard/briefs"));

    if (!isInitialMount && !involvesBriefs) {
      return;
    }

    const controller = new AbortController();
    fetch("/api/briefs/stats", { signal: controller.signal })
      .then((r) => r.json())
      .then((d) => {
        if (d && typeof d.active === "number") {
          setBriefStats({ active: d.active });
        }
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
      });
    return () => controller.abort();
  }, [pathname, initialActiveBriefs]);

  useEffect(() => {
    function handleBriefsUpdated() {
      fetch("/api/briefs/stats")
        .then((r) => r.json())
        .then((d) => {
          if (d && typeof d.active === "number") {
            setBriefStats({ active: d.active });
          }
        })
        .catch(() => {
          // Silent
        });
    }
    window.addEventListener("briefs:updated", handleBriefsUpdated);
    return () =>
      window.removeEventListener("briefs:updated", handleBriefsUpdated);
  }, []);

  const allNavItems: NavItem[] = [
    {
      label: "Briefs",
      href: "/dashboard/briefs",
      icon: Inbox,
      badge: briefStats.active > 0 ? briefStats.active : undefined,
    },
    { label: "Campaigns", href: "/dashboard/campaigns", icon: Megaphone },
    {
      label: "Master Data",
      href: "/dashboard/master",
      icon: Database,
      permission: "master:read",
    },
    {
      label: "Users",
      href: "/dashboard/users",
      icon: Users,
      permission: "user:manage",
    },
    { label: "Roadmap DSRM", href: "/dashboard/roadmap", icon: ClipboardList },
  ];

  const navItems = allNavItems.filter(
    (item) => !item.permission || can(activeUser.role, item.permission)
  );

  const canWriteBrief = can(activeUser.role, "brief:write");

  function isActive(href: string): boolean {
    return pathname === href || pathname.startsWith(href + "/");
  }

  return (
    <div className="min-h-screen bg-[#F4F5F7] text-[#111214]">
      <div className="max-w-[1440px] mx-auto px-7 py-5">
        {/* Top Pill Utility Bar (Desktop Bento Shell) */}
        <header className="flex items-center justify-between gap-4 mb-6">
          {/* Left: Brand Mark + Pill Navigation Tabs */}
          <div className="flex items-center gap-6 min-w-0">
            <Link
              href={DEFAULT_LOGIN_REDIRECT}
              className="flex items-center gap-2.5 shrink-0 group"
              title="CAU Brand Collaboration System"
            >
              <div className="size-10 rounded-2xl bg-[#111214] text-white flex items-center justify-center font-bold text-xs tracking-tight shadow-sm group-hover:scale-[1.03] transition-transform">
                CAU
              </div>
            </Link>

            <nav
              aria-label="Navigasi utama"
              className="flex items-center gap-2 flex-wrap"
            >
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={
                      "inline-flex items-center gap-2 h-10 px-4 rounded-full text-[13px] font-medium transition-all " +
                      (active
                        ? "bg-[#111214] text-white shadow-[0_4px_14px_-4px_rgba(17,18,20,0.45)]"
                        : "bg-white text-[#4B5563] border border-black/[0.05] hover:text-[#111214] hover:border-black/[0.12] shadow-[0_1px_4px_rgba(17,18,20,0.03)]")
                    }
                  >
                    <Icon className="size-3.5 shrink-0" />
                    <span>{item.label}</span>
                    {item.badge !== undefined && (
                      <span
                        className={
                          "inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-semibold tabular-nums " +
                          (active
                            ? "bg-[#E4FA7A] text-[#111214]"
                            : "bg-[#F4F5F7] text-[#111214]")
                        }
                      >
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Right: Team Role Avatars + Quick CTA + Utility Buttons + User Chip */}
          <div className="flex items-center gap-3 shrink-0">
            {/* Compact RBAC Team Indicator */}
            <div
              className="hidden xl:flex items-center -space-x-2"
              title="Sistem RBAC: Admin, Editor, Viewer"
            >
              <span className="size-8 rounded-full bg-[#EAEFF8] border-2 border-[#F4F5F7] text-[10px] font-bold text-[#111214] flex items-center justify-center">
                AD
              </span>
              <span className="size-8 rounded-full bg-[#CFE7D9] border-2 border-[#F4F5F7] text-[10px] font-bold text-[#111214] flex items-center justify-center">
                ED
              </span>
              <span className="size-8 rounded-full bg-[#E4FA7A] border-2 border-[#F4F5F7] text-[10px] font-bold text-[#111214] flex items-center justify-center">
                VW
              </span>
              <span className="size-8 rounded-full bg-[#111214] border-2 border-[#F4F5F7] text-[10px] font-semibold text-white flex items-center justify-center">
                3R
              </span>
            </div>

            {canWriteBrief && (
              <Link
                href="/dashboard/briefs/new"
                className="inline-flex items-center gap-1.5 h-10 px-4 rounded-full bg-white border border-black/[0.06] text-[13px] font-medium text-[#111214] hover:bg-[#111214] hover:text-white transition-colors shadow-[0_1px_4px_rgba(17,18,20,0.04)]"
              >
                <Plus className="size-3.5" />
                <span>New Brief</span>
              </Link>
            )}

            <button
              type="button"
              onClick={() => setPwDialogOpen(true)}
              title="Ganti Password"
              aria-label="Ganti Password"
              className="size-10 rounded-full bg-white border border-black/[0.06] text-[#4B5563] hover:text-[#111214] hover:border-black/[0.15] flex items-center justify-center transition-colors shadow-[0_1px_4px_rgba(17,18,20,0.03)] cursor-pointer"
            >
              <KeyRound className="size-4" />
            </button>

            <button
              type="button"
              onClick={() => signOut({ callbackUrl: "/login" })}
              title="Logout"
              aria-label="Logout"
              className="size-10 rounded-full bg-white border border-black/[0.06] text-[#4B5563] hover:text-red-600 hover:border-red-200 flex items-center justify-center transition-colors shadow-[0_1px_4px_rgba(17,18,20,0.03)] cursor-pointer"
            >
              <LogOut className="size-4" />
            </button>

            <div className="flex items-center gap-2.5 h-10 pl-1.5 pr-3 rounded-full bg-white border border-black/[0.06] shadow-[0_1px_4px_rgba(17,18,20,0.03)]">
              <div className="size-7 rounded-full bg-[#111214] text-white flex items-center justify-center text-[11px] font-semibold">
                {initialsFromName(activeUser.name)}
              </div>
              <span className="text-xs font-medium text-[#111214] max-w-[110px] truncate">
                {activeUser.name ?? "User"}
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-semibold tracking-wide ${rolePillStyle(activeUser.role)}`}
              >
                {activeUser.role}
              </span>
            </div>
          </div>
        </header>

        {/* Body: Slim Floating Left Icon Rail + Main Bento Canvas */}
        <div className="flex items-start gap-6">
          <aside
            aria-label="Pintasan modul"
            className="w-12 shrink-0 sticky top-6 flex flex-col justify-between min-h-[calc(100vh-132px)]"
          >
            <div className="flex flex-col items-center gap-2.5">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    title={item.label}
                    aria-label={item.label}
                    className={
                      "relative size-11 rounded-full flex items-center justify-center transition-all " +
                      (active
                        ? "bg-[#111214] text-white shadow-[0_6px_16px_-4px_rgba(17,18,20,0.45)]"
                        : "bg-white text-[#6B7280] border border-black/[0.05] hover:text-[#111214] hover:border-black/[0.15] shadow-[0_1px_6px_rgba(17,18,20,0.04)]")
                    }
                  >
                    <Icon className="size-[18px]" />
                    {item.badge !== undefined && !active && (
                      <span className="absolute -top-0.5 -right-0.5 size-3 rounded-full bg-[#E4FA7A] border-2 border-[#F4F5F7]" />
                    )}
                  </Link>
                );
              })}
            </div>

            <div className="flex flex-col items-center gap-2.5 pt-6">
              <Link
                href="/dashboard/roadmap"
                title="Status Fondasi & Roadmap DSRM"
                aria-label="Status Fondasi & Roadmap DSRM"
                className="size-11 rounded-full bg-white text-[#6B7280] border border-black/[0.05] hover:text-[#111214] hover:border-black/[0.15] flex items-center justify-center transition-colors shadow-[0_1px_6px_rgba(17,18,20,0.04)]"
              >
                <ShieldCheck className="size-[18px]" />
              </Link>
            </div>
          </aside>

          <main className="flex-1 min-w-0 pb-10">{children}</main>
        </div>
      </div>

      <ChangePasswordDialog
        open={pwDialogOpen}
        onOpenChange={setPwDialogOpen}
      />
    </div>
  );
}

export const Sidebar = DesktopShell;
