import { cache } from "react";
import { redirect } from "next/navigation";
import type { Session } from "next-auth";

import { auth } from "@/auth";
import { can, type Permission } from "@/lib/permissions";
import { DEFAULT_LOGIN_REDIRECT } from "@/lib/safe-callback-url";

export const getRequestSession = cache(async (): Promise<Session | null> => {
  return auth();
});

export async function requirePagePermission(
  permission: Permission,
  redirectTo = DEFAULT_LOGIN_REDIRECT
): Promise<Session> {
  const session = await getRequestSession();
  if (!session?.user?.id || !session.user.role) {
    redirect("/login");
  }
  if (!can(session.user.role, permission)) {
    redirect(redirectTo);
  }
  return session;
}
