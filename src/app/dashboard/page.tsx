import { redirect } from "next/navigation";
import { DEFAULT_LOGIN_REDIRECT } from "@/lib/safe-callback-url";

export default function DashboardIndexPage() {
  redirect(DEFAULT_LOGIN_REDIRECT);
}
