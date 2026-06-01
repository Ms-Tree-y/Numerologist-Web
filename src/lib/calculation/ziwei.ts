// ============================================================
// 紫微斗数排盘引擎
// 基于安星诀实现 — 十二宫、星曜、四化、大限
// ============================================================

import {
  TIANGAN, DIZHI, ZIWEI_PALACES, ZIWEI_MAIN_STARS,
  NA_YIN_WUXING, JU_NUMBER_MAP, WU_HU_DUN, DIZHI_WUXING,
} from "./constants";
import type { TianGanName, DiZhiName } from "./constants";
import type { WuXing } from "@/types/bazi";
import type {
  ZiweiChart, PalaceName, Palace, Star, SiHua, SiHuaMapping,
  DaXian, ZiweiLiuNian, StarLevel, MiaoXian,
} from "@/types/ziwei";

// ============================================================
// 紫微斗数主星安星表
// ============================================================

/** 紫微星在各五行局的宫位表 (农历日 → 紫微宫位地支索引) */
const ZIWEI_TABLE: Record<number, Record<number, number>> = {
  2: { // 水二局
    1:0, 2:11, 3:10, 4:9, 5:8, 6:7, 7:6, 8:5, 9:4, 10:3,
    11:2, 12:1, 13:0, 14:11, 15:10, 16:9, 17:8, 18:7, 19:6, 20:5,
    21:4, 22:3, 23:2, 24:1, 25:0, 26:11, 27:10, 28:9, 29:8, 30:7,
  },
  3: { // 木三局
    1:0, 2:9, 3:6, 4:3, 5:0, 6:9, 7:6, 8:3, 9:0, 10:9,
    11:6, 12:3, 13:0, 14:9, 15:6, 16:3, 17:0, 18:9, 19:6, 20:3,
    21:0, 22:9, 23:6, 24:3, 25:0, 26:9, 27:6, 28:3, 29:0, 30:9,
  },
  4: { // 金四局
    1:0, 2:7, 3:2, 4:9, 5:4, 6:11, 7:6, 8:1, 9:8, 10:3,
    11:10, 12:5, 13:0, 14:7, 15:2, 16:9, 17:4, 18:11, 19:6, 20:1,
    21:8, 22:3, 23:10, 24:5, 25:0, 26:7, 27:2, 28:9, 29:4, 30:11,
  },
  5: { // 土五局
    1:0, 2:5, 3:10, 4:3, 5:8, 6:1, 7:6, 8:11, 9:4, 10:9,
    11:2, 12:7, 13:0, 14:5, 15:10, 16:3, 17:8, 18:1, 19:6, 20:11,
    21:4, 22:9, 23:2, 24:7, 25:0, 26:5, 27:10, 28:3, 29:8, 30:1,
  },
  6: { // 火六局
    1:0, 2:3, 3:6, 4:9, 5:0, 6:3, 7:6, 8:9, 9:0, 10:3,
    11:6, 12:9, 13:0, 14:3, 15:6, 16:9, 17:0, 18:3, 19:6, 20:9,
    21:0, 22:3, 23:6, 24:9, 25:0, 26:3, 27:6, 28:9, 29:0, 30:3,
  },
};

/** 十四主星相对于紫微星的位置偏移 */
const STAR_OFFSETS: Record<string, number> = {
  紫微: 0, 天機: -1, 太陽: -3, 武曲: -4, 天同: -5, 廉貞: -8,
  天府: -12, 太陰: -13, 貪狼: -14, 巨門: -15, 天相: -16, 天梁: -17, 七殺: -18, 破軍: -22,
};

