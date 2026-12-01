"use client";

import { useState, type FormEvent } from "react";
import AuthForm, { buttonClass, inputClass } from "./AuthForm";
import { postAuth } from "./auth-client";

export default function ResetPassword() {
  const [email, setEmail] = useState("");
  const [stage, setStage] = useState<"request" | "reset" | "done">("request");
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setPending(true);
    setMessage("");
    try {
      const response = stage === "request"
        ? await postAuth("send-reset-otp", { email })
        : await postAuth("reset-password", { email, otp: data.get("otp"), password: data.get("password") });
      setMessage(response.message);
      setStage(stage === "request" ? "reset" : "done");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Something went wrong.");
    } finally {
      setPending(false);
    }
  }

  return (
    <AuthForm title="Reset Password">
      {stage !== "done" && (
        <form onSubmit={submit} className="space-y-4">
          {stage === "request" ? (
            <label className="block">Account email
              <input className={inputClass} type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" required />
            </label>
          ) : (
            <>
              <label className="block">Six-digit code
                <input className={inputClass} name="otp" inputMode="numeric" pattern="[0-9]{6}" autoComplete="one-time-code" maxLength={6} required />
              </label>
              <label className="block">New password
                <input className={inputClass} name="password" type="password" autoComplete="new-password" minLength={8} maxLength={32} required />
              </label>
              <button type="button" className="underline" onClick={() => { setStage("request"); setMessage(""); }}>Request another code</button>
            </>
          )}
          <button className={buttonClass} disabled={pending}>{stage === "request" ? "Send Reset Code" : "Reset Password"}</button>
        </form>
      )}
      {message && <p className="mt-4" role="status">{message}</p>}
    </AuthForm>
  );
}
