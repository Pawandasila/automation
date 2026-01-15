"use client";

import React, { useState, useRef, KeyboardEvent } from "react";
import { ArrowUp } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ChatInputProps {
  onSubmit: (question: string) => void;
  isLoading: boolean;
  placeholder?: string;
}

export default function ChatInput({
  onSubmit,
  isLoading,
  placeholder,
}: ChatInputProps) {
  const [text, setText] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSend = () => {
    if (text.trim() && !isLoading) {
      onSubmit(text.trim());
      setText("");
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="mx-auto w-full group">
      <div
        className={cn(
          "relative rounded-2xl border bg-card shadow-sm transition-all duration-300",
          "focus-within:shadow-md focus-within:border-primary/50 focus-within:ring-2 focus-within:ring-primary/10",
          "hover:border-border/80 border-border"
        )}
      >
        <Textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder || "Ask anything about event attendance..."}
          aria-label="Chat message input"
          className="min-h-[56px] max-h-[200px] w-full resize-none border-none bg-transparent px-4 py-4 pr-14 text-[15px] rounded-2xl text-foreground placeholder-muted-foreground shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 no-scrollbar"
          disabled={isLoading}
        />

        <div className="absolute right-3 bottom-3">
          <Button
            size="icon"
            onClick={handleSend}
            disabled={isLoading || !text.trim()}
            aria-label="Send message"
            className={cn(
              "rounded-xl h-10 w-10 transition-all duration-200",
              text.trim() && !isLoading
                ? "bg-primary text-primary-foreground hover:opacity-90 shadow-md shadow-primary/20 hover:scale-105 active:scale-95"
                : "bg-muted text-muted-foreground cursor-not-allowed"
            )}
          >
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-current border-t-transparent animate-spin rounded-full" />
            ) : (
              <ArrowUp size={18} />
            )}
          </Button>
        </div>
      </div>

      <p className="mt-3 text-center text-[10px] text-muted-foreground tracking-wide">
        Press{" "}
        <kbd className="px-1.5 py-0.5 rounded bg-muted text-muted-foreground border border-border font-mono text-[9px]">
          Enter
        </kbd>{" "}
        to send ·{" "}
        <kbd className="px-1.5 py-0.5 rounded bg-muted text-muted-foreground border border-border font-mono text-[9px]">
          Shift + Enter
        </kbd>{" "}
        for new line
      </p>
    </div>
  );
}
