import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { Eye, TrendingUp, Calendar, Users } from "lucide-react";
import { fetchAnalyticsStats, trackPageView } from "@/lib/api";

export const Route = createFileRoute("/analytics")({
  head: () => ({ meta: [{ title: "Analytics – DocuEdit" }] }),
  component: AnalyticsPage,
});

function getOrCreateSessionId(): string {
  let sid = sessionStorage.getItem("docuedit_sid");
  if (!sid) {
    sid = crypto.randomUUID();
    sessionStorage.setItem("docuedit_sid", sid);
  }
  return sid;
}

const SOURCE_COLORS: Record<string, string> = {
  google: "#4285F4",
  bing: "#00897B",
  direct: "#6366F1",
  facebook: "#1877F2",
  twitter: "#1DA1F2",
  instagram: "#E4405F",
  linkedin: "#0A66C2",
  yahoo: "#7B0099",
  duckduckgo: "#DE5833",
  other: "#9CA3AF",
};

const SOURCE_LABELS: Record<string, string> = {
  google: "Google",
  bing: "Bing",
  direct: "Direct",
  facebook: "Facebook",
  twitter: "Twitter / X",
  instagram: "Instagram",
  linkedin: "LinkedIn",
  yahoo: "Yahoo",
  duckduckgo: "DuckDuckGo",
  other: "Other",
};

const PAGE_LABELS: Record<string, string> = {
  "/": "Home",
  "/pdf-editor": "PDF Editor",
  "/word-editor": "Word Editor",
  "/excel-editor": "Excel Editor",
  "/analytics": "Analytics",
};

function StatCard({
  icon: Icon,
  label,
  value,
  sub,
}: {
  icon: React.ElementType;
  label: string;
  value: number | string;
  sub?: string;
}) {
  return (
    <div className="rounded-xl border bg-white p-6 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-indigo-50 flex items-center justify-center">
          <Icon className="w-5 h-5 text-indigo-600" />
        </div>
        <span className="text-sm font-medium text-muted-foreground">{label}</span>
      </div>
      <p className="mt-4 text-3xl font-bold text-gray-900">{value.toLocaleString()}</p>
      {sub && <p className="mt-1 text-xs text-muted-foreground">{sub}</p>}
    </div>
  );
}

