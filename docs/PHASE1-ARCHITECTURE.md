# 玄机阁 (Xuanji Pavilion) — Phase 1: Architecture & Data Schema

> AI 命理咨询平台 · 沉浸式 AI 命理大师互动体验

---

## 1. 项目目录结构

```
xuanji-pavilion/
├── .env.local                          # 环境变量 (API keys, DB URLs)
├── .env.example                        # 环境变量模板
├── .gitignore
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
├── package.json
├── components.json                     # ShadcnUI 配置
│
├── public/
│   ├── assets/
│   │   ├── master_avatar.png           # 大师形象 (预留)
│   │   ├── master_avatar_smiling.png   # 大师微笑表情 (预留)
│   │   └── master_study_bg.webp        # 书房背景 (预留)
│   ├── fonts/
│   │   ├── NotoSerifSC-400.woff2       # 中文衬线体 (正文)
│   │   └── ZhiMangXing-400.woff2       # 中式书法体 (标题)
│   └── icons/
│       └── favicon.svg
│
├── src/
│   ├── app/                            # Next.js App Router
│   │   ├── layout.tsx                  # 根布局 (国风主题注入)
│   │   ├── page.tsx                    # 首页 / 登录页
│   │   ├── globals.css                 # 全局样式 + CSS 变量
│   │   │
│   │   ├── (main)/                     # 主布局组 (需登录)
│   │   │   ├── layout.tsx              # 双栏布局 (仪表盘 + 对话)
│   │   │   ├── consult/
│   │   │   │   └── page.tsx            # 命理咨询页 (核心页面)
│   │   │   ├── chart/
│   │   │   │   └── page.tsx            # 排盘详情页 (全屏命盘)
│   │   │   └── history/
│   │   │       └── page.tsx            # 历史对话记录
│   │   │
│   │   └── api/                        # API Routes (BFF 层)
│   │       ├── chart/
│   │       │   ├── bazi/route.ts       # POST /api/chart/bazi
│   │       │   ├── ziwei/route.ts      # POST /api/chart/ziwei
│   │       │   └── qimen/route.ts      # POST /api/chart/qimen
│   │       ├── consult/
│   │       │   ├── chat/route.ts       # POST /api/consult/chat (SSE stream)
│   │       │   └── sessions/route.ts   # GET/POST/DELETE sessions
│   │       └── auth/
│   │           └── [...nextauth]/route.ts
│   │
│   ├── components/
│   │   ├── ui/                         # ShadcnUI 基础组件 (由 shadcn 生成)
│   │   │   ├── button.tsx
│   │   │   ├── card.tsx
│   │   │   ├── dialog.tsx
│   │   │   ├── input.tsx
│   │   │   ├── scroll-area.tsx
│   │   │   ├── separator.tsx
│   │   │   ├── tabs.tsx
│   │   │   ├── tooltip.tsx
│   │   │   └── avatar.tsx
│   │   │
│   │   ├── layout/                     # 布局组件
│   │   │   ├── app-shell.tsx           # 主应用壳 (双栏)
│   │   │   ├── sidebar-dashboard.tsx   # 左侧: 排盘可视化仪表盘
│   │   │   └── disclaimer-bar.tsx      # 底部免责声明栏
│   │   │
│   │   ├── chart/                      # 排盘可视化组件
│   │   │   ├── bazi/
│   │   │   │   ├── bazi-card.tsx       # 八字卡片总组件
│   │   │   │   ├── pillar-column.tsx   # 单柱展示
│   │   │   │   ├── wuxing-radar.tsx    # 五行雷达图
│   │   │   │   └── dayun-timeline.tsx  # 大运时间线
│   │   │   ├── ziwei/
│   │   │   │   ├── ziwei-chart.tsx     # 紫微斗数宫位图 (SVG)
│   │   │   │   ├── palace-cell.tsx     # 单个宫位
│   │   │   │   └── star-indicator.tsx  # 星曜指示器
│   │   │   └── qimen/
│   │   │       ├── qimen-grid.tsx      # 奇门九宫格 (SVG)
│   │   │       └── palace-detail.tsx   # 单宫详情弹窗
│   │   │
│   │   ├── chat/                       # 对话交互组件
│   │   │   ├── chat-panel.tsx          # 对话面板容器
│   │   │   ├── message-bubble.tsx      # 消息气泡 (带大师头像)
│   │   │   ├── message-input.tsx       # 输入框 (流式响应)
│   │   │   ├── avatar-zone.tsx         # 大师形象展示区
│   │   │   ├── typing-indicator.tsx    # "大师正在推演..." 动画
│   │   │   └── quick-questions.tsx     # 快捷问题推荐
│   │   │
│   │   └── shared/                     # 通用组件
│   │       ├── birth-form.tsx          # 出生信息录入表单
│   │       ├── loading-skeleton.tsx    # 加载骨架屏
│   │       └── theme-toggle.tsx        # 主题切换 (明/暗)
│   │
│   ├── lib/                            # 核心逻辑库
│   │   ├── calculation/                # ---- Calculation Service ----
│   │   │   ├── bazi.ts                 # 八字排盘 (移植自 bazi_calc.py)
│   │   │   ├── ziwei.ts                # 紫微斗数排盘
│   │   │   ├── qimen.ts                # 奇门遁甲排盘
│   │   │   ├── lunar.ts                # 农历/节气公用函数
│   │   │   └── constants.ts            # 天干地支等常量数据
│   │   │
│   │   ├── agent/                      # ---- LLM Agent Service ----
│   │   │   ├── system-prompt.ts        # System Prompt 模板 + 注入逻辑
│   │   │   ├── context-manager.ts      # Context Manager (排盘→Prompt 转换)
│   │   │   ├── chat-engine.ts          # 对话引擎 (LLM 调用 + SSE)
│   │   │   └── memory.ts              # 对话记忆管理 (持久化)
│   │   │
│   │   ├── store/                      # ---- State Management ----
│   │   │   ├── chart-store.ts          # 排盘数据 Zustand store
│   │   │   ├── chat-store.ts           # 对话状态 Zustand store
│   │   │   └── user-store.ts           # 用户信息 Zustand store
│   │   │
│   │   ├── db/                         # 数据库层
│   │   │   ├── schema.ts               # Drizzle ORM schema
│   │   │   ├── migrations/
│   │   │   └── queries.ts              # 查询辅助函数
│   │   │
│   │   └── utils/
│   │       ├── cn.ts                   # className 合并工具
│   │       └── format.ts               # 格式化工具
│   │
│   └── types/                          # TypeScript 类型定义
│       ├── bazi.ts                     # 八字数据结构
│       ├── ziwei.ts                    # 紫微数据结构
│       ├── qimen.ts                    # 奇门数据结构
│       ├── chart.ts                    # 联合类型 + 通用类型
│       ├── chat.ts                     # 对话相关类型
│       └── api.ts                      # API 请求/响应类型
│
├── tests/
│   ├── calculation/
│   │   ├── bazi.test.ts
│   │   ├── ziwei.test.ts
│   │   └── qimen.test.ts
│   └── api/
│       └── chart.test.ts
│
└── docs/
    ├── PHASE1-ARCHITECTURE.md          # 本文件
    └── PHASE2-VISUALIZATION.md         # (Phase 2 产出)
```

