export interface AnalyticsStats {
  total: number;
  today: number;
  week: number;
  bySource: { source: string; count: number }[];
  byDay: { date: string; count: number }[];
  topPages: { path: string; count: number }[];
}

export interface TrackPayload {
  path: string;
  referrer: string;
  sessionId: string;
}