function AnalyticsPage() {
  useEffect(() => {
    void trackPageView({
      path: "/analytics",
      referrer: document.referrer,
      sessionId: getOrCreateSessionId(),
    });
  }, []);

  const { data, isLoading, error } = useQuery({
    queryKey: ["analytics-stats"],
    queryFn: fetchAnalyticsStats,
    refetchInterval: 30_000,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="mt-3 text-sm text-muted-foreground">Loading analytics...</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <p className="text-red-600 font-semibold">Failed to load analytics</p>
          <p className="mt-2 text-sm text-muted-foreground">Make sure the database is connected.</p>
        </div>
      </div>
    );
  }

  const googleCount = data.bySource.find((s) => s.source === "google")?.count ?? 0;
  const googlePct = data.total > 0 ? Math.round((googleCount / data.total) * 100) : 0;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Analytics</h1>
        <p className="mt-1 text-sm text-muted-foreground">Visitor statistics and traffic sources</p>
      </div>

      {/* Stats cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        <StatCard icon={Eye} label="Total Views" value={data.total} sub="All time" />
        <StatCard icon={Calendar} label="Today" value={data.today} sub="Page views today" />
        <StatCard icon={TrendingUp} label="This Week" value={data.week} sub="Last 7 days" />
        <StatCard
          icon={Users}
          label="From Google"
          value={`${googlePct}%`}
          sub={`${googleCount} visits from Google`}
        />
      </div>

      {/* Charts row */}
      <div className="grid gap-6 lg:grid-cols-2 mb-8">
        {/* Line chart */}
        <div className="rounded-xl border bg-white p-6 shadow-sm">
          <h2 className="text-base font-semibold text-gray-900 mb-4">Daily Views (Last 30 Days)</h2>
          {data.byDay.length === 0 ? (
            <div className="flex items-center justify-center h-48 text-muted-foreground text-sm">
              No data yet
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={data.byDay}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 11 }}
                  tickFormatter={(v: string) => v.slice(5)}
                />
                <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                <Tooltip
                  formatter={(v: number) => [v, "Views"]}
                  labelFormatter={(l: string) => `Date: ${l}`}
                />
                <Line
                  type="monotone"
                  dataKey="count"
                  stroke="#6366F1"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Pie chart */}
        <div className="rounded-xl border bg-white p-6 shadow-sm">
          <h2 className="text-base font-semibold text-gray-900 mb-4">Traffic Sources</h2>
          {data.bySource.length === 0 ? (
            <div className="flex items-center justify-center h-48 text-muted-foreground text-sm">
              No data yet
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={data.bySource}
                  dataKey="count"
                  nameKey="source"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label={({ source, percent }: { source: string; percent: number }) =>
                    `${SOURCE_LABELS[source] ?? source} ${(percent * 100).toFixed(0)}%`
                  }
                  labelLine={false}
                >
                  {data.bySource.map((entry) => (
                    <Cell key={entry.source} fill={SOURCE_COLORS[entry.source] ?? "#9CA3AF"} />
                  ))}
                </Pie>
                <Legend formatter={(value: string) => SOURCE_LABELS[value] ?? value} />
                <Tooltip
                  formatter={(v: number) => [v, "Views"]}
                  labelFormatter={(l: string) => SOURCE_LABELS[l] ?? l}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Top pages table */}
      <div className="rounded-xl border bg-white shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b">
          <h2 className="text-base font-semibold text-gray-900">Top Pages</h2>
        </div>
        {data.topPages.length === 0 ? (
          <div className="flex items-center justify-center h-24 text-muted-foreground text-sm">
            No page view data yet
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left px-6 py-3 font-medium text-muted-foreground">Page</th>
                <th className="text-right px-6 py-3 font-medium text-muted-foreground">Views</th>
                <th className="text-right px-6 py-3 font-medium text-muted-foreground">Share</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {data.topPages.map(({ path, count }) => (
                <tr key={path} className="hover:bg-gray-50">
                  <td className="px-6 py-3 font-medium text-gray-700">
                    {PAGE_LABELS[path] ?? path}
                    <span className="ml-2 text-xs text-muted-foreground">{path}</span>
                  </td>
                  <td className="px-6 py-3 text-right text-gray-700">{count.toLocaleString()}</td>
                  <td className="px-6 py-3 text-right text-muted-foreground">
                    {data.total > 0 ? `${((count / data.total) * 100).toFixed(1)}%` : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Source breakdown */}
      <div className="mt-6 rounded-xl border bg-white shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b">
          <h2 className="text-base font-semibold text-gray-900">Traffic Source Breakdown</h2>
        </div>
        {data.bySource.length === 0 ? (
          <div className="flex items-center justify-center h-24 text-muted-foreground text-sm">
            No data yet
          </div>
        ) : (
          <div className="divide-y">
            {data.bySource
              .sort((a, b) => b.count - a.count)
              .map(({ source, count }) => {
                const pct = data.total > 0 ? (count / data.total) * 100 : 0;
                return (
                  <div key={source} className="flex items-center gap-4 px-6 py-3">
                    <div
                      className="w-3 h-3 rounded-full flex-shrink-0"
                      style={{ backgroundColor: SOURCE_COLORS[source] ?? "#9CA3AF" }}
                    />
                    <span className="text-sm font-medium text-gray-700 flex-1">
                      {SOURCE_LABELS[source] ?? source}
                    </span>
                    <div className="w-32 h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: SOURCE_COLORS[source] ?? "#9CA3AF",
                        }}
                      />
                    </div>
                    <span className="text-sm text-muted-foreground w-16 text-right">
                      {count.toLocaleString()}
                    </span>
                    <span className="text-xs text-muted-foreground w-10 text-right">
                      {pct.toFixed(1)}%
                    </span>
                  </div>
                );
              })}
          </div>
        )}
      </div>
    </div>
  );
}
