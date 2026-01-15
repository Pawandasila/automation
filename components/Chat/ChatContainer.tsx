"use client";

import { useState, useRef, useEffect } from "react";
import ChatInput from "./ChatInput";
import ChatMessage, { MessageData } from "./ChatMessage";
import WelcomeScreen from "./WelcomeScreen";
import { QueryPlan } from "@/lib/types/query";

export default function ChatContainer() {
  const [messages, setMessages] = useState<MessageData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const addMessage = (message: Omit<MessageData, "id" | "timestamp">) => {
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
    addMessage({ type: "user", content: question });
    setIsLoading(true);

    try {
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

      let responseContent = "";

      if (queryResult.query_type === "count") {
        responseContent =
          queryResult.message || `Found ${queryResult.count} results.`;
        addMessage({
          type: "assistant",
          content: responseContent,
          count: queryResult.count,
          isTyping: true,
        });
      } else if (queryResult.query_type === "aggregate") {
        responseContent = `Found ${queryResult.total} grouped results:`;
        addMessage({
          type: "assistant",
          content: responseContent,
          data: queryResult.data,
          isTyping: true,
        });
      } else {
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
          isTyping: true,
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
    <div className="flex flex-col h-full max-w-4xl mx-auto overflow-hidden bg-background/40">
      {/* Messages area */}
      <div className="flex-1 overflow-y-auto px-4 py-8 space-y-2 relative no-scrollbar overscroll-contain">
        {messages.length === 0 ? (
          <WelcomeScreen onSuggestionClick={handleExampleClick} />
        ) : (
          <div className="flex flex-col gap-2">
            {messages.map((message) => (
              <ChatMessage key={message.id} message={message} />
            ))}
            {isLoading && (
              <div className="flex justify-start mb-6 px-2 animate-in fade-in slide-in-from-left-2 duration-300">
                <div className="bg-card border border-border rounded-2xl px-5 py-4 shadow-sm flex items-center gap-3">
                  <div className="flex gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce [animation-delay:-0.3s]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce [animation-delay:-0.15s]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" />
                  </div>
                  <span className="text-[12px] font-bold text-muted-foreground uppercase tracking-widest">
                    Thinking...
                  </span>
                </div>
              </div>
            )}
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
