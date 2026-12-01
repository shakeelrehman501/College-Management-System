"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import AuthForm, { buttonClass, inputClass } from "./AuthForm";
import { postAuth } from "./auth-client";
import type { Role } from "./roles";

const titles: Record<Role, string> = {
  admin: "Administrator",
  student: "Student",
  teacher: "Teacher",
  superAdmin: "Super Administrator",
};

export default function Login({ role, registering = false }: { role: Role; registering?: boolean }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const credentials = { email: fields.get("email"), password: fields.get("password") };
    setError("");
    setPending(true);
    try {
      await postAuth(registering ? "register" : "login", {
        ...credentials,
        ...(registering ? { name: fields.get("name"), confirmPassword: fields.get("confirmPassword") } : { role }),
      });
      router.replace(`/${role}/dashboard`);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Something went wrong.");
    } finally {
      setPending(false);
    }
  }

  return (
    <AuthForm title={registering ? "Create Student Account" : `${titles[role]} Login`}>
      <form className="space-y-4" onSubmit={submit}>
        {registering && <input className={inputClass} name="name" autoComplete="name" placeholder="Full name" aria-label="Full name" required />}
        <input className={inputClass} name="email" type="email" autoComplete="email" placeholder="Email" aria-label="Email" required />
        <input className={inputClass} name="password" type="password" autoComplete={registering ? "new-password" : "current-password"} placeholder="Password" aria-label="Password" required />
        {registering && <input className={inputClass} name="confirmPassword" type="password" autoComplete="new-password" placeholder="Confirm password" aria-label="Confirm password" required />}
        {error && <p role="alert" className="text-red-300">{error}</p>}
        <button className={buttonClass} disabled={pending}>{pending ? "Please wait…" : registering ? "Sign Up" : "Login"}</button>
      </form>
      <div className="mt-4 flex flex-wrap justify-between gap-3">
        <Link href="/reset-password" className="underline">Forgot password?</Link>
        {role === "student" && (
          <Link href={registering ? "/student" : "/register"} className="underline">
            {registering ? "Back to login" : "Sign up"}
          </Link>
        )}
      </div>
    </AuthForm>
  );
}
