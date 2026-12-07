import type { ApiError } from "../types";
import type { Substance } from "../types/substance";

async function request<T>(path: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(`/api${path}`, { signal });
  if (!response.ok) {
    const body: ApiError | null = await response.json().catch(() => null);
    throw new Error(body?.error || `The substance service returned ${response.status}.`);
  }
  return response.json() as Promise<T>;
}

export function getSubstances(query = "", signal?: AbortSignal): Promise<Substance[]> {
  const params = new URLSearchParams();
  if (query.trim()) {
    params.set("q", query.trim());
  }
  const search = params.size ? `?${params.toString()}` : "";
  return request(`/substances${search}`, signal);
}
