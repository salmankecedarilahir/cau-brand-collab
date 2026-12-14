"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { ArrowRight, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  DEFAULT_LOGIN_REDIRECT,
  sanitizeCallbackUrl,
} from "@/lib/safe-callback-url";

export function LoginForm({
  callbackUrl = DEFAULT_LOGIN_REDIRECT,
}: {
  callbackUrl?: string;
}) {
  const router = useRouter();
  const safeTarget = sanitizeCallbackUrl(callbackUrl);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
        callbackUrl: safeTarget,
      });

      if (result?.status === 429) {
        setError("Terlalu banyak percobaan login. Coba lagi nanti.");
        setLoading(false);
        return;
      }

      if (result?.error || result?.ok === false) {
        const msg = result?.error ?? "";
        if (msg.includes("429") || msg.toLowerCase().includes("rate")) {
          setError("Terlalu banyak percobaan login. Coba lagi nanti.");
        } else {
          setError("Email atau password salah");
        }
        setLoading(false);
        return;
      }

      router.push(safeTarget);
      router.refresh();
    } catch {
      setError("Gagal menghubungi server. Coba lagi.");
      setLoading(false);
    }
  }

  return (
    <div className="w-full space-y-6">
      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <div className="size-10 rounded-2xl bg-[#111214] text-white flex items-center justify-center font-bold text-xs tracking-tight">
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
        <div className="pt-1">
          <h1 className="text-2xl font-semibold tracking-tight text-[#111214]">
            Sign in
          </h1>
          <p className="text-xs text-[#6B7280] mt-1">
            Masuk dengan akun tim Anda untuk melanjutkan.
          </p>
        </div>
      </div>

      <form onSubmit={onSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="email" className="text-xs font-medium text-[#374151]">
            Email
          </Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="nama@cau.local"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={loading}
            className="h-11 rounded-full bg-[#F4F5F7] border-transparent px-4 text-sm focus-visible:bg-white focus-visible:border-[#111214]/25 focus-visible:ring-[#111214]/15"
          />
        </div>
        <div className="space-y-1.5">
          <Label
            htmlFor="password"
            className="text-xs font-medium text-[#374151]"
          >
            Password
          </Label>
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            placeholder="••••••••••••"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={loading}
            className="h-11 rounded-full bg-[#F4F5F7] border-transparent px-4 text-sm focus-visible:bg-white focus-visible:border-[#111214]/25 focus-visible:ring-[#111214]/15"
          />
        </div>
        {error && (
          <div
            className="rounded-2xl bg-red-50 border border-red-200/80 px-4 py-2.5 text-xs font-medium text-red-700"
            role="alert"
          >
            {error}
          </div>
        )}
        <Button
          type="submit"
          className="w-full h-11 rounded-full bg-[#111214] text-white hover:bg-[#111214]/90 text-sm font-medium gap-2 shadow-sm cursor-pointer"
          disabled={loading}
        >
          {loading ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Memverifikasi...
            </>
          ) : (
            <>
              Sign in
              <ArrowRight className="size-4" />
            </>
          )}
        </Button>
      </form>
    </div>
  );
}
