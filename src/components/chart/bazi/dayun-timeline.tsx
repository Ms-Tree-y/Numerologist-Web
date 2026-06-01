"use client";

import type { DaYun } from "@/types/bazi";
import { cn } from "@/lib/utils/cn";

interface DaYunTimelineProps {
  daYun: DaYun[];
}

export function DaYunTimeline({ daYun }: DaYunTimelineProps) {
  if (!daYun.length) return null;

  return (
    <div className="w-full">
      <h4 className="text-xs font-medium text-muted-foreground mb-3 tracking-widest text-center">
        大運排列
      </h4>
      <div className="relative">
        {/* 时间线 */}
        <div className="absolute top-1/2 left-0 right-0 h-px bg-border/60" />

        <div className="relative flex justify-between overflow-x-auto pb-2 gap-1">
          {daYun.map((yun, i) => {
            // 提取天干地支五行信息
            const [ganWuxing = "", zhiWuxing = ""] = yun.wuxing.split("");
            return (
              <div
                key={i}
                className={cn(
                  "relative flex flex-col items-center min-w-[72px] px-2 py-2 rounded-md",
                  "border border-border/40 bg-card/80 transition-all duration-300",
                  yun.isCurrent && "ring-2 ring-gold-500 bg-gold-50/60 scale-110 z-10"
                )}
              >
                {/* 年龄 */}
                <span className="text-[10px] text-muted-foreground font-mono">
                  {yun.ageRange}
                </span>

                {/* 干支 */}
                <span
                  className={cn(
                    "text-sm font-mono font-bold mt-0.5",
                    yun.isCurrent && "text-vermilion-700"
                  )}
                >
                  {yun.ganZhi.fullName}
                </span>

                {/* 五行 */}
                <span className="text-[10px] text-muted-foreground mt-0.5">
                  {ganWuxing}
                  <span className="mx-px">·</span>
                  {zhiWuxing}
                </span>

                {/* 当前标记 */}
                {yun.isCurrent && (
                  <span className="absolute -top-2 -right-1 text-[10px] bg-gold-500 text-white px-1.5 py-px rounded-full">
                    当前
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