/** 星级亮度表 (简化 — 按地支宫位评断) */
const MIAO_XIAN_TABLE: Record<string, Record<string, MiaoXian>> = {
  紫微: { 子:"庙",丑:"庙",寅:"旺",卯:"旺",辰:"得",巳:"得",午:"庙",未:"庙",申:"旺",酉:"旺",戌:"得",亥:"得" },
  天機: { 子:"庙",丑:"陷",寅:"得",卯:"旺",辰:"利",巳:"平",午:"旺",未:"陷",申:"得",酉:"旺",戌:"利",亥:"平" },
  太陽: { 子:"陷",丑:"不",寅:"旺",卯:"庙",辰:"旺",巳:"旺",午:"庙",未:"得",申:"得",酉:"平",戌:"不",亥:"陷" },
  武曲: { 子:"旺",丑:"利",寅:"得",卯:"平",辰:"庙",巳:"旺",午:"旺",未:"得",申:"得",酉:"庙",戌:"旺",亥:"平" },
  天同: { 子:"旺",丑:"不",寅:"利",卯:"平",辰:"平",巳:"庙",午:"陷",未:"得",申:"得",酉:"平",戌:"旺",亥:"庙" },
  廉貞: { 子:"平",丑:"利",寅:"庙",卯:"平",辰:"得",巳:"平",午:"旺",未:"得",申:"庙",酉:"平",戌:"得",亥:"平" },
  天府: { 子:"庙",丑:"庙",寅:"旺",卯:"旺",辰:"得",巳:"得",午:"庙",未:"庙",申:"旺",酉:"旺",戌:"得",亥:"得" },
  太陰: { 子:"得",丑:"庙",寅:"利",卯:"陷",辰:"陷",巳:"平",午:"陷",未:"得",申:"旺",酉:"旺",戌:"庙",亥:"庙" },
  貪狼: { 子:"平",丑:"庙",寅:"利",卯:"平",辰:"陷",巳:"旺",午:"旺",未:"得",申:"陷",酉:"利",戌:"平",亥:"庙" },
  巨門: { 子:"旺",丑:"不",寅:"利",卯:"平",辰:"庙",巳:"旺",午:"旺",未:"得",申:"得",酉:"庙",戌:"旺",亥:"平" },
  天相: { 子:"旺",丑:"不",寅:"利",卯:"平",辰:"得",巳:"平",午:"庙",未:"得",申:"得",酉:"陷",戌:"得",亥:"平" },
  天梁: { 子:"庙",丑:"庙",寅:"得",卯:"旺",戌:"庙",巳:"得",午:"庙",未:"庙",申:"利",酉:"平",辰:"得",亥:"平" },
  七殺: { 子:"旺",丑:"不",寅:"庙",卯:"旺",辰:"平",巳:"得",午:"旺",未:"不",申:"得",酉:"庙",戌:"不",亥:"得" },
  破軍: { 子:"旺",丑:"不",寅:"得",卯:"平",辰:"旺",巳:"旺",午:"庙",未:"不",申:"得",酉:"平",戌:"不",亥:"得" },
};

// ============================================================
// 主排盘函数
// ============================================================

export function ziweiPaipan(
  year: number, month: number, day: number, hour: number,
  gender: "男" | "女" = "男"
): ZiweiChart {
  // 内部分配: 使用农历
  // 此处简化 — 实际应调用 gregorian_to_lunar

  // 1. 命宫 & 身宫
  const mingGongDiZhi = calcMingGong(month, hour);
  const shenGongDiZhi = calcShenGong(month, hour);

  // 2. 安十二宫
  const palaceMap = buildPalaces(mingGongDiZhi, shenGongDiZhi, year);

  // 3. 定五行局
  const mingGongGanZhi = `${palaceMap[getPalaceNameByDiZhi(mingGongDiZhi)].tianGan.name}${DIZHI[mingGongDiZhi]}`;
  const wuXingJu = getWuXingJu(mingGongGanZhi);
  const juNumber = JU_NUMBER_MAP[wuXingJu] ?? 2;

  // 4. 安紫微星
  const ziweiDiZhi = ZIWEI_TABLE[juNumber]?.[day] ?? 0;

  // 5. 安十四主星
  placeMainStars(palaceMap, ziweiDiZhi);

  // 6. 安辅星 (简化 — 安左辅、右弼、文昌、文曲)
  placeAuxStars(palaceMap, month, hour);

  // 7. 四化
  const yearGan = TIANGAN[(year - 4) % 10]; // 简化年干
  const siHua = calcSiHua(yearGan, palaceMap);

  // 8. 大限
  const daXian = calcDaXian(palaceMap, juNumber, gender);

  // 9. 流年
  const liuNian = calcZiweiLiuNian(new Date().getFullYear(), palaceMap);

  return {
    chartType: "ziwei",
    generatedAt: new Date().toISOString(),
    mingGong: getPalaceNameByDiZhi(mingGongDiZhi),
    shenGong: getPalaceNameByDiZhi(shenGongDiZhi),
    wuXingJu: `${wuXingJu}${juNumber}局`,
    palaces: palaceMap,
    siHua,
    mingZhu: "禄存",
    shenZhu: "天相",
    daXian,
    liuNian,
  };
}

// ============================================================
// 命宫 & 身宫
// ============================================================

/** 命宫: 寅起正月, 顺数至生月, 逆数生时 */
function calcMingGong(month: number, hour: number): number {
  // 寅起正月 → 生月所在宫位
  const monthDiZhi = (2 + month - 1) % 12; // 寅=2
  // 逆数生时
  const hourZhi = getHourZhi(hour);
  // 从月宫起子时，逆数到生时
  const mingIdx = (monthDiZhi - hourZhi + 12) % 12;
  return mingIdx;
}

