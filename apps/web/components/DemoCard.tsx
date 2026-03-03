"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PlayCircle, MoreVertical, Pencil, Eye, Code2, Trash2 } from "lucide-react";
import type { Demo } from "@/lib/types";
import { EmbedModal } from "./EmbedModal";

interface DemoCardProps {
  demo: Demo;
  onDelete?: (id: string) => void;
}

const statusConfig = {
  published: { label: "Published", className: "bg-indigo-500/20 text-indigo-300 border border-indigo-500/30" },
  draft: { label: "Draft", className: "bg-slate-700 text-slate-300 border border-slate-600" },
  archived: { label: "Archived", className: "bg-red-900/50 text-red-300 border border-red-800/50" },
};

export function DemoCard({ demo, onDelete }: DemoCardProps) {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [embedOpen, setEmbedOpen] = useState(false);
  const status = statusConfig[demo.status];

  return (
    <>
      <div className="group rounded-xl border border-slate-800 bg-slate-900 overflow-hidden hover:border-slate-700 transition-colors">
        {/* Thumbnail */}
        <div
          className="aspect-video bg-slate-800 relative cursor-pointer flex items-center justify-center"
          onClick={() => router.push(`/demos/${demo.id}/builder`)}
        >
          {demo.status === "published" && (
            <div className="absolute inset-0 flex items-center justify-center bg-slate-900/60 opacity-0 group-hover:opacity-100 transition-opacity">
              <PlayCircle className="w-12 h-12 text-white" />
            </div>
          )}
          {!demo.status || demo.status === "draft" ? (
            <PlayCircle className="w-12 h-12 text-slate-600" />
          ) : null}
          <span className="absolute top-2 left-2">
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${status.className}`}>
              {status.label}
            </span>
          </span>
        </div>

        {/* Card body */}
        <div className="p-4">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h3
                className="font-semibold text-slate-50 truncate cursor-pointer hover:text-indigo-400 transition-colors"
                onClick={() => router.push(`/demos/${demo.id}/builder`)}
              >
                {demo.title}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                👁 {demo.viewCount} views · {demo.stepCount} steps
              </p>
            </div>

            {/* 3-dot menu */}
            <div className="relative shrink-0">
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="p-1.5 rounded-md text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
              >
                <MoreVertical className="w-4 h-4" />
              </button>
              {menuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setMenuOpen(false)}
                  />
                  <div className="absolute right-0 top-8 z-20 w-44 rounded-lg border border-slate-700 bg-slate-800 shadow-xl py-1">
                    <button
                      className="flex w-full items-center gap-2 px-3 py-2 text-sm text-slate-200 hover:bg-slate-700 transition-colors"
                      onClick={() => { setMenuOpen(false); router.push(`/demos/${demo.id}/builder`); }}
                    >
                      <Pencil className="w-4 h-4" /> Edit
                    </button>
                    <button
                      className="flex w-full items-center gap-2 px-3 py-2 text-sm text-slate-200 hover:bg-slate-700 transition-colors"
                      onClick={() => { setMenuOpen(false); }}
                    >
                      <Eye className="w-4 h-4" /> Preview
                    </button>
                    <button
                      className="flex w-full items-center gap-2 px-3 py-2 text-sm text-slate-200 hover:bg-slate-700 transition-colors"
                      onClick={() => { setMenuOpen(false); setEmbedOpen(true); }}
                    >
                      <Code2 className="w-4 h-4" /> Copy Embed
                    </button>
                    <div className="border-t border-slate-700 my-1" />
                    <button
                      className="flex w-full items-center gap-2 px-3 py-2 text-sm text-red-400 hover:bg-slate-700 transition-colors"
                      onClick={() => { setMenuOpen(false); onDelete?.(demo.id); }}
                    >
                      <Trash2 className="w-4 h-4" /> Delete
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      <EmbedModal
        open={embedOpen}
        onClose={() => setEmbedOpen(false)}
        demoSlug={demo.slug}
        demoTitle={demo.title}
      />
    </>
  );
}
