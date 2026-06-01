// ============================================================
// 奇门遁甲排盘引擎
// 移植自 qimen_cli.py — 时家奇门排盘
// ============================================================

import {
  TIANGAN, DIZHI, JIEQI_APPROX, YANG_TERMS,
  JU_TABLE, EARTH_STEM_ORDER, ROTATION_RING,
  STAR_RING, DOOR_RING, GOD_RING_YANG, GOD_RING_YIN,
  BRANCH_TO_PALACE, PALACE_INFO, XUNSHOU_TO_HIDDEN, JIAZI,
} from "./constants";
import type { TianGanName, DiZhiName } from "./constants";
import type {
  QimenChart, DunType, PalaceNumber, QimenPalace,
  YongShenLocation, GeJu,
} from "@/types/qimen";

// ============================================================
// 辅助函数
// ============================================================

/** 查找旬首 */
function findXunShou(ganZhi: string): string {
  const idx = JIAZI.indexOf(ganZhi);
  if (idx === -1) return "甲子";
  const xunIdx = idx - (idx % 10);
  return JIAZI[xunIdx] ?? "甲子";
}

/** 确定用局 */
function getJuNumber(jieQi: string, dayGanZhi: string): { dunType: DunType; juNumber: number } {
  const isYang = YANG_TERMS.has(jieQi);
  const dunType: DunType = isYang ? "阳遁" : "阴遁";

  // 确定元 (上/中/下元)
  const dayGan = dayGanZhi[0];
  const yuanType: "上元" | "中元" | "下元" =
    ["甲", "己"].includes(dayGan) ? "上元" :
    ["乙", "庚"].includes(dayGan) ? "中元" : "下元";

  const juTable = JU_TABLE[dunType];
  const juData = juTable?.[jieQi];
  const juNumber = juData?.[yuanType] ?? 1;

  return { dunType, juNumber };
}

/** 找节气 */
function findJieQi(month: number, day: number): string {
  const entries = JIEQI_APPROX[month];
  if (!entries) return "冬至";
  // 返回最近的"节"（第一个节气）
  return entries[0][0];
}

/** 时辰 → 时支索引 */
function hourToDiZhi(hour: number): number {
  if (hour >= 23 || hour < 1) return 0;
  if (hour < 3) return 1;
  if (hour < 5) return 2;
  if (hour < 7) return 3;
  if (hour < 9) return 4;
  if (hour < 11) return 5;
  if (hour < 13) return 6;
  if (hour < 15) return 7;
  if (hour < 17) return 8;
  if (hour < 19) return 9;
  if (hour < 21) return 10;
  return 11;
}

// ============================================================
// 主排盘函数
// ============================================================

