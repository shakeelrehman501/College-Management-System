import { NextResponse } from "next/server";
import type { ZodType } from "zod";

export class HttpError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
  }
}

export function success<T>(message: string, data: T, status = 200) {
  return NextResponse.json({ success: true, statusCode: status, message, data }, { status });
}

export async function readBody<T>(request: Request, schema: ZodType<T>) {
  const contentType = request.headers.get("content-type") ?? "";
  const input: unknown = contentType.startsWith("application/x-www-form-urlencoded")
    ? Object.fromEntries(await request.formData().catch(() => new FormData()))
    : await request.json().catch(() => null);
  const result = schema.safeParse(input);
  if (!result.success) {
    throw new ValidationError(result.error.issues.map(({ path, message }) => ({
      field: path.join(".") || "body",
      message,
    })));
  }
  return result.data;
}

class ValidationError extends HttpError {
  constructor(readonly errors: { field: string; message: string }[]) {
    super(400, errors[0]?.message ?? "Request validation failed");
  }
}

export function endpoint(handler: (request: Request) => Promise<NextResponse>) {
  return async (request: Request) => {
    try {
      return await handler(request);
    } catch (error) {
      if (error instanceof HttpError) {
        const details = error instanceof ValidationError ? { errors: error.errors } : {};
        return NextResponse.json({ success: false, message: error.message, ...details }, { status: error.status });
      }
      console.error("Auth request failed", error instanceof Error ? error.name : "UnknownError");
      return NextResponse.json({ success: false, message: "Something went wrong" }, { status: 500 });
    }
  };
}
