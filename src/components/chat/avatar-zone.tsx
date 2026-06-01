"use client";

import Image from "next/image";
import { cn } from "@/lib/utils/cn";

interface AvatarZoneProps {
  /** 大师状态 */
  status?: "idle" | "thinking" | "speaking";
  /** 引用文字 */
  quote?: string;
}

export function AvatarZone({ status = "idle", quote }: AvatarZoneProps) {
  return (
    <div className="relative flex flex-col items-center py-6 px-4">
      {/* 背景装饰 — 窗棂光影 */}
      <div className="absolute inset-0 bg-gradient-to-b from-ink-50/80 via-transparent to-transparent rounded-t-xl" />

      {/* 大师头像区 */}
      <div className="relative w-24 h-24 md:w-28 md:h-28">
        {/* 外圈 — 中式窗棂边框 */}
        <div
          className={cn(
            "absolute -inset-3 rounded-full border-2 border-gold-300/50",
            "transition-all duration-700",
            status === "thinking" && "animate-palace-glow border-gold-500"
          )}
        />

        {/* 头像圆形容器 */}
        <div className="relative w-full h-full rounded-full overflow-hidden border-2 border-gold-400/40 shadow-lg">
          {/* 占位图 — 用户替换 */}
          <div className="w-full h-full bg-gradient-to-b from-ink-100 to-ink-200 flex items-center justify-center">
            <span className="text-4xl select-none">🎋</span>
          </div>

          {/* 实际图片(预留) */}
          <Image
            src="/assets/master_avatar.png"
            alt="玄机先生"
            fill
            className="object-cover"
            priority
            onError={(e) => {
              // 图片加载失败时隐藏, 显示占位符
              (e.target as HTMLImageElement).style.display = "none";
            }}
          />
        </div>

        {/* 状态指示器 */}
        <div
          className={cn(
            "absolute -bottom-1 right-0 w-5 h-5 rounded-full border-2 border-card transition-colors duration-500",
            status === "idle" && "bg-green-400",
            status === "thinking" && "bg-gold-500 animate-candle-flicker",
            status === "speaking" && "bg-blue-400"
          )}
        />
      </div>

      {/* 大师名号 */}
      <div className="mt-5 text-center">
        <h2 className="heading-chinese text-2xl md:text-3xl text-ink-900">
          玄机先生
        </h2>
        <p className="text-xs text-muted-foreground mt-1 tracking-wider">
          {status === "thinking" && "正在推演天机..."}
          {status === "speaking" && "与君细说命理"}
          {status === "idle" && "书院讲学 · 命理咨询"}
        </p>
      </div>

      {/* 引用文字 */}
      {quote && (
        <p className="mt-4 text-sm text-muted-foreground/80 italic text-center max-w-xs leading-relaxed animate-float-up">
          「{quote}」
        </p>
      )}

      {/* 分隔装饰 */}
      <div className="w-16 h-px bg-gradient-to-r from-transparent via-gold-400/40 to-transparent mt-4" />
    </div>
  );
}
