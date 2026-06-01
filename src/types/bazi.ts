// ============================================================
// 八字命理 (Bazi / Four Pillars of Destiny) 类型定义
// 对应 Skill: bazi-mingli
// ============================================================

/** 天干索引 (0=甲, 1=乙, ..., 9=癸) */
export type TianGanIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

/** 地支索引 (0=子, 1=丑, ..., 11=亥) */
export type DiZhiIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11;

/** 五行 */
export type WuXing = "金" | "木" | "水" | "火" | "土";

/** 阴阳 */
export type YinYang = "陽" | "陰";

/** 十神 */
export type ShiShen =
  | "比肩"
  | "劫財"
  | "食神"
  | "傷官"
  | "偏財"
  | "正財"
  | "七殺"
  | "正官"
  | "偏印"
  | "正印";

/** 月令旺衰 */
export type MonthStrength = "旺" | "相" | "休" | "囚" | "死";

/** 日主强弱等级 */
export type StrengthLevel = "身強" | "身弱" | "中和" | "身旺極" | "身弱極";

// ---- 基础元素 ----

export interface TianGan {
  index: TianGanIndex;
  name: string; // "甲"
  wuxing: WuXing;
  yinyang: YinYang;
}

export interface DiZhi {
  index: DiZhiIndex;
  name: string; // "子"
  wuxing: WuXing;
  shengxiao: string; // "鼠"
  cangGan: string[]; // ["癸"]
}

export interface GanZhi {
  gan: TianGan;
  zhi: DiZhi;
  fullName: string; // "甲子"
}

// ---- 四柱 ----

export interface Pillar {
  ganZhi: GanZhi;
  gan: TianGan;
  zhi: DiZhi;
  cangGan: string[];
  shiShen: ShiShen | "日主";
}

export interface FourPillars {
  year: Pillar;
  month: Pillar;
  day: Pillar;
  hour: Pillar;
}

// ---- 五行统计 ----

export interface WuXingCount {
  金: number;
  木: number;
  水: number;
  火: number;
  土: number;
}

// ---- 日主分析 ----

export interface RizhuAnalysis {
  rizhu: string; // "甲（木）"
  yueling: string; // "寅（木）"
  yuelingStrength: MonthStrength;
  rootCount: number;
  helpCount: number;
  strengthScore: number; // 0-5
  overall: StrengthLevel;
}

// ---- 用神喜忌 ----

export interface YongShen {
  xiYong: WuXing[];
  jiShen: WuXing[];
  xianShen: WuXing[];
}

// ---- 大运 ----

export interface DaYun {
  ageRange: string; // "25-34歲"
  ganZhi: GanZhi;
  wuxing: string; // "火金"
  isCurrent: boolean;
  shiShen: ShiShen;
}

// ---- 流年 ----

export interface LiuNian {
  year: number;
  ganZhi: GanZhi;
  isTaiSui: boolean;
  taiSuiType?: "值" | "冲" | "刑" | "害" | "破";
  relationship: "用神" | "喜神" | "闲神" | "忌神" | "仇神";
}

// ---- 刑冲合害 ----

export interface Combinations {
  六合: string[];
  六冲: string[];
  三合: string[];
  三刑: string[];
}

// ---- 八字完整数据结构 ----

export interface BaziChart {
  chartType: "bazi";
  generatedAt: string; // ISO 8601
  basicInfo: {
    gregorianDate: string; // "1990-08-15"
    gregorianTime: string; // "14:00"
    lunarDate: string; // "庚午年六月廿五日"
    gender: "男" | "女";
    shengxiao: string;
  };
  fourPillars: FourPillars;
  wuXingCount: WuXingCount;
  rizhuAnalysis: RizhuAnalysis;
  yongShen: YongShen;
  daYun: DaYun[];
  liuNian: LiuNian[];
  combinations: Combinations;
}
