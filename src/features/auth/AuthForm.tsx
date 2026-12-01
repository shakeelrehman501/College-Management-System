import Link from "next/link";
import type { ReactNode } from "react";

export const inputClass = "w-full rounded-lg bg-[#333A5C] px-4 py-2.5 text-white";
export const buttonClass = "w-full rounded-full bg-linear-to-r from-indigo-500 to-indigo-900 py-2.5 font-medium text-white disabled:opacity-50";

export default function AuthForm({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-linear-to-br from-blue-200 to-purple-400 px-6">
      <section className="w-full max-w-96 rounded-lg bg-slate-900 p-8 text-sm text-indigo-300 shadow-lg">
        <Link href="/" className="text-indigo-300 underline">Home</Link>
        <h1 className="my-4 text-center text-3xl font-semibold text-white">{title}</h1>
        {children}
      </section>
    </main>
  );
}
