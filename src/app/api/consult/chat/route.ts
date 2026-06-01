// POST /api/consult/chat — 命理对话 (SSE Stream)
import { NextResponse } from "next/server";
import { chatStream } from "@/lib/agent/chat-engine";
import { createSession, getMessages, addMessage } from "@/lib/agent/memory";
import type { ChatRequest } from "@/types/chat";

// Node.js runtime — 与 chart API 共享内存 Session Store
// 生产环境应替换为 Redis/DB 以支持多实例部署

export async function POST(request: Request) {
  try {
    const body: ChatRequest = await request.json();
    const { message, chartData, sessionId: reqSessionId, options } = body;

    if (!message?.trim()) {
      return NextResponse.json(
        { error: "消息不能为空" },
        { status: 400 }
      );
    }

    // 获取或创建会话
    let sessionId = reqSessionId;
    if (!sessionId && chartData) {
      sessionId = createSession(chartData, `咨询 ${new Date().toLocaleDateString("zh-CN")}`);
    }
    if (!sessionId) {
      return NextResponse.json(
        { error: "缺少会话 ID 或排盘数据" },
        { status: 400 }
      );
    }

    // 获取历史消息
    const history = getMessages(sessionId);

    // 确保有排盘数据
    const effectiveChartData = chartData ?? (await import("@/lib/agent/memory").then((m) => m.getChartData(sessionId!)));
    if (!effectiveChartData) {
      return NextResponse.json(
        { error: "未找到排盘数据" },
        { status: 400 }
      );
    }

    // 保存用户消息
    const userMsgId = `usr_${Date.now()}`;
    addMessage(sessionId, {
      id: userMsgId,
      sessionId,
      role: "user",
      content: message,
      createdAt: new Date().toISOString(),
    });

    // API Key
    const apiKey = process.env.ANTHROPIC_API_KEY ?? "";
    if (!apiKey) {
      return NextResponse.json(
        { error: "API Key 未配置，请设置 ANTHROPIC_API_KEY 环境变量" },
        { status: 500 }
      );
    }

    // 创建 SSE 流
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        let fullResponse = "";

        try {
          const gen = chatStream(message, effectiveChartData, history, { apiKey });

          for await (const event of gen) {
            // 发送 SSE 事件
            const sseLine = `event: ${event.type}\ndata: ${JSON.stringify(event.data)}\n\n`;
            controller.enqueue(encoder.encode(sseLine));

            // 累积 token 事件的内容
            if (event.type === "token") {
              fullResponse += event.data.text;
            }
          }

          // 保存 assistant 消息
          if (fullResponse) {
            addMessage(sessionId, {
              id: `ast_${Date.now()}`,
              sessionId,
              role: "assistant",
              content: fullResponse,
              createdAt: new Date().toISOString(),
            });
          }
        } catch (err) {
          const errorLine = `event: error\ndata: ${JSON.stringify({ code: "STREAM_ERROR", message: err instanceof Error ? err.message : "流式响应中断" })}\n\n`;
          controller.enqueue(encoder.encode(errorLine));
        } finally {
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
        "X-Session-Id": sessionId,
      },
    });
  } catch (err) {
    console.error("Chat API error:", err);
    return NextResponse.json(
      { error: "对话处理异常" },
      { status: 500 }
    );
  }
}
