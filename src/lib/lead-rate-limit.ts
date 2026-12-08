// Best-effort per-instance guards for the lead API and quote action (also used by Ava).
// Keep the platform firewall as the distributed limit across function instances.
const WINDOW_MS = 10 * 60 * 1000;
const MAX_CLIENTS = 5000;
const clients = new Map<string, { count: number; resetAt: number }>();

function allowSubmission(headers: Headers, bucket: string, limit: number, now: number): boolean {
  const ip = `${bucket}:${headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown"}`;
  const entry = clients.get(ip);
  if (entry && entry.resetAt > now) {
    if (entry.count >= limit) return false;
    entry.count++;
    return true;
  }
  if (clients.size >= MAX_CLIENTS) {
    for (const [key, value] of clients) if (value.resetAt <= now) clients.delete(key);
    // Do not evict active clients and let their limits be reset by flooding the map.
    if (clients.size >= MAX_CLIENTS) return false;
  }
  clients.set(ip, { count: 1, resetAt: now + WINDOW_MS });
  return true;
}

export function allowLeadSubmission(headers: Headers, now = Date.now()): boolean {
  return allowSubmission(headers, "quote", 6, now);
}

export function allowPublicLeadSubmission(headers: Headers, now = Date.now()): boolean {
  return allowSubmission(headers, "api", 10, now);
}
