import Dashboard from '@/components/Dashboard';

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Sticky Header */}
      <header className="border-b border-slate-800/60 bg-slate-950/40 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center font-extrabold text-white text-lg tracking-wider">
              G
            </div>
            <span className="font-bold text-white text-base tracking-wide">
              G9 <span className="text-indigo-400 font-medium">AI</span>
            </span>
          </div>
          <div className="flex items-center gap-4 text-xs font-semibold text-slate-400">
            <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
              Diagnostics Active
            </span>
          </div>
        </div>
      </header>

      {/* Main Content Dashboard */}
      <main className="flex-grow">
        <Dashboard />
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/40 bg-slate-950/20 py-6 text-center text-xs text-slate-500">
        <p>© {new Date().getFullYear()} G9 AI. All rights reserved. Heuristic news diagnostics engine.</p>
      </footer>
    </div>
  );
}
