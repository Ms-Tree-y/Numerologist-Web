// ============================================================
// Chat Engine — DeepSeek / Anthropic 双引擎 SSE 流式对话
// 自动检测 API 类型，默认使用 DeepSeek (OpenAI 兼容格式)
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
  /** "deepseek" | "anthropic" — 默认自动检测 */
  provider?: "deepseek" | "anthropic";
}

const DEEPSEEK_DEFAULT_MODEL = "deepseek-chat";
const DEEPSEEK_DEFAULT_URL = "https://api.deepseek.com";
const ANTHROPIC_DEFAULT_MODEL = "claude-sonnet-4-6";
const ANTHROPIC_DEFAULT_URL = "https://api.anthropic.com";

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
// Provider 检测
// ============================================================

function detectProvider(config: ChatEngineConfig): "deepseek" | "anthropic" {
  if (config.provider) return config.provider;
  const url = (config.baseUrl ?? "").toLowerCase();
  if (url.includes("deepseek")) return "deepseek";
  if (url.includes("anthropic")) return "anthropic";
  // 默认 DeepSeek (OpenAI 兼容)
  return "deepseek";
}

// ============================================================
// 对话引擎 (统一入口)
// ============================================================

export async function* chatStream(
  userMessage: string,
  chartData: FullChartData,
  history: Message[],
  config: ChatEngineConfig,
): AsyncGenerator<SSEEvent> {
  const provider = detectProvider(config);
  if (provider === "deepseek") {
    yield* chatStreamDeepSeek(userMessage, chartData, history, config);
  } else {
    yield* chatStreamAnthropic(userMessage, chartData, history, config);
  }
}

// ============================================================
// DeepSeek 引擎 (OpenAI 兼容格式)
// ============================================================

