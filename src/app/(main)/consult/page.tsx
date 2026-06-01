"use client";

import { useCallback, useRef } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { SidebarDashboard } from "@/components/layout/sidebar-dashboard";
import { ChatPanel } from "@/components/chat/chat-panel";
import { DisclaimerBar } from "@/components/layout/disclaimer-bar";
import { BirthForm } from "@/components/shared/birth-form";
import { BaziCard } from "@/components/chart/bazi/bazi-card";
import { ZiweiChartSVG } from "@/components/chart/ziwei/ziwei-chart";
import { QimenGrid } from "@/components/chart/qimen/qimen-grid";
import { LoadingSkeleton } from "@/components/shared/loading-skeleton";

import { useChartStore } from "@/lib/store/chart-store";
import { useChatStore } from "@/lib/store/chat-store";
import type { BirthInput, FullChartData } from "@/types/chart";
import type { QuickQuestion, SSEEvent } from "@/types/chat";

// ============================================================
// 快捷问题模板 (默认)
// ============================================================

const DEFAULT_QUESTIONS: QuickQuestion[] = [
  { id: "q1", label: "我的事业适合往哪个方向发展？", category: "事业", chartType: "bazi" },
  { id: "q2", label: "今年的财运和投资机会如何？", category: "财运", chartType: "bazi" },
  { id: "q3", label: "我的婚姻感情有什么特征？", category: "感情", chartType: "bazi" },
  { id: "q4", label: "近期的健康需要注意什么？", category: "健康", chartType: "bazi" },
];

// ============================================================
// 咨询主页
// ============================================================

