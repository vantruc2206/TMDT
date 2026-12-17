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

// Short-lived in-memory GET cache & in-flight deduplication to avoid redundant round-trips
const GET_CACHE_TTL_MS = 15_000;
const getCache = new Map<string, { data: any; expiresAt: number }>();
const inFlightGets = new Map<string, Promise<any>>();

export function invalidateApiCache(prefix?: string) {
  if (!prefix) {
    getCache.clear();
    return;
  }
  for (const key of getCache.keys()) {
    if (key.startsWith(prefix)) getCache.delete(key);
  }
}

export async function fetchApi<T>(endpoint: string, options?: RequestInit): Promise<T | null> {
  const method = (options?.method || "GET").toUpperCase();
  const isGet = method === "GET";

  if (!isGet) {
    // Any mutation invalidates cached GET responses so subsequent reads are fresh
    getCache.clear();
  } else {
    const cached = getCache.get(endpoint);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.data as T;
    }
    const existing = inFlightGets.get(endpoint);
    if (existing) {
      return existing as Promise<T | null>;
    }
  }

  const exec = async (): Promise<T | null> => {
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
      if (res.status === 401 && typeof window !== "undefined") {
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
        localStorage.removeItem("system_auth_user");
        getCache.clear();
        if (!window.location.pathname.startsWith("/login")) {
          window.location.href = "/login";
        }
        return null;
      }
      if (res.ok) {
        const data = await res.json();
        if (isGet) {
          getCache.set(endpoint, { data, expiresAt: Date.now() + GET_CACHE_TTL_MS });
        }
        return data;
      }
      console.warn(`[API Client] ${method} ${endpoint} returned ${res.status}`);
    } catch (e) {
      console.warn(`[API Client] Failed to fetch ${endpoint}`, e);
    } finally {
      if (isGet) inFlightGets.delete(endpoint);
    }
    return null;
  };

  if (isGet) {
    const p = exec();
    inFlightGets.set(endpoint, p);
    return p;
  }
  return exec();
}
