// ============================================================
// Chat Engine — Claude API SSE 流式对话
// ============================================================

import type { FullChartData } from "@/types/chart";
import type { Message } from "@/types/chat";
import { buildSystemPrompt } from "./system-prompt";
import { fullChartToDescription } from "./context-manager";
import type { ContextInjectionInput } from "./system-prompt";

// ============================================================
// 配置
// ============================================================

interface ChatEngineConfig {
  apiKey: string;
  model?: string;
  baseUrl?: string;
}

const DEFAULT_MODEL = "claude-sonnet-4-6";
const DEFAULT_BASE_URL = "https://api.anthropic.com";

// ============================================================
// SSE 事件类型
// ============================================================

export type SSEEvent =
  | { type: "thinking"; data: { text: string } }
  | { type: "token"; data: { text: string; tokens: number } }
  | { type: "chart_ref"; data: { type: string; element: string; ganZhi?: string; shiShen?: string } }
  | { type: "complete"; data: { sessionId: string; messageId: string; totalTokens: number } }
  | { type: "error"; data: { code: string; message: string } }
  | { type: "disclaimer"; data: { text: string } };

// ============================================================
// 对话引擎
// ============================================================

export async function* chatStream(
  userMessage: string,
  chartData: FullChartData,
  history: Message[],
  config: ChatEngineConfig,
): AsyncGenerator<SSEEvent> {
  const { apiKey, model = DEFAULT_MODEL, baseUrl = DEFAULT_BASE_URL } = config;

  if (!apiKey) {
    yield { type: "error", data: { code: "NO_API_KEY", message: "API Key 未配置" } };
    return;
  }

  // 1. 构建上下文
  const chartDescription = fullChartToDescription(chartData);
  const contextInput: ContextInjectionInput = {
    chartType: "full",
    baziSummary: chartDescription,
  };
  const systemPrompt = buildSystemPrompt(contextInput);

  // 2. 构建消息
  const messages: { role: "user" | "assistant"; content: string }[] = [];

  // 注入历史 (最近 20 条)
  for (const msg of history.slice(-20)) {
    if (msg.role === "user" || msg.role === "assistant") {
      messages.push({ role: msg.role, content: msg.content });
    }
  }

  // 添加当前消息
  messages.push({ role: "user", content: userMessage });

  // 3. 免责声明 (首轮)
  if (history.length === 0) {
    yield {
      type: "disclaimer",
      data: { text: "⚠️ 本平台内容仅供娱乐与个人参考，不构成任何专业建议。" },
    };
  }

  // 4. Thinking 事件
  yield { type: "thinking", data: { text: "待老夫观此命盘，细细推演..." } };

  // 5. 调用 Claude API (streaming)
  try {
    const response = await fetch(`${baseUrl}/v1/messages`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model,
        max_tokens: 1024,
        system: systemPrompt,
        messages,
        stream: true,
      }),
    });

    if (!response.ok) {
      const errBody = await response.text();
      yield {
        type: "error",
        data: { code: "LLM_ERROR", message: `API 调用失败: ${response.status} ${errBody}` },
      };
      return;
    }

    if (!response.body) {
      yield { type: "error", data: { code: "NO_BODY", message: "响应体为空" } };
      return;
    }

    // SSE 解析
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let totalTokens = 0;
    let fullContent = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";

      for (const line of lines) {
        if (!line.startsWith("data: ")) continue;
        const jsonStr = line.slice(6).trim();
        if (!jsonStr || jsonStr === "[DONE]") continue;

        try {
          const data = JSON.parse(jsonStr);

          switch (data.type) {
            case "content_block_delta":
              if (data.delta?.text) {
                fullContent += data.delta.text;
                yield { type: "token", data: { text: data.delta.text, tokens: 1 } };
              }
              break;

            case "content_block_start":
              // 检测命盘引用关键词
              if (data.content_block?.text) {
                detectChartRefs(data.content_block.text).forEach((ref) =>
                  (async () => { yield { type: "chart_ref", data: ref }; })()
                );
              }
              break;

            case "message_delta":
              if (data.usage?.output_tokens) {
                totalTokens = data.usage.output_tokens;
              }
              break;
          }
        } catch {
          // 跳过无法解析的行
        }
      }
    }

    yield {
      type: "complete",
      data: {
        sessionId: chartData.sessionId,
        messageId: `msg_${Date.now()}`,
        totalTokens,
      },
    };
  } catch (err) {
    yield {
      type: "error",
      data: {
        code: "NETWORK_ERROR",
        message: err instanceof Error ? err.message : "网络请求失败",
      },
    };
  }
}

// ============================================================
// 命盘引用检测 (简单关键词匹配)
// ============================================================

function detectChartRefs(text: string): Array<{ type: string; element: string; ganZhi?: string; shiShen?: string }> {
  const refs: Array<{ type: string; element: string; ganZhi?: string; shiShen?: string }> = [];
  const keywords = ["年柱", "月柱", "日柱", "時柱", "命宮", "身宮", "財帛宮", "官祿宮"];

  for (const kw of keywords) {
    if (text.includes(kw)) {
      refs.push({ type: "bazi", element: kw });
    }
  }

  return refs;
}

// ============================================================
// 非流式 (简化版, 用于快捷问题生成等)
// ============================================================

export async function chatOnce(
  prompt: string,
  systemPrompt: string,
  config: ChatEngineConfig,
): Promise<string> {
  const { apiKey, model = DEFAULT_MODEL, baseUrl = DEFAULT_BASE_URL } = config;

  const response = await fetch(`${baseUrl}/v1/messages`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model,
      max_tokens: 1024,
      system: systemPrompt,
      messages: [{ role: "user", content: prompt }],
    }),
  });

  if (!response.ok) {
    throw new Error(`API error: ${response.status}`);
  }

  const data = await response.json();
  return data.content?.[0]?.text ?? "";
}