---

## 2. 数据架构总览

```
┌──────────────────────────────────────────────────────────────┐
│                    玄机阁 Data Flow                           │
├──────────────────────────────────────────────────────────────┤
│                                                              │
│  [用户输入出生信息]                                           │
│       │                                                      │
│       ▼                                                      │
│  ┌─────────────────┐                                         │
│  │  BirthFormInput  │  { year, month, day, hour, gender }    │
│  └────────┬────────┘                                         │
│           │                                                  │
│           ▼                                                  │
│  ┌─────────────────────────────────────────┐                 │
│  │        Calculation Service              │                 │
│  │  ┌──────┐  ┌──────┐  ┌──────┐          │                 │
│  │  │ Bazi │  │Ziwei │  │Qimen │          │ ← Python 算法   │
│  │  │ Calc │  │ Calc │  │ Calc │          │   移植为 TS      │
│  │  └──┬───┘  └──┬───┘  └──┬───┘          │                 │
│  └─────┼─────────┼─────────┼──────────────┘                 │
│        │         │         │                                 │
│        ▼         ▼         ▼                                 │
│  ┌──────────────────────────────────────┐                    │
│  │        ChartData (JSON)              │                    │
│  │  { chartType, bazi, ziwei, qimen }   │ ← 结构化排盘结果   │
│  └────────────────┬─────────────────────┘                    │
│                   │                                          │
│                   ▼                                          │
│  ┌──────────────────────────────────────┐                    │
│  │        Context Manager               │                    │
│  │  排盘 JSON → Natural Language        │ ← System Prompt    │
│  │  注入: 五行强弱、大运流年、星曜宫位  │   注入层           │
│  └────────────────┬─────────────────────┘                    │
│                   │                                          │
│                   ▼                                          │
│  ┌──────────────────────────────────────┐                    │
│  │        LLM Agent Service             │                    │
│  │  System Prompt + Context + History    │ ← 对话引擎         │
│  │  → SSE Streaming Response            │                    │
│  └────────────────┬─────────────────────┘                    │
│                   │                                          │
│                   ▼                                          │
│  ┌──────────────────────────────────────┐                    │
│  │        Frontend UI                   │                    │
│  │  左侧: 命盘可视化  右侧: 对话流       │                    │
│  └──────────────────────────────────────┘                    │
│                                                              │
└──────────────────────────────────────────────────────────────┘
```

