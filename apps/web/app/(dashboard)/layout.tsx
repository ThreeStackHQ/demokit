import { DashboardSidebar } from "@/components/DashboardSidebar";
import { ChevronDown } from "lucide-react";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // TODO: Replace with getServerSession when auth is configured
  const workspaceName = "My Workspace";
  const userEmail = "user@demokit.io";
  const initials = workspaceName.slice(0, 2).toUpperCase();

  return (
    <div className="flex min-h-screen bg-slate-950">
      <DashboardSidebar workspaceName={workspaceName} userEmail={userEmail} />

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="h-14 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-6 shrink-0 sticky top-0 z-30">
          <button className="flex items-center gap-2 text-sm font-medium text-slate-200 hover:text-white transition-colors">
            {workspaceName}
            <ChevronDown className="w-4 h-4 text-slate-400" />
          </button>

          <div className="flex items-center gap-3">
            {/* Avatar dropdown */}
            <div className="relative group">
              <button className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-xs font-bold text-white hover:bg-indigo-500 transition-colors">
                {initials}
              </button>
              {/* Dropdown on hover */}
              <div className="absolute right-0 top-full mt-2 w-48 rounded-lg border border-slate-700 bg-slate-800 shadow-xl py-1 opacity-0 group-hover:opacity-100 pointer-events-none group-hover:pointer-events-auto transition-opacity z-50">
                <div className="px-3 py-2 border-b border-slate-700">
                  <p className="text-xs font-medium text-slate-200 truncate">{workspaceName}</p>
                  <p className="text-xs text-slate-500 truncate">{userEmail}</p>
                </div>
                <button className="flex w-full items-center gap-2 px-3 py-2 text-sm text-slate-300 hover:text-white hover:bg-slate-700 transition-colors">
                  Sign out
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
