export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen">
      <aside className="w-64 border-r border-slate-800 bg-slate-900 p-4">
        <nav className="space-y-2">
          <a href="/demos" className="block rounded px-3 py-2 text-sm text-slate-300 hover:bg-slate-800 hover:text-indigo-400">
            Demos
          </a>
          <a href="/settings" className="block rounded px-3 py-2 text-sm text-slate-300 hover:bg-slate-800 hover:text-indigo-400">
            Settings
          </a>
          <a href="/billing" className="block rounded px-3 py-2 text-sm text-slate-300 hover:bg-slate-800 hover:text-indigo-400">
            Billing
          </a>
        </nav>
      </aside>
      <main className="flex-1 p-8">{children}</main>
    </div>
  );
}
