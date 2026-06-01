// ============================================================
// 八字命理排盘引擎
// 移植自 bazi_calc.py — 完整算法实现
// ============================================================

import {
  TIANGAN, TIANGAN_WUXING, TIANGAN_YINYANG,
  DIZHI, DIZHI_WUXING, DIZHI_SHENGXIAO, DIZHI_CANGGAN,
  SHICHEN_MAP, SHICHEN_NAMES,
  WU_HU_DUN, WU_SHU_DUN,
  SHISHEN_NAMES,
  JIEQI_APPROX, JIE_TO_MONTH, MONTH_ZHI,
  LIU_HE, LIU_CHONG, SAN_HE,
  JIAZI, YANG_YEARS,
} from "./constants";
import type { TianGanName, DiZhiName } from "./constants";
import type {
  BaziChart, TianGan, DiZhi, GanZhi, Pillar,
  FourPillars, WuXingCount, RizhuAnalysis, YongShen,
  DaYun, LiuNian, Combinations,
  ShiShen, MonthStrength, StrengthLevel, WuXing,
} from "@/types/bazi";

// ============================================================
// 辅助函数
// ============================================================

/** 获取天干五行索引 (0=木, 1=火, 2=土, 3=金, 4=水) */
function getWuXingIndex(gan: string): number {
  return Math.floor(TIANGAN.indexOf(gan as TianGanName) / 2);
}

/** 获取天干阴阳 (0=阳, 1=阴) */
function getYinYang(gan: string): number {
  return TIANGAN.indexOf(gan as TianGanName) % 2;
}

/** 计算十神 */
function calcShiShen(dayGan: string, targetGan: string): ShiShen | "日主" {
  const dw = getWuXingIndex(dayGan);
  const tw = getWuXingIndex(targetGan);
  const dy = getYinYang(dayGan);
  const ty = getYinYang(targetGan);

  const relation = (tw - dw + 5) % 5;
  const sameYY = dy === ty ? 0 : 1;
  const key = `${relation},${sameYY}`;

  return (SHISHEN_NAMES[key] as ShiShen) ?? "比肩";
}

/** 计算年柱干支 (以立春为界) */
function calcYearGanZhi(year: number, month: number, day: number): [number, number] {
  const lichunDay = JIEQI_APPROX[2][0][1]; // 立春 ~2月4日
  let effectiveYear = year;
  if (month < 2 || (month === 2 && day < lichunDay)) {
    effectiveYear -= 1;
  }
  // 1984年=甲子年
  const offset = effectiveYear - 1984;
  return [((offset % 10) + 10) % 10, ((offset % 12) + 12) % 12];
}

/** 确定月柱的节气月份 */
function getJieqiMonth(month: number, day: number): number {
  const jieqi = JIEQI_APPROX[month];
  if (!jieqi) return month;
  const jieDay = jieqi[0][1];

  if (day >= jieDay) {
    return JIE_TO_MONTH[jieqi[0][0]] ?? month;
  } else {
    // 未过节气，属上一个月
    const prevMonth = month - 1 || 12;
    const prevJieqi = JIEQI_APPROX[prevMonth];
    return JIE_TO_MONTH[prevJieqi?.[0]?.[0]] ?? prevMonth;
  }
}

/** 五虎遁 — 月干推算 */
function calcMonthGan(yearGanIndex: number, jieqiMonth: number): [number, number] {
  const monthZhi = MONTH_ZHI[jieqiMonth];
  // 甲己→丙(2), 乙庚→戊(4), ...
  const startGan = WU_HU_DUN[TIANGAN[yearGanIndex]] ?? 2;
  const monthGan = (startGan + jieqiMonth - 1) % 10;
  return [monthGan, monthZhi];
}

/** 儒略日 → 日柱干支 (基准: 1984-01-01 = 甲子日, JD=2445701) */
function calcDayGanZhi(year: number, month: number, day: number): [number, number] {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  const jd = day + Math.floor((153 * m + 2) / 5) + 365 * y
    + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045;
  const offset = jd - 2445701;
  return [((offset % 10) + 10) % 10, ((offset % 12) + 12) % 12];
}

/** 五鼠遁 — 时干推算 */
function calcHourGanZhi(dayGanIndex: number, hour: number): [number, number] {
  const hourZhi = SHICHEN_MAP[hour] ?? 0;
  const startGan = WU_SHU_DUN[TIANGAN[dayGanIndex]] ?? 0;
  const hourGan = (startGan + hourZhi) % 10;
  return [hourGan, hourZhi];
}

