// POST /api/chart/full — 一键全排 (八字+紫微+奇门)
import { NextResponse } from "next/server";
import { paipan } from "@/lib/calculation/bazi";
import { ziweiPaipan } from "@/lib/calculation/ziwei";
import { qimenPaipan } from "@/lib/calculation/qimen";
import { createSession } from "@/lib/agent/memory";
import type { BirthInput, FullChartData } from "@/types/chart";

export async function POST(request: Request) {
  try {
    const body: BirthInput = await request.json();
    const { year, month, day, hour, gender } = body;

    if (!year || !month || !day || hour === undefined || !gender) {
      return NextResponse.json(
        { success: false, error: { code: "MISSING_REQUIRED_FIELD", message: "缺少必填参数" } },
        { status: 400 }
      );
    }

    // 三步排盘 (可并行，此处串行以保证稳定性)
    const bazi = paipan(year, month, day, hour, gender);
    const ziwei = ziweiPaipan(year, month, day, hour, gender);
    const qimen = qimenPaipan(year, month, day, hour);

    // 创建会话
    const chartData = { sessionId: "", birthInput: body, bazi, ziwei, qimen };
    const sessionId = createSession(
      chartData,
      `${gender}命 · ${year}-${month}-${day}`
    );
    chartData.sessionId = sessionId;

    return NextResponse.json({
      success: true,
      data: chartData,
      meta: {
        processedAt: new Date().toISOString(),
        algorithmVersion: "1.0.0",
        warnings: [],
      },
    });
  } catch (err) {
    console.error("Full chart error:", err);
    return NextResponse.json(
      { success: false, error: { code: "INTERNAL_ERROR", message: "综合排盘计算异常" } },
      { status: 500 }
    );
  }
}
