import type { Sentiment } from "./gemini";
import type { FeedbackRow } from "./feedbackStore";

/**
 * Menentukan base URL backend API.
 * - Di komputer lokal (localhost / 127.0.0.1): default ke http://localhost:3000
 * - Di domain publik seperti Vercel (*.vercel.app): hanya memanggil API bila VITE_API_BASE_URL
 *   diarahkan ke URL server online (bukan localhost), sehingga tidak memicu Mixed Content / timeout.
 */
function resolveApiBase(): string | null {
  const envUrl = (import.meta.env.VITE_API_BASE_URL as string | undefined)
    ?.trim()
    .replace(/\/+$/, "");

  const isLocalBrowser =
    typeof window === "undefined" ||
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1";

  if (envUrl) {
    const pointsToLocal = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(envUrl);
    if (!isLocalBrowser && pointsToLocal) {
      return null;
    }
    return envUrl;
  }

  return isLocalBrowser ? "http://localhost:3000" : null;
}

const API_BASE = resolveApiBase();

export interface FeedbackQueryParams {
  page?: number;
  limit?: number;
  sentiment?: string;
  prodi?: string;
  search?: string;
  sort?: "created_at" | "confidence";
  order?: "asc" | "desc";
}

export interface FeedbackListResponse {
  data: FeedbackRow[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface FeedbackStatsResponse {
  total: number;
  sentiments: {
    positive: number;
    negative: number;
    neutral: number;
  };
  prodiDistribution: Array<{ prodi: string; count: number }>;
}

/**
 * Cek status koneksi ke Backend & Database MySQL
 */
export async function checkServerHealth(): Promise<{ ok: boolean; database: string }> {
  if (!API_BASE) return { ok: false, database: "offline" };
  try {
    const res = await fetch(`${API_BASE}/health`, { signal: AbortSignal.timeout(3000) });
    if (!res.ok) return { ok: false, database: "disconnected" };
    const json = await res.json();
    return { ok: true, database: json.database || "connected" };
  } catch {
    return { ok: false, database: "offline" };
  }
}

/**
 * Ambil daftar feedback dari MySQL
 */
export async function fetchFeedbacksApi(params?: FeedbackQueryParams): Promise<FeedbackListResponse | null> {
  if (!API_BASE) return null;
  try {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set("page", String(params.page));
    if (params?.limit) searchParams.set("limit", String(params.limit));
    if (params?.sentiment && params.sentiment !== "all") searchParams.set("sentiment", params.sentiment);
    if (params?.prodi && params.prodi !== "all") searchParams.set("prodi", params.prodi);
    if (params?.search) searchParams.set("search", params.search);
    if (params?.sort) searchParams.set("sort", params.sort);
    if (params?.order) searchParams.set("order", params.order);

    const query = searchParams.toString() ? `?${searchParams.toString()}` : "";
    const res = await fetch(`${API_BASE}/api/v1/feedback${query}`, {
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(5000),
    });

    if (!res.ok) return null;
    return await res.json();
  } catch (err) {
    console.warn("[API] Gagal mengambil feedback dari MySQL backend:", err);
    return null;
  }
}

/**
 * Tambah feedback baru ke database MySQL
 */
export async function createFeedbackApi(data: {
  name?: string | null;
  is_anonymous?: boolean;
  prodi: string;
  comment: string;
  sentiment: Sentiment;
  confidence: number;
}): Promise<FeedbackRow | null> {
  if (!API_BASE) return null;
  try {
    const res = await fetch(`${API_BASE}/api/v1/feedback`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
      signal: AbortSignal.timeout(6000),
    });

    if (!res.ok) {
      const errJson = await res.json().catch(() => ({}));
      throw new Error(errJson.error || "Gagal menyimpan ke MySQL");
    }

    const json = await res.json();
    return json.data;
  } catch (err) {
    console.warn("[API] Gagal simpan feedback ke MySQL backend:", err);
    return null;
  }
}

/**
 * Bulk import feedback ke database MySQL
 */
export async function bulkCreateFeedbackApi(items: Array<{
  name?: string | null;
  is_anonymous?: boolean;
  prodi: string;
  comment: string;
  sentiment: Sentiment;
  confidence: number;
}>): Promise<{ success: boolean; count: number } | null> {
  if (!API_BASE) return null;
  try {
    const res = await fetch(`${API_BASE}/api/v1/feedback/bulk`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items }),
      signal: AbortSignal.timeout(15000),
    });

    if (!res.ok) {
      const errJson = await res.json().catch(() => ({}));
      throw new Error(errJson.error || "Gagal bulk import ke MySQL");
    }

    return await res.json();
  } catch (err) {
    console.warn("[API] Gagal bulk import ke MySQL backend:", err);
    return null;
  }
}

/**
 * Update feedback di database MySQL
 */
export async function updateFeedbackApi(
  id: string,
  data: Partial<{
    name?: string | null;
    is_anonymous?: boolean;
    prodi: string;
    comment: string;
    sentiment: Sentiment;
    confidence: number;
  }>
): Promise<FeedbackRow | null> {
  if (!API_BASE) return null;
  try {
    const res = await fetch(`${API_BASE}/api/v1/feedback/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
      signal: AbortSignal.timeout(6000),
    });

    if (!res.ok) return null;
    const json = await res.json();
    return json.data;
  } catch (err) {
    console.warn("[API] Gagal update feedback ke MySQL:", err);
    return null;
  }
}

/**
 * Hapus feedback dari database MySQL
 */
export async function deleteFeedbackApi(id: string): Promise<boolean> {
  if (!API_BASE) return false;
  try {
    const res = await fetch(`${API_BASE}/api/v1/feedback/${id}`, {
      method: "DELETE",
      signal: AbortSignal.timeout(5000),
    });
    return res.ok;
  } catch (err) {
    console.warn("[API] Gagal delete feedback dari MySQL:", err);
    return false;
  }
}

/**
 * Hapus semua feedback dari database MySQL
 */
export async function deleteAllFeedbackApi(): Promise<boolean> {
  if (!API_BASE) return false;
  try {
    const res = await fetch(`${API_BASE}/api/v1/feedback`, {
      method: "DELETE",
      signal: AbortSignal.timeout(6000),
    });
    return res.ok;
  } catch (err) {
    console.warn("[API] Gagal hapus semua feedback dari MySQL:", err);
    return false;
  }
}

/**
 * Login admin via MySQL
 */
export async function loginAdminApi(email: string, password: string): Promise<{
  success: boolean;
  user?: { id: string; email: string; role: string };
  token?: string;
  error?: string;
}> {
  if (!API_BASE) {
    return { success: false, error: "Mode standalone aktif (tanpa server MySQL eksternal)" };
  }
  try {
    const res = await fetch(`${API_BASE}/api/v1/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
      signal: AbortSignal.timeout(5000),
    });

    const json = await res.json();
    if (!res.ok) {
      return { success: false, error: json.error || "Gagal masuk" };
    }
    return json;
  } catch (err: any) {
    return { success: false, error: err?.message || "Koneksi backend gagal" };
  }
}
