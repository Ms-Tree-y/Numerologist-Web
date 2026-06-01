"use client";

import type { QuickQuestion } from "@/types/chat";
import { cn } from "@/lib/utils/cn";

interface QuickQuestionsProps {
  questions: QuickQuestion[];
  onSelect: (question: QuickQuestion) => void;
  disabled?: boolean;
}

const categoryIcons: Record<string, string> = {
  事业: "📈",
  财运: "💰",
  感情: "💕",
  健康: "🏥",
  流年: "📅",
};

export function QuickQuestions({ questions, onSelect, disabled = false }: QuickQuestionsProps) {
  if (!questions.length) return null;

  return (
    <div className="px-4 py-3 border-t border-border/40 bg-card/30">
      <p className="text-[10px] text-muted-foreground/60 mb-2 tracking-wider">
        可追问的问题
      </p>
      <div className="flex flex-wrap gap-2">
        {questions.map((q) => (
          <button
            key={q.id}
            onClick={() => onSelect(q)}
            disabled={disabled}
            className={cn(
              "inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs",
              "border border-border/60 bg-card hover:bg-vermilion-50 hover:border-vermilion-300",
              "transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            )}
          >
            <span>{categoryIcons[q.category] ?? "💬"}</span>
            <span>{q.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
