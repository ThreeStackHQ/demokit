import Link from "next/link";
import { Plus, Clapperboard } from "lucide-react";

export default function DashboardPage() {
  // TODO: fetch demos from database
  const demos: { id: string; title: string }[] = [];
  const isEmpty = demos.length === 0;

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-50">Dashboard</h1>
          <p className="text-slate-400 mt-1">Welcome back to DemoKit</p>
        </div>
        <Link
          href="/demos"
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-sm transition-colors"
        >
          <Plus className="w-4 h-4" />
          Create Demo
        </Link>
      </div>

      {isEmpty ? (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="border-2 border-dashed border-slate-700 rounded-2xl p-12 text-center max-w-md w-full hover:border-slate-600 transition-colors">
            <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 flex items-center justify-center mx-auto mb-4">
              <Clapperboard className="w-8 h-8 text-indigo-400" />
            </div>
            <h2 className="text-xl font-semibold text-slate-50 mb-2">No demos yet</h2>
            <p className="text-slate-400 text-sm mb-6 leading-relaxed">
              Create your first interactive demo and share it with your prospects.
              No video, no coding required.
            </p>
            <Link
              href="/demos"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-sm transition-colors"
            >
              <Plus className="w-4 h-4" />
              Create your first demo
            </Link>
          </div>
        </div>
      ) : (
        // Demo grid — handled on /demos page
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {demos.map((demo) => (
            <div key={demo.id} className="rounded-xl border border-slate-800 bg-slate-900 p-4">
              <h3 className="font-semibold text-slate-50">{demo.title}</h3>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
