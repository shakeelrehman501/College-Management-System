import "server-only";
import { createHmac, randomInt } from "node:crypto";
import bcrypt from "bcrypt";
import type { Types } from "mongoose";
import User from "@/server/users/model";
import { connectToDatabase } from "@/server/db/mongodb";
import { sendEmail } from "@/server/email/resend";
import { EMAIL_VERIFY_TEMPLATE, PASSWORD_RESET_TEMPLATE } from "@/server/email/templates";
import { endpoint, HttpError, readBody, success } from "@/server/http/response";
import { requireUser, signingKey } from "./session";
import { emailSchema, resetCodeSchema, resetPasswordSchema, verifyEmailSchema } from "./validation";

const lifetimeSeconds = 600;
const resendDelaySeconds = 60;
const maximumAttempts = 5;
const fields = {
  verify: { code: "verifyOtp", expires: "verifyOtpExpiresAt", attempts: "verifyOtpAttempts" },
  reset: { code: "resetOtp", expires: "resetOtpExpiresAt", attempts: "resetOtpAttempts" },
} as const;
type Purpose = keyof typeof fields;

function digest(purpose: Purpose, id: Types.ObjectId, otp: string) {
  return createHmac("sha256", signingKey()).update(`${purpose}:${id}:${otp}`).digest("hex");
}

async function issueCode(user: { _id: Types.ObjectId; email: string }, purpose: Purpose) {
  const { code, expires, attempts } = fields[purpose];
  const otp = String(randomInt(0, 1_000_000)).padStart(6, "0");
  const hashed = digest(purpose, user._id, otp);
  const now = Date.now();
  const updated = await User.updateOne({
    _id: user._id,
    ...(purpose === "verify" ? { isAccountVerified: { $ne: true } } : {}),
    $or: [
      { [expires]: null },
      { [expires]: { $lte: new Date(now + (lifetimeSeconds - resendDelaySeconds) * 1000) } },
    ],
  }, {
    $set: { [code]: hashed, [expires]: new Date(now + lifetimeSeconds * 1000), [attempts]: 0 },
  });
  if (!updated.modifiedCount) return false;

  try {
    const subject = purpose === "verify" ? "Verify your email" : "Reset your password";
    const template = purpose === "verify" ? EMAIL_VERIFY_TEMPLATE : PASSWORD_RESET_TEMPLATE;
    const escapedEmail = user.email.replaceAll("&", "&amp;").replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
    const html = template.replaceAll("{{email}}", () => escapedEmail).replaceAll("{{otp}}", otp);
    await sendEmail(user.email, subject, `Your College Management code is ${otp}. It expires in 10 minutes.`, html);
  } catch (error) {
    await User.updateOne({ _id: user._id, [code]: hashed }, {
      $unset: { [code]: 1, [expires]: 1, [attempts]: 1 },
    });
    throw error;
  }
  return true;
}

async function checkCode(userId: Types.ObjectId, purpose: Purpose, otp: string, changes?: { password: string } | { isAccountVerified: true }) {
  const { code, expires, attempts } = fields[purpose];
  const hash = digest(purpose, userId, otp);
  const active = { _id: userId, [expires]: { $gt: new Date() }, [attempts]: { $lt: maximumAttempts } };
  const matching = { ...active, [code]: hash };
  const valid = changes
    ? (await User.updateOne(matching, {
        $set: changes,
        $unset: { [code]: 1, [expires]: 1, [attempts]: 1 },
      })).modifiedCount > 0
    : Boolean(await User.exists(matching));

  if (valid) return;
  await User.updateOne({ ...active, [code]: { $ne: hash } }, { $inc: { [attempts]: 1 } });
  throw new HttpError(400, "Invalid or expired code. Request a new code and try again.");
}

export const sendVerifyOtp = endpoint(async () => {
  const user = await requireUser();
  if (user.isAccountVerified) throw new HttpError(409, "Email is already verified");
  if (!(await issueCode(user, "verify"))) throw new HttpError(429, "Wait before requesting another code.");
  return success("Verification OTP sent successfully", { expiresIn: lifetimeSeconds });
});

export const verifyEmail = endpoint(async (request) => {
  const { otp } = await readBody(request, verifyEmailSchema);
  const user = await requireUser();
  if (user.isAccountVerified) throw new HttpError(409, "Email is already verified");
  await checkCode(user._id, "verify", otp, { isAccountVerified: true });
  return success("Email verified successfully", { isAccountVerified: true });
});

export const sendResetOtp = endpoint(async (request) => {
  const { email } = await readBody(request, emailSchema);
  if (!process.env.RESEND_API_KEY) throw new HttpError(503, "Email delivery is unavailable.");
  await connectToDatabase();
  const user = await User.findOne({ email }).select("_id email");
  if (user) await issueCode(user, "reset");
  return success("If an account exists, a password reset code was sent.", { expiresIn: lifetimeSeconds });
});

async function findResetUser(email: string) {
  await connectToDatabase();
  const user = await User.findOne({ email }).select("_id");
  if (!user) throw new HttpError(400, "Invalid or expired code. Request a new code and try again.");
  return user;
}

export const verifyResetOtp = endpoint(async (request) => {
  const { email, otp } = await readBody(request, resetCodeSchema);
  const user = await findResetUser(email);
  await checkCode(user._id, "reset", otp);
  return success("Password reset OTP verified successfully", null);
});

export const resetPassword = endpoint(async (request) => {
  const { email, otp, password } = await readBody(request, resetPasswordSchema);
  const user = await findResetUser(email);
  await checkCode(user._id, "reset", otp);
  await checkCode(user._id, "reset", otp, { password: await bcrypt.hash(password, 10) });
  return success("Password reset successfully", null);
});
