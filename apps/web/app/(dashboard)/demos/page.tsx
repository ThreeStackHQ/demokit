"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, X, Clapperboard } from "lucide-react";
import { DemoCard } from "@/components/DemoCard";
import type { Demo } from "@/lib/types";

// Mock demos for UI development
const MOCK_DEMOS: Demo[] = [
  {
    id: "demo-1",
    title: "Product Tour",
    slug: "product-tour",
    status: "published",
    viewCount: 1234,
    stepCount: 8,
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
  },
  {
    id: "demo-2",
    title: "Onboarding Flow",
    slug: "onboarding-flow",
    status: "draft",
    viewCount: 0,
    stepCount: 3,
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: "demo-3",
    title: "Feature Showcase",
    slug: "feature-showcase",
    status: "archived",
    viewCount: 567,
    stepCount: 5,
    createdAt: new Date(Date.now() - 86400000 * 10).toISOString(),
  },
];

type FilterTab = "all" | "published" | "draft";

export default function DemosPage() {
  const router = useRouter();
  const [demos, setDemos] = useState<Demo[]>(MOCK_DEMOS);
  const [filter, setFilter] = useState<FilterTab>("all");
  const [createOpen, setCreateOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [creating, setCreating] = useState(false);

  const filtered = filter === "all" ? demos : demos.filter((d) => d.status === filter);

  const handleCreate = async () => {
    if (!newTitle.trim()) return;
    setCreating(true);
    try {
      // TODO: POST /api/demos
      // const res = await fetch("/api/demos", { method: "POST", body: JSON.stringify({ title: newTitle }) });
      // const demo = await res.json();
      // router.push(`/demos/${demo.id}/builder`);

      // Mock: create and navigate
      const mockId = `demo-${Date.now()}`;
      router.push(`/demos/${mockId}/builder`);
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = (id: string) => {
    setDemos((prev) => prev.filter((d) => d.id !== id));
    // TODO: DELETE /api/demos/[id]
  };

  const tabs: { label: string; value: FilterTab }[] = [
    { label: "All", value: "all" },
    { label: "Published", value: "published" },
    { label: "Draft", value: "draft" },
  ];

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-slate-50">Your Demos</h1>
          <p className="text-slate-400 text-sm mt-1">
            {demos.length} demo{demos.length !== 1 ? "s" : ""} in your workspace
          </p>
        </div>
        <button
          onClick={() => setCreateOpen(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-sm transition-colors"
        >
          <Plus className="w-4 h-4" />
          Create Demo
        </button>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-1 mb-6">
        {tabs.map((tab) => (
          <button
            key={tab.value}
            onClick={() => setFilter(tab.value)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filter === tab.value
                ? "bg-indigo-500/10 text-indigo-400 border border-indigo-500/30"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Demo grid */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filtered.map((demo) => (
            <DemoCard key={demo.id} demo={demo} onDelete={handleDelete} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="border-2 border-dashed border-slate-700 rounded-2xl p-12 text-center max-w-sm w-full">
            <Clapperboard className="w-10 h-10 text-slate-600 mx-auto mb-3" />
            <h3 className="text-lg font-semibold text-slate-200 mb-1">No demos yet</h3>
            <p className="text-slate-400 text-sm mb-5">
              {filter === "all"
                ? "Create your first interactive demo to get started."
                : `No ${filter} demos found.`}
            </p>
            <button
              onClick={() => setCreateOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-sm transition-colors"
            >
              <Plus className="w-4 h-4" />
              Create Demo
            </button>
          </div>
        </div>
      )}

      {/* Create Demo Dialog */}
      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setCreateOpen(false)}
          />
          <div className="relative w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
              <h2 className="text-lg font-semibold text-slate-50">Create Demo</h2>
              <button
                onClick={() => setCreateOpen(false)}
                className="p-1.5 rounded-md text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Demo title</label>
                <input
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleCreate()}
                  autoFocus
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-slate-50 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
                  placeholder="e.g. Product Tour"
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  onClick={() => setCreateOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-700 text-slate-300 hover:bg-slate-800 transition-colors text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreate}
                  disabled={!newTitle.trim() || creating}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-medium transition-colors"
                >
                  {creating ? (
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <Plus className="w-4 h-4" />
                  )}
                  Create Demo
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