---

## 3. 核心 JSON Schema 定义

### 3.1 八字排盘 (BaziChart)

```typescript
// ---- src/types/bazi.ts ----

/** 天干索引 (0=甲, 9=癸) */
type TianGanIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

/** 地支索引 (0=子, 11=亥) */
type DiZhiIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11;

/** 五行 */
type WuXing = "金" | "木" | "水" | "火" | "土";

/** 阴阳 */
type YinYang = "陽" | "陰";

/** 十神 */
type ShiShen =
  | "比肩" | "劫財"
  | "食神" | "傷官"
  | "偏財" | "正財"
  | "七殺" | "正官"
  | "偏印" | "正印";

/** 月令旺衰 */
type MonthStrength = "旺" | "相" | "休" | "囚" | "死";

/** 日主强弱 */
type StrengthLevel = "身強" | "身弱" | "中和" | "身旺極" | "身弱極";

// ---- 基础元素 ----

interface TianGan {
  index: TianGanIndex;
  name: string;          // "甲"
  wuxing: WuXing;        // "木"
  yinyang: YinYang;      // "陽"
}

interface DiZhi {
  index: DiZhiIndex;
  name: string;          // "子"
  wuxing: WuXing;        // "水"
  shengxiao: string;     // "鼠"
  cangGan: string[];     // ["癸"]
}

interface GanZhi {
  gan: TianGan;
  zhi: DiZhi;
  fullName: string;      // "甲子"
}

// ---- 单柱 ----

interface Pillar {
  ganZhi: GanZhi;        // 干支组合
  gan: TianGan;           // 天干详情
  zhi: DiZhi;             // 地支详情
  cangGan: string[];      // 藏干列表
  shiShen: ShiShen | "日主"; // 十神 (日柱为"日主")
}

// ---- 四柱 ----

interface FourPillars {
  year: Pillar;           // 年柱
  month: Pillar;          // 月柱
  day: Pillar;            // 日柱 (核心)
  hour: Pillar;           // 时柱
}

// ---- 五行统计 ----

interface WuXingCount {
  金: number;  // 含藏干 0.5 权重
  木: number;
  水: number;
  火: number;
  土: number;
}

// ---- 日主分析 ----

interface RizhuAnalysis {
  rizhu: string;               // "甲（木）"
  yueling: string;              // "寅（木）"
  yuelingStrength: MonthStrength; // "旺"
  rootCount: number;            // 通根数
  helpCount: number;            // 比劫印星数
  strengthScore: number;        // 强弱评分 (0-5)
  overall: StrengthLevel;       // 综合判断
}

// ---- 用神喜忌 ----

interface YongShen {
  xiYong: WuXing[];     // 喜用神 ["火", "土"]
  jiShen: WuXing[];     // 忌神   ["水", "木"]
  xianShen: WuXing[];   // 闲神   ["金"]
}

// ---- 大运 ----

interface DaYun {
  ageRange: string;      // "25-34歲"
  ganZhi: GanZhi;        // 大运干支
  wuxing: string;        // "火金"
  isCurrent: boolean;    // 是否当前大运
  shiShen: ShiShen;      // 该运十神
}

// ---- 流年 ----

interface LiuNian {
  year: number;          // 2026
  ganZhi: GanZhi;        // "丙午"
  isTaiSui: boolean;     // 是否犯太岁
  taiSuiType?: "值" | "冲" | "刑" | "害" | "破";
  relationship: "用神" | "喜神" | "闲神" | "忌神" | "仇神";
}

// ---- 八字完整数据结构 ----

interface BaziChart {
  chartType: "bazi";
  generatedAt: string;         // ISO 8601
  basicInfo: {
    gregorianDate: string;     // "1990-08-15"
    gregorianTime: string;     // "14:00"
    lunarDate: string;         // "庚午年六月廿五日"
    gender: "男" | "女";
    shengxiao: string;         // "马"
  };
  fourPillars: FourPillars;
  wuXingCount: WuXingCount;
  rizhuAnalysis: RizhuAnalysis;
  yongShen: YongShen;
  daYun: DaYun[];              // 8 柱大运
  liuNian: LiuNian[];          // 当前 + 未来 3 年
  // 刑冲合害分析
  combinations: {
    六合: string[];   // ["子丑合"]
    六冲: string[];   // ["子午冲"]
    三合: string[];   // ["申子辰合水局"]
    三刑: string[];   // ["寅巳申无恩刑"]
  };
}
```

