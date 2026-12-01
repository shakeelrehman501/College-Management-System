"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { BookOpen, Calendar, ChevronLeft, Clock4, GraduationCap, Home, Layers, LogOut, Menu, Monitor, User, Users, type LucideIcon } from "lucide-react";
import { postAuth } from "@/features/auth/auth-client";
import type { Role } from "@/features/auth/roles";

type NavItem = { label: string; path: string; icon: LucideIcon };

const navigation: Record<Role, NavItem[]> = {
  admin: [
    { label: "Dashboard", path: "", icon: Home },
    { label: "Pending Approvals", path: "/pending-approvals", icon: Clock4 },
    { label: "Students", path: "/students", icon: Users },
    { label: "Teachers", path: "/teachers", icon: Monitor },
    { label: "Classes", path: "/classes", icon: Layers },
    { label: "Subjects", path: "/subjects", icon: BookOpen },
  ],
  student: [
    { label: "Profile", path: "", icon: User },
    { label: "Subjects", path: "/subjects", icon: BookOpen },
    { label: "Attendance", path: "/attendance", icon: Calendar },
  ],
  teacher: [
    { label: "Profile", path: "", icon: User },
    { label: "Subjects", path: "/subjects", icon: BookOpen },
  ],
  superAdmin: [
    { label: "Dashboard", path: "", icon: Home },
    { label: "Pending Approvals", path: "/pending-approvals", icon: Clock4 },
    { label: "All Admins", path: "/admins", icon: Users },
  ],
};

export default function DashboardSidebar({ role }: { role: Role }) {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const pathname = usePathname();
  const router = useRouter();

  async function logout() {
    setPending(true);
    setError("");
    try {
      await postAuth("logout");
      router.replace(`/${role}`);
      router.refresh();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Logout failed.");
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <button type="button" aria-label="Open sidebar" aria-expanded={open} aria-controls="dashboard-sidebar" onClick={() => setOpen(true)} className="fixed top-7 left-8 z-40 grid h-11 w-11 place-items-center rounded-md bg-white shadow">
        <Menu className="h-5 w-5 text-slate-700" />
      </button>
      {open && (
        <>
          <button type="button" className="fixed inset-0 z-40 bg-black/30" aria-label="Close sidebar backdrop" onClick={() => setOpen(false)} />
          <aside id="dashboard-sidebar" className="fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-white">
            <div className="flex items-center gap-3 border-b border-slate-200 p-4 pt-10">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-sky-600 text-white"><GraduationCap className="h-5 w-5" /></div>
              <div className="mr-auto"><p className="font-semibold">CMS</p><p className="text-xs text-slate-500">College Management</p></div>
              <button type="button" aria-label="Close sidebar" onClick={() => setOpen(false)}><ChevronLeft className="h-5 w-5" /></button>
            </div>
            <nav aria-label="Dashboard" className="flex-1 space-y-1 overflow-y-auto p-2">
              {navigation[role].map(({ label, path, icon: Icon }) => {
                const href = `/${role}/dashboard${path}`;
                return (
                  <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined} onClick={() => setOpen(false)} className="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 aria-[current=page]:bg-sky-100">
                    <Icon className="h-5 w-5 text-slate-500" />{label}
                  </Link>
                );
              })}
            </nav>
            <div className="p-3">
              <button type="button" onClick={logout} disabled={pending} className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm text-red-600 hover:bg-red-50">
                <LogOut className="h-5 w-5" />Logout
              </button>
              {error && <p role="alert" className="px-3 text-sm text-red-700">{error}</p>}
            </div>
          </aside>
        </>
      )}
    </>
  );
}
