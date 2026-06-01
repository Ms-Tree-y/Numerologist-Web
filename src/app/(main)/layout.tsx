export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // 主布局: 全屏应用壳, 不包含额外导航
  // AppShell 在 consult page 内部处理双栏布局
  return <>{children}</>;
}
