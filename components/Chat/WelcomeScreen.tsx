"use client";

import React from "react";
import { Users, Zap, BarChart3, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface Suggestion {
  title: string;
  icon: "users" | "zap" | "barchart";
  prompt: string;
}

interface WelcomeScreenProps {
  onSuggestionClick: (suggestion: string) => void;
}

const suggestions: Suggestion[] = [
  {
    title: "Find attendees from previous years who missed the latest event",
    icon: "users",
    prompt: "Who attended in 2023 but not 2024?",
  },
  {
    title: "Identify founders and executives who joined the 2024 conference",
    icon: "zap",
    prompt: "Which founders attended Together 2024?",
  },
  {
    title: "Analyze attendee distribution by company for recent events",
    icon: "barchart",
    prompt: "Show how many people attended from each company in 2024",
  },
];

const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onSuggestionClick }) => {
  const getIcon = (iconName: string) => {
    switch (iconName) {
      case "users":
        return <Users size={20} strokeWidth={1.5} />;
      case "zap":
        return <Zap size={20} strokeWidth={1.5} />;
      case "barchart":
        return <BarChart3 size={20} strokeWidth={1.5} />;
      default:
        return null;
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 animate-in fade-in slide-in-from-bottom-4 duration-1000">
      <div className="text-center mb-12">
        <h1 className="text-3xl md:text-4xl font-black text-foreground mb-4 tracking-tight">
          How can I <span className="text-primary">help?</span>
        </h1>
        <p className="text-muted-foreground max-w-lg mx-auto text-[15px] font-medium leading-relaxed">
          Deep attendee insights and event analytics. Ask me about retention,
          company distributions, or specific attendee roles.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-4xl w-full">
        {suggestions.map((item, index) => (
          <button
            key={index}
            onClick={() => onSuggestionClick(item.prompt)}
            className={cn(
              "group flex flex-col justify-between h-auto md:h-44 p-5 rounded-2xl text-left transition-all duration-300",
              "bg-card border border-border shadow-sm",
              "hover:border-primary/40 hover:shadow-md hover:bg-muted/50 active:scale-[0.98]"
            )}
          >
            <span className="text-[14px] leading-relaxed font-semibold text-foreground/80 group-hover:text-foreground transition-colors">
              {item.title}
            </span>
            <div className="flex items-center justify-between mt-6">
              <div className="p-2.5 rounded-xl bg-primary/5 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-all duration-300">
                {getIcon(item.icon)}
              </div>
              <ArrowRight
                size={16}
                className="opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300 text-primary"
              />
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

export default WelcomeScreen;
