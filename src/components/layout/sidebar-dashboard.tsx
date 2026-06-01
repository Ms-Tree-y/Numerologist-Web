"use client";

import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import type { ChartType } from "@/types/chart";

interface SidebarDashboardProps {
  /** 排盘组件 */
  baziContent?: ReactNode;
  ziweiContent?: ReactNode;
  qimenContent?: ReactNode;
  /** 出生表单 */
  birthForm?: ReactNode;
  /** 是否有排盘数据 */
  hasChart?: boolean;
}

const TABS: { key: ChartType; label: string; icon: string }[] = [
  { key: "bazi", label: "八字", icon: "🎋" },
  { key: "ziwei", label: "紫微", icon: "⭐" },
  { key: "qimen", label: "奇门", icon: "🚪" },
];

export function SidebarDashboard({
  baziContent,
  ziweiContent,
  qimenContent,
  birthForm,
  hasChart = false,
}: SidebarDashboardProps) {
  const [activeTab, setActiveTab] = useState<ChartType>("bazi");

  const contentMap: Record<ChartType, ReactNode> = {
    bazi: baziContent,
    ziwei: ziweiContent,
    qimen: qimenContent,
  };

  return (
    <aside className="h-full flex flex-col border-r border-border/40 bg-card/30">
      {/* 标题栏 */}
      <div className="flex-shrink-0 px-4 py-3 border-b border-border/30 bg-gradient-to-r from-vermilion-50/50 to-transparent">
        <h1 className="heading-chinese text-xl text-vermilion-700">🏮 玄机阁</h1>
        <p className="text-[10px] text-muted-foreground tracking-wider">命理排盘 · 可视化</p>
      </div>

      {/* 排盘标签切换 */}
      {hasChart && (
        <div className="flex-shrink-0 flex border-b border-border/30">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={cn(
                "flex-1 py-2.5 text-xs font-medium transition-all duration-200",
                "border-b-2 -mb-px",
                activeTab === tab.key
                  ? "border-vermilion-500 text-vermilion-700 bg-vermilion-50/50"
                  : "border-transparent text-muted-foreground hover:text-foreground hover:bg-muted/30"
              )}
            >
              <span className="mr-1">{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>
      )}

      {/* 内容区 */}
      <div className="flex-1 overflow-y-auto">
        {!hasChart ? (
          <div className="p-4">{birthForm}</div>
        ) : (
          <div className="p-2">{contentMap[activeTab]}</div>
        )}
      </div>

      {/* 底部信息 */}
      <div className="flex-shrink-0 px-3 py-2 border-t border-border/30 text-[10px] text-muted-foreground/50 text-center">
        八字以节气定月柱 · 紫微以农历安星 · 仅供参考
      </div>
    </aside>
  );
}
