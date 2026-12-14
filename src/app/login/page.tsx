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
    <div className="min-h-screen bg-[#F4F5F7] flex items-center justify-center p-6">
      <div className="w-full max-w-[420px] rounded-[28px] bg-white border border-black/[0.05] p-9 shadow-[0_2px_18px_-6px_rgba(17,18,20,0.06)]">
        <LoginForm callbackUrl={safeCallbackUrl} />
      </div>
    </div>
  );
}
