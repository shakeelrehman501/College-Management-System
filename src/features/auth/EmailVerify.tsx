"use client";

import { useState, type FormEvent } from "react";
import AuthForm, { buttonClass, inputClass } from "./AuthForm";
import { postAuth } from "./auth-client";

export default function EmailVerify() {
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");

  async function request(action: "send-verify-otp" | "verify-email", otp?: FormDataEntryValue | null) {
    setPending(true);
    setMessage("");
    try {
      const response = await postAuth(action, otp ? { otp } : undefined);
      setMessage(response.message);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Something went wrong.");
    } finally {
      setPending(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void request("verify-email", new FormData(event.currentTarget).get("otp"));
  }

  return (
    <AuthForm title="Verify Email">
      <form onSubmit={submit} className="space-y-4">
        <label className="block">Six-digit code
          <input name="otp" className={inputClass} inputMode="numeric" pattern="[0-9]{6}" autoComplete="one-time-code" maxLength={6} required />
        </label>
        <button className={buttonClass} disabled={pending}>Verify Email</button>
        <button type="button" className="underline" disabled={pending} onClick={() => void request("send-verify-otp")}>Send a verification code</button>
      </form>
      {message && <p className="mt-4" role="status">{message}</p>}
    </AuthForm>
  );
}
