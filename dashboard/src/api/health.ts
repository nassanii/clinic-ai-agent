export type Health = {
  status: string;
  version: string;
  commit: string;
};

const API_URL = import.meta.env.VITE_API_URL;

export async function getHealth(signal?: AbortSignal): Promise<Health> {
  const res = await fetch(`${API_URL}/health`, { signal });
  if (!res.ok) {
    throw new Error(`GET /health failed with ${res.status}`);
  }
  return (await res.json()) as Health;
}
