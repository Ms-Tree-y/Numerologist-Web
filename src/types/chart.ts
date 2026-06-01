// ============================================================
// 命盘联合类型 & 通用类型定义
// ============================================================

import type { BaziChart } from "./bazi";
import type { ZiweiChart } from "./ziwei";
import type { QimenChart } from "./qimen";

// ---- 用户输入 ----

/** 用户出生信息输入 */
export interface BirthInput {
  year: number;
  month: number;
  day: number;
  hour: number; // 0-23
  minute?: number;
  gender: "男" | "女";
  timezone?: string; // "Asia/Shanghai" (默认)
  calendarType: "gregorian" | "lunar";
}

/** 系统支持的排盘类型 */
export type ChartType = "bazi" | "ziwei" | "qimen";

/** 排盘联合类型 */
export type ChartData = BaziChart | ZiweiChart | QimenChart;

/** 完整排盘集合 (一次排盘生成所有) */
export interface FullChartData {
  sessionId: string;
  birthInput: BirthInput;
  bazi: BaziChart;
  ziwei: ZiweiChart;
  qimen?: QimenChart; // 可选 (奇门按需排盘)
}

// ---- API 通用响应 ----

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
  };
  meta?: {
    processedAt: string;
    algorithmVersion: string;
    warnings: string[];
  };
}
