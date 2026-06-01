"use client";

import { cn } from "@/lib/utils/cn";
import type { Pillar } from "@/types/bazi";

interface PillarColumnProps {
  pillar: Pillar;
  label: "年柱" | "月柱" | "日柱" | "時柱";
  highlighted?: boolean;
}

const wuXingColorMap: Record<string, string> = {
  木: "wood",
  火: "fire",
  土: "earth",
  金: "metal",
  水: "water",
};

const shiShenCategoryMap: Record<string, string> = {
  比肩: "bijie", 劫財: "bijie",
  食神: "shishang", 傷官: "shishang",
  偏財: "caixing", 正財: "caixing",
  七殺: "guansha", 正官: "guansha",
  偏印: "yinxing", 正印: "yinxing",
};

function getShiShenCategory(shiShen: string): string {
  if (shiShen === "日主") return "";
  return shiShenCategoryMap[shiShen] ?? "";
}

export function PillarColumn({ pillar, label, highlighted = false }: PillarColumnProps) {
  const isDay = label === "日柱";
  const ganColor = wuXingColorMap[pillar.gan.wuxing] ?? "metal";
  const zhiColor = wuXingColorMap[pillar.zhi.wuxing] ?? "metal";

  return (
    <div
      className={cn(
        "relative flex flex-col items-center p-4 rounded-lg transition-all duration-300",
        "card-chinese min-w-[100px]",
        highlighted && "ring-2 ring-vermilion-500/50 shadow-lg scale-105",
        isDay && "bg-gradient-to-b from-vermilion-50/40 to-transparent"
      )}
    >
      {/* 柱名 */}
      <span
        className={cn(
          "text-xs font-medium tracking-widest text-muted-foreground mb-2",
          isDay && "text-vermilion-600 font-bold"
        )}
      >
        {label}
      </span>

      {/* 天干 */}
      <span
        className={cn(
          "ganzhi-tag text-2xl w-12 h-12",
          `ganzhi-tag.${ganColor}`
        )}
      >
        {pillar.gan.name}
      </span>

      {/* 地支 */}
      <span
        className={cn(
          "ganzhi-tag text-xl w-12 h-12 mt-1",
          `ganzhi-tag.${zhiColor}`
        )}
      >
        {pillar.zhi.name}
      </span>

      {/* 十神 */}
      <span
        className={cn(
          "shishen-badge mt-2",
          getShiShenCategory(pillar.shiShen),
          pillar.shiShen === "日主" && "bg-vermilion-100 text-vermilion-700 font-bold"
        )}
      >
        {pillar.shiShen}
      </span>

      {/* 藏干 */}
      <span className="text-[10px] text-muted-foreground mt-1.5 font-mono tracking-wide">
        {pillar.cangGan.join(" · ")}
      </span>

      {/* 生肖 (仅年柱) */}
      {label === "年柱" && (
        <span className="text-[10px] text-gold-600 mt-1">
          🐾 {pillar.zhi.shengxiao}
        </span>
      )}
    </div>
  );
}
