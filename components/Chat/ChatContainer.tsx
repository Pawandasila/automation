"use client";

import { useState, useRef, useEffect } from "react";
import ChatInput from "./ChatInput";
import ChatMessage, { MessageData } from "./ChatMessage";
import { QueryPlan } from "@/lib/types/query";

export default function ChatContainer() {
  const [messages, setMessages] = useState<MessageData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const addMessage = (message: Omit<MessageData, "id" | "timestamp">) => {
    // Fallback for crypto.randomUUID if not available in non-secure contexts
    const id =
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : Math.random().toString(36).substring(2, 15);

    const newMessage: MessageData = {
      ...message,
      id,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, newMessage]);
    return newMessage;
  };

  const handleSubmit = async (question: string) => {
    // Add user message
    addMessage({ type: "user", content: question });
    setIsLoading(true);

    try {
      // Step 1: Parse the question with AI
      const parseResponse = await fetch("/api/ai/parse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });

      const parseResult = await parseResponse.json();

      if (!parseResult.success) {
        addMessage({
          type: "error",
          content: parseResult.error || "Failed to understand the question.",
        });
        setIsLoading(false);
        return;
      }

      const queryPlan: QueryPlan = parseResult.query_plan;

      // Step 2: Execute the query
      const queryResponse = await fetch("/api/query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query_plan: queryPlan }),
      });

      const queryResult = await queryResponse.json();

      if (!queryResult.success) {
        addMessage({
          type: "error",
          content: queryResult.error || "Failed to execute query.",
        });
        setIsLoading(false);
        return;
      }

      // Build response message
      let responseContent = "";

      if (queryResult.query_type === "count") {
        responseContent =
          queryResult.message || `Found ${queryResult.count} results.`;
        addMessage({
          type: "assistant",
          content: responseContent,
          count: queryResult.count,
        });
      } else if (queryResult.query_type === "aggregate") {
        responseContent = `Found ${queryResult.total} grouped results:`;
        addMessage({
          type: "assistant",
          content: responseContent,
          data: queryResult.data,
        });
      } else {
        // List results
        const total = queryResult.total || queryResult.data?.length || 0;
        if (total === 0) {
          responseContent = "No results found matching your query.";
        } else {
          responseContent = `Found ${total} result${total !== 1 ? "s" : ""}:`;
        }
        addMessage({
          type: "assistant",
          content: responseContent,
          data: queryResult.data,
        });
      }
    } catch (error) {
      console.error("Chat error:", error);
      addMessage({
        type: "error",
        content: "An unexpected error occurred. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleExampleClick = (example: string) => {
    if (!isLoading) {
      handleSubmit(example);
    }
  };

  return (
    <div className="flex flex-col h-full max-w-4xl mx-auto overflow-hidden bg-zinc-950/20">
      {/* Messages area */}
      <div className="flex-1 overflow-y-auto px-4 py-8 space-y-2 relative custom-scrollbar overscroll-contain">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center min-h-full pb-12 animate-in fade-in slide-in-from-bottom-4 duration-1000">
            <div className="w-full max-w-2xl px-4">
              {/* Dashboard Branding */}
              <div className="flex flex-col items-center mb-12 text-center">
                <div className="relative mb-6">
                  <div className="absolute inset-0 bg-emerald-500 blur-3xl opacity-20 animate-pulse" />
                  <div className="relative w-16 h-16 rounded-2xl bg-zinc-950 border border-emerald-500/20 flex items-center justify-center shadow-2xl">
                    <svg
                      className="w-8 h-8 text-emerald-500"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.5}
                        d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"
                      />
                    </svg>
                  </div>
                </div>
                <h2 className="text-4xl font-black text-white mb-3 tracking-tight">
                  Intelligence <span className="text-emerald-500">Hub</span>
                </h2>
                <p className="text-zinc-500 max-w-md text-[15px] leading-relaxed font-medium">
                  Natural language interface for deep attendee insights and
                  event analytics.
                </p>
              </div>

              {/* Data Coverage Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-16">
                <div className="p-4 rounded-2xl bg-zinc-900/40 border border-zinc-800/80 backdrop-blur-sm group hover:border-emerald-500/20 transition-all">
                  <div className="text-[10px] font-black text-emerald-500 uppercase tracking-widest mb-1">
                    Coverage
                  </div>
                  <div className="text-lg font-bold text-zinc-100">People</div>
                  <div className="text-[11px] text-zinc-500 mt-1 line-clamp-1">
                    Profiles, History, Titles
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-zinc-900/40 border border-zinc-800/80 backdrop-blur-sm group hover:border-emerald-500/20 transition-all">
                  <div className="text-[10px] font-black text-emerald-500 uppercase tracking-widest mb-1">
                    Timeline
                  </div>
                  <div className="text-lg font-bold text-zinc-100">Events</div>
                  <div className="text-[11px] text-zinc-500 mt-1 line-clamp-1">
                    History from 2021-2024
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-zinc-900/40 border border-zinc-800/80 backdrop-blur-sm group hover:border-emerald-500/20 transition-all">
                  <div className="text-[10px] font-black text-emerald-500 uppercase tracking-widest mb-1">
                    Sync
                  </div>
                  <div className="text-lg font-bold text-zinc-100">Roles</div>
                  <div className="text-[11px] text-zinc-500 mt-1 line-clamp-1">
                    Live status verification
                  </div>
                </div>
              </div>

              {/* Categorized Suggested Queries */}
              <div className="space-y-8">
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <div className="h-px flex-1 bg-zinc-800/50" />
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-600">
                      Retention & Growth
                    </span>
                    <div className="h-px flex-1 bg-zinc-800/50" />
                  </div>
                  <div className="grid gap-2.5">
                    {[
                      "Who attended in 2023 but not 2024?",
                      "How many repeat attendees are there?",
                      "Who changed roles since last event?",
                    ].map((query, i) => (
                      <button
                        key={i}
                        onClick={() => handleExampleClick(query)}
                        className="group w-full flex items-center justify-between px-5 py-4 rounded-xl bg-zinc-950/40 border border-zinc-900 text-zinc-400 hover:text-white hover:bg-zinc-900/60 hover:border-emerald-500/30 transition-all duration-300 text-[14px] font-medium text-left"
                      >
                        <span>{query}</span>
                        <svg
                          className="w-4 h-4 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M9 5l7 7-7 7"
                          />
                        </svg>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <div className="h-px flex-1 bg-zinc-800/50" />
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-600">
                      Deep Search
                    </span>
                    <div className="h-px flex-1 bg-zinc-800/50" />
                  </div>
                  <div className="grid gap-2.5">
                    {[
                      "Which founders attended Together 2024?",
                      "Who attended from Microsoft?",
                      "List all attendees from a specific company",
                    ].map((query, i) => (
                      <button
                        key={i}
                        onClick={() => handleExampleClick(query)}
                        className="group w-full flex items-center justify-between px-5 py-4 rounded-xl bg-zinc-950/40 border border-zinc-900 text-zinc-400 hover:text-white hover:bg-zinc-900/60 hover:border-emerald-500/30 transition-all duration-300 text-[14px] font-medium text-left"
                      >
                        <span>{query}</span>
                        <svg
                          className="w-4 h-4 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M9 5l7 7-7 7"
                          />
                        </svg>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {messages.map((message) => (
              <ChatMessage key={message.id} message={message} />
            ))}
            <div ref={messagesEndRef} className="h-4" />
          </div>
        )}
      </div>

      {/* Input area */}
      <div className="shrink-0 p-6 relative z-10">
        <div className="max-w-3xl mx-auto">
          <ChatInput
            onSubmit={handleSubmit}
            isLoading={isLoading}
            placeholder="Query database..."
          />
        </div>
      </div>
    </div>
  );
}
