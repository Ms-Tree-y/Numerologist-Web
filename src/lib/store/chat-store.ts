"use client";

import { create } from "zustand";
import type { Message, StreamStatus, Session, QuickQuestion } from "@/types/chat";

interface ChatState {
  // 会话
  sessionId: string | null;
  // 消息
  messages: Message[];
  // 流式状态
  streamStatus: StreamStatus;
  // 快捷问题
  quickQuestions: QuickQuestion[];

  // Actions
  setSessionId: (id: string) => void;
  addMessage: (msg: Message) => void;
  appendToLastMessage: (content: string) => void;
  setStreamStatus: (status: StreamStatus) => void;
  setQuickQuestions: (questions: QuickQuestion[]) => void;
  clearMessages: () => void;
}

export const useChatStore = create<ChatState>((set, get) => ({
  sessionId: null,
  messages: [],
  streamStatus: "idle",
  quickQuestions: [],

  setSessionId: (id) => set({ sessionId: id }),

  addMessage: (msg) =>
    set((state) => ({
      messages: [...state.messages, msg],
    })),

  appendToLastMessage: (content) =>
    set((state) => {
      const msgs = [...state.messages];
      const last = msgs[msgs.length - 1];
      if (last && last.role === "assistant") {
        msgs[msgs.length - 1] = { ...last, content: last.content + content };
      }
      return { messages: msgs };
    }),

  setStreamStatus: (status) => set({ streamStatus: status }),

  setQuickQuestions: (questions) => set({ quickQuestions: questions }),

  clearMessages: () => set({ messages: [], streamStatus: "idle" }),
}));
