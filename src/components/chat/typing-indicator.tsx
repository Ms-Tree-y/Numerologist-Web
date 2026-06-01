"use client";

export function TypingIndicator() {
  return (
    <div className="flex gap-3 mb-4 animate-float-up">
      {/* 大师头像 */}
      <div className="w-9 h-9 rounded-full flex-shrink-0 flex items-center justify-center text-sm bg-ink-100 text-ink-700">
        🎋
      </div>

      {/* 推演动画 */}
      <div className="card-chinese rounded-2xl rounded-tl-sm px-4 py-3">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <span>大师正在推演天机</span>
          <span className="flex gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-gold-400 animate-bounce [animation-delay:0ms]" />
            <span className="w-1.5 h-1.5 rounded-full bg-gold-400 animate-bounce [animation-delay:150ms]" />
            <span className="w-1.5 h-1.5 rounded-full bg-gold-400 animate-bounce [animation-delay:300ms]" />
          </span>
        </div>
      </div>
    </div>
  );
}
