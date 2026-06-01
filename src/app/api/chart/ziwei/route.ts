// POST /api/chart/ziwei — 紫微斗数排盘
import { NextResponse } from "next/server";
import { ziweiPaipan } from "@/lib/calculation/ziwei";
import type { BirthInput } from "@/types/chart";
import type { ZiweiChart } from "@/types/ziwei";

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

    const chart: ZiweiChart = ziweiPaipan(year, month, day, hour, gender);

    return NextResponse.json({
      success: true,
      data: chart,
      meta: {
        processedAt: new Date().toISOString(),
        algorithmVersion: "1.0.0",
        warnings: [],
      },
    });
  } catch (err) {
    console.error("Ziwei chart error:", err);
    return NextResponse.json(
      { success: false, error: { code: "INTERNAL_ERROR", message: "紫微排盘计算异常" } },
      { status: 500 }
    );
  }
}
