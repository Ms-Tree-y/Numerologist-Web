// POST /api/chart/qimen — 奇门遁甲排盘
import { NextResponse } from "next/server";
import { qimenPaipan } from "@/lib/calculation/qimen";
import type { QimenChartRequest, QimenChartResponse } from "@/types/api";

export async function POST(request: Request) {
  try {
    const body: QimenChartRequest = await request.json();
    const { year, month, day, hour, gender, questionCategory } = body;

    if (!year || !month || !day || hour === undefined) {
      return NextResponse.json(
        { success: false, error: { code: "MISSING_REQUIRED_FIELD", message: "缺少必填参数" } },
        { status: 400 }
      );
    }

    const chart = qimenPaipan(year, month, day, hour, questionCategory);

    const response: QimenChartResponse = {
      success: true,
      data: chart,
      meta: {
        processedAt: new Date().toISOString(),
        algorithmVersion: "1.0.0",
        warnings: !questionCategory ? ["未提供问事方向，用神自动取日干"] : [],
      },
    };

    return NextResponse.json(response);
  } catch (err) {
    console.error("Qimen chart error:", err);
    return NextResponse.json(
      { success: false, error: { code: "INTERNAL_ERROR", message: "奇门排盘计算异常" } },
      { status: 500 }
    );
  }
}
