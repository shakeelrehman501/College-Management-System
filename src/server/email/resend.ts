import "server-only";
import { Resend } from "resend";
import { HttpError } from "@/server/http/response";

export async function sendEmail(to: string, subject: string, text: string, html?: string) {
  const key = process.env.RESEND_API_KEY;
  if (!key) throw new HttpError(503, "Email delivery is unavailable.");
  const { error } = await new Resend(key).emails.send({
    from: process.env.EMAIL_FROM || "College Management <onboarding@resend.dev>",
    to,
    subject,
    text,
    ...(html ? { html } : {}),
  });
  if (error) throw new HttpError(502, "Could not deliver the email. Try again later.");
}
