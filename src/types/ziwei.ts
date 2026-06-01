// ============================================================
// 紫微斗数 (Ziwei Doushu / Purple Star Astrology) 类型定义
// 对应 Skill: ziwei-doushu
// ============================================================

import type { WuXing, GanZhi, TianGan, DiZhi } from "./bazi";

// ---- 十二宫 ----

export type PalaceName =
  | "命宮"
  | "兄弟宮"
  | "夫妻宮"
  | "子女宮"
  | "財帛宮"
  | "疾厄宮"
  | "遷移宮"
  | "交友宮"
  | "官祿宮"
  | "田宅宮"
  | "福德宮"
  | "父母宮";

/** 十二宫固定逆时针顺序 */
export const PALACE_ORDER: PalaceName[] = [
  "命宮",
  "兄弟宮",
  "夫妻宮",
  "子女宮",
  "財帛宮",
  "疾厄宮",
  "遷移宮",
  "交友宮",
  "官祿宮",
  "田宅宮",
  "福德宮",
  "父母宮",
];

/** 宫位在地支盘上的固定位置 (索引 0-11 对应 寅卯辰巳午未申酉戌亥子丑) */
export const PALACE_POSITIONS: Record<DiZhi["index"], PalaceName> = {
  2: "命宮", // 寅 → 命宫起点 (由安星诀决定实际位置，此处仅为参考)
  3: "兄弟宮",
  4: "夫妻宮",
  5: "子女宮",
  6: "財帛宮",
  7: "疾厄宮",
  8: "遷移宮",
  9: "交友宮",
  10: "官祿宮",
  11: "田宅宮",
  0: "福德宮",
  1: "父母宮",
} as unknown as Record<DiZhi["index"], PalaceName>;

// ---- 四化 ----

export type SiHua = "化祿" | "化權" | "化科" | "化忌";

// ---- 星曜 ----

export type StarLevel = "甲級" | "乙級" | "丙級" | "丁級" | "戊級";

/** 星曜亮度 */
export type MiaoXian = "庙" | "旺" | "得" | "利" | "平" | "不" | "陷";

export interface Star {
  name: string;
  level: StarLevel;
  wuxing: WuXing;
  siHua?: SiHua;
  miaoXian: MiaoXian;
  description: string;
}

// ---- 宫位 ----

export interface Palace {
  name: PalaceName;
  ganZhi: GanZhi;
  tianGan: TianGan;
  diZhi: DiZhi;
  stars: Star[];
  isMingGong: boolean;
  isShenGong: boolean;
  isLaiYinGong: boolean;
  /** 三方宫位名称 */
  sanFang: PalaceName[];
  /** 四正宫位 (三方 + 对宫) */
  siZheng: PalaceName[];
  /** 对宫 */
  duiGong: PalaceName;
}

// ---- 四化飞星 ----

export interface SiHuaMapping {
  star: string;
  siHua: SiHua;
  sourcePalace: PalaceName;
  targetPalace: PalaceName;
}

// ---- 大限 ----

export interface DaXian {
  palace: PalaceName;
  ageRange: string; // "25-34"
  stars: Star[];
  siHua: SiHuaMapping[];
}

// ---- 流年 ----

export interface ZiweiLiuNian {
  year: number;
  palace: PalaceName; // 流年命宫所在
  siHua: SiHuaMapping[];
}

// ---- 紫微完整数据结构 ----

export interface ZiweiChart {
  chartType: "ziwei";
  generatedAt: string;
  mingGong: PalaceName;
  shenGong: PalaceName;
  wuXingJu: string; // "木三局"
  palaces: Record<PalaceName, Palace>;
  siHua: SiHuaMapping[];
  mingZhu: string;
  shenZhu: string;
  daXian: DaXian[];
  liuNian: ZiweiLiuNian;
}