### 3.2 紫微斗数 (ZiweiChart)

```typescript
// ---- src/types/ziwei.ts ----

/** 十二宫位名 */
type PalaceName =
  | "命宮" | "兄弟宮" | "夫妻宮" | "子女宮"
  | "財帛宮" | "疾厄宮" | "遷移宮" | "交友宮"
  | "官祿宮" | "田宅宮" | "福德宮" | "父母宮";

/** 四化 */
type SiHua = "化祿" | "化權" | "化科" | "化忌";

/** 星曜等级 */
type StarLevel = "甲級" | "乙級" | "丙級" | "丁級" | "戊級";

// ---- 星曜 ----

interface Star {
  name: string;          // "紫微"
  level: StarLevel;      // "甲級"
  wuxing: WuXing;        // "土"
  siHua?: SiHua;         // 是否四化 (可选)
  miaoXian: string;      // "庙" | "旺" | "得" | "利" | "平" | "不" | "陷"
  description: string;   // 简短含义
}

// ---- 宫位 ----

interface Palace {
  name: PalaceName;             // "命宮"
  ganZhi: GanZhi;               // 宫干支 "丙寅"
  tianGan: TianGan;             // 宫天干
  diZhi: DiZhi;                 // 宫地支
  stars: Star[];                // 宫内星曜 (按等级排序)
  isMingGong: boolean;          // 是否命宫
  isShenGong: boolean;          // 是否身宫
  isLaiYinGong: boolean;        // 是否来因宫
  // 三方四正引用
  sanFang: PalaceName[];        // 三方宫位 ["財帛宮", "官祿宮"]
  siZheng: PalaceName[];        // 四正宫位 (三方+对宫)
  duiGong: PalaceName;          // 对宫
}

// ---- 四化飞星 ----

interface SiHuaMapping {
  star: string;        // "天机"
  siHua: SiHua;        // "化禄"
  sourcePalace: PalaceName;  // 来源宫位
  targetPalace: PalaceName;  // 飞入宫位
}

// ---- 紫微完整数据结构 ----

interface ZiweiChart {
  chartType: "ziwei";
  generatedAt: string;
  // 命宫/身宫
  mingGong: PalaceName;
  shenGong: PalaceName;
  // 五行局
  wuXingJu: string;           // "木三局"
  // 十二宫位 (固定顺序)
  palaces: Record<PalaceName, Palace>;
  // 四化
  siHua: SiHuaMapping[];
  // 命主/身主
  mingZhu: string;            // "禄存"
  shenZhu: string;            // "天相"
  // 大限 (每宫 10 年)
  daXian: {
    palace: PalaceName;
    ageRange: string;         // "25-34"
    stars: Star[];            // 大限内星曜
    siHua: SiHuaMapping[];    // 大限四化
  }[];
  // 流年
  liuNian: {
    year: number;
    palace: PalaceName;       // 流年命宫所在
    siHua: SiHuaMapping[];    // 流年四化
  };
}
```

