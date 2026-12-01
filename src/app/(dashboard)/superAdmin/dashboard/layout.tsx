import type { ReactNode } from "react";
import DashboardLayout from "@/server/auth/dashboard";

export default function Layout({ children }: { children: ReactNode }) {
  return <DashboardLayout role="superAdmin">{children}</DashboardLayout>;
}
