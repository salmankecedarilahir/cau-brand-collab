import { redirect } from "next/navigation";

import { getRequestSession } from "@/lib/page-auth";
import { can } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { DesktopShell } from "@/components/sidebar";
import { Providers } from "@/components/providers";
import { ForceChangePasswordGuard } from "@/components/dashboard/force-change-password-guard";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getRequestSession();
  if (!session?.user?.id || !session.user.role) {
    redirect("/login");
  }

  // Jangan render Sidebar atau {children} (mencegah kebocoran SSR & API fetch)
  // selama user masih wajib mengganti password awal.
  if (session.user.mustChangePassword) {
    return (
      <Providers session={session}>
        <div className="min-h-screen bg-muted/30">
          <ForceChangePasswordGuard />
        </div>
      </Providers>
    );
  }

  const initialActiveBriefs = can(session.user.role, "brief:read")
    ? await prisma.brief.count({
        where: {
          status: {
            in: ["INQUIRY", "NEGOTIATING", "CONFIRMED", "ACTIVE"],
          },
        },
      })
    : 0;

  return (
    <Providers session={session}>
      <DesktopShell
        user={session.user}
        initialActiveBriefs={initialActiveBriefs}
      >
        {children}
      </DesktopShell>
    </Providers>
  );
}
