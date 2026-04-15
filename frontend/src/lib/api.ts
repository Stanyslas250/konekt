import { authClient } from "@/lib/auth-client";

const apiBase = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export async function apiFetch(path: string, init: RequestInit = {}) {
  const { data, error } = await authClient.token();
  if (error || !data?.token) {
    throw new Error("Session invalide : reconnectez-vous.");
  }
  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${data.token}`);
  if (!headers.has("Content-Type") && init.body) {
    headers.set("Content-Type", "application/json");
  }
  const res = await fetch(`${apiBase}${path}`, { ...init, headers, credentials: "omit" });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || res.statusText);
  }
  if (res.status === 204) {
    return null;
  }
  return res.json() as Promise<unknown>;
}
