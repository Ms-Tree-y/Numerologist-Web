"use client";

export function LoadingSkeleton() {
  return (
    <div className="space-y-4 p-4 animate-pulse">
      {/* 四柱骨架 */}
      <div className="flex justify-center gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="w-24 h-48 rounded-lg bg-muted" />
        ))}
      </div>

      {/* 五行雷达骨架 */}
      <div className="flex justify-center gap-4">
        <div className="w-36 h-36 rounded-full bg-muted" />
        <div className="flex-1 space-y-2">
          <div className="h-8 rounded bg-muted" />
          <div className="h-8 rounded bg-muted w-2/3" />
          <div className="h-8 rounded bg-muted w-3/4" />
        </div>
      </div>

      {/* 大运骨架 */}
      <div className="h-24 rounded-lg bg-muted" />
    </div>
  );
}
