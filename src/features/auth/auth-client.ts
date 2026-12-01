type AuthResponse = { success: boolean; message: string };

export async function postAuth(action: string, body?: object): Promise<AuthResponse> {
  const response = await fetch(`/api/v1/auth/${action}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  const result: AuthResponse = await response.json();
  if (!response.ok) throw new Error(result.message);
  return result;
}
