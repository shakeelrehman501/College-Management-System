import "server-only";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import DashboardSidebar from "@/components/DashboardSidebar";
import type { Role } from "@/features/auth/roles";
import { HttpError } from "@/server/http/response";
import { requireUser } from "./session";

export default async function DashboardLayout({ children, role }: { children: ReactNode; role: Role }) {
  const user = await requireUser().catch((error: unknown) => {
    if (error instanceof HttpError && error.status === 401) redirect(`/${role}`);
    throw error;
  });

  if (user.role !== role) redirect(`/${role}`);
  if (!user.isAccountVerified) redirect("/email-verify");
  if (role === "admin" && user.adminApprovalStatus !== "approved") redirect("/admin");
  if ((role === "student" || role === "teacher") && user.approvalStatus !== "approved") redirect(`/${role}`);

  return <><DashboardSidebar role={role} />{children}</>;
}