export default function ConsultPage() {
  const abortRef = useRef<AbortController | null>(null);

  // Chart Store
  const {
    bazi,
    ziwei,
    qimen,
    isCalculating,
    error,
    setFullChart,
    setIsCalculating,
    setError,
    hasChart,
  } = useChartStore();

  // Chat Store
  const {
    sessionId,
    messages,
    streamStatus,
    quickQuestions,
    setSessionId,
    addMessage,
    appendToLastMessage,
    setStreamStatus,
    setQuickQuestions,
  } = useChatStore();

  // ============================================================
  // 排盘
  // ============================================================

  const handleBirthSubmit = useCallback(
    async (input: BirthInput) => {
      setIsCalculating(true);
      setError(null);

      try {
        const res = await fetch("/api/chart/full", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(input),
        });

        const json = await res.json();

        if (json.success && json.data) {
          const chartData = json.data as FullChartData;
          setFullChart(chartData);
          setSessionId(chartData.sessionId);

          // 初始欢迎消息
          addMessage({
            id: `sys_${Date.now()}`,
            sessionId: chartData.sessionId,
            role: "assistant",
            content: `命盘已排出。老夫观此盘，已略知一二。\n\n阁下日主**${chartData.bazi.rizhuAnalysis.rizhu}**，生于${chartData.bazi.rizhuAnalysis.yueling}，命格**${chartData.bazi.rizhuAnalysis.overall}**。\n\n请问阁下最关心何事？📈 事业 💰 财运 💕 感情 🏥 健康 📅 流年，皆可道来。`,
            createdAt: new Date().toISOString(),
          });

          // 预设快捷问题
          setQuickQuestions(DEFAULT_QUESTIONS);
        } else {
          setError(json.error?.message ?? "排盘失败，请重试");
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "网络请求失败");
      } finally {
        setIsCalculating(false);
      }
    },
    [setFullChart, setIsCalculating, setError, addMessage, setSessionId, setQuickQuestions]
  );

  // ============================================================
  // 发送消息 (SSE 流式)
  // ============================================================

  const handleSend = useCallback(
    async (text: string) => {
      if (streamStatus !== "idle") return;

      const currentSessionId = useChatStore.getState().sessionId;
      const currentChartData = buildChartData();

      if (!currentSessionId && !currentChartData) {
        addMessage({
          id: `sys_${Date.now()}`,
          sessionId: "",
          role: "assistant",
          content: "请先在左侧输入出生信息并排盘，老夫才能为你解惑。",
          createdAt: new Date().toISOString(),
        });
        return;
      }

      // 用户消息
      const userMsgId = `usr_${Date.now()}`;
      addMessage({
        id: userMsgId,
        sessionId: currentSessionId ?? "",
        role: "user",
        content: text,
        createdAt: new Date().toISOString(),
      });

      setStreamStatus("streaming");

      // Abort 控制器
      abortRef.current?.abort();
      const abortController = new AbortController();
      abortRef.current = abortController;

      try {
        const res = await fetch("/api/consult/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sessionId: currentSessionId,
            chartData: currentChartData,
            message: text,
            options: { chartType: "bazi", language: "zh-CN", stream: true },
          }),
          signal: abortController.signal,
        });

        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.error ?? "请求失败");
        }

        // 读取 SSE 流
        const reader = res.body?.getReader();
        if (!reader) throw new Error("无法读取响应流");

        // 查找 session-id
        const newSessionId = res.headers.get("X-Session-Id");
        if (newSessionId && !currentSessionId) {
          setSessionId(newSessionId);
        }

        const decoder = new TextDecoder();
        let buffer = "";
        let startedResponse = false;

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";

          let currentEvent = "";
          for (const line of lines) {
            if (line.startsWith("event: ")) {
              currentEvent = line.slice(7).trim();
            } else if (line.startsWith("data: ") && currentEvent) {
              try {
                const data = JSON.parse(line.slice(6));
                handleSSEEvent(currentEvent, data, startedResponse);
                if (currentEvent === "token") {
                  if (!startedResponse) startedResponse = true;
                }
              } catch {
                // 跳过非 JSON 行
              }
            }
          }
        }
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          addMessage({
            id: `err_${Date.now()}`,
            sessionId: currentSessionId ?? "",
            role: "system",
            content: `⚠️ 对话异常: ${err instanceof Error ? err.message : "未知错误"}`,
            createdAt: new Date().toISOString(),
          });
        }
      } finally {
        setStreamStatus("complete");
        // 重置为 idle 以便继续对话
        setTimeout(() => setStreamStatus("idle"), 500);
      }
    },
    [streamStatus, addMessage, setSessionId, setStreamStatus]
  );

  // ============================================================
  // SSE 事件处理
  // ============================================================

  const handleSSEEvent = useCallback(
    (eventType: string, data: Record<string, unknown>, startedResponse: boolean) => {
      switch (eventType) {
        case "thinking":
          // 可忽略, UI 中的 TypingIndicator 已覆盖
          break;

        case "token":
          if (!startedResponse) {
            // 第一条 token → 创建 assistant 消息
            addMessage({
              id: `ast_${Date.now()}`,
              sessionId: useChatStore.getState().sessionId ?? "",
              role: "assistant",
              content: (data.text as string) ?? "",
              createdAt: new Date().toISOString(),
            });
          } else {
            // 追加到已有消息
            appendToLastMessage((data.text as string) ?? "");
          }
          break;

        case "chart_ref":
          // 高亮命盘元素 (后续 Phase 可联动左侧图表)
          break;

        case "complete":
          console.log("对话完成, tokens:", data.totalTokens);
          break;

        case "error":
          addMessage({
            id: `err_${Date.now()}`,
            sessionId: useChatStore.getState().sessionId ?? "",
            role: "system",
            content: `⚠️ ${data.message ?? "未知错误"}`,
            createdAt: new Date().toISOString(),
          });
          break;

        case "disclaimer":
          // 免责声明已在底部固定显示
          break;
      }
    },
    [addMessage, appendToLastMessage]
  );

  // ============================================================
  // 构建排盘数据 (从 store)
  // ============================================================

  const buildChartData = useCallback((): FullChartData | undefined => {
    const state = useChartStore.getState();
    if (!state.bazi || !state.ziwei) return undefined;
    return {
      sessionId: useChatStore.getState().sessionId ?? "",
      birthInput: state.birthInput!,
      bazi: state.bazi,
      ziwei: state.ziwei,
      qimen: state.qimen ?? undefined,
    };
  }, []);

  // ============================================================
  // 快捷问题
  // ============================================================

  const handleQuickSelect = useCallback(
    (q: QuickQuestion) => handleSend(q.label),
    [handleSend]
  );

  // ============================================================
  // Render
  // ============================================================

  return (
    <AppShell
      sidebar={
        <SidebarDashboard
          hasChart={hasChart()}
          birthForm={<BirthForm onSubmit={handleBirthSubmit} loading={isCalculating} />}
          baziContent={
            isCalculating ? (
              <LoadingSkeleton />
            ) : error ? (
              <div className="p-4 text-center text-red-500 text-sm">{error}</div>
            ) : bazi ? (
              <BaziCard data={bazi} />
            ) : null
          }
          ziweiContent={
            ziwei ? (
              <ZiweiChartSVG data={ziwei} size={420} />
            ) : (
              <div className="p-8 text-center text-sm text-muted-foreground">请先排盘</div>
            )
          }
          qimenContent={
            qimen ? (
              <QimenGrid data={qimen} size={420} />
            ) : (
              <div className="p-8 text-center text-sm text-muted-foreground">奇门遁甲排盘开发中</div>
            )
          }
        />
      }
      chatPanel={
        <ChatPanel
          messages={messages}
          isStreaming={streamStatus === "streaming"}
          onSend={handleSend}
          quickQuestions={quickQuestions}
          onSelectQuick={handleQuickSelect}
        />
      }
      disclaimer={<DisclaimerBar />}
    />
  );
}
