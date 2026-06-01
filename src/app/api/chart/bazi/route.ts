// POST /api/chart/bazi — 八字排盘
import { NextResponse } from "next/server";
import { paipan } from "@/lib/calculation/bazi";
import type { BirthInput } from "@/types/chart";
import type { BaziChart } from "@/types/bazi";

export async function POST(request: Request) {
  try {
    const body: BirthInput = await request.json();
    const { year, month, day, hour, minute, gender } = body;

    // 参数校验
    if (!year || !month || !day || hour === undefined || !gender) {
      return NextResponse.json(
        { success: false, error: { code: "MISSING_REQUIRED_FIELD", message: "缺少必填参数" } },
        { status: 400 }
      );
    }

    if (year < 1900 || year > 2099) {
      return NextResponse.json(
        { success: false, error: { code: "DATE_OUT_OF_RANGE", message: "日期范围需在 1900-2099 年之间" } },
        { status: 400 }
      );
    }

    // 排盘
    const chart: BaziChart = paipan(year, month, day, hour, gender);

    return NextResponse.json({
      success: true,
      data: chart,
      meta: {
        processedAt: new Date().toISOString(),
        algorithmVersion: "1.0.0",
        warnings: minute === undefined ? ["分钟未提供，可能影响时柱精度"] : [],
      },
    });
  } catch (err) {
    console.error("Bazi chart error:", err);
    return NextResponse.json(
      { success: false, error: { code: "INTERNAL_ERROR", message: "排盘计算异常" } },
      { status: 500 }
    );
  }
}
