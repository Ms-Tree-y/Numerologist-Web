// ============================================================
// 数据库查询辅助函数
// ============================================================

import { eq, desc } from "drizzle-orm";
import { sessions, messages, type Session, type Message } from "./schema";

// Drizzle 实例 (由 API route 提供)
import type { LibSQLDatabase } from "drizzle-orm/libsql";

// ============================================================
// Session 查询
// ============================================================

export async function createSession(
  db: LibSQLDatabase<Record<string, never>>,
  data: {
    id: string;
    birthYear: number;
    birthMonth: number;
    birthDay: number;
    birthHour: number;
    birthMinute?: number;
    gender: "男" | "女";
    timezone?: string;
    chartData: object;
    title?: string;
  }
): Promise<Session> {
  const result = await db.insert(sessions).values({
    ...data,
    chartData: JSON.stringify(data.chartData),
    birthMinute: data.birthMinute ?? 0,
    timezone: data.timezone ?? "Asia/Shanghai",
  }).returning();
  return result[0];
}

export async function getSession(
  db: LibSQLDatabase<Record<string, never>>,
  id: string
): Promise<Session | undefined> {
  const result = await db.select().from(sessions).where(eq(sessions.id, id)).limit(1);
  return result[0];
}

export async function listSessions(
  db: LibSQLDatabase<Record<string, never>>,
  userId?: string
): Promise<Session[]> {
  let query = db.select().from(sessions).orderBy(desc(sessions.updatedAt));
  if (userId) {
    query = query.where(eq(sessions.userId, userId)) as typeof query;
  }
  return query.limit(50);
}

export async function deleteSession(
  db: LibSQLDatabase<Record<string, never>>,
  id: string
): Promise<void> {
  await db.delete(sessions).where(eq(sessions.id, id));
}

// ============================================================
// Message 查询
// ============================================================

export async function addMessage(
  db: LibSQLDatabase<Record<string, never>>,
  data: {
    id: string;
    sessionId: string;
    role: "user" | "assistant" | "system";
    content: string;
    chartRefs?: object;
    tokens?: number;
  }
): Promise<void> {
  await db.insert(messages).values({
    ...data,
    chartRefs: data.chartRefs ? JSON.stringify(data.chartRefs) : null,
  });
  // 更新 session 时间
  await db.update(sessions)
    .set({ updatedAt: new Date() })
    .where(eq(sessions.id, data.sessionId));
}

export async function getMessages(
  db: LibSQLDatabase<Record<string, never>>,
  sessionId: string,
  limit = 50
): Promise<Message[]> {
  return db
    .select()
    .from(messages)
    .where(eq(messages.sessionId, sessionId))
    .orderBy(messages.createdAt)
    .limit(limit);
}
