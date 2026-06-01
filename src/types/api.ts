// ============================================================
// API 请求/响应类型定义
// ============================================================

import type { BaziChart } from "./bazi";
import type { ZiweiChart } from "./ziwei";
import type { QimenChart } from "./qimen";
import type { FullChartData, BirthInput } from "./chart";
import type { Session, Message, ChatRequest } from "./chat";
import type { ApiResponse } from "./chart";

// ============================================================
// Chart APIs
// ============================================================

// POST /api/chart/bazi
export type BaziChartRequest = BirthInput;
export type BaziChartResponse = ApiResponse<BaziChart>;

// POST /api/chart/ziwei
export type ZiweiChartRequest = BirthInput;
export type ZiweiChartResponse = ApiResponse<ZiweiChart>;

// POST /api/chart/qimen
export interface QimenChartRequest extends BirthInput {
  /** 问事方向 (影响用神选取) */
  questionCategory?: string;
}
export type QimenChartResponse = ApiResponse<QimenChart>;

// POST /api/chart/full (一键全排)
export type FullChartRequest = BirthInput;
export type FullChartResponse = ApiResponse<FullChartData>;

// ============================================================
// Consult APIs
// ============================================================

// POST /api/consult/chat
export type ChatRequestType = ChatRequest;

// SSE 流式响应 (由 EventSource 消费)
// Content-Type: text/event-stream
// Events: thinking | token | chart_ref | complete | error | disclaimer

// ============================================================
// Session APIs
// ============================================================

// GET /api/consult/sessions
export interface SessionListResponse {
  sessions: Pick<Session, "id" | "title" | "createdAt" | "updatedAt">[];
  total: number;
}

// GET /api/consult/sessions/:id
export interface SessionDetailResponse {
  session: Session;
  messages: Message[];
}

// POST /api/consult/sessions (create)
export interface CreateSessionRequest {
  chartData: FullChartData;
  title?: string;
}
export type CreateSessionResponse = ApiResponse<{ sessionId: string }>;

// DELETE /api/consult/sessions/:id
export type DeleteSessionResponse = ApiResponse<null>;

// ============================================================
// 通用错误码
// ============================================================

export enum ErrorCode {
  INVALID_DATE = "INVALID_DATE",
  DATE_OUT_OF_RANGE = "DATE_OUT_OF_RANGE",
  MISSING_REQUIRED_FIELD = "MISSING_REQUIRED_FIELD",
  SESSION_NOT_FOUND = "SESSION_NOT_FOUND",
  CHART_NOT_FOUND = "CHART_NOT_FOUND",
  LLM_TIMEOUT = "LLM_TIMEOUT",
  LLM_RATE_LIMIT = "LLM_RATE_LIMIT",
  INTERNAL_ERROR = "INTERNAL_ERROR",
}
