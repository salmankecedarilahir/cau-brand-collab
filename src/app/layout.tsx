import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "CAU Brand Collaboration System",
  description:
    "Fondasi awal Sistem Informasi Manajemen Kolaborasi Brand Berbasis Web pada Circle Anak UPN (DSRM)",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={plusJakartaSans.variable} suppressHydrationWarning>
      <body className={`${plusJakartaSans.className} antialiased bg-[#F4F5F7] text-[#111214]`}>
        {children}
        <Toaster richColors position="top-right" />
      </body>
    </html>
  );
}
