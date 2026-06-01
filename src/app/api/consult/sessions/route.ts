// GET /api/consult/sessions — 历史会话列表
// POST /api/consult/sessions — 创建会话 (手动)
// DELETE /api/consult/sessions/:id — 删除会话

import { NextResponse } from "next/server";
import { listSessions, deleteSession } from "@/lib/agent/memory";

export async function GET() {
  try {
    const sessionList = listSessions();
    return NextResponse.json({
      sessions: sessionList,
      total: sessionList.length,
    });
  } catch (err) {
    console.error("List sessions error:", err);
    return NextResponse.json(
      { error: "获取会话列表失败" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json(
        { success: false, error: { code: "MISSING_ID", message: "缺少会话 ID" } },
        { status: 400 }
      );
    }

    const deleted = deleteSession(id);
    return NextResponse.json({
      success: deleted,
      data: null,
    });
  } catch (err) {
    console.error("Delete session error:", err);
    return NextResponse.json(
      { error: "删除会话失败" },
      { status: 500 }
    );
  }
}
