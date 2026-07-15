import { count } from "drizzle-orm";
import { Router } from "express";

import { getDb } from "../db.js";
import { pageViews } from "../schema.js";

export const analyticsRouter = Router();

function classifySource(referrer: string | null | undefined): string {
  if (!referrer) return "direct";
  const r = referrer.toLowerCase();
  if (r.includes("google.")) return "google";
  if (r.includes("bing.")) return "bing";
  if (r.includes("yahoo.")) return "yahoo";
  if (r.includes("duckduckgo.")) return "duckduckgo";
  if (r.includes("facebook.") || r.includes("fb.com")) return "facebook";
  if (r.includes("twitter.") || r.includes("t.co") || r.includes("x.com")) return "twitter";
  if (r.includes("instagram.")) return "instagram";
  if (r.includes("linkedin.")) return "linkedin";
  return "other";
}

analyticsRouter.post("/track", async (req, res) => {
  try {
    const { path, referrer, sessionId } = req.body as {
      path?: string;
      referrer?: string;
      sessionId?: string;
    };
    const source = classifySource(referrer);
    const db = getDb();
    await db.insert(pageViews).values({
      path: path ?? "/",
      referrer: referrer ?? null,
      source,
      sessionId: sessionId ?? null,
    });
    res.json({ ok: true });
  } catch (err) {
    console.error("analytics track error:", err);
    res.json({ ok: false });
  }
});

analyticsRouter.get("/stats", async (_req, res) => {
  try {
    const db = getDb();

    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekStart = new Date(now);
    weekStart.setDate(weekStart.getDate() - 7);
    const monthStart = new Date(now);
    monthStart.setDate(monthStart.getDate() - 30);

    const [totalRow] = await db.select({ total: count() }).from(pageViews);

    const allRows = await db.select().from(pageViews);

    const today = allRows.filter((r) => r.createdAt >= todayStart).length;
    const week = allRows.filter((r) => r.createdAt >= weekStart).length;

    const sourceMap: Record<string, number> = {};
    const dayMap: Record<string, number> = {};
    const pageMap: Record<string, number> = {};

    for (const row of allRows) {
      sourceMap[row.source] = (sourceMap[row.source] ?? 0) + 1;
      if (row.createdAt >= monthStart) {
        const d = row.createdAt.toISOString().slice(0, 10);
        dayMap[d] = (dayMap[d] ?? 0) + 1;
      }
      pageMap[row.path] = (pageMap[row.path] ?? 0) + 1;
    }

    const bySource = Object.entries(sourceMap).map(([source, count]) => ({ source, count }));
    const byDay = Object.entries(dayMap)
      .map(([date, count]) => ({ date, count }))
      .sort((a, b) => a.date.localeCompare(b.date));
    const topPages = Object.entries(pageMap)
      .map(([path, count]) => ({ path, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    res.json({
      total: totalRow.total,
      today,
      week,
      bySource,
      byDay,
      topPages,
    });
  } catch (err) {
    console.error("analytics stats error:", err);
    res.status(500).json({ error: "Failed to get analytics" });
  }
});
