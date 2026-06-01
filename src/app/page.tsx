import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-background">
      {/* 背景装饰 */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full bg-vermilion-50/20 blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] rounded-full bg-gold-50/20 blur-3xl" />
      </div>

      <div className="relative z-10 flex flex-col items-center text-center px-4">
        {/* Logo */}
        <div className="text-7xl mb-6 animate-float-up">🏮</div>

        {/* 标题 */}
        <h1 className="heading-chinese text-5xl md:text-6xl text-vermilion-700 mb-3 animate-float-up">
          玄机阁
        </h1>
        <p className="text-lg text-muted-foreground mb-2 tracking-widest animate-float-up">
          AI 命理咨询平台
        </p>
        <p className="text-sm text-muted-foreground/60 mb-12 max-w-md animate-float-up">
          八字命理 · 紫微斗数 · 奇门遁甲
          <br />
          古法排盘与现代 AI 的完美融合，为您揭开命运之谜
        </p>

        {/* CTA */}
        <Link
          href="/consult"
          className="group relative inline-flex items-center gap-3 px-10 py-4
                     bg-vermilion-500 text-white rounded-xl text-lg font-medium
                     hover:bg-vermilion-600 transition-all duration-300
                     shadow-lg shadow-vermilion-500/25 hover:shadow-vermilion-500/40
                     active:scale-[0.98] animate-float-up"
        >
          <span>🎋</span>
          <span>开始排盘咨询</span>
          <svg
            className="w-5 h-5 group-hover:translate-x-1 transition-transform"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M13 7l5 5m0 0l-5 5m5-5H6"
            />
          </svg>
        </Link>

        {/* 底部 */}
        <p className="mt-16 text-xs text-muted-foreground/40 tracking-wider">
          命由天定 · 运由己造 · 仅供娱乐与个人参考
        </p>
      </div>
    </main>
  );
}
