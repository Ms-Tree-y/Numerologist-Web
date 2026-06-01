"use client";

import type { ReactNode } from "react";

interface AppShellProps {
  /** 左侧仪表盘 */
  sidebar: ReactNode;
  /** 右侧对话面板 */
  chatPanel: ReactNode;
  /** 底部免责声明 */
  disclaimer?: ReactNode;
}

export function AppShell({ sidebar, chatPanel, disclaimer }: AppShellProps) {
  return (
    <div className="h-screen flex flex-col overflow-hidden bg-background">
      {/* 主内容区 */}
      <div className="flex-1 flex overflow-hidden">
        {/* 左侧: 排盘仪表盘 (40%) */}
        <div className="w-[40%] min-w-[360px] max-w-[520px] flex-shrink-0">
          {sidebar}
        </div>

        {/* 右侧: 对话面板 (60%) */}
        <div className="flex-1 min-w-0">
          {chatPanel}
        </div>
      </div>

      {/* 底部: 免责声明 */}
      {disclaimer && (
        <div className="flex-shrink-0">{disclaimer}</div>
      )}
    </div>
  );
}
