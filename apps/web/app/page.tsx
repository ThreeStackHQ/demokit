import Link from "next/link";
import { Clapperboard, Upload, MapPin, Share2, Check, X, ArrowRight } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-50">
      {/* ── Navbar ── */}
      <nav className="sticky top-0 z-50 bg-slate-950/90 backdrop-blur border-b border-slate-800">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
              <Clapperboard className="w-4 h-4 text-white" />
            </div>
            <span className="text-lg font-bold bg-gradient-to-r from-indigo-400 to-indigo-200 bg-clip-text text-transparent">
              DemoKit
            </span>
          </Link>
          <div className="hidden md:flex items-center gap-8">
            <Link href="/pricing" className="text-sm text-slate-400 hover:text-slate-200 transition-colors">
              Pricing
            </Link>
            <Link href="#" className="text-sm text-slate-400 hover:text-slate-200 transition-colors">
              Docs
            </Link>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login" className="text-sm text-slate-400 hover:text-slate-200 transition-colors hidden md:block">
              Sign in
            </Link>
            <Link
              href="/signup"
              className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-sm transition-colors"
            >
              Sign up free
            </Link>
          </div>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="py-24 text-center px-6">
        <div className="max-w-4xl mx-auto">
          {/* Badge pill */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-sm font-medium mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
            Now in beta · Join 500+ teams
          </div>

          <h1 className="text-5xl md:text-6xl font-bold text-slate-50 leading-tight mb-6">
            Your product demo in{" "}
            <span className="bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
              10 minutes
            </span>
            .{" "}
            <span className="text-slate-400">Not 10 days.</span>
          </h1>
          <p className="text-xl text-slate-400 mb-10 max-w-2xl mx-auto leading-relaxed">
            Create interactive screenshot-based demos your prospects can click through.
            No video. No coding.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
            <Link
              href="/signup"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-base transition-colors shadow-lg shadow-indigo-500/20"
            >
              Start for free <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="#"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-base transition-colors"
            >
              See example demo
            </Link>
          </div>

          {/* Browser mockup */}
          <div className="bg-slate-900 rounded-xl border border-slate-700 aspect-video max-w-4xl mx-auto overflow-hidden shadow-2xl shadow-black/50">
            {/* Browser chrome */}
            <div className="flex items-center gap-2 px-4 py-3 border-b border-slate-800 bg-slate-800/50">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-500/60" />
                <div className="w-3 h-3 rounded-full bg-yellow-500/60" />
                <div className="w-3 h-3 rounded-full bg-green-500/60" />
              </div>
              <div className="flex-1 mx-4 bg-slate-700 rounded-md h-6 flex items-center px-3">
                <span className="text-xs text-slate-400 font-mono">app.demokit.io/builder</span>
              </div>
            </div>
            {/* Fake builder UI */}
            <div className="flex h-full">
              {/* Steps panel */}
              <div className="w-48 border-r border-slate-800 p-3 space-y-2">
                {["Step 1: Overview", "Step 2: Features", "Step 3: Pricing"].map((s, i) => (
                  <div
                    key={i}
                    className={`flex items-center gap-2 px-2 py-2 rounded-lg text-xs ${
                      i === 0 ? "bg-indigo-500/10 text-indigo-300 border-l-2 border-indigo-500" : "text-slate-400"
                    }`}
                  >
                    <div className="w-8 h-6 rounded bg-slate-700 shrink-0" />
                    {s}
                  </div>
                ))}
              </div>
              {/* Main area */}
              <div className="flex-1 flex items-center justify-center bg-slate-900/50 relative p-6">
                <div className="w-full max-w-sm aspect-video bg-slate-800 rounded-lg border border-slate-700 flex items-center justify-center">
                  <div className="text-center">
                    <div className="w-10 h-10 rounded-full bg-indigo-500/20 flex items-center justify-center mx-auto mb-2">
                      <Clapperboard className="w-5 h-5 text-indigo-400" />
                    </div>
                    <p className="text-xs text-slate-400">Screenshot preview</p>
                  </div>
                </div>
                {/* Hotspot pin */}
                <div className="absolute w-7 h-7 bg-indigo-500 rounded-full border-2 border-white flex items-center justify-center text-xs text-white font-bold shadow-lg"
                  style={{ left: "55%", top: "35%" }}>
                  1
                </div>
              </div>
              {/* Details panel */}
              <div className="w-52 border-l border-slate-800 p-3 space-y-3">
                <p className="text-xs font-semibold text-slate-300">Step Details</p>
                <div className="h-6 bg-slate-800 rounded" />
                <div className="h-16 bg-slate-800 rounded" />
                <div className="h-20 border-2 border-dashed border-slate-700 rounded-lg flex items-center justify-center">
                  <p className="text-xs text-slate-500">Upload screenshot</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── How it works ── */}
      <section className="py-20 px-6 border-t border-slate-800">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-slate-50 mb-4">How it works</h2>
          <p className="text-slate-400 text-center mb-12">Three steps to a beautiful interactive demo</p>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: "📸",
                step: "01",
                title: "Upload screenshots",
                desc: "Capture your product with screenshots. Upload PNG, JPG, or WebP files — no browser extension needed.",
              },
              {
                icon: "📌",
                step: "02",
                title: "Add hotspots & annotations",
                desc: "Click anywhere to place interactive hotspots. Add labels and descriptions to guide your prospects.",
              },
              {
                icon: "🚀",
                step: "03",
                title: "Share link or embed",
                desc: "Publish and share a link, or embed the demo directly on your website with one line of code.",
              },
            ].map(({ icon, step, title, desc }) => (
              <div key={step} className="text-center">
                <div className="text-4xl mb-4">{icon}</div>
                <span className="text-xs font-mono text-indigo-400 tracking-widest">{step}</span>
                <h3 className="text-lg font-semibold text-slate-50 mt-1 mb-2">{title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Comparison table ── */}
      <section className="py-20 px-6 border-t border-slate-800">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-slate-50 mb-4">How we compare</h2>
          <p className="text-slate-400 text-center mb-10">Enterprise-quality demos without the enterprise price tag</p>

          <div className="overflow-x-auto rounded-xl border border-slate-800">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-800">
                  <th className="text-left px-6 py-4 text-slate-400 font-medium">Feature</th>
                  <th className="px-6 py-4 bg-indigo-500/10 border-x border-indigo-500/30">
                    <div className="flex flex-col items-center">
                      <span className="font-bold text-indigo-300">DemoKit</span>
                      <span className="text-xs text-indigo-400/70 font-normal mt-0.5">from $9/mo</span>
                    </div>
                  </th>
                  <th className="px-6 py-4 text-slate-400 font-medium">Navattic</th>
                  <th className="px-6 py-4 text-slate-400 font-medium">Storylane</th>
                  <th className="px-6 py-4 text-slate-400 font-medium">Arcade</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {[
                  {
                    feature: "Price/mo",
                    demokit: "$9",
                    navattic: "$500",
                    storylane: "$49",
                    arcade: "$32",
                    isPrice: true,
                  },
                  {
                    feature: "Screenshot demos",
                    demokit: true,
                    navattic: true,
                    storylane: true,
                    arcade: true,
                  },
                  {
                    feature: "Free tier",
                    demokit: true,
                    navattic: false,
                    storylane: false,
                    arcade: true,
                  },
                  {
                    feature: "Lead capture",
                    demokit: "Indie+",
                    navattic: true,
                    storylane: true,
                    arcade: false,
                  },
                  {
                    feature: "API access",
                    demokit: true,
                    navattic: false,
                    storylane: false,
                    arcade: false,
                  },
                ].map((row) => (
                  <tr key={row.feature} className="hover:bg-slate-800/30 transition-colors">
                    <td className="px-6 py-3 text-slate-300">{row.feature}</td>
                    {[
                      { val: row.demokit, highlight: true },
                      { val: row.navattic, highlight: false },
                      { val: row.storylane, highlight: false },
                      { val: row.arcade, highlight: false },
                    ].map(({ val, highlight }, i) => (
                      <td
                        key={i}
                        className={`px-6 py-3 text-center ${highlight ? "bg-indigo-500/5 border-x border-indigo-500/20" : ""}`}
                      >
                        {typeof val === "boolean" ? (
                          val ? (
                            <Check className="w-4 h-4 text-green-400 mx-auto" />
                          ) : (
                            <X className="w-4 h-4 text-slate-600 mx-auto" />
                          )
                        ) : (
                          <span className={`text-sm ${highlight ? "font-bold text-indigo-300" : "text-slate-400"}`}>
                            {val}
                          </span>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ── Pricing ── */}
      <section className="py-20 px-6 border-t border-slate-800" id="pricing">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-slate-50 mb-4">Simple pricing</h2>
          <p className="text-slate-400 text-center mb-12">Start free. Upgrade when you need to.</p>

          <div className="grid md:grid-cols-3 gap-6">
            {/* Free */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
              <h3 className="text-lg font-bold text-slate-50 mb-1">Free</h3>
              <div className="flex items-end gap-1 mb-4">
                <span className="text-4xl font-bold text-slate-50">$0</span>
                <span className="text-slate-400 mb-1">/mo</span>
              </div>
              <ul className="space-y-2 mb-6 text-sm text-slate-400">
                {["3 demos", "500 views/mo", "Basic analytics", "Demokit branding"].map((f) => (
                  <li key={f} className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-green-400 shrink-0" /> {f}
                  </li>
                ))}
              </ul>
              <Link
                href="/signup"
                className="block w-full text-center py-2.5 rounded-lg border border-slate-700 text-slate-300 hover:bg-slate-800 transition-colors font-medium text-sm"
              >
                Get started
              </Link>
            </div>

            {/* Indie — Most popular */}
            <div className="rounded-2xl border-2 border-indigo-500 bg-slate-900 p-6 relative shadow-xl shadow-indigo-500/10">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <span className="px-3 py-1 rounded-full bg-indigo-600 text-white text-xs font-bold">
                  Most Popular
                </span>
              </div>
              <h3 className="text-lg font-bold text-slate-50 mb-1">Indie</h3>
              <div className="flex items-end gap-1 mb-4">
                <span className="text-4xl font-bold text-slate-50">$9</span>
                <span className="text-slate-400 mb-1">/mo</span>
              </div>
              <ul className="space-y-2 mb-6 text-sm text-slate-400">
                {[
                  "20 demos",
                  "10k views/mo",
                  "Lead capture forms",
                  "Advanced analytics",
                  "Custom branding",
                ].map((f) => (
                  <li key={f} className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-indigo-400 shrink-0" /> {f}
                  </li>
                ))}
              </ul>
              <Link
                href="/signup"
                className="block w-full text-center py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white transition-colors font-semibold text-sm"
              >
                Start Indie
              </Link>
            </div>

            {/* Pro */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
              <h3 className="text-lg font-bold text-slate-50 mb-1">Pro</h3>
              <div className="flex items-end gap-1 mb-4">
                <span className="text-4xl font-bold text-slate-50">$29</span>
                <span className="text-slate-400 mb-1">/mo</span>
              </div>
              <ul className="space-y-2 mb-6 text-sm text-slate-400">
                {[
                  "Unlimited demos",
                  "Unlimited views",
                  "API access",
                  "White-label player",
                  "Priority support",
                ].map((f) => (
                  <li key={f} className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-green-400 shrink-0" /> {f}
                  </li>
                ))}
              </ul>
              <Link
                href="/signup"
                className="block w-full text-center py-2.5 rounded-lg border border-slate-700 text-slate-300 hover:bg-slate-800 transition-colors font-medium text-sm"
              >
                Go Pro
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-slate-800 py-10 px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center">
              <Clapperboard className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="font-bold text-slate-300">DemoKit</span>
          </div>
          <div className="flex items-center gap-6 text-sm text-slate-500">
            <Link href="/pricing" className="hover:text-slate-300 transition-colors">Pricing</Link>
            <Link href="#" className="hover:text-slate-300 transition-colors">Docs</Link>
            <Link href="#" className="hover:text-slate-300 transition-colors">Privacy</Link>
            <Link href="#" className="hover:text-slate-300 transition-colors">Terms</Link>
          </div>
          <p className="text-sm text-slate-600">© 2026 ThreeStack</p>
        </div>
      </footer>
    </div>
  );
}
