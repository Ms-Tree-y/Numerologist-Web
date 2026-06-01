// ============================================================
// 对话交互类型定义
// ============================================================

import type { FullChartData, ChartType } from "./chart";

// ---- 会话 ----

export interface Session {
  id: string;
  userId: string;
  title: string;
  chartData: FullChartData;
  createdAt: string;
  updatedAt: string;
}

// ---- 消息 ----

export type MessageRole = "user" | "assistant" | "system";

export interface ChartRef {
  type: ChartType;
  element: string; // "年柱" | "命宮" | "坎宫" ...
  ganZhi?: string;
  shiShen?: string;
  star?: string; // 紫微星名
}

export interface Message {
  id: string;
  sessionId: string;
  role: MessageRole;
  content: string;
  chartRefs?: ChartRef[];
  tokens?: number;
  createdAt: string;
}

// ---- 对话请求 ----

export interface ChatRequest {
  sessionId?: string; // 新会话可为空
  chartData?: FullChartData; // 首轮必传
  message: string;
  options: {
    chartType: ChartType;
    language: "zh-CN" | "en";
    stream: boolean;
  };
}

// ---- SSE 事件类型 ----

export type SSEEventType =
  | "thinking"
  | "token"
  | "chart_ref"
  | "complete"
  | "error"
  | "disclaimer";

export interface SSEEvent {
  type: SSEEventType;
  data: Record<string, unknown>;
}

export interface ThinkingEvent extends SSEEvent {
  type: "thinking";
  data: { text: string };
}

export interface TokenEvent extends SSEEvent {
  type: "token";
  data: { text: string; tokens: number };
}

export interface ChartRefEvent extends SSEEvent {
  type: "chart_ref";
  data: ChartRef;
}

export interface CompleteEvent extends SSEEvent {
  type: "complete";
  data: {
    sessionId: string;
    messageId: string;
    totalTokens: number;
  };
}

export interface ErrorEvent extends SSEEvent {
  type: "error";
  data: { code: string; message: string };
}

export interface DisclaimerEvent extends SSEEvent {
  type: "disclaimer";
  data: { text: string };
}

// ---- 流式响应状态 ----

export type StreamStatus = "idle" | "thinking" | "streaming" | "complete" | "error";

// ---- 快捷问题 ----

export interface QuickQuestion {
  id: string;
  label: string; // "今年的财运如何？"
  category: "事业" | "财运" | "感情" | "健康" | "流年";
  chartType: ChartType;
}
