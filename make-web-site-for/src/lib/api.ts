import type { AnalyticsStats, TrackPayload } from "./api-types";

export async function trackPageView(payload: TrackPayload): Promise<void> {
  try {
    await fetch("/api/analytics/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      keepalive: true,
    });
  } catch {
    // silently ignore tracking errors
  }
}

export async function fetchAnalyticsStats(): Promise<AnalyticsStats> {
  const res = await fetch("/api/analytics/stats");
  if (!res.ok) throw new Error("Failed to fetch analytics");
  return res.json() as Promise<AnalyticsStats>;
}
