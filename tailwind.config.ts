import type { Config } from "tailwindcss";
import animate from "tailwindcss-animate";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      // ============================================================
      // 玄机阁 · 东方美学色彩体系
      // ============================================================
      colors: {
        // 主色调 — 朱砂红 (印章、楹联)
        vermilion: {
          50: "#fef6f0",
          100: "#fde8d8",
          200: "#faccaf",
          300: "#f6a87d",
          400: "#f07b49",
          500: "#ec5a27",
          600: "#d63e1a", // primary
          700: "#b22e18",
          800: "#8e271b",
          900: "#732319",
          950: "#3e0f0a",
        },
        // 辅助色 — 墨色 / 宣纸色
        ink: {
          50: "#f7f5f0", // 宣纸白
          100: "#ede8d8",
          200: "#dbd1b8",
          300: "#c4b593",
          400: "#ad9a74",
          500: "#9c8761",
          600: "#7a694b",
          700: "#5e503b",
          800: "#4a3f30",
          900: "#3a3227", // 墨色
          950: "#1f1a13", // 浓墨
        },
        // 点缀色 — 琉璃金
        gold: {
          50: "#fdfaef",
          100: "#faf2d5",
          200: "#f4e3a5",
          300: "#ebcf6c",
          400: "#e0b840",
          500: "#c99a2a", // accent
          600: "#a97b22",
          700: "#885d1e",
          800: "#6d4b1f",
          900: "#593e1e",
          950: "#32200e",
        },
        // 辅助色 — 青瓷 (冷静、智慧)
        celadon: {
          50: "#f2f7f3",
          100: "#dfede0",
          200: "#c0dbc3",
          300: "#96c19b",
          400: "#6ba373",
          500: "#4b8857",
          600: "#386d43", // secondary
          700: "#2e5737",
          800: "#27462e",
          900: "#203a27",
          950: "#0e2014",
        },
        // 五行色
        "wu-xing": {
          wood: "#4a7c59",  // 木·青
          fire: "#c5302f",  // 火·赤
          earth: "#c49a2c", // 土·黄
          metal: "#b8b8b8", // 金·白
          water: "#2c5282", // 水·黑/蓝
        },
        // 语义色覆盖
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
      },

      // ============================================================
      // 字体系统
      // ============================================================
      fontFamily: {
        // 正文: 宋体/明体风格
        body: [
          '"Noto Serif SC"',
          "Georgia",
          '"Times New Roman"',
          "serif",
        ],
        // 标题: 中式书法风格 (fallback to serif)
        display: [
          '"Zhi Mang Xing"',
          '"Ma Shan Zheng"',
          '"Noto Serif SC"',
          "serif",
        ],
        // UI 辅助文字
        sans: [
          '"PingFang SC"',
          '"Microsoft YaHei"',
          '"Noto Sans SC"',
          "system-ui",
          "sans-serif",
        ],
        // 等宽 (干支/数字)
        mono: [
          '"JetBrains Mono"',
          '"Fira Code"',
          "monospace",
        ],
      },

      // ============================================================
      // 动画 & 过渡
      // ============================================================
      keyframes: {
        "ink-spread": {
          "0%": { transform: "scale(0.95)", opacity: "0" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
        "brush-stroke": {
          "0%": { width: "0%" },
          "100%": { width: "100%" },
        },
        "float-up": {
          "0%": { transform: "translateY(8px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
        "candle-flicker": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.85" },
        },
        "slow-scroll": {
          "0%": { transform: "translateY(0)" },
          "100%": { transform: "translateY(-50%)" },
        },
        "palace-glow": {
          "0%, 100%": { boxShadow: "0 0 8px rgba(201, 154, 42, 0.3)" },
          "50%": { boxShadow: "0 0 16px rgba(201, 154, 42, 0.6)" },
        },
      },
      animation: {
        "ink-spread": "ink-spread 0.5s ease-out",
        "brush-stroke": "brush-stroke 1.2s ease-out forwards",
        "float-up": "float-up 0.6s ease-out",
        "candle-flicker": "candle-flicker 3s ease-in-out infinite",
        "slow-scroll": "slow-scroll 60s linear infinite",
        "palace-glow": "palace-glow 3s ease-in-out infinite",
      },

      // ============================================================
      // 背景纹理
      // ============================================================
      backgroundImage: {
        "rice-paper": "url('/assets/textures/rice-paper.png')",
        "silk": "url('/assets/textures/silk.png')",
        "wood-grain": "url('/assets/textures/wood-grain.png')",
        "cloud-pattern": "url('/assets/svg/cloud-pattern.svg')",
      },

      // ============================================================
      // 边框 & 阴影
      // ============================================================
      boxShadow: {
        "inner-glow": "inset 0 0 24px rgba(201, 154, 42, 0.08)",
        "card-hover": "0 8px 32px rgba(0, 0, 0, 0.12)",
        "palace": "0 0 0 1px rgba(201, 154, 42, 0.2), 0 2px 8px rgba(0,0,0,0.06)",
      },
      borderRadius: {
        "chinese": "2px 8px 2px 8px", // 中式卷轴不规则圆角
      },
    },
  },
  plugins: [animate],
};

export default config;