// ============================================================
// 构建数据结构
// ============================================================

function makeTianGan(index: number): TianGan {
  const name = TIANGAN[index];
  return {
    index: index as TianGan["index"],
    name,
    wuxing: TIANGAN_WUXING[name] as WuXing,
    yinyang: TIANGAN_YINYANG[name] as "陽" | "陰",
  };
}

function makeDiZhi(index: number): DiZhi {
  const name = DIZHI[index];
  return {
    index: index as DiZhi["index"],
    name,
    wuxing: DIZHI_WUXING[name] as WuXing,
    shengxiao: DIZHI_SHENGXIAO[name],
    cangGan: DIZHI_CANGGAN[name],
  };
}

function makeGanZhi(ganIdx: number, zhiIdx: number): GanZhi {
  return {
    gan: makeTianGan(ganIdx),
    zhi: makeDiZhi(zhiIdx),
    fullName: `${TIANGAN[ganIdx]}${DIZHI[zhiIdx]}`,
  };
}

// ============================================================
// 主排盘函数
// ============================================================

export function paipan(
  year: number,
  month: number,
  day: number,
  hour: number,
  gender: "男" | "女" = "男"
): BaziChart {
  // 1. 四柱计算
  const [yearGanIdx, yearZhiIdx] = calcYearGanZhi(year, month, day);
  const jieqiMonth = getJieqiMonth(month, day);
  const [monthGanIdx, monthZhiIdx] = calcMonthGan(yearGanIdx, jieqiMonth);
  const [dayGanIdx, dayZhiIdx] = calcDayGanZhi(year, month, day);
  const [hourGanIdx, hourZhiIdx] = calcHourGanZhi(dayGanIdx, hour);

  const dayGanName = TIANGAN[dayGanIdx];

  function makePillar(ganIdx: number, zhiIdx: number, isDay: boolean): Pillar {
    return {
      ganZhi: makeGanZhi(ganIdx, zhiIdx),
      gan: makeTianGan(ganIdx),
      zhi: makeDiZhi(zhiIdx),
      cangGan: DIZHI_CANGGAN[DIZHI[zhiIdx]],
      shiShen: isDay ? "日主" : calcShiShen(dayGanName, TIANGAN[ganIdx]),
    };
  }

  const fourPillars: FourPillars = {
    year: makePillar(yearGanIdx, yearZhiIdx, false),
    month: makePillar(monthGanIdx, monthZhiIdx, false),
    day: makePillar(dayGanIdx, dayZhiIdx, true),
    hour: makePillar(hourGanIdx, hourZhiIdx, false),
  };

  // 2. 五行统计 (含藏干 0.5 权重)
  const wuXingCount: WuXingCount = { 金: 0, 木: 0, 水: 0, 火: 0, 土: 0 };
  const allPillars = [
    [yearGanIdx, yearZhiIdx],
    [monthGanIdx, monthZhiIdx],
    [dayGanIdx, dayZhiIdx],
    [hourGanIdx, hourZhiIdx],
  ] as const;

  for (const [gIdx, zIdx] of allPillars) {
    wuXingCount[TIANGAN_WUXING[TIANGAN[gIdx]] as keyof WuXingCount] += 1;
    wuXingCount[DIZHI_WUXING[DIZHI[zIdx]] as keyof WuXingCount] += 1;
    for (const cg of DIZHI_CANGGAN[DIZHI[zIdx]]) {
      wuXingCount[TIANGAN_WUXING[cg as TianGanName] as keyof WuXingCount] += 0.5;
    }
  }

  // 3. 日主强弱分析
  const rizhuAnalysis = analyzeStrength(dayGanIdx, monthZhiIdx, allPillars);

  // 4. 用神喜忌
  const yongShen = calcYongShen(dayGanIdx, rizhuAnalysis.overall);

  // 5. 大运
  const daYun = calcDaYun(yearGanIdx, gender, year, month, day, monthGanIdx, monthZhiIdx);
  // 标记当前大运
  const currentAge = new Date().getFullYear() - year;
  for (const dy of daYun) {
    const [start] = dy.ageRange.split("-").map(Number);
    dy.isCurrent = currentAge >= start && currentAge < start + 10;
  }

  // 6. 流年
  const liuNian = calcLiuNian(year, fourPillars);

  // 7. 刑冲合害
  const combinations = calcCombinations(fourPillars);

  // 8. 农历 (简化)
  const lunarDate = `${TIANGAN[yearGanIdx]}${DIZHI[yearZhiIdx]}年`;

  return {
    chartType: "bazi",
    generatedAt: new Date().toISOString(),
    basicInfo: {
      gregorianDate: `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
      gregorianTime: `${String(hour).padStart(2, "0")}:00`,
      lunarDate,
      gender,
      shengxiao: DIZHI_SHENGXIAO[DIZHI[yearZhiIdx]],
    },
    fourPillars,
    wuXingCount,
    rizhuAnalysis,
    yongShen,
    daYun,
    liuNian,
    combinations,
  };
}

// ============================================================
// 日主强弱分析
// ============================================================

function analyzeStrength(
  dayGanIdx: number,
  monthZhiIdx: number,
  pillars: readonly (readonly [number, number])[]
): RizhuAnalysis {
  const dayWuxing = TIANGAN_WUXING[TIANGAN[dayGanIdx]];
  const monthWuxing = DIZHI_WUXING[DIZHI[monthZhiIdx]];

  const WUXING_ORDER = ["木", "火", "土", "金", "水"];
  const dayIdx = WUXING_ORDER.indexOf(dayWuxing);
  const monthIdx = WUXING_ORDER.indexOf(monthWuxing);

  // 月令旺衰
  let monthStrength: MonthStrength;
  if (dayWuxing === monthWuxing) monthStrength = "旺";
  else if (WUXING_ORDER[(dayIdx + 1) % 5] === monthWuxing) monthStrength = "相";
  else if (WUXING_ORDER[(dayIdx + 4) % 5] === monthWuxing) monthStrength = "休";
  else if (WUXING_ORDER[(dayIdx + 3) % 5] === monthWuxing) monthStrength = "囚";
  else monthStrength = "死";

  // 通根
  let rootCount = 0;
  for (const [, zhi] of pillars) {
    for (const cg of DIZHI_CANGGAN[DIZHI[zhi]]) {
      if (TIANGAN_WUXING[cg as TianGanName] === dayWuxing) rootCount++;
    }
  }

  // 比劫印星
  let helpCount = 0;
  for (const [gan] of pillars) {
    const gw = TIANGAN_WUXING[TIANGAN[gan]];
    if (gw === dayWuxing) helpCount++;           // 比劫
    else if (WUXING_ORDER[(dayIdx + 4) % 5] === gw) helpCount++; // 印星
  }

  // 评分
  let score = 0;
  if (monthStrength === "旺" || monthStrength === "相") score += 2;
  if (rootCount >= 2) score += 2;
  if (helpCount >= 2) score += 1;

  let overall: StrengthLevel;
  if (score >= 4) overall = "身強";
  else if (score >= 2) overall = "中和";
  else overall = "身弱";

  return {
    rizhu: `${TIANGAN[dayGanIdx]}（${dayWuxing}）`,
    yueling: `${DIZHI[monthZhiIdx]}（${monthWuxing}）`,
    yuelingStrength: monthStrength,
    rootCount,
    helpCount,
    strengthScore: score,
    overall,
  };
}

// ============================================================
// 用神喜忌
// ============================================================

function calcYongShen(dayGanIdx: number, strength: StrengthLevel): YongShen {
  const dayWuxing = TIANGAN_WUXING[TIANGAN[dayGanIdx]];
  const order = ["木", "火", "土", "金", "水"];
  const idx = order.indexOf(dayWuxing);

  let xiYong: string[];
  let jiShen: string[];

  if (strength === "身強" || strength === "身旺極") {
    xiYong = [order[(idx + 1) % 5], order[(idx + 2) % 5], order[(idx + 3) % 5]]; // 食伤、财、官杀
    jiShen = [order[(idx + 4) % 5], dayWuxing]; // 印星、比劫
  } else {
    xiYong = [order[(idx + 4) % 5], dayWuxing]; // 印星、比劫
    jiShen = [order[(idx + 1) % 5], order[(idx + 2) % 5], order[(idx + 3) % 5]];
  }

  return {
    xiYong: xiYong as WuXing[],
    jiShen: jiShen as WuXing[],
    xianShen: [],
  };
}

// ============================================================
// 大运
// ============================================================

function calcDaYun(
  yearGanIdx: number,
  gender: "男" | "女",
  birthYear: number,
  birthMonth: number,
  birthDay: number,
  monthGanIdx: number,
  monthZhiIdx: number
): DaYun[] {
  const yearGanName = TIANGAN[yearGanIdx];
  const isYang = YANG_YEARS.has(yearGanName);

  let direction: number;
  if ((isYang && gender === "男") || (!isYang && gender === "女")) {
    direction = 1; // 顺排
  } else {
    direction = -1; // 逆排
  }

  // 简化起运岁数
  const startAge = birthDay <= 15 ? 3 : 6;

  const daYun: DaYun[] = [];
  for (let i = 0; i < 8; i++) {
    const ageStart = startAge + i * 10;
    const ageEnd = ageStart + 9;
    const ganIdx = ((monthGanIdx + (i + 1) * direction) % 10 + 10) % 10;
    const zhiIdx = ((monthZhiIdx + (i + 1) * direction) % 12 + 12) % 12;

    daYun.push({
      ageRange: `${ageStart}-${ageEnd}歲`,
      ganZhi: makeGanZhi(ganIdx, zhiIdx),
      wuxing: `${TIANGAN_WUXING[TIANGAN[ganIdx]]}${DIZHI_WUXING[DIZHI[zhiIdx]]}`,
      isCurrent: false,
      shiShen: calcShiShen(TIANGAN[monthGanIdx], TIANGAN[ganIdx]) as ShiShen,
    });
  }

  return daYun;
}

// ============================================================
// 流年
// ============================================================

function calcLiuNian(birthYear: number, pillars: FourPillars): LiuNian[] {
  const now = new Date();
  const thisYear = now.getFullYear();
  const yearZhi = pillars.year.zhi.name;
  const results: LiuNian[] = [];

  for (let y = thisYear - 1; y <= thisYear + 3; y++) {
    const offset = y - 1984;
    const ganIdx = ((offset % 10) + 10) % 10;
    const zhiIdx = ((offset % 12) + 12) % 12;
    const liuNianZhi = DIZHI[zhiIdx];

    // 犯太岁
    let isTaiSui = false;
    let taiSuiType: LiuNian["taiSuiType"];
    if (yearZhi === liuNianZhi) {
      isTaiSui = true;
      taiSuiType = "值";
    } else if (LIU_CHONG[yearZhi] === liuNianZhi) {
      isTaiSui = true;
      taiSuiType = "冲";
    }

    results.push({
      year: y,
      ganZhi: makeGanZhi(ganIdx, zhiIdx),
      isTaiSui,
      taiSuiType,
      relationship: "闲神",
    });
  }

  return results;
}

// ============================================================
// 刑冲合害
// ============================================================

function calcCombinations(pillars: FourPillars): Combinations {
  const zhis = [pillars.year.zhi.name, pillars.month.zhi.name, pillars.day.zhi.name, pillars.hour.zhi.name];
  const result: Combinations = { 六合: [], 六冲: [], 三合: [], 三刑: [] };

  // 六合/六冲 — 相邻柱之间
  for (let i = 0; i < zhis.length - 1; i++) {
    if (LIU_HE[zhis[i]] === zhis[i + 1]) {
      result.六合.push(`${zhis[i]}${zhis[i + 1]}合`);
    }
    if (LIU_CHONG[zhis[i]] === zhis[i + 1]) {
      result.六冲.push(`${zhis[i]}${zhis[i + 1]}冲`);
    }
  }
  // 年日冲
  if (LIU_CHONG[zhis[0]] === zhis[2]) {
    result.六冲.push(`${zhis[0]}${zhis[2]}冲`);
  }

  // 三合 — 查找三个地支是否成局
  const triads = [
    ["申", "子", "辰"],
    ["亥", "卯", "未"],
    ["寅", "午", "戌"],
    ["巳", "酉", "丑"],
  ];
  for (const triad of triads) {
    if (triad.every((z) => zhis.includes(z))) {
      result.三合.push(`${triad.join("")}合${SAN_HE[triad.join("")]}局`);
    }
  }

  // 三刑
  const xingGroups = [
    ["寅", "巳", "申"],
    ["丑", "戌", "未"],
    ["子", "卯"],
  ];
  for (const group of xingGroups) {
    const found = group.filter((z) => zhis.includes(z));
    if (found.length >= 2) {
      result.三刑.push(`${found.join("")}刑`);
    }
  }

  return result;
}