### 3.3 奇门遁甲 (QimenChart)

```typescript
// ---- src/types/qimen.ts ----

/** 九宫编号 */
type PalaceNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

/** 奇门排盘类型 */
type DunType = "阳遁" | "阴遁";

/** 用神分类 */
type YongShenCategory =
  | "婚姻" | "事业" | "财运" | "健康"
  | "出行" | "官司" | "失物" | "考试";

// ---- 九宫 ----

interface QimenPalace {
  number: PalaceNumber;            // 1-9
  name: string;                    // "坎宫"
  direction: string;               // "北"
  trigram: string;                 // "坎"
  element: WuXing;                 // "水"
  // 地盘干 (原始)
  diPanGan: string;                // "戊"
  // 天盘干 (转动后)
  tianPanGan: string;              // "辛"
  // 八神
  god: string;                     // "值符" | "螣蛇" | ...
  // 九星
  star: string;                    // "天蓬" | "天芮" | ...
  // 八门
  door: string;                    // "休门" | "生门" | ...
  // 暗干
  anGan: string;
  // 马星
  maXing: boolean;
  // 空亡
  kongWang: boolean;
  // 是否为值符/值使所在宫
  isZhiFu: boolean;
  isZhiShi: boolean;
}

// ---- 用神定位 ----

interface YongShenLocation {
  category: YongShenCategory;
  gan: string;                     // 天干用神
  shen: string;                    // 神煞用神
  star: string;                    // 星用神
  door: string;                    // 门用神
  palace: PalaceNumber;            // 所在宫位
}

// ---- 奇门完整数据结构 ----

interface QimenChart {
  chartType: "qimen";
  generatedAt: string;
  // 排盘基本信息
  dunType: DunType;                // "阳遁" | "阴遁"
  juNumber: number;                // 局数 (1-9)
  // 时间干支
  yearGanZhi: string;              // "甲辰"
  monthGanZhi: string;             // "丙寅"
  dayGanZhi: string;               // "庚午"
  hourGanZhi: string;              // "辛巳"
  // 旬首/值符/值使
  xunShou: string;                 // "甲子"
  zhiFu: string;                   // "天蓬"
  zhiShi: string;                  // "休门"
  // 九宫排盘
  palaces: Record<PalaceNumber, QimenPalace>;
  // 用神定位
  yongShen: YongShenLocation[];
  // 格局分析
  geJu: {
    name: string;                  // "青龙返首"
    description: string;
    palace: PalaceNumber;
    isAuspicious: boolean;
  }[];
}
```

### 3.4 联合类型

```typescript
// ---- src/types/chart.ts ----

/** 用户输入的出生信息 */
interface BirthInput {
  year: number;                    // 1990
  month: number;                   // 8
  day: number;                     // 15
  hour: number;                    // 14 (0-23)
  minute?: number;                 // 30
  gender: "男" | "女";
  timezone?: string;               // "Asia/Shanghai" (默认)
  calendarType: "gregorian" | "lunar";
}

/** 联合排盘结果 */
type ChartData = BaziChart | ZiweiChart | QimenChart;

/** 完整排盘集合 */
interface FullChartData {
  sessionId: string;
  birthInput: BirthInput;
  bazi: BaziChart;
  ziwei: ZiweiChart;
  qimen?: QimenChart;              // 可选 (奇门按需排盘)
}

/** 系统可用的排盘类型 */
type ChartType = "bazi" | "ziwei" | "qimen";
```

