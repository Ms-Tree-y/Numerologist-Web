// ============================================================
// 奇门遁甲 (Qimen Dunjia / Mysterious Door Escaping Techniques) 类型定义
// 对应 Skill: qimen-dunjia
// ============================================================

import type { WuXing } from "./bazi";

// ---- 基础枚举 ----

/** 九宫编号 (1-9, 中宫=5) */
export type PalaceNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

/** 排盘类型 */
export type DunType = "阳遁" | "阴遁";

/** 用神分类 */
export type YongShenCategory =
  | "婚姻"
  | "事业"
  | "财运"
  | "健康"
  | "出行"
  | "官司"
  | "失物"
  | "考试";

/** 八神 (阳遁顺序) */
export type GodYangs =
  | "值符"
  | "螣蛇"
  | "太阴"
  | "六合"
  | "白虎"
  | "玄武"
  | "九地"
  | "九天";

/** 八神 (阴遁顺序) */
export type GodYins =
  | "值符"
  | "九天"
  | "九地"
  | "玄武"
  | "白虎"
  | "六合"
  | "太阴"
  | "螣蛇";

/** 九星 */
export type Star =
  | "天蓬"
  | "天任"
  | "天冲"
  | "天辅"
  | "天英"
  | "天芮"
  | "天柱"
  | "天心";

/** 八门 */
export type Door =
  | "休门"
  | "生门"
  | "伤门"
  | "杜门"
  | "景门"
  | "死门"
  | "惊门"
  | "开门";

// ---- 九宫格布局 (洛书) ----
//
//   4  9  2
//   3  5  7
//   8  1  6
//

/** 洛书九宫格显示顺序 (从左到右, 从上到下) */
export const GRID_ORDER: PalaceNumber[] = [4, 9, 2, 3, 5, 7, 8, 1, 6];

// ---- 宫位信息 ----

export interface PalaceInfo {
  name: string; // "坎宫"
  direction: string; // "北"
  trigram: string; // "坎"
  element: WuXing;
}

export const PALACE_INFO: Record<PalaceNumber, PalaceInfo> = {
  1: { name: "坎宫", direction: "北", trigram: "坎", element: "水" },
  2: { name: "坤宫", direction: "西南", trigram: "坤", element: "土" },
  3: { name: "震宫", direction: "东", trigram: "震", element: "木" },
  4: { name: "巽宫", direction: "东南", trigram: "巽", element: "木" },
  5: { name: "中宫", direction: "中", trigram: "中", element: "土" },
  6: { name: "乾宫", direction: "西北", trigram: "乾", element: "金" },
  7: { name: "兑宫", direction: "西", trigram: "兑", element: "金" },
  8: { name: "艮宫", direction: "东北", trigram: "艮", element: "土" },
  9: { name: "离宫", direction: "南", trigram: "离", element: "火" },
};

// ---- 九宫排盘 ----

export interface QimenPalace {
  number: PalaceNumber;
  name: string;
  direction: string;
  trigram: string;
  element: WuXing;
  /** 地盘干 */
  diPanGan: string;
  /** 天盘干 (转动后) */
  tianPanGan: string;
  /** 八神 */
  god: string;
  /** 九星 */
  star: string;
  /** 八门 */
  door: string;
  /** 暗干 */
  anGan: string;
  /** 马星 */
  maXing: boolean;
  /** 空亡 */
  kongWang: boolean;
  /** 值符所在宫 */
  isZhiFu: boolean;
  /** 值使所在宫 */
  isZhiShi: boolean;
}

// ---- 用神定位 ----

export interface YongShenLocation {
  category: YongShenCategory;
  gan: string;
  shen: string;
  star: string;
  door: string;
  palace: PalaceNumber;
}

// ---- 格局分析 ----

export interface GeJu {
  name: string; // "青龙返首"
  description: string;
  palace: PalaceNumber;
  isAuspicious: boolean;
}

// ---- 奇门完整数据结构 ----

export interface QimenChart {
  chartType: "qimen";
  generatedAt: string;
  dunType: DunType;
  juNumber: number; // 1-9
  /** 四柱干支 */
  yearGanZhi: string;
  monthGanZhi: string;
  dayGanZhi: string;
  hourGanZhi: string;
  /** 旬首 */
  xunShou: string;
  /** 值符 (天盘九星之首) */
  zhiFu: string;
  /** 值使 (人盘八门之首) */
  zhiShi: string;
  /** 九宫排盘 */
  palaces: Record<PalaceNumber, QimenPalace>;
  /** 用神定位 */
  yongShen: YongShenLocation[];
  /** 格局分析 */
  geJu: GeJu[];
}
