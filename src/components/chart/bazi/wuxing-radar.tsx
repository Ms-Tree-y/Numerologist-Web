"use client";

import type { WuXingCount } from "@/types/bazi";

interface WuXingRadarProps {
  wuXingCount: WuXingCount;
  size?: number;
}

const WU_XING_ORDER = ["金", "水", "木", "火", "土"] as const;

const WU_XING_COLORS: Record<string, string> = {
  金: "var(--wuxing-metal)",
  水: "var(--wuxing-water)",
  木: "var(--wuxing-wood)",
  火: "var(--wuxing-fire)",
  土: "var(--wuxing-earth)",
};

const WU_XING_LABEL_COLORS: Record<string, string> = {
  金: "#9ca3af",
  水: "#3b82f6",
  木: "#22c55e",
  火: "#ef4444",
  土: "#eab308",
};

export function WuXingRadar({ wuXingCount, size = 180 }: WuXingRadarProps) {
  const cx = size / 2;
  const cy = size / 2;
  const r = size * 0.35;
  const levels = 4;

  // 找出最大值用于归一化
  const maxVal = Math.max(...WU_XING_ORDER.map((w) => wuXingCount[w]), 1);

  // 五边形顶点
  const points = WU_XING_ORDER.map((_, i) => {
    const angle = (Math.PI * 2 * i) / 5 - Math.PI / 2; // 从顶部开始
    return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) };
  });

  // 数据多边形
  const dataPoints = WU_XING_ORDER.map((w, i) => {
    const angle = (Math.PI * 2 * i) / 5 - Math.PI / 2;
    const val = wuXingCount[w] / maxVal;
    return {
      x: cx + r * val * Math.cos(angle),
      y: cy + r * val * Math.sin(angle),
    };
  });

  const dataPath = dataPoints.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ") + " Z";

  return (
    <div className="flex flex-col items-center">
      <h4 className="text-xs font-medium text-muted-foreground mb-2 tracking-widest">
        五行分布
      </h4>
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="drop-shadow-sm"
        aria-label="五行雷达图"
      >
        {/* 背景网格 */}
        {Array.from({ length: levels }, (_, level) => {
          const scale = (level + 1) / levels;
          const gridPoints = points.map(
            (p) => `${cx + (p.x - cx) * scale},${cy + (p.y - cy) * scale}`
          );
          return (
            <polygon
              key={level}
              points={gridPoints.join(" ")}
              fill="none"
              stroke="hsl(var(--border))"
              strokeWidth={0.5}
              opacity={0.5}
            />
          );
        })}

        {/* 轴线 */}
        {points.map((p, i) => (
          <line
            key={i}
            x1={cx}
            y1={cy}
            x2={p.x}
            y2={p.y}
            stroke="hsl(var(--border))"
            strokeWidth={0.5}
            opacity={0.4}
          />
        ))}

        {/* 数据填充 */}
        <polygon
          points={dataPath}
          fill="rgba(201, 154, 42, 0.15)"
          stroke="rgb(201, 154, 42)"
          strokeWidth={1.5}
          className="transition-all duration-500"
        />

        {/* 数据点 */}
        {dataPoints.map((p, i) => (
          <circle
            key={i}
            cx={p.x}
            cy={p.y}
            r={3}
            fill={WU_XING_LABEL_COLORS[WU_XING_ORDER[i]]}
            className="transition-all duration-500"
          />
        ))}

        {/* 标签 */}
        {points.map((p, i) => (
          <text
            key={i}
            x={cx + (p.x - cx) * 1.25}
            y={cy + (p.y - cy) * 1.25}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize={12}
            fontWeight={600}
            fill={WU_XING_LABEL_COLORS[WU_XING_ORDER[i]]}
          >
            {WU_XING_ORDER[i]}
          </text>
        ))}
      </svg>

      {/* 数值 */}
      <div className="flex gap-3 mt-2 text-xs text-muted-foreground font-mono">
        {WU_XING_ORDER.map((w) => (
          <span key={w}>{wuXingCount[w].toFixed(1)}</span>
        ))}
      </div>
    </div>
  );
}
