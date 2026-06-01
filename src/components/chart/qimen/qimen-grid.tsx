"use client";

import type { QimenChart, PalaceNumber, QimenPalace } from "@/types/qimen";
import { PALACE_INFO, GRID_ORDER } from "@/types/qimen";
import { cn } from "@/lib/utils/cn";

interface QimenGridProps {
  data: QimenChart;
  size?: number;
  selectedPalace?: PalaceNumber;
  onSelectPalace?: (num: PalaceNumber) => void;
}

// 九宫格布局 (洛书)
// GRID_ORDER = [4, 9, 2, 3, 5, 7, 8, 1, 6]
// 显示:
//   4  9  2
//   3  5  7
//   8  1  6

const ELEMENT_COLORS: Record<string, string> = {
  水: "#2c5282",
  火: "#c5302f",
  木: "#4a7c59",
  金: "#9ca3af",
  土: "#c49a2c",
};

const ELEMENT_BG: Record<string, string> = {
  水: "rgba(44, 82, 130, 0.06)",
  火: "rgba(197, 48, 47, 0.06)",
  木: "rgba(74, 124, 89, 0.06)",
  金: "rgba(156, 163, 175, 0.06)",
  土: "rgba(196, 154, 44, 0.08)",
};

export function QimenGrid({ data, size = 480, selectedPalace, onSelectPalace }: QimenGridProps) {
  const cellSize = size / 3;

  return (
    <div className="flex flex-col items-center gap-3">
      {/* 标题信息 */}
      <div className="flex items-center gap-4 text-xs text-muted-foreground">
        <span className="font-bold text-vermilion-700">
          {data.dunType} {data.juNumber}局
        </span>
        <span>旬首: {data.xunShou}</span>
        <span>值符: {data.zhiFu}</span>
        <span>值使: {data.zhiShi}</span>
      </div>

      {/* 四柱 */}
      <div className="flex gap-3 text-xs font-mono text-muted-foreground">
        <span>年{data.yearGanZhi}</span>
        <span>月{data.monthGanZhi}</span>
        <span>日{data.dayGanZhi}</span>
        <span>时{data.hourGanZhi}</span>
      </div>

      {/* 九宫格 */}
      <svg
        width={size}
        height={size + 30}
        viewBox={`0 0 ${size} ${size + 30}`}
        className="drop-shadow-md"
      >
        {/* 背景 */}
        <rect width={size} height={size} rx={6} fill="hsl(var(--card))" />

        {GRID_ORDER.map((num, gridIndex) => {
          const palace = data.palaces[num as PalaceNumber];
          if (!palace) return null;

          const row = Math.floor(gridIndex / 3);
          const col = gridIndex % 3;
          const x = col * cellSize;
          const y = row * cellSize;
          const pad = 4;
          const isSelected = selectedPalace === num;
          const isZhongGong = num === 5;

          return (
            <g
              key={num}
              onClick={() => onSelectPalace?.(num as PalaceNumber)}
              className="cursor-pointer group"
            >
              {/* 宫位背景 */}
              <rect
                x={x + pad}
                y={y + pad}
                width={cellSize - pad * 2}
                height={cellSize - pad * 2}
                rx={3}
                fill={
                  isSelected
                    ? "rgba(214, 62, 26, 0.08)"
                    : ELEMENT_BG[palace.element] ?? "transparent"
                }
                stroke={
                  isSelected
                    ? "rgb(214, 62, 26)"
                    : ELEMENT_COLORS[palace.element] ?? "hsl(var(--border))"
                }
                strokeWidth={isSelected ? 2 : 1}
                className="transition-all duration-200 group-hover:stroke-vermilion-400"
              />

              {/* 宫号 (左上角) */}
              <text
                x={x + pad + 8}
                y={y + pad + 16}
                fontSize={10}
                fontWeight={700}
                fill={ELEMENT_COLORS[palace.element] ?? "#666"}
              >
                {num}
              </text>

              {/* 宫名 (右上角) */}
              <text
                x={x + cellSize - pad - 8}
                y={y + pad + 16}
                textAnchor="end"
                fontSize={9}
                fill="hsl(var(--muted-foreground))"
              >
                {palace.name}
              </text>

              {/* 天盘干 (中央大字) */}
              <text
                x={x + cellSize / 2}
                y={y + cellSize / 2 - 4}
                textAnchor="middle"
                fontSize={20}
                fontWeight={700}
                fill="hsl(var(--foreground))"
                fontFamily="monospace"
              >
                {palace.tianPanGan}
              </text>

              {/* 地盘干 (小字) */}
              <text
                x={x + cellSize / 2 + 16}
                y={y + cellSize / 2 - 2}
                textAnchor="middle"
                fontSize={10}
                fill="hsl(var(--muted-foreground))"
                fontFamily="monospace"
              >
                {palace.diPanGan}
              </text>

              {/* 星 (上方) */}
              <text
                x={x + cellSize / 2}
                y={y + pad + 32}
                textAnchor="middle"
                fontSize={11}
                fontWeight={600}
                fill="hsl(var(--foreground))"
              >
                {palace.star}
              </text>

              {/* 门 (下方) */}
              <text
                x={x + cellSize / 2}
                y={y + cellSize - pad - 18}
                textAnchor="middle"
                fontSize={11}
                fontWeight={600}
                fill="hsl(var(--foreground))"
              >
                {palace.door}
              </text>

              {/* 神 (底部左侧) */}
              <text
                x={x + pad + 12}
                y={y + cellSize - pad - 6}
                fontSize={9}
                fill="hsl(var(--muted-foreground))"
              >
                {palace.god}
              </text>

              {/* 特殊标记 */}
              {palace.kongWang && (
                <circle cx={x + pad + 18} cy={y + pad + 18} r={8} fill="none" stroke="#ef4444" strokeWidth={1} />
              )}
              {palace.maXing && (
                <text x={x + cellSize - pad - 10} y={y + cellSize - pad - 6} fontSize={9} fill="#3b82f6">
                  马
                </text>
              )}
              {isZhongGong && (
                <text
                  x={x + cellSize / 2}
                  y={y + cellSize - 6}
                  textAnchor="middle"
                  fontSize={9}
                  fill="hsl(var(--muted-foreground))"
                >
                  寄坤宫
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {/* 格局列表 */}
      {data.geJu.length > 0 && (
        <div className="flex flex-wrap gap-2 text-xs">
          {data.geJu.map((g, i) => (
            <span
              key={i}
              className={cn(
                "px-2 py-0.5 rounded-full border",
                g.isAuspicious
                  ? "border-green-300 bg-green-50 text-green-700"
                  : "border-red-200 bg-red-50 text-red-600"
              )}
              title={g.description}
            >
              {g.name}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
