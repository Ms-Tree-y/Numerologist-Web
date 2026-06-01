"use client";

import { useState, type FormEvent } from "react";
import type { BirthInput } from "@/types/chart";
import { cn } from "@/lib/utils/cn";

interface BirthFormProps {
  onSubmit: (input: BirthInput) => void;
  loading?: boolean;
}

export function BirthForm({ onSubmit, loading = false }: BirthFormProps) {
  const now = new Date();
  const [year, setYear] = useState(1990);
  const [month, setMonth] = useState(1);
  const [day, setDay] = useState(1);
  const [hour, setHour] = useState(12);
  const [minute, setMinute] = useState(0);
  const [gender, setGender] = useState<"男" | "女">("男");
  const [calendarType, setCalendarType] = useState<"gregorian" | "lunar">("gregorian");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit({
      year,
      month,
      day,
      hour,
      minute,
      gender,
      calendarType,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="card-chinese p-4 space-y-4 animate-float-up">
      <h3 className="heading-chinese text-lg text-center">📅 出生信息</h3>

      {/* 历法切换 */}
      <div className="flex rounded-lg border border-border overflow-hidden text-sm">
        <button
          type="button"
          className={cn(
            "flex-1 py-1.5 text-center transition-colors",
            calendarType === "gregorian"
              ? "bg-vermilion-500 text-white"
              : "bg-card text-muted-foreground hover:bg-muted"
          )}
          onClick={() => setCalendarType("gregorian")}
        >
          公历
        </button>
        <button
          type="button"
          className={cn(
            "flex-1 py-1.5 text-center transition-colors",
            calendarType === "lunar"
              ? "bg-vermilion-500 text-white"
              : "bg-card text-muted-foreground hover:bg-muted"
          )}
          onClick={() => setCalendarType("lunar")}
        >
          农历
        </button>
      </div>

      {/* 日期 */}
      <div className="grid grid-cols-3 gap-2">
        <div>
          <label className="text-[10px] text-muted-foreground">年</label>
          <input
            type="number"
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
            min={1900}
            max={2099}
            className="w-full rounded-lg border border-border bg-background px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-vermilion-500/30"
            required
          />
        </div>
        <div>
          <label className="text-[10px] text-muted-foreground">月</label>
          <input
            type="number"
            value={month}
            onChange={(e) => setMonth(Number(e.target.value))}
            min={1}
            max={12}
            className="w-full rounded-lg border border-border bg-background px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-vermilion-500/30"
            required
          />
        </div>
        <div>
          <label className="text-[10px] text-muted-foreground">日</label>
          <input
            type="number"
            value={day}
            onChange={(e) => setDay(Number(e.target.value))}
            min={1}
            max={31}
            className="w-full rounded-lg border border-border bg-background px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-vermilion-500/30"
            required
          />
        </div>
      </div>

      {/* 时间 */}
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="text-[10px] text-muted-foreground">时 (0-23)</label>
          <input
            type="number"
            value={hour}
            onChange={(e) => setHour(Number(e.target.value))}
            min={0}
            max={23}
            className="w-full rounded-lg border border-border bg-background px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-vermilion-500/30"
            required
          />
        </div>
        <div>
          <label className="text-[10px] text-muted-foreground">分</label>
          <input
            type="number"
            value={minute}
            onChange={(e) => setMinute(Number(e.target.value))}
            min={0}
            max={59}
            className="w-full rounded-lg border border-border bg-background px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-vermilion-500/30"
          />
        </div>
      </div>

      {/* 性别 */}
      <div>
        <label className="text-[10px] text-muted-foreground">性别</label>
        <div className="flex rounded-lg border border-border overflow-hidden text-sm mt-1">
          <button
            type="button"
            className={cn(
              "flex-1 py-1.5 text-center transition-colors",
              gender === "男"
                ? "bg-blue-500 text-white"
                : "bg-card text-muted-foreground hover:bg-muted"
            )}
            onClick={() => setGender("男")}
          >
            男
          </button>
          <button
            type="button"
            className={cn(
              "flex-1 py-1.5 text-center transition-colors",
              gender === "女"
                ? "bg-pink-500 text-white"
                : "bg-card text-muted-foreground hover:bg-muted"
            )}
            onClick={() => setGender("女")}
          >
            女
          </button>
        </div>
      </div>

      {/* 提交按钮 */}
      <button
        type="submit"
        disabled={loading}
        className={cn(
          "w-full py-3 rounded-lg font-medium text-white transition-all duration-200",
          "bg-vermilion-500 hover:bg-vermilion-600 active:scale-[0.98]",
          "disabled:opacity-50 disabled:cursor-not-allowed",
          "flex items-center justify-center gap-2"
        )}
      >
        {loading ? (
          <>
            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            排盘中...
          </>
        ) : (
          <>
            🎋 排出命盘
          </>
        )}
      </button>

      {/* 提示 */}
      <p className="text-[10px] text-muted-foreground/60 text-center">
        出生时间越精确，命盘越准确。时辰以当地时间为准。
      </p>
    </form>
  );
}