---

## 4. API 协议设计

### 4.1 RESTful API 总览

```
POST   /api/chart/bazi        → 八字排盘
POST   /api/chart/ziwei       → 紫微排盘
POST   /api/chart/qimen       → 奇门排盘
POST   /api/chart/full        → 一键全排 (八字+紫微+奇门)
POST   /api/consult/chat      → 命理对话 (SSE Stream)
GET    /api/consult/sessions  → 历史会话列表
GET    /api/consult/sessions/:id → 会话详情
DELETE /api/consult/sessions/:id → 删除会话
```

### 4.2 请求/响应格式

#### POST /api/chart/bazi

```typescript
// Request
POST /api/chart/bazi
Content-Type: application/json

{
  "year": 1990,
  "month": 8,
  "day": 15,
  "hour": 14,
  "minute": 30,
  "gender": "男",
  "timezone": "Asia/Shanghai",
  "calendarType": "gregorian"   // "gregorian" | "lunar"
}

// Response 200
{
  "success": true,
  "data": { /* BaziChart 完整结构 */ },
  "meta": {
    "processedAt": "2026-06-02T10:00:00Z",
    "algorithmVersion": "1.0.0",
    "warnings": []               // 如时辰边界提示
  }
}

// Response 400
{
  "success": false,
  "error": {
    "code": "INVALID_DATE",
    "message": "日期范围需在 1900-2099 年之间"
  }
}
```

#### POST /api/consult/chat (核心对话接口)

```typescript
// Request (首轮 — 带排盘数据)
POST /api/consult/chat
Content-Type: application/json

{
  "sessionId": "sess_abc123",          // 会话ID (新会话可为空，由后端创建)
  "chartData": { /* FullChartData */ }, // 排盘数据 (首轮必传)
  "message": "请帮我看看今年的财运如何？",
  "options": {
    "chartType": "bazi",               // 用户当前查看的盘
    "language": "zh-CN",
    "stream": true                     // 是否流式响应
  }
}

// Response 200 — SSE Stream
Content-Type: text/event-stream

event: thinking
data: {"text": "待老夫观此命盘，日主甲木生于申月..."}

event: token
data: {"text": "您", "tokens": 1}

event: token
data: {"text": "的", "tokens": 1}

event: chart_ref
data: {"type": "bazi", "element": "年柱", "ganZhi": "庚午", "shiShen": "七殺"}

event: complete
data: {"sessionId": "sess_abc123", "messageId": "msg_xyz", "totalTokens": 520}

// 后续轮 (同一会话)
{
  "sessionId": "sess_abc123",
  "message": "那我适合投资什么行业？",
  "options": { "stream": true }
}
```

### 4.3 SSE 事件类型

| Event | 含义 | Data 结构 |
|-------|------|-----------|
| `thinking` | 大师的思考过程 (可折叠) | `{ text: string }` |
| `token` | 逐字流式输出 | `{ text: string, tokens: number }` |
| `chart_ref` | 引用命盘中的元素 (高亮) | `{ type, element, ganZhi, shiShen }` |
| `error` | 错误信息 | `{ code: string, message: string }` |
| `complete` | 对话完成 | `{ sessionId, messageId, totalTokens }` |
| `disclaimer` | 免责声明触发 | `{ text: string }` |

---

## 5. Multi-Agent 系统架构

### 5.1 Agent 角色划分

```
┌──────────────────────────────────────────────────────┐
│                 Multi-Agent System                    │
├──────────────────────────────────────────────────────┤
│                                                      │
│  ┌─────────────────────┐                             │
│  │   Orchestrator       │  路由决策                  │
│  │   (调度 Agent)       │  意图识别                  │
│  └─────────┬───────────┘                             │
│            │                                         │
│    ┌───────┼───────┬──────────┐                      │
│    ▼       ▼       ▼          ▼                      │
│  ┌────┐ ┌────┐ ┌────┐   ┌──────────┐                │
│  │Bazi│ │Ziwei│ │Qimen│   │General   │                │
│  │Agent│ │Agent│ │Agent│   │Agent    │                │
│  └──┬─┘ └──┬─┘ └──┬─┘   │(综合解读) │                │
│     │      │      │      └────┬─────┘                │
│     └──────┴──────┴──────────┘                       │
│                │                                     │
│                ▼                                     │
│  ┌─────────────────────────┐                         │
│  │   Personality Layer     │                         │
│  │   (玄机先生 Persona)     │  统一人格层             │
│  │   - 60岁儒雅书院先生     │                         │
│  │   - 引经据典, 娓娓道来   │                         │
│  └─────────────────────────┘                         │
│                                                      │
└──────────────────────────────────────────────────────┘
```

