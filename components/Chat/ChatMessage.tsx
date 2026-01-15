"use client";
import { useState, useEffect } from "react";

interface MessageData {
  id: string;
  type: "user" | "assistant" | "error";
  content: string;
  data?: Record<string, unknown>[];
  count?: number;
  timestamp: Date;
  isTyping?: boolean;
}

interface ChatMessageProps {
  message: MessageData;
}

const useTypingEffect = (
  text: string,
  enabled: boolean,
  speed: number = 20
) => {
  const [displayedText, setDisplayedText] = useState(enabled ? "" : text);

  useEffect(() => {
    if (!enabled) {
      setDisplayedText(text);
      return;
    }

    let i = 0;
    const timer = setInterval(() => {
      setDisplayedText(text.substring(0, i));
      i++;
      if (i > text.length) {
        clearInterval(timer);
      }
    }, speed);

    return () => clearInterval(timer);
  }, [text, enabled, speed]);

  return displayedText;
};

export default function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.type === "user";
  const isError = message.type === "error";
  const isAssistant = message.type === "assistant";

  const displayedContent = useTypingEffect(
    message.content,
    isAssistant && !!message.isTyping
  );

  return (
    <div
      className={`flex ${
        isUser ? "justify-end" : "justify-start"
      } mb-6 px-2 w-full`}
    >
      <div
        className={`relative max-w-[90%] md:max-w-[80%] rounded-2xl px-5 py-4 overflow-hidden transition-all duration-300 ${
          isUser
            ? "bg-primary text-primary-foreground shadow-md shadow-primary/10"
            : isError
            ? "bg-destructive/10 border border-destructive/20 text-destructive"
            : "bg-card border border-border text-foreground shadow-sm"
        }`}
      >
        {!isUser && !isError && (
          <div className="absolute top-0 left-0 w-1 h-full bg-linear-to-b from-primary/20 to-transparent" />
        )}

        <div className="flex items-center gap-2 mb-3">
          <div
            className={`w-1.5 h-1.5 rounded-full ${
              isUser
                ? "bg-primary-foreground/40"
                : isError
                ? "bg-destructive"
                : "bg-primary"
            }`}
          />
          <span
            className={`text-[10px] font-bold uppercase tracking-widest ${
              isUser
                ? "text-primary-foreground/70"
                : isError
                ? "text-destructive"
                : "text-muted-foreground"
            }`}
          >
            {isUser ? "Operator" : isError ? "System Error" : "Intelligence"}
          </span>
          <span
            className={`text-[10px] font-medium ${
              isUser ? "text-primary-foreground/50" : "text-muted-foreground/60"
            }`}
          >
            {message.timestamp.toLocaleTimeString("en-US", {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </span>
        </div>

        <div className="text-[15px] leading-relaxed font-normal">
          {message.content && (
            <p
              className={
                isUser ? "text-primary-foreground" : "text-foreground/90"
              }
            >
              {displayedContent}
              {message.isTyping &&
                displayedContent.length < message.content.length && (
                  <span className="inline-block w-1.5 h-4 ml-1 bg-primary/40 animate-pulse align-middle" />
                )}
            </p>
          )}

          {message.data && message.data.length > 0 && (
            <div className="mt-4 space-y-3">
              {message.data.map((item, index) => {
                const name = (item.full_name ||
                  item.name ||
                  `Record ${index + 1}`) as string;
                return (
                  <div
                    key={index}
                    className="group relative bg-muted/30 border border-border rounded-xl p-3.5 hover:border-primary/30 transition-all duration-300 hover:shadow-sm"
                  >
                    <div className="flex items-center justify-between gap-3 mb-2">
                      <span className="font-semibold text-foreground text-[14px] truncate">
                        {String(name)}
                      </span>
                      {!!item.year && (
                        <span className="shrink-0 px-2 py-0.5 rounded-md bg-background border border-border text-muted-foreground text-[10px] font-bold">
                          {String(item.year)}
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5">
                      {!!item.company_at_event && (
                        <div className="flex items-center gap-2 overflow-hidden">
                          <span className="text-[10px] text-muted-foreground uppercase font-bold shrink-0">
                            Org
                          </span>
                          <span className="text-foreground/80 text-[12px] truncate font-medium">
                            {String(item.company_at_event)}
                          </span>
                        </div>
                      )}
                      {!!item.role_at_event && (
                        <div className="flex items-center gap-2 overflow-hidden">
                          <span className="text-[10px] text-muted-foreground uppercase font-bold shrink-0">
                            Role
                          </span>
                          <span className="text-foreground/80 text-[12px] truncate font-medium">
                            {String(item.role_at_event)}
                          </span>
                        </div>
                      )}
                      {!!item.current_company && (
                        <div className="flex items-center gap-2 overflow-hidden">
                          <span className="text-[10px] text-primary uppercase font-bold shrink-0">
                            Now
                          </span>
                          <span className="text-primary/90 text-[12px] truncate font-semibold">
                            {String(item.current_company)}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {message.count !== undefined && (
            <div className="mt-4 inline-flex items-center gap-4 px-5 py-3 bg-primary/5 border border-primary/10 rounded-2xl shadow-sm">
              <span className="text-4xl font-black text-primary tracking-tighter">
                {message.count}
              </span>
              <span className="text-[11px] font-bold uppercase tracking-wider text-primary/70 leading-tight">
                Matches
                <br />
                Identified
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export type { MessageData };
