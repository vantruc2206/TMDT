export const API_BASE = (import.meta as any).env?.VITE_API_URL || "/api/v1";

export interface BackendHealth {
  status: string;
  database: string;
  postgres_version?: string;
  connected: boolean;
}

export async function checkBackendHealth(): Promise<BackendHealth> {
  try {
    const res = await fetch(`${API_BASE.replace(/\/api\/v1$/, "")}/healthcheck`, { method: "GET" });
    if (res.ok) {
      const data = await res.json();
      return { ...data, connected: true };
    }
  } catch (err) {
    // API server offline
  }
  return { status: "offline", database: "disconnected", connected: false };
}

export async function fetchApi<T>(endpoint: string, options?: RequestInit): Promise<T | null> {
  try {
    const token = typeof window !== "undefined" ? localStorage.getItem("access_token") : null;
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options?.headers as Record<string, string> | undefined),
    };
    const res = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers,
    });
    if (res.ok) {
      return await res.json();
    }
  } catch (e) {
    console.warn(`[API Client] Failed to fetch ${endpoint}`, e);
  }
  return null;
}