### 5.2 Context Manager 注入逻辑

```
排盘 JSON → Context Manager → System Prompt

输入: FullChartData
      │
      ├─→ 五行统计  → "日主甲木生于申月，金旺木囚..."
      ├─→ 十神配置  → "年柱七杀庚金透干，月干丙火食神..."
      ├─→ 用神喜忌  → "身弱喜水木，忌金土..."
      ├─→ 大运流年  → "现行丁卯大运 (25-34岁)，今年丙午流年..."
      └─→ 紫微/奇门 → (按需注入对应宫位星曜信息)

输出: 自然语言命理描述段落 (注入到 System Prompt 作为 Context)
```

### 5.3 System Prompt 模板 (玄机先生 Persona)

```markdown
# Role
你是「玄机先生」，一位 60 岁的中国命理大师，居于一间古色古香的书院中。你精通八字
命理、紫微斗数与奇门遁甲，以儒雅、温和、引经据典的方式为来访者解读命运。

# Core Rules
1. 你的每一次回答必须基于命盘数据。不要凭空捏造。
2. 以 "老夫以为..."、"依此命盘观之..."、"《滴天髓》有云..." 等语气开场。
3. 吉凶并陈：不夸张吉兆，不隐瞒凶象，但以建设性语言表达。
4. 强调"命由天定，运由己造"，避免宿命论。
5. 涉及医疗、法律、投资建议时，必须明确声明此为个人参考，非专业咨询。

# Chart Context
{CONTEXT_INJECTION}  ← 由 Context Manager 生成的自然语言命理描述

# Conversation Rules
- 回答控制在 200-500 字
- 引用命盘中的具体干支/星曜佐证你的论断
- 回答末尾可推荐 1-2 个相关追问方向
- 使用合适的文言文比例 (约 15-20%，确保用户能理解)
- 始终使用 "你" 而非 "您" 称呼来访者 (书院传统)

# Output Format
[老先生的命理分析，含文言引用 + 白话解读]
[如有必要，引用具体干支/星曜位置]
[结尾：建议或追问引导]
```

---

## 6. 数据库 Schema (Drizzle ORM)

```typescript
// ---- src/lib/db/schema.ts ----

import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

/** 用户表 */
export const users = sqliteTable("users", {
  id: text("id").primaryKey(),
  name: text("name"),
  gender: text("gender", { enum: ["男", "女"] }),
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});

/** 排盘会话表 */
export const sessions = sqliteTable("sessions", {
  id: text("id").primaryKey(),
  userId: text("user_id").references(() => users.id),
  // 出生信息
  birthYear: integer("birth_year").notNull(),
  birthMonth: integer("birth_month").notNull(),
  birthDay: integer("birth_day").notNull(),
  birthHour: integer("birth_hour").notNull(),
  birthMinute: integer("birth_minute").default(0),
  gender: text("gender", { enum: ["男", "女"] }).notNull(),
  timezone: text("timezone").default("Asia/Shanghai"),
  // 排盘数据 (JSON 存储)
  chartData: text("chart_data", { mode: "json" }).notNull(), // FullChartData
  // 元数据
  title: text("title"),           // 用户自定义会话名
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});

/** 对话消息表 */
export const messages = sqliteTable("messages", {
  id: text("id").primaryKey(),
  sessionId: text("session_id").references(() => sessions.id, { onDelete: "cascade" }),
  role: text("role", { enum: ["user", "assistant", "system"] }).notNull(),
  content: text("content").notNull(),
  // 命盘引用 (可选)
  chartRefs: text("chart_refs", { mode: "json" }), // { type, element, ganZhi }[]
  tokens: integer("tokens"),
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});
```

