"use client";

import { create } from "zustand";
import type { BaziChart } from "@/types/bazi";
import type { ZiweiChart } from "@/types/ziwei";
import type { QimenChart } from "@/types/qimen";
import type { FullChartData, BirthInput, ChartType } from "@/types/chart";

interface ChartState {
  // 出生信息
  birthInput: BirthInput | null;
  // 排盘数据
  bazi: BaziChart | null;
  ziwei: ZiweiChart | null;
  qimen: QimenChart | null;
  // 当前显示的图表类型
  activeChart: ChartType;
  // 排盘状态
  isCalculating: boolean;
  error: string | null;

  // Actions
  setBirthInput: (input: BirthInput) => void;
  setBazi: (data: BaziChart) => void;
  setZiwei: (data: ZiweiChart) => void;
  setQimen: (data: QimenChart) => void;
  setFullChart: (data: FullChartData) => void;
  setActiveChart: (type: ChartType) => void;
  setIsCalculating: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearAll: () => void;
  hasChart: () => boolean;
}

export const useChartStore = create<ChartState>((set, get) => ({
  birthInput: null,
  bazi: null,
  ziwei: null,
  qimen: null,
  activeChart: "bazi",
  isCalculating: false,
  error: null,

  setBirthInput: (input) => set({ birthInput: input }),

  setBazi: (data) => set({ bazi: data }),

  setZiwei: (data) => set({ ziwei: data }),

  setQimen: (data) => set({ qimen: data }),

  setFullChart: (data) =>
    set({
      bazi: data.bazi,
      ziwei: data.ziwei,
      qimen: data.qimen ?? null,
    }),

  setActiveChart: (type) => set({ activeChart: type }),

  setIsCalculating: (loading) => set({ isCalculating: loading }),

  setError: (error) => set({ error }),

  clearAll: () =>
    set({
      birthInput: null,
      bazi: null,
      ziwei: null,
      qimen: null,
      activeChart: "bazi",
      isCalculating: false,
      error: null,
    }),

  hasChart: () => {
    const state = get();
    return state.bazi !== null || state.ziwei !== null;
  },
}));
