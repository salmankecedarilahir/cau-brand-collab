import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { LoginForm } from "@/components/login-form";
import { sanitizeCallbackUrl } from "@/lib/safe-callback-url";

export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string | string[] }>;
}) {
  const params = await searchParams;
  const safeCallbackUrl = sanitizeCallbackUrl(params?.callbackUrl);

  const session = await auth();
  if (session?.user?.id && session.user.role) {
    redirect(safeCallbackUrl);
  }

  return (
    <div className="min-h-screen bg-[#F4F5F7] flex items-center justify-center p-8">
      <div className="w-full max-w-[920px] grid grid-cols-12 gap-5 items-stretch">
        {/* Left Bento Identity Panel */}
        <div className="col-span-5 rounded-[28px] bg-[#EAEFF8] border border-black/[0.05] p-8 flex flex-col justify-between shadow-[0_2px_18px_-6px_rgba(17,18,20,0.06)]">
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="size-11 rounded-2xl bg-[#111214] text-white flex items-center justify-center font-bold text-sm tracking-tight shadow-sm">
                CAU
              </div>
              <div>
                <div className="text-sm font-semibold text-[#111214] leading-tight">
                  Circle Anak UPN
                </div>
                <div className="text-xs text-[#6B7280]">
                  Brand Collaboration System
                </div>
              </div>
            </div>

            <div className="inline-flex items-center gap-2 rounded-full bg-[#E4FA7A] px-3 py-1 text-xs font-semibold text-[#111214]">
              <span className="size-1.5 rounded-full bg-[#111214]" />
              Fondasi Awal • DSRM Sempro
            </div>

            <div className="space-y-2.5">
              <h1 className="text-2xl font-semibold tracking-tight text-[#111214] leading-snug">
                Workspace Terpusat untuk Kolaborasi Brand.
              </h1>
              <p className="text-xs leading-relaxed text-[#4B5563]">
                Kelola Brand Brief, konversi Campaign, Master Data, dan kontrol
                akses berbasis peran (RBAC) dalam satu platform operasional
                internal.
              </p>
            </div>
          </div>

          <div className="space-y-3 pt-6">
            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-2xl bg-white/80 border border-black/[0.05] p-3">
                <div className="text-[11px] text-[#6B7280]">Kontrol Akses</div>
                <div className="text-xs font-semibold text-[#111214] mt-0.5">
                  3 Role RBAC
                </div>
              </div>
              <div className="rounded-2xl bg-[#CFE7D9] border border-black/[0.05] p-3">
                <div className="text-[11px] text-[#374151]">Modul Aktif</div>
                <div className="text-xs font-semibold text-[#111214] mt-0.5">
                  Brief & Campaign
                </div>
              </div>
            </div>
            <p className="text-[11px] text-[#6B7280]">
              Akses internal terenkripsi (Auth.js v5 • PostgreSQL)
            </p>
          </div>
        </div>

        {/* Right Bento Sign-In Card */}
        <div className="col-span-7 flex items-center justify-center rounded-[28px] bg-white border border-black/[0.05] p-10 shadow-[0_2px_18px_-6px_rgba(17,18,20,0.06)]">
          <LoginForm callbackUrl={safeCallbackUrl} />
        </div>
      </div>
    </div>
  );
}
