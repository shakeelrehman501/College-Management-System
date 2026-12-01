import "server-only";
import jwt from "jsonwebtoken";
import { isValidObjectId } from "mongoose";
import { cookies } from "next/headers";
import type { NextResponse } from "next/server";
import { connectToDatabase } from "@/server/db/mongodb";
import { HttpError } from "@/server/http/response";
import User from "@/server/users/model";

const cookieName = "accessToken";
const legacyCookieName = "accesstoken";
const lifetime = 60 * 60 * 24;

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production" && process.env.AUTH_COOKIE_SECURE !== "false",
  sameSite: "lax",
  path: "/",
} as const;

export function signingKey() {
  const secret = process.env.ACCESS_TOKEN_SECRET_KEY || process.env.JWT_SECRET;
  if (!secret) throw new Error("ACCESS_TOKEN_SECRET_KEY is required");
  return secret;
}

export function setSession(response: NextResponse, id: string) {
  const token = jwt.sign({ id }, signingKey(), { algorithm: "HS256", expiresIn: lifetime });
  response.cookies.set(cookieName, token, { ...cookieOptions, maxAge: lifetime });
  return response;
}

export function clearSession(response: NextResponse) {
  for (const name of [cookieName, legacyCookieName]) {
    response.cookies.set(name, "", { ...cookieOptions, maxAge: 0 });
  }
  return response;
}

export async function requireUser() {
  const jar = await cookies();
  const token = jar.get(cookieName)?.value ?? jar.get(legacyCookieName)?.value;
  if (!token) throw new HttpError(401, "Authentication required. Please log in.");

  const key = signingKey();
  let payload: string | jwt.JwtPayload;
  try {
    payload = jwt.verify(token, key, { algorithms: ["HS256"] });
  } catch {
    throw new HttpError(401, "Invalid or expired session. Please log in again.");
  }
  if (typeof payload === "string" || typeof payload.id !== "string" || !isValidObjectId(payload.id)) {
    throw new HttpError(401, "Invalid authentication token.");
  }

  await connectToDatabase();
  const user = await User.findById(payload.id).select("_id name email role isAccountVerified approvalStatus adminApprovalStatus");
  if (!user) throw new HttpError(401, "User account no longer exists.");
  return user;
}
