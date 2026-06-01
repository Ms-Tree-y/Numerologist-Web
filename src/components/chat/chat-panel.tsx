"use client";

import { useEffect, useRef } from "react";
import type { Message, QuickQuestion } from "@/types/chat";
import { AvatarZone } from "./avatar-zone";
import { MessageBubble } from "./message-bubble";
import { TypingIndicator } from "./typing-indicator";
import { MessageInput } from "./message-input";
import { QuickQuestions } from "./quick-questions";

interface ChatPanelProps {
  messages: Message[];
  isStreaming: boolean;
  onSend: (message: string) => void;
  quickQuestions?: QuickQuestion[];
  onSelectQuick?: (q: QuickQuestion) => void;
}

export function ChatPanel({
  messages,
  isStreaming,
  onSend,
  quickQuestions = [],
  onSelectQuick,
}: ChatPanelProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  // 自动滚动到底部
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isStreaming]);

  return (
    <div className="flex flex-col h-full">
      {/* 大师形象区 */}
      <AvatarZone
        status={isStreaming ? "speaking" : messages.length > 0 ? "idle" : "idle"}
        quote={
          messages.length === 0
            ? "命由天定，运由己造。请让我为你揭开命盘之谜。"
            : undefined
        }
      />

      {/* 消息列表 */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-4 py-2 space-y-1 scroll-smooth"
      >
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground">
            <span className="text-5xl mb-4 opacity-30">🏮</span>
            <p className="text-sm leading-relaxed max-w-xs">
              请在左侧输入出生信息
              <br />
              排出命盘后即可开始咨询
            </p>
          </div>
        )}

        {messages.map((msg) => (
          <MessageBubble key={msg.id} message={msg} />
        ))}

        {isStreaming && <TypingIndicator />}
      </div>

      {/* 快捷问题 */}
      {!isStreaming && messages.length > 0 && quickQuestions.length > 0 && (
        <QuickQuestions
          questions={quickQuestions}
          onSelect={onSelectQuick ?? (() => {})}
          disabled={isStreaming}
        />
      )}

      {/* 输入框 */}
      <MessageInput
        onSend={onSend}
        disabled={isStreaming}
        placeholder={
          messages.length === 0
            ? "请输入出生信息，或直接描述你想了解的问题..."
            : "请大师指点迷津..."
        }
      />
    </div>
  );
}