export function qimenPaipan(
  year: number, month: number, day: number, hour: number,
  questionCategory?: string
): QimenChart {
  // 1. 四柱
  const yearOffset = year - 1984;
  const yearGanIdx = ((yearOffset % 10) + 10) % 10;
  const yearZhiIdx = ((yearOffset % 12) + 12) % 12;
  const yearGZ = `${TIANGAN[yearGanIdx]}${DIZHI[yearZhiIdx]}`;

  // 简化月柱 (按节气)
  const jieQi = findJieQi(month, day);
  const monthZhiIdx = (month + 1) % 12;
  const monthGanIdx = ((yearGanIdx % 5) * 2 + 2) % 10;
  const monthGZ = `${TIANGAN[monthGanIdx]}${DIZHI[monthZhiIdx]}`;

  // 日柱 (简化)
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  const jd = day + Math.floor((153 * m + 2) / 5) + 365 * y
    + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045;
  const dayOffset = jd - 2445701;
  const dayGanIdx = ((dayOffset % 10) + 10) % 10;
  const dayZhiIdx = ((dayOffset % 12) + 12) % 12;
  const dayGZ = `${TIANGAN[dayGanIdx]}${DIZHI[dayZhiIdx]}`;

  // 时柱
  const hourZhiIdx = hourToDiZhi(hour);
  const hourGanIdx = ((dayGanIdx % 5) * 2 + hourZhiIdx) % 10;
  const hourGZ = `${TIANGAN[hourGanIdx]}${DIZHI[hourZhiIdx]}`;

  // 2. 旬首 & 值符值使
  const xunShou = findXunShou(hourGZ);
  const xunShouGan = XUNSHOU_TO_HIDDEN[xunShou] ?? "戊";
  const yiDun = xunShouGan; // 仪/遁干

  // 3. 用局
  const { dunType, juNumber } = getJuNumber(jieQi, dayGZ);

  // 4. 排地盘 (九宫 — 戊起于局数)
  const earthOrder = EARTH_STEM_ORDER[dunType];
  const palaces: Record<number, QimenPalace> = {};

  // 地盘干排列：从局数对应的宫位开始布戊己庚辛壬癸丁丙乙
  for (let i = 1; i <= 9; i++) {
    const palNum = i as PalaceNumber;
    const info = PALACE_INFO[palNum];
    palaces[palNum] = {
      number: palNum,
      name: info.name,
      direction: info.direction,
      trigram: info.trigram,
      element: info.element,
      diPanGan: "",
      tianPanGan: "",
      god: "",
      star: "",
      door: "",
      anGan: "",
      maXing: false,
      kongWang: false,
      isZhiFu: false,
      isZhiShi: false,
    };
  }

  // 阳遁顺排 / 阴遁逆排 地盘干
  let startPal: number;
  if (dunType === "阳遁") {
    startPal = juNumber;
  } else {
    // 阴遁
    const reverseMap: Record<number, number> = { 1:9, 9:1, 2:8, 8:2, 3:7, 7:3, 4:6, 6:4, 5:5 };
    startPal = reverseMap[juNumber];
  }

  // 布地盘三奇六仪 (戊己庚辛壬癸丁丙乙)
  for (let i = 0; i < 9; i++) {
    const gan = earthOrder[i];
    const palNum = ((startPal + i - 1) % 9) + 1;
    palaces[palNum as PalaceNumber].diPanGan = gan;
  }

  // 5. 天盘 — 找值符星落宫
  // 值符星：时干所在宫位的原始星
  let zhiFuPal: PalaceNumber = 1;
  for (const num of [1,2,3,4,5,6,7,8,9] as PalaceNumber[]) {
    if (palaces[num].diPanGan === yiDun) {
      zhiFuPal = num;
      break;
    }
  }

  // 天盘干：时干 (hourGan) 落在地盘哪个宫 → 该宫的地盘干
  const hourGan = TIANGAN[hourGanIdx];
  let tianPanStartPal: PalaceNumber = 1;
  for (const num of [1,2,3,4,5,6,7,8,9] as PalaceNumber[]) {
    if (palaces[num].diPanGan === hourGan) {
      tianPanStartPal = num;
      break;
    }
  }

  // 天盘干大转 — 所有天盘干转到值符宫
  const rotationMap: Record<string, string> = {};
  for (const num of [1,2,3,4,5,6,7,8,9] as PalaceNumber[]) {
    const rIdx = (num - tianPanStartPal + 9) % 9;
    const srcPal = ((zhiFuPal + rIdx - 1) % 9) + 1;
    rotationMap[palaces[num].diPanGan] = palaces[srcPal as PalaceNumber].diPanGan;
    palaces[num].tianPanGan = palaces[srcPal as PalaceNumber].diPanGan;
  }

  // 6. 九星 — 值符星落 zhiFuPal, 其余按固定顺序排列
  const zhiFuStarIdx = zhiFuPal === 5 ? 1 : ROTATION_RING.indexOf(zhiFuPal);
  for (const num of [1,2,3,4,5,6,7,8,9] as PalaceNumber[]) {
    if (num === 5) {
      palaces[5].star = "天禽";
      continue;
    }
    const rIdx = ROTATION_RING.indexOf(num);
    const starIdx = ((rIdx - zhiFuStarIdx + 8) % 8 + 8) % 8;
    palaces[num].star = STAR_RING[starIdx];
  }

  // 7. 八门 — 值使门 (时支决定落宫)
  const hourZhi = DIZHI[hourZhiIdx];
  const zhiShiPal = BRANCH_TO_PALACE[hourZhi] ?? 1;
  const doorStartIdx = DOOR_RING.findIndex((_, i) =>
    ROTATION_RING[i] === zhiShiPal
  );

  for (const num of [1,2,3,4,5,6,7,8,9] as PalaceNumber[]) {
    if (num === 5) {
      palaces[5].door = "";
      continue;
    }
    const rIdx = ROTATION_RING.indexOf(num);
    const doorIdx = ((rIdx - (doorStartIdx >= 0 ? doorStartIdx : 0) + 8) % 8 + 8) % 8;
    palaces[num].door = DOOR_RING[doorIdx];
  }

  // 8. 八神 — 值符随天盘
  const godRing = dunType === "阳遁" ? GOD_RING_YANG : GOD_RING_YIN;
  for (const num of [1,2,3,4,5,6,7,8,9] as PalaceNumber[]) {
    if (num === 5) continue;
    const dist = ((num - zhiFuPal + 9) % 9 + 9) % 9;
    const godIdx = dist % 8;
    palaces[num].god = godRing[godIdx];
  }

  // 标记值符值使
  palaces[zhiFuPal].isZhiFu = true;
  if (zhiShiPal > 0 && zhiShiPal <= 9) {
    palaces[zhiShiPal as PalaceNumber].isZhiShi = true;
  }

  // 9. 用神
  const yongShen: YongShenLocation[] = [];
  if (questionCategory) {
    // 简化: 取日干所在宫为用神
    const dayGan = TIANGAN[dayGanIdx];
    let yongPal: PalaceNumber = 1;
    for (const num of [1,2,3,4,5,6,7,8,9] as PalaceNumber[]) {
      if (palaces[num].tianPanGan === dayGan) {
        yongPal = num;
        break;
      }
    }
    yongShen.push({
      category: questionCategory as YongShenLocation["category"],
      gan: dayGan,
      shen: "",
      star: palaces[yongPal].star,
      door: palaces[yongPal].door,
      palace: yongPal,
    });
  }

  // 10. 基本格局判断
  const geJu: GeJu[] = [];
  // 青龙返首: 戊+丙
  for (const num of [1,2,3,4,5,6,7,8,9] as PalaceNumber[]) {
    const p = palaces[num];
    if (p.tianPanGan === "戊" && p.diPanGan === "丙") {
      geJu.push({ name: "青龙返首", description: "大吉大利，百事皆宜", palace: num, isAuspicious: true });
    }
    if (p.tianPanGan === "丙" && p.diPanGan === "戊") {
      geJu.push({ name: "飞鸟跌穴", description: "吉从天降，好事临门", palace: num, isAuspicious: true });
    }
    if (p.tianPanGan === "庚" && p.diPanGan === "丙") {
      geJu.push({ name: "太白入荧", description: "贼来贼去，防匪防盗", palace: num, isAuspicious: false });
    }
  }

  return {
    chartType: "qimen",
    generatedAt: new Date().toISOString(),
    dunType,
    juNumber,
    yearGanZhi: yearGZ,
    monthGanZhi: monthGZ,
    dayGanZhi: dayGZ,
    hourGanZhi: hourGZ,
    xunShou,
    zhiFu: palaces[zhiFuPal].star,
    zhiShi: palaces[zhiShiPal as PalaceNumber]?.door ?? "",
    palaces,
    yongShen,
    geJu,
  };
}
