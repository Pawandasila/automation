import { ChatContainer } from "@/components/Chat/";

export default function Home() {
  return (
    <div className="flex flex-col h-screen bg-background font-sans text-foreground">
      {/* Header */}
      <header className="border-b border-border bg-background/80 backdrop-blur-xl shrink-0 sticky top-0 z-30 shadow-xs">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="relative group">
                <div className="absolute inset-0 bg-primary blur-lg opacity-10 group-hover:opacity-20 transition-opacity" />
                <div className="relative w-11 h-11 rounded-xl bg-linear-to-br from-primary to-primary-foreground/20 flex items-center justify-center shadow-md">
                  <svg
                    className="w-6 h-6 text-primary-foreground"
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
              <div className="border-l border-border pl-4 py-1">
                <h1 className="text-xl font-black text-foreground tracking-tight leading-none mb-1">
                  Together <span className="text-primary">Analytics</span>
                </h1>
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                  Intelligence Operations Console
                </p>
              </div>
            </div>

            <div className="flex items-center gap-6">
              <div className="hidden md:flex items-center gap-6 text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
                <span className="hover:text-foreground cursor-pointer transition-colors">
                  Documentation
                </span>
                <span className="hover:text-foreground cursor-pointer transition-colors">
                  Schema View
                </span>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-primary/5 border border-primary/10 shadow-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                <span className="text-[10px] text-primary font-black uppercase tracking-widest">
                  Secure Live
                </span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 overflow-hidden relative bg-background">
        <div className="absolute inset-0 bg-linear-to-b from-primary/5 via-transparent to-transparent pointer-events-none" />
        <ChatContainer />
      </main>
    </div>
  );
}
