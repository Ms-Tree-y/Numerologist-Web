// ============================================================
// Context Manager
// 将排盘 JSON 数据转化为 LLM 可理解的自然语言
// ============================================================

import type { BaziChart } from "@/types/bazi";
import type { ZiweiChart } from "@/types/ziwei";
import type { QimenChart } from "@/types/qimen";
import type { FullChartData } from "@/types/chart";

// ============================================================
// 八字 → 自然语言
// ============================================================

export function baziToDescription(chart: BaziChart): string {
  const { fourPillars, wuXingCount, rizhuAnalysis, yongShen, daYun, combinations } = chart;

  const lines: string[] = [];

  // 基本信息
  lines.push(`日主为 **${rizhuAnalysis.rizhu}**，生于${rizhuAnalysis.yueling}，${rizhuAnalysis.overall}。`);

  // 四柱
  const p = fourPillars;
  lines.push(
    `四柱八字：年柱 ${p.year.ganZhi.fullName}（${p.year.shiShen}），` +
    `月柱 ${p.month.ganZhi.fullName}（${p.month.shiShen}），` +
    `日柱 ${p.day.ganZhi.fullName}（日主），` +
    `时柱 ${p.hour.ganZhi.fullName}（${p.hour.shiShen}）。`
  );

  // 五行
  lines.push(
    `五行分布：金${wuXingCount.金.toFixed(1)} 木${wuXingCount.木.toFixed(1)} ` +
    `水${wuXingCount.水.toFixed(1)} 火${wuXingCount.火.toFixed(1)} 土${wuXingCount.土.toFixed(1)}。`
  );

  // 日主分析
  lines.push(
    `月令${rizhuAnalysis.yuelingStrength}，通根${rizhuAnalysis.rootCount}处，` +
    `比劫印星共${rizhuAnalysis.helpCount}个，综合判断为**${rizhuAnalysis.overall}**。`
  );

  // 用神
  lines.push(
    `喜用神：${yongShen.xiYong.join("、")}；忌神：${yongShen.jiShen.join("、")}。`
  );

  // 当前大运
  const currentDaYun = daYun.find((d) => d.isCurrent);
  if (currentDaYun) {
    lines.push(`现行 **${currentDaYun.ganZhi.fullName}** 大运（${currentDaYun.ageRange}）。`);
  }

  // 刑冲合害
  const combos: string[] = [];
  if (combinations.六合.length) combos.push(`六合：${combinations.六合.join("、")}`);
  if (combinations.六冲.length) combos.push(`六冲：${combinations.六冲.join("、")}`);
  if (combinations.三合.length) combos.push(`三合：${combinations.三合.join("、")}`);
  if (combinations.三刑.length) combos.push(`三刑：${combinations.三刑.join("、")}`);
  if (combos.length) lines.push(`刑冲合害：${combos.join("；")}。`);

  return lines.join("\n");
}

// ============================================================
// 紫微 → 自然语言
// ============================================================

export function ziweiToDescription(chart: ZiweiChart): string {
  const lines: string[] = [];

  lines.push(`命宫在 **${chart.mingGong}**，身宫在 **${chart.shenGong}**，五行局为${chart.wuXingJu}。`);

  // 命宫主星
  const mingPalace = chart.palaces[chart.mingGong];
  const mainStars = mingPalace.stars.filter((s) => s.level === "甲級").map((s) => s.name);
  if (mainStars.length) {
    lines.push(`命宫主星：${mainStars.join("、")}。`);
  }

  // 四化
  if (chart.siHua.length) {
    const siHuaDesc = chart.siHua
      .map((s) => `${s.star}${s.siHua}（在${s.targetPalace}）`)
      .join("，");
    lines.push(`四化飞星：${siHuaDesc}。`);
  }

  return lines.join("\n");
}

// ============================================================
// 奇门 → 自然语言
// ============================================================

export function qimenToDescription(chart: QimenChart): string {
  const lines: string[] = [];

  lines.push(
    `${chart.dunType}${chart.juNumber}局，` +
    `时柱${chart.hourGanZhi}，旬首${chart.xunShou}，` +
    `值符${chart.zhiFu}，值使${chart.zhiShi}。`
  );

  return lines.join("\n");
}

// ============================================================
// 综合描述
// ============================================================

export function fullChartToDescription(chartData: FullChartData): string {
  const sections: string[] = [];

  sections.push(`## 八字\n${baziToDescription(chartData.bazi)}`);
  sections.push(`## 紫微\n${ziweiToDescription(chartData.ziwei)}`);
  if (chartData.qimen) {
    sections.push(`## 奇门\n${qimenToDescription(chartData.qimen)}`);
  }

  return sections.join("\n\n");
}
