"use client";

import { useMemo } from "react";
import type { ZiweiChart, PalaceName, Palace, Star } from "@/types/ziwei";
import { PALACE_ORDER } from "@/types/ziwei";
import { cn } from "@/lib/utils/cn";

interface ZiweiChartProps {
  data: ZiweiChart;
  /** 正方形边长 */
  size?: number;
  /** 选中的宫位 */
  selectedPalace?: PalaceName;
  onSelectPalace?: (name: PalaceName) => void;
}

// 十二地支在方形盘上的固定位置 (4×4 网格, 四角留空)
//       巳  午  未  申
//       辰          酉
//       卯          戌
//       寅  丑  子  亥
const POSITIONS: Record<PalaceName, { row: number; col: number }> = {
  命宮: { row: 1, col: 3 },   // 默认位置 (会根据实际命宫动态调整)
  兄弟宮: { row: 1, col: 2 },
  夫妻宮: { row: 1, col: 1 },
  子女宮: { row: 1, col: 0 },
  財帛宮: { row: 2, col: 0 },
  疾厄宮: { row: 3, col: 0 },
  遷移宮: { row: 3, col: 1 },
  交友宮: { row: 3, col: 2 },
  官祿宮: { row: 3, col: 3 },
  田宅宮: { row: 2, col: 3 },
  福德宮: { row: 1, col: 1 }, // 需要动态调整
  父母宮: { row: 1, col: 0 },
};

// 固定网格位置 (从上到下, 从右到左的逆时针布局)
// 0,0=巳  0,1=午  0,2=未  0,3=申
// 1,0=辰                  1,3=酉
// 2,0=卯                  2,3=戌
// 3,0=寅  3,1=丑  3,2=子  3,3=亥

const GRID_MAP: [number, number, string][] = [
  [0, 0, "巳"], [0, 1, "午"], [0, 2, "未"], [0, 3, "申"],
  [1, 0, "辰"],                                     [1, 3, "酉"],
  [2, 0, "卯"],                                     [2, 3, "戌"],
  [3, 0, "寅"], [3, 1, "丑"], [3, 2, "子"], [3, 3, "亥"],
];

// 七星亮度颜色映射
const miaoXianColors: Record<string, string> = {
  庙: "text-red-600 font-bold",
  旺: "text-orange-500 font-semibold",
  得: "text-yellow-600",
  利: "text-green-600",
  平: "text-muted-foreground",
  不: "text-blue-500",
  陷: "text-gray-400",
};

function StarDot({ star }: { star: Star }) {
  return (
    <span
      className={cn(
        "inline-block text-[10px] leading-tight px-0.5",
        miaoXianColors[star.miaoXian] ?? "text-muted-foreground"
      )}
      title={`${star.name} · ${star.level} · ${star.miaoXian} · ${star.wuxing}`}
    >
      {star.siHua && (
        <span className="text-[8px] mr-0.5">
          {star.siHua === "化祿" && "🔴"}
          {star.siHua === "化權" && "🔵"}
          {star.siHua === "化科" && "🟢"}
          {star.siHua === "化忌" && "⚫"}
        </span>
      )}
      {star.name}
    </span>
  );
}

export function ZiweiChartSVG({ data, size = 520, selectedPalace, onSelectPalace }: ZiweiChartProps) {
  const cellW = size / 4;
  const cellH = size / 4;
  const pad = 6;

  // 建立地支位置 → 宫位映射
  const diZhiToPalace = useMemo(() => {
    const map: Record<string, Palace> = {} as Record<string, Palace>;
    for (const name of PALACE_ORDER) {
      const p = data.palaces[name];
      map[p.diZhi.name] = p;
    }
    return map;
  }, [data]);

  return (
    <div className="flex flex-col items-center gap-2">
      <h4 className="text-xs font-medium text-muted-foreground tracking-widest">
        紫微斗数 · 十二宫
      </h4>

      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="drop-shadow-md"
      >
        {/* 背景: 米色宣纸 */}
        <rect width={size} height={size} rx={8} fill="hsl(var(--card))" />

        {/* 中心: 太极图占位 */}
        <rect
          x={cellW}
          y={cellH}
          width={cellW * 2}
          height={cellH * 2}
          fill="hsl(var(--muted))"
          stroke="hsl(var(--border))"
          strokeWidth={1}
          rx={4}
        />
        <text
          x={size / 2}
          y={size / 2 - 8}
          textAnchor="middle"
          fontSize={14}
          fill="hsl(var(--muted-foreground))"
          fontWeight={600}
        >
          {data.wuXingJu}
        </text>
        <text
          x={size / 2}
          y={size / 2 + 12}
          textAnchor="middle"
          fontSize={11}
          fill="hsl(var(--muted-foreground))"
        >
          命{data.mingGong} · 身{data.shenGong}
        </text>

        {/* 十二宫格 */}
        {GRID_MAP.map(([row, col, diZhi]) => {
          const palace = diZhiToPalace[diZhi];
          if (!palace) return null;

          const x = col * cellW;
          const y = row * cellH;
          const isSelected = selectedPalace === palace.name;
          const isMing = palace.isMingGong;
          const isShen = palace.isShenGong;

          return (
            <g
              key={diZhi}
              onClick={() => onSelectPalace?.(palace.name)}
              className="cursor-pointer group"
            >
              {/* 宫位背景 */}
              <rect
                x={x + pad}
                y={y + pad}
                width={cellW - pad * 2}
                height={cellH - pad * 2}
                rx={4}
                fill={
                  isSelected
                    ? "rgba(214, 62, 26, 0.08)"
                    : isMing
                    ? "rgba(201, 154, 42, 0.06)"
                    : "transparent"
                }
                stroke={
                  isSelected
                    ? "rgb(214, 62, 26)"
                    : isMing
                    ? "rgb(201, 154, 42)"
                    : "hsl(var(--border))"
                }
                strokeWidth={isSelected || isMing ? 1.5 : 0.5}
                className="transition-all duration-200 group-hover:stroke-vermilion-400"
              />

              {/* 宫名 */}
              <text
                x={x + cellW / 2}
                y={y + 16}
                textAnchor="middle"
                fontSize={11}
                fontWeight={isMing ? 700 : 500}
                fill={
                  isMing ? "rgb(214, 62, 26)" : "hsl(var(--foreground))"
                }
              >
                {palace.name}
                {isMing && "◎"}
                {isShen && "○"}
              </text>

              {/* 宫干支 */}
              <text
                x={x + cellW / 2}
                y={y + 30}
                textAnchor="middle"
                fontSize={10}
                fill="hsl(var(--muted-foreground))"
                fontFamily="monospace"
              >
                {palace.ganZhi.fullName}
              </text>

              {/* 星曜列表 */}
              <foreignObject
                x={x + pad + 4}
                y={y + 36}
                width={cellW - pad * 2 - 8}
                height={cellH - pad - 40}
              >
                <div className="flex flex-col text-xs leading-tight overflow-hidden h-full">
                  {palace.stars.slice(0, 6).map((s, i) => (
                    <StarDot key={i} star={s} />
                  ))}
                  {palace.stars.length > 6 && (
                    <span className="text-[10px] text-muted-foreground">
                      +{palace.stars.length - 6} ...
                    </span>
                  )}
                </div>
              </foreignObject>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