async function* chatStreamDeepSeek(
  userMessage: string,
  chartData: FullChartData,
  history: Message[],
  config: ChatEngineConfig,
): AsyncGenerator<SSEEvent> {
  const { apiKey, model = DEEPSEEK_DEFAULT_MODEL, baseUrl = DEEPSEEK_DEFAULT_URL } = config;

  if (!apiKey) {
    yield { type: "error", data: { code: "NO_API_KEY", message: "API Key 未配置" } };
    return;
  }

  const chartDescription = fullChartToDescription(chartData);
  const contextInput: ContextInjectionInput = { chartType: "full", baziSummary: chartDescription };
  const systemPrompt = buildSystemPrompt(contextInput);

  // OpenAI 格式: system 在 messages 中
  const messages: { role: string; content: string }[] = [
    { role: "system", content: systemPrompt },
  ];
  for (const msg of history.slice(-20)) {
    if (msg.role === "user" || msg.role === "assistant") {
      messages.push({ role: msg.role, content: msg.content });
    }
  }
  messages.push({ role: "user", content: userMessage });

  if (history.length === 0) {
    yield { type: "disclaimer", data: { text: "⚠️ 本平台内容仅供娱乐与个人参考，不构成任何专业建议。" } };
  }

  yield { type: "thinking", data: { text: "待老夫观此命盘，细细推演..." } };

  try {
    const response = await fetch(`${baseUrl}/v1/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages,
        max_tokens: 2048,
        temperature: 0.7,
        stream: true,
      }),
    });

    if (!response.ok) {
      const errBody = await response.text();
      yield { type: "error", data: { code: "LLM_ERROR", message: `API 调用失败: ${response.status} ${errBody}` } };
      return;
    }

    if (!response.body) {
      yield { type: "error", data: { code: "NO_BODY", message: "响应体为空" } };
      return;
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let totalTokens = 0;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed.startsWith("data: ")) continue;
        const jsonStr = trimmed.slice(6);
        if (jsonStr === "[DONE]") continue;

        try {
          const data = JSON.parse(jsonStr);
          const delta = data.choices?.[0]?.delta;

          if (delta?.content) {
            yield { type: "token", data: { text: delta.content, tokens: 1 } };
          }

          if (data.usage?.total_tokens) {
            totalTokens = data.usage.total_tokens;
          }
        } catch {
          // 跳过无法解析的行
        }
      }
    }

    yield {
      type: "complete",
      data: { sessionId: chartData.sessionId, messageId: `msg_${Date.now()}`, totalTokens },
    };
  } catch (err) {
    yield {
      type: "error",
      data: { code: "NETWORK_ERROR", message: err instanceof Error ? err.message : "网络请求失败" },
    };
  }
}

// ============================================================
// Anthropic 引擎 (原生格式)
// ============================================================

async function* chatStreamAnthropic(
  userMessage: string,
  chartData: FullChartData,
  history: Message[],
  config: ChatEngineConfig,
): AsyncGenerator<SSEEvent> {
  const { apiKey, model = ANTHROPIC_DEFAULT_MODEL, baseUrl = ANTHROPIC_DEFAULT_URL } = config;

  if (!apiKey) {
    yield { type: "error", data: { code: "NO_API_KEY", message: "API Key 未配置" } };
    return;
  }

  const chartDescription = fullChartToDescription(chartData);
  const contextInput: ContextInjectionInput = { chartType: "full", baziSummary: chartDescription };
  const systemPrompt = buildSystemPrompt(contextInput);

  const messages: { role: "user" | "assistant"; content: string }[] = [];
  for (const msg of history.slice(-20)) {
    if (msg.role === "user" || msg.role === "assistant") {
      messages.push({ role: msg.role, content: msg.content });
    }
  }
  messages.push({ role: "user", content: userMessage });

  if (history.length === 0) {
    yield { type: "disclaimer", data: { text: "⚠️ 本平台内容仅供娱乐与个人参考，不构成任何专业建议。" } };
  }

  yield { type: "thinking", data: { text: "待老夫观此命盘，细细推演..." } };

  try {
    const response = await fetch(`${baseUrl}/v1/messages`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({ model, max_tokens: 1024, system: systemPrompt, messages, stream: true }),
    });

    if (!response.ok) {
      const errBody = await response.text();
      yield { type: "error", data: { code: "LLM_ERROR", message: `API 调用失败: ${response.status} ${errBody}` } };
      return;
    }

    if (!response.body) {
      yield { type: "error", data: { code: "NO_BODY", message: "响应体为空" } };
      return;
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let totalTokens = 0;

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
          if (data.type === "content_block_delta" && data.delta?.text) {
            yield { type: "token", data: { text: data.delta.text, tokens: 1 } };
          }
          if (data.type === "message_delta" && data.usage?.output_tokens) {
            totalTokens = data.usage.output_tokens;
          }
        } catch {
          // skip
        }
      }
    }

    yield {
      type: "complete",
      data: { sessionId: chartData.sessionId, messageId: `msg_${Date.now()}`, totalTokens },
    };
  } catch (err) {
    yield {
      type: "error",
      data: { code: "NETWORK_ERROR", message: err instanceof Error ? err.message : "网络请求失败" },
    };
  }
}

// ============================================================
// 非流式
// ============================================================

export async function chatOnce(
  prompt: string,
  systemPrompt: string,
  config: ChatEngineConfig,
): Promise<string> {
  const provider = detectProvider(config);

  if (provider === "deepseek") {
    const { apiKey, model = DEEPSEEK_DEFAULT_MODEL, baseUrl = DEEPSEEK_DEFAULT_URL } = config;
    const response = await fetch(`${baseUrl}/v1/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: prompt },
        ],
        max_tokens: 1024,
      }),
    });
    if (!response.ok) throw new Error(`DeepSeek API error: ${response.status}`);
    const data = await response.json();
    return data.choices?.[0]?.message?.content ?? "";
  }

  // Anthropic
  const { apiKey, model = ANTHROPIC_DEFAULT_MODEL, baseUrl = ANTHROPIC_DEFAULT_URL } = config;
  const response = await fetch(`${baseUrl}/v1/messages`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-api-key": apiKey, "anthropic-version": "2023-06-01" },
    body: JSON.stringify({ model, max_tokens: 1024, system: systemPrompt, messages: [{ role: "user", content: prompt }] }),
  });
  if (!response.ok) throw new Error(`Anthropic API error: ${response.status}`);
  const data = await response.json();
  return data.content?.[0]?.text ?? "";
}