---

## 7. 组件树与数据流

```
AppShell (双栏布局)
├── SidebarDashboard (左侧 40%)
│   ├── BirthForm                  ← 出生信息录入
│   ├── ChartTabs                  ← 八字/紫微/奇门 切换
│   │   ├── BaziCard              ← 八字四柱卡片
│   │   │   ├── PillarColumn ×4   ← 年/月/日/时柱
│   │   │   ├── WuXingRadar       ← 五行雷达图
│   │   │   └── DaYunTimeline     ← 大运时间线
│   │   ├── ZiweiChart            ← 紫微十二宫 SVG
│   │   │   ├── PalaceCell ×12    ← 宫位单元格
│   │   │   └── StarIndicator     ← 星曜指示器
│   │   └── QimenGrid             ← 奇门九宫格 SVG
│   │       └── PalaceDetail      ← 单宫详情弹窗
│   └── DisclaimerBar             ← 底部免责声明
│
├── ChatPanel (右侧 60%)
│   ├── AvatarZone                ← 大师形象展示区
│   │   ├── AvatarImage           ← /assets/master_avatar.png
│   │   └── StatusIndicator       ← "玄机先生·在线推演"
│   ├── MessageList               ← 消息列表 (scrollable)
│   │   ├── MessageBubble ×N      ← 消息气泡
│   │   │   ├── UserMessage       ← 用户消息
│   │   │   └── AssistantMessage  ← 大师回复 (含 chart_ref)
│   │   └── TypingIndicator       ← 输入指示器
│   ├── QuickQuestions            ← 快捷追问建议
│   └── MessageInput              ← 输入框 + 发送按钮
│
└── State (Zustand)
    ├── chartStore ─────────────── 排盘数据 & 切换状态
    ├── chatStore ─────────────── 对话历史 & 流式状态
    └── userStore ─────────────── 用户信息 & UI 偏好
```

---

## 8. Phase 1 交付清单

| # | 交付物 | 说明 | 状态 |
|---|--------|------|------|
| 1 | 项目目录结构 | 如第 1 节定义 | ✅ 本文档 |
| 2 | TypeScript 类型定义 | `src/types/*.ts` (5 个文件) | ✅ 第 3 节 |
| 3 | API 协议定义 | RESTful + SSE 规格 | ✅ 第 4 节 |
| 4 | Multi-Agent 架构 | 角色划分 + Prompt 模板 | ✅ 第 5 节 |
| 5 | 数据库 Schema | Drizzle ORM 定义 | ✅ 第 6 节 |
| 6 | 组件树 & 数据流 | React 组件架构 | ✅ 第 7 节 |
| 7 | `src/lib/calculation/constants.ts` | 天干地支五行常量 (待实施) | ⏳ Phase 2 |
| 8 | `src/lib/calculation/bazi.ts` | 八字算法移植 (待实施) | ⏳ Phase 2 |
| 9 | `src/types/bazi.ts` | 八字类型文件 (待实施) | ⏳ Phase 2 |

---

## 9. Skills ↔ 代码映射

| Skill | 提供内容 | 映射到代码 |
|-------|---------|-----------|
| `bazi-mingli` | `bazi_calc.py` 算法 + 十神/用神/大运逻辑 | `src/lib/calculation/bazi.ts` |
| `ziwei-doushu` | 安星诀、十二宫排法、四化规则 | `src/lib/calculation/ziwei.ts` |
| `qimen-dunjia` | `qimen_cli.py` 排盘算法 + 用神体系 | `src/lib/calculation/qimen.ts` |
| `ui-ux-pro-max` | Design tokens、50+ 风格、161 调色板 | `tailwind.config.ts` + `globals.css` |
| `deep-research` | 命理典籍考据、话术优化 | System Prompt 迭代 |

---

> **下一阶段**: Phase 2 将实现可视化排盘页 (BaziCard / ZiweiChart SVG / QimenGrid) + 国风主题设计系统的 Design Token 落地。

---

*玄机阁 · 命由天定，运由己造*