/** 身宫: 寅起正月, 顺数至生月, 顺数生时 */
function calcShenGong(month: number, hour: number): number {
  const monthDiZhi = (2 + month - 1) % 12;
  const hourZhi = getHourZhi(hour);
  const shenIdx = (monthDiZhi + hourZhi) % 12;
  return shenIdx;
}

function getHourZhi(hour: number): number {
  if (hour >= 23 || hour < 1) return 0;  // 子
  if (hour < 3) return 1;   // 丑
  if (hour < 5) return 2;   // 寅
  if (hour < 7) return 3;   // 卯
  if (hour < 9) return 4;   // 辰
  if (hour < 11) return 5;  // 巳
  if (hour < 13) return 6;  // 午
  if (hour < 15) return 7;  // 未
  if (hour < 17) return 8;  // 申
  if (hour < 19) return 9;  // 酉
  if (hour < 21) return 10; // 戌
  return 11;                 // 亥
}

// ============================================================
// 十二宫
// ============================================================

function getPalaceNameByDiZhi(diZhiIdx: number): PalaceName {
  // 从命宫在地支位置, 逆时针排列十二宫
  // 此处返回的是该地支对应的默认宫名映射
  // 实际使用时调用 buildPalaces 建立完整映射
  return ZIWEI_PALACES[diZhiIdx % 12];
}

function buildPalaces(
  mingGongDiZhi: number,
  shenGongDiZhi: number,
  year: number
): Record<PalaceName, Palace> {
  const yearGanIdx = (year - 4) % 10; // 简化年干
  const map = {} as Record<PalaceName, Palace>;

  // 起寅首: 确定寅宫天干
  const yinGanStart = WU_HU_DUN[TIANGAN[yearGanIdx]] ?? 2;

  for (let i = 0; i < 12; i++) {
    const diZhiIdx = (mingGongDiZhi + i) % 12; // 从命宫开始逆时针
    const palaceName = ZIWEI_PALACES[i];
    const ganIdx = (yinGanStart + diZhiIdx - 2 + 12) % 12; // 修正: 寅宫=索引2

    map[palaceName] = {
      name: palaceName,
      ganZhi: {
        gan: { index: ganIdx as never, name: TIANGAN[ganIdx], wuxing: "土" as WuXing, yinyang: "陽" },
        zhi: { index: diZhiIdx as never, name: DIZHI[diZhiIdx], wuxing: DIZHI_WUXING[DIZHI[diZhiIdx]] as WuXing, shengxiao: "", cangGan: [] },
        fullName: `${TIANGAN[ganIdx]}${DIZHI[diZhiIdx]}`,
      },
      tianGan: { index: ganIdx as never, name: TIANGAN[ganIdx], wuxing: "土" as WuXing, yinyang: "陽" },
      diZhi: { index: diZhiIdx as never, name: DIZHI[diZhiIdx], wuxing: DIZHI_WUXING[DIZHI[diZhiIdx]] as WuXing, shengxiao: "", cangGan: [] },
      stars: [],
      isMingGong: diZhiIdx === mingGongDiZhi,
      isShenGong: diZhiIdx === shenGongDiZhi,
      isLaiYinGong: false,
      sanFang: [],
      siZheng: [],
      duiGong: ZIWEI_PALACES[(i + 6) % 12],
    };
  }

  // 填充三方四正
  for (let i = 0; i < 12; i++) {
    const name = ZIWEI_PALACES[i];
    map[name].sanFang = [
      ZIWEI_PALACES[(i + 4) % 12], // 财帛/官禄方位
      ZIWEI_PALACES[(i + 8) % 12],
    ];
    map[name].siZheng = [...map[name].sanFang, map[name].duiGong];
  }

  return map;
}

// ============================================================
// 五行局
// ============================================================

function getWuXingJu(ganZhi: string): string {
  return NA_YIN_WUXING[ganZhi] ?? "木";
}

// ============================================================
// 安星
// ============================================================

function placeMainStars(palaceMap: Record<PalaceName, Palace>, ziweiDiZhi: number): void {
  for (const [starName, offset] of Object.entries(STAR_OFFSETS)) {
    const diZhiIdx = ((ziweiDiZhi + offset) % 12 + 12) % 12;
    const palaceName = ZIWEI_PALACES[diZhiIdx];
    const miaoXian = MIAO_XIAN_TABLE[starName]?.[DIZHI[diZhiIdx]] ?? "平";

    palaceMap[palaceName].stars.push({
      name: starName,
      level: "甲級" as StarLevel,
      wuxing: "土" as WuXing,
      miaoXian,
      description: "",
    });
  }
}

