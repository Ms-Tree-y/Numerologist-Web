"use client";

import type { BaziChart } from "@/types/bazi";
import { PillarColumn } from "./pillar-column";
import { WuXingRadar } from "./wuxing-radar";
import { DaYunTimeline } from "./dayun-timeline";

interface BaziCardProps {
  data: BaziChart;
}

export function BaziCard({ data }: BaziCardProps) {
  const { fourPillars, wuXingCount, rizhuAnalysis, yongShen, daYun, basicInfo, combinations } = data;

  return (
    <div className="animate-ink-spread space-y-6 p-2">
      {/* 基本信息条 */}
      <div className="flex items-center justify-between text-xs text-muted-foreground px-2">
        <span>📅 {basicInfo.lunarDate}</span>
        <span>🐾 生肖{basicInfo.shengxiao}</span>
        <span>👤 {basicInfo.gender}</span>
      </div>

      {/* 四柱八字 — 核心展示 */}
      <div className="flex justify-center gap-3 md:gap-4">
        <PillarColumn pillar={fourPillars.year} label="年柱" />
        <PillarColumn pillar={fourPillars.month} label="月柱" />
        <PillarColumn pillar={fourPillars.day} label="日柱" highlighted />
        <PillarColumn pillar={fourPillars.hour} label="時柱" />
      </div>

      {/* 五行雷达 + 日主分析 */}
      <div className="grid grid-cols-2 gap-4">
        <WuXingRadar wuXingCount={wuXingCount} size={160} />

        <div className="space-y-2 text-sm">
          <div className="card-chinese p-3 space-y-1.5">
            <div className="flex justify-between">
              <span className="text-muted-foreground">日主</span>
              <span className="font-bold text-vermilion-700">{rizhuAnalysis.rizhu}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">月令</span>
              <span>{rizhuAnalysis.yueling}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">强弱</span>
              <span
                className={`font-bold ${
                  rizhuAnalysis.overall === "身強"
                    ? "text-green-600"
                    : rizhuAnalysis.overall === "身弱"
                    ? "text-red-600"
                    : "text-yellow-600"
                }`}
              >
                {rizhuAnalysis.overall}
              </span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">通根</span>
              <span>{rizhuAnalysis.rootCount} · 比劫印 {rizhuAnalysis.helpCount}</span>
            </div>
          </div>

          {/* 用神喜忌 */}
          <div className="card-chinese p-3 space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-green-700 font-medium">喜用神</span>
              <span>{yongShen.xiYong.join(" · ")}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-red-600 font-medium">忌神</span>
              <span>{yongShen.jiShen.join(" · ")}</span>
            </div>
          </div>
        </div>
      </div>

      {/* 刑冲合害 */}
      {combinations && (
        <div className="card-chinese p-3">
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
            {combinations.六合.length > 0 && (
              <span className="text-green-700">🟢 六合：{combinations.六合.join("、")}</span>
            )}
            {combinations.六冲.length > 0 && (
              <span className="text-red-600">🔴 六冲：{combinations.六冲.join("、")}</span>
            )}
            {combinations.三合.length > 0 && (
              <span className="text-blue-600">🔵 三合：{combinations.三合.join("、")}</span>
            )}
            {combinations.三刑.length > 0 && (
              <span className="text-orange-600">⚠️ 三刑：{combinations.三刑.join("、")}</span>
            )}
          </div>
        </div>
      )}

      {/* 大运时间线 */}
      <DaYunTimeline daYun={daYun} />
    </div>
  );
}
