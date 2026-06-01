// ============================================================
// 数据库 Schema — Drizzle ORM (SQLite)
// ============================================================

import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

// ---- 用户 ----
export const users = sqliteTable("users", {
  id: text("id").primaryKey(),
  name: text("name"),
  gender: text("gender", { enum: ["男", "女"] }),
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});

// ---- 排盘会话 ----
export const sessions = sqliteTable("sessions", {
  id: text("id").primaryKey(),
  userId: text("user_id").references(() => users.id),
  birthYear: integer("birth_year").notNull(),
  birthMonth: integer("birth_month").notNull(),
  birthDay: integer("birth_day").notNull(),
  birthHour: integer("birth_hour").notNull(),
  birthMinute: integer("birth_minute").default(0),
  gender: text("gender", { enum: ["男", "女"] }).notNull(),
  timezone: text("timezone").default("Asia/Shanghai"),
  chartData: text("chart_data", { mode: "json" }).$type<string>().notNull(),
  title: text("title"),
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});

// ---- 对话消息 ----
export const messages = sqliteTable("messages", {
  id: text("id").primaryKey(),
  sessionId: text("session_id")
    .references(() => sessions.id, { onDelete: "cascade" })
    .notNull(),
  role: text("role", { enum: ["user", "assistant", "system"] }).notNull(),
  content: text("content").notNull(),
  chartRefs: text("chart_refs", { mode: "json" }).$type<string>(),
  tokens: integer("tokens"),
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});

// ---- 导出类型 ----
export type User = typeof users.$inferSelect;
export type Session = typeof sessions.$inferSelect;
export type Message = typeof messages.$inferSelect;
