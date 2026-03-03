"use client";

import { useState } from "react";
import { BarChart2, Eye, CheckCircle, Users, Clock } from "lucide-react";

// Mock data
const MOCK_DEMOS = [
  { id: "demo-1", title: "Product Tour" },
  { id: "demo-2", title: "Onboarding Flow" },
  { id: "demo-3", title: "Feature Showcase" },
];

const generateDailyViews = () => {
  const days = [];
  const now = new Date();
  for (let i = 29; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    days.push({
      date: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      views: Math.floor(Math.random() * 120) + 10,
    });
  }
  return days;
};

const MOCK_STEPS = [
  { step: 1, title: "Product Overview", views: 1234, completions: 1108, dropOff: 10.2 },
  { step: 2, title: "Dashboard Tour", views: 1108, completions: 987, dropOff: 10.9 },
  { step: 3, title: "Create a Demo", views: 987, completions: 876, dropOff: 11.2 },
  { step: 4, title: "Share & Embed", views: 876, completions: 712, dropOff: 18.7 },
  { step: 5, title: "Analytics", views: 712, completions: 654, dropOff: 8.1 },
];

const dailyViews = generateDailyViews();
const maxViews = Math.max(...dailyViews.map((d) => d.views));

function getDropOffColor(pct: number) {
  if (pct < 10) return "bg-green-500/20 text-green-400";
  if (pct < 20) return "bg-yellow-500/20 text-yellow-400";
  return "bg-red-500/20 text-red-400";
}

export default function AnalyticsPage() {
  const [selectedDemo, setSelectedDemo] = useState(MOCK_DEMOS[0].id);
  const demo = MOCK_DEMOS.find((d) => d.id === selectedDemo)!;

  const stats = {
    totalViews: 1234,
    completions: 654,
    leads: 89,
    avgTime: "2m 34s",
  };

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-slate-50">Analytics</h1>
          <p className="text-slate-400 text-sm mt-1">Track how your demos are performing</p>
        </div>
        {/* Demo selector */}
        <select
          value={selectedDemo}
          onChange={(e) => setSelectedDemo(e.target.value)}
          className="bg-slate-800 border border-slate-700 text-slate-200 text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-indigo-500 transition-colors"
        >
          {MOCK_DEMOS.map((d) => (
            <option key={d.id} value={d.id}>
              {d.title}
            </option>
          ))}
        </select>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: "Total Views", value: stats.totalViews.toLocaleString(), icon: Eye, color: "text-indigo-400" },
          { label: "Completions", value: stats.completions.toLocaleString(), icon: CheckCircle, color: "text-green-400" },
          { label: "Leads Captured", value: stats.leads.toLocaleString(), icon: Users, color: "text-purple-400" },
          { label: "Avg Completion Time", value: stats.avgTime, icon: Clock, color: "text-yellow-400" },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-slate-900 rounded-xl border border-slate-800 p-5">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm text-slate-400">{label}</p>
              <Icon className={`w-4.5 h-4.5 ${color}`} />
            </div>
            <p className="text-2xl font-bold text-slate-50">{value}</p>
          </div>
        ))}
      </div>

      {/* 30-day views chart */}
      <div className="bg-slate-900 rounded-xl border border-slate-800 p-6 mb-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-base font-semibold text-slate-50">Views — Last 30 Days</h2>
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
            <span className="text-xs text-slate-400">{demo.title}</span>
          </div>
        </div>
        {/* CSS bar chart */}
        <div className="flex items-end gap-1 h-40">
          {dailyViews.map((day, i) => {
            const heightPct = (day.views / maxViews) * 100;
            return (
              <div
                key={i}
                className="flex-1 flex flex-col items-center gap-1 group"
                title={`${day.date}: ${day.views} views`}
              >
                <div
                  className="w-full rounded-t bg-indigo-500/60 group-hover:bg-indigo-500 transition-colors"
                  style={{ height: `${heightPct}%`, minHeight: "2px" }}
                />
              </div>
            );
          })}
        </div>
        {/* X axis labels */}
        <div className="flex justify-between mt-2">
          <span className="text-xs text-slate-500">{dailyViews[0].date}</span>
          <span className="text-xs text-slate-500">{dailyViews[14].date}</span>
          <span className="text-xs text-slate-500">{dailyViews[29].date}</span>
        </div>
      </div>

      {/* Step completion table */}
      <div className="bg-slate-900 rounded-xl border border-slate-800 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-800">
          <h2 className="text-base font-semibold text-slate-50">Step Completion</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-800">
                <th className="text-left px-6 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider">Step</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider">Title</th>
                <th className="text-right px-6 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider">Views</th>
                <th className="text-right px-6 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider">Completions</th>
                <th className="text-right px-6 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider">Drop-off</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {MOCK_STEPS.map((row) => (
                <tr key={row.step} className="hover:bg-slate-800/50 transition-colors">
                  <td className="px-6 py-4">
                    <span className="w-6 h-6 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-bold flex items-center justify-center">
                      {row.step}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-medium text-slate-200">{row.title}</td>
                  <td className="px-6 py-4 text-right text-slate-300">{row.views.toLocaleString()}</td>
                  <td className="px-6 py-4 text-right text-slate-300">{row.completions.toLocaleString()}</td>
                  <td className="px-6 py-4 text-right">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getDropOffColor(row.dropOff)}`}>
                      {row.dropOff}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
