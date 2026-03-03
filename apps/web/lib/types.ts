export interface Demo {
  id: string;
  title: string;
  slug: string;
  status: "draft" | "published" | "archived";
  viewCount: number;
  stepCount: number;
  createdAt: string;
}

export interface DemoStep {
  id: string;
  demoId: string;
  order: number;
  title: string;
  body: string;
  screenshotUrl?: string;
  hotspots: Hotspot[];
}

export interface Hotspot {
  id: string;
  x: number;
  y: number;
  label: string;
  description: string;
}

export interface AnalyticsData {
  totalViews: number;
  completions: number;
  leads: number;
  dailyViews: { date: string; views: number }[];
}
