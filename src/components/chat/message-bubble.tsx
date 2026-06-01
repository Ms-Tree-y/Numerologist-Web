"use client";

import type { Message, ChartRef } from "@/types/chat";
import { cn } from "@/lib/utils/cn";

interface MessageBubbleProps {
  message: Message;
}

function ChartRefBadge({ ref: chartRef }: { ref: ChartRef }) {
  return (
    <span className="inline-flex items-center px-1.5 py-0.5 text-[10px] rounded bg-gold-100 text-gold-800 border border-gold-200 font-mono cursor-help">
      📍{chartRef.element}
    </span>
  );
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === "user";
  const isAssistant = message.role === "assistant";

  return (
    <div
      className={cn(
        "flex gap-3 mb-4 animate-float-up",
        isUser && "flex-row-reverse"
      )}
    >
      {/* 头像 */}
      <div
        className={cn(
          "w-9 h-9 rounded-full flex-shrink-0 flex items-center justify-center text-sm",
          isUser && "bg-vermilion-100 text-vermilion-700",
          isAssistant && "bg-ink-100 text-ink-700"
        )}
      >
        {isUser ? "你" : "🎋"}
      </div>

      {/* 气泡 */}
      <div
        className={cn(
          "max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed",
          isUser && "bg-vermilion-500 text-white rounded-tr-sm",
          isAssistant && "card-chinese rounded-tl-sm"
        )}
      >
        {/* 文本 (简单渲染, 实际可扩展为 Markdown) */}
        <p className="whitespace-pre-wrap">{message.content}</p>

        {/* 命盘引用 */}
        {message.chartRefs && message.chartRefs.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {message.chartRefs.map((ref, i) => (
              <ChartRefBadge key={i} ref={ref} />
            ))}
          </div>
        )}

        {/* 时间戳 */}
        <span
          className={cn(
            "block text-[10px] mt-1.5",
            isUser ? "text-vermilion-200" : "text-muted-foreground/60"
          )}
        >
          {new Date(message.createdAt).toLocaleTimeString("zh-CN", {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </span>
      </div>
    </div>
  );
}