function placeAuxStars(palaceMap: Record<PalaceName, Palace>, month: number, hour: number): void {
  // 左辅: 辰起正月, 顺数至生月
  const zuofuDiZhi = (4 + month - 1) % 12; // 辰=4
  palaceMap[ZIWEI_PALACES[zuofuDiZhi]].stars.push({
    name: "左輔", level: "乙級", wuxing: "土" as WuXing, miaoXian: "旺", description: "",
  });

  // 右弼: 戌起正月, 逆数至生月
  const youbiDiZhi = (10 - (month - 1) + 12) % 12; // 戌=10
  palaceMap[ZIWEI_PALACES[youbiDiZhi]].stars.push({
    name: "右弼", level: "乙級", wuxing: "水" as WuXing, miaoXian: "旺", description: "",
  });

  // 文昌: 戌起子时, 逆数至生时
  const hourZhi = getHourZhi(hour);
  const wenchangDiZhi = (10 - hourZhi + 12) % 12;
  palaceMap[ZIWEI_PALACES[wenchangDiZhi]].stars.push({
    name: "文昌", level: "乙級", wuxing: "金" as WuXing, miaoXian: "得", description: "",
  });

  // 文曲: 辰起子时, 顺数至生时
  const wenquDiZhi = (4 + hourZhi) % 12;
  palaceMap[ZIWEI_PALACES[wenquDiZhi]].stars.push({
    name: "文曲", level: "乙級", wuxing: "水" as WuXing, miaoXian: "得", description: "",
  });
}

// ============================================================
// 四化
// ============================================================

function calcSiHua(yearGan: string, palaceMap: Record<PalaceName, Palace>): SiHuaMapping[] {
  // 四化规则: 天干 → (化禄星,化权星,化科星,化忌星)
  const siHuaRules: Record<string, [string, string, string, string]> = {
    甲: ["廉貞", "破軍", "武曲", "太陽"],
    乙: ["天機", "天梁", "紫微", "太陰"],
    丙: ["天同", "天機", "文昌", "廉貞"],
    丁: ["太陰", "天同", "天機", "巨門"],
    戊: ["貪狼", "太陰", "右弼", "天機"],
    己: ["武曲", "貪狼", "天梁", "文曲"],
    庚: ["太陽", "武曲", "太陰", "天同"],
    辛: ["巨門", "太陽", "文曲", "文昌"],
    壬: ["天梁", "紫微", "左輔", "武曲"],
    癸: ["破軍", "巨門", "太陰", "貪狼"],
  };

  const [luStar, quanStar, keStar, jiStar] = siHuaRules[yearGan] ?? ["天機", "天梁", "紫微", "太陰"];
  const result: SiHuaMapping[] = [];

  const applySiHua = (starName: string, siHuaType: SiHua): void => {
    for (const [pName, palace] of Object.entries(palaceMap)) {
      const star = palace.stars.find((s) => s.name === starName);
      if (star) {
        star.siHua = siHuaType;
        result.push({
          star: starName,
          siHua: siHuaType,
          sourcePalace: pName as PalaceName,
          targetPalace: pName as PalaceName,
        });
        break;
      }
    }
  };

  applySiHua(luStar, "化祿");
  applySiHua(quanStar, "化權");
  applySiHua(keStar, "化科");
  applySiHua(jiStar, "化忌");

  return result;
}

// ============================================================
// 大限
// ============================================================

function calcDaXian(
  palaceMap: Record<PalaceName, Palace>,
  juNumber: number,
  gender: "男" | "女"
): DaXian[] {
  const daXian: DaXian[] = [];
  // 大限从命宫开始, 逆行或顺行 每宫10年
  const isYang = true; // 简化
  const direction = 1; // 简化: 阳男阴女顺行

  const startAges = [3, 13, 23, 33, 43, 53, 63, 73, 83, 93, 103, 113];
  for (let i = 0; i < 12; i++) {
    const idx = ((i * direction) % 12 + 12) % 12;
    const palaceName = ZIWEI_PALACES[idx];
    daXian.push({
      palace: palaceName,
      ageRange: `${startAges[i]}-${startAges[i] + 9}`,
      stars: palaceMap[palaceName].stars,
      siHua: [],
    });
  }
  return daXian;
}

// ============================================================
// 流年
// ============================================================

function calcZiweiLiuNian(year: number, _palaceMap: Record<PalaceName, Palace>): ZiweiLiuNian {
  const offset = year % 12;
  const palaceName = ZIWEI_PALACES[offset];
  return {
    year,
    palace: palaceName,
    siHua: [],
  };
}
