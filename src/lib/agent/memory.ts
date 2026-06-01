// ============================================================
// 对话记忆管理
// 持久化用户对话上下文，支持会话恢复
// ============================================================

import type { Message } from "@/types/chat";
import type { FullChartData } from "@/types/chart";

// ============================================================
// 内存 Session 存储 (生产环境替换为 DB)
// ============================================================

interface SessionRecord {
  id: string;
  title: string;
  chartData: FullChartData;
  messages: Message[];
  createdAt: string;
  updatedAt: string;
}

// 简单的内存存储 (生产环境中替换为 Drizzle/SQLite 查询)
const sessionStore: Map<string, SessionRecord> = new Map();

// ============================================================
// CRUD 操作
// ============================================================

export function createSession(chartData: FullChartData, title?: string): string {
  const id = `sess_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const now = new Date().toISOString();

  sessionStore.set(id, {
    id,
    title: title ?? `命盘咨询 ${now.slice(0, 10)}`,
    chartData,
    messages: [],
    createdAt: now,
    updatedAt: now,
  });

  return id;
}

export function getSession(id: string): SessionRecord | undefined {
  return sessionStore.get(id);
}

export function addMessage(sessionId: string, message: Message): void {
  const session = sessionStore.get(sessionId);
  if (!session) throw new Error(`Session ${sessionId} not found`);

  session.messages.push(message);
  session.updatedAt = new Date().toISOString();
}

export function getMessages(sessionId: string, limit = 50): Message[] {
  const session = sessionStore.get(sessionId);
  if (!session) return [];
  return session.messages.slice(-limit);
}

export function getChartData(sessionId: string): FullChartData | undefined {
  return sessionStore.get(sessionId)?.chartData;
}

export function listSessions(): Array<{ id: string; title: string; createdAt: string }> {
  return Array.from(sessionStore.values())
    .map((s) => ({ id: s.id, title: s.title, createdAt: s.createdAt }))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function deleteSession(id: string): boolean {
  return sessionStore.delete(id);
}

// ============================================================
// 对话摘要 (用于 System Prompt 压缩)
// ============================================================

export function summarizeHistory(messages: Message[], maxTokens = 500): string {
  if (messages.length === 0) return "";

  const recent = messages.slice(-10);
  const lines = recent.map((m) => {
    const role = m.role === "user" ? "来访者" : m.role === "assistant" ? "老夫" : "";
    const summary = m.content.slice(0, 80);
    return `${role}：${summary}${m.content.length > 80 ? "..." : ""}`;
  });

  return `近期对话摘要：\n${lines.join("\n")}`;
}

// ============================================================
// Token 估算
// ============================================================

export function estimateTokens(text: string): number {
  // 中文: 约 1.5 字符/token, 英文: 约 4 字符/token
  const chineseChars = (text.match(/[一-鿿]/g) || []).length;
  const otherChars = text.length - chineseChars;
  return Math.ceil(chineseChars / 1.5 + otherChars / 4);
}
