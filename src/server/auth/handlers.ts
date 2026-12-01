import "server-only";
import bcrypt from "bcrypt";
import User from "@/server/users/model";
import { connectToDatabase } from "@/server/db/mongodb";
import { sendEmail } from "@/server/email/resend";
import { endpoint, HttpError, readBody, success } from "@/server/http/response";
import { clearSession, requireUser, setSession, signingKey } from "./session";
import { loginUserSchema, registerUserSchema } from "./validation";

export const register = endpoint(async (request) => {
  const { name: fullName, email: address, password: plainPassword } = await readBody(request, registerUserSchema);
  signingKey();
  await connectToDatabase();
  await User.init();
  const duplicate = new HttpError(409, "An account with this email already exists");
  if (await User.exists({ email: address })) throw duplicate;

  const password = await bcrypt.hash(plainPassword, 10);
  const user = await User.create({ name: fullName, email: address, password, role: "student" }).catch((error: unknown) => {
    if (error && typeof error === "object" && "code" in error && error.code === 11000) {
      throw duplicate;
    }
    throw error;
  });

  if (process.env.RESEND_API_KEY) {
    await sendEmail(user.email, "Welcome to College Management", "Your account has been created.")
      .catch(() => console.error("Welcome email delivery failed"));
  }
  const { _id, name, email, role, createdAt, updatedAt } = user;
  return setSession(success("Your account has been created successfully", {
    _id, name, email, role, createdAt, updatedAt,
  }, 201), _id.toString());
});

export const login = endpoint(async (request) => {
  const input = await readBody(request, loginUserSchema);
  await connectToDatabase();
  const user = await User.findOne({ email: input.email }).select("+password");
  if (!user || !(await bcrypt.compare(input.password, user.password))) {
    throw new HttpError(401, "Invalid email or password");
  }
  if (!user.isAccountVerified) throw new HttpError(403, "Please verify your email before logging in");
  if (user.role === "admin" && user.adminApprovalStatus !== "approved") {
    throw new HttpError(403, "Admin account is pending superAdmin approval");
  }
  if ((user.role === "teacher" || user.role === "student") && user.approvalStatus !== "approved") {
    throw new HttpError(403, "Your account is pending admin approval");
  }
  if (input.role && input.role !== user.role) {
    throw new HttpError(403, `This account belongs to the ${user.role} portal`);
  }

  const { _id, name, email, role, isAccountVerified, createdAt } = user;
  return setSession(success("Login successful", { _id, name, email, role, isAccountVerified, createdAt }), _id.toString());
});

export const logout = endpoint(async () => {
  await requireUser();
  return clearSession(success("Logged out successfully", null));
});
