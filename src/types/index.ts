// ============================================================
// 玄机阁 类型定义 - 统一导出
// ============================================================

// 八字
export type {
  TianGanIndex,
  DiZhiIndex,
  WuXing,
  YinYang,
  ShiShen,
  MonthStrength,
  StrengthLevel,
  TianGan,
  DiZhi,
  GanZhi,
  Pillar,
  FourPillars,
  WuXingCount,
  RizhuAnalysis,
  YongShen,
  DaYun,
  LiuNian,
  Combinations,
  BaziChart,
} from "./bazi";

// 紫微斗数
export type {
  PalaceName,
  SiHua,
  StarLevel,
  MiaoXian,
  Star,
  Palace,
  SiHuaMapping,
  DaXian,
  ZiweiLiuNian,
  ZiweiChart,
} from "./ziwei";
export { PALACE_ORDER } from "./ziwei";

// 奇门遁甲
export type {
  PalaceNumber,
  DunType,
  YongShenCategory,
  QimenPalace,
  YongShenLocation,
  GeJu,
  QimenChart,
} from "./qimen";
export { PALACE_INFO, GRID_ORDER } from "./qimen";

// 通用
export type {
  BirthInput,
  ChartType,
  ChartData,
  FullChartData,
  ApiResponse,
} from "./chart";

// 对话
export type {
  Session,
  MessageRole,
  Message,
  ChartRef,
  ChatRequest,
  SSEEventType,
  SSEEvent,
  ThinkingEvent,
  TokenEvent,
  ChartRefEvent,
  CompleteEvent,
  ErrorEvent,
  DisclaimerEvent,
  StreamStatus,
  QuickQuestion,
} from "./chat";

// API
export type {
  BaziChartRequest,
  BaziChartResponse,
  ZiweiChartRequest,
  ZiweiChartResponse,
  QimenChartRequest,
  QimenChartResponse,
  FullChartRequest,
  FullChartResponse,
  ChatRequestType,
  SessionListResponse,
  SessionDetailResponse,
  CreateSessionRequest,
  CreateSessionResponse,
  DeleteSessionResponse,
} from "./api";
export { ErrorCode } from "./api";
