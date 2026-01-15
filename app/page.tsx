import { ChatContainer } from "@/components/Chat/";

export default function Home() {
  return (
    <div className="flex flex-col h-screen bg-linear-to-br from-zinc-950 via-zinc-900 to-zinc-950 font-sans">
      {/* Header */}
      <header className="border-b border-zinc-800/40 backdrop-blur-xl bg-zinc-950/50 shrink-0 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="relative group">
                <div className="absolute inset-0 bg-emerald-500 blur-lg opacity-20 group-hover:opacity-40 transition-opacity" />
                <div className="relative w-11 h-11 rounded-xl bg-linear-to-br from-emerald-500 to-emerald-700 flex items-center justify-center shadow-xl">
                  <svg
                    className="w-6 h-6 text-white"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                    />
                  </svg>
                </div>
              </div>
              <div className="border-l border-zinc-800 pl-4 py-1">
                <h1 className="text-xl font-black text-white tracking-tight leading-none mb-1">
                  Together <span className="text-emerald-500">Analytics</span>
                </h1>
                <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">
                  Intelligence Operations Console
                </p>
              </div>
            </div>

            <div className="flex items-center gap-6">
              <div className="hidden md:flex items-center gap-6 text-[11px] font-bold uppercase tracking-widest text-zinc-500">
                <span className="hover:text-zinc-300 cursor-pointer transition-colors">
                  Documentation
                </span>
                <span className="hover:text-zinc-300 cursor-pointer transition-colors">
                  Schema View
                </span>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-500/5 border border-emerald-500/10 shadow-inner">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[10px] text-emerald-500/80 font-black uppercase tracking-widest">
                  Secure Live
                </span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 overflow-hidden relative bg-zinc-950">
        <div className="absolute inset-0 bg-linear-to-b from-emerald-500/5 via-transparent to-transparent pointer-events-none" />
        <ChatContainer />
      </main>

      {/* Footer footer is removed and integrated into ChatContainer if needed, 
          or kept as a subtle absolute overlay to not break flex layout */}
      <div className="absolute bottom-2 left-0 right-0 pointer-events-none flex justify-center z-20">
        <p className="text-[10px] text-zinc-600 bg-zinc-900/80 px-3 py-1 rounded-full backdrop-blur-sm border border-zinc-800/50">
          All queries are read-only and powered by AI
        </p>
      </div>
    </div>
  );
}
