/**
 * MyKLineChartProV0 类型定义
 *
 * 为 MyKLineChartProV0 组件提供 TypeScript 类型支持
 */

// 重新导出 KLineChartPro 和 KLineChart 核心类型
export type {
  KLineChartPro as ChartPro,
  DefaultDatafeed,
  Datafeed,
  SymbolInfo,
  Period,
  DatafeedSubscribeCallback,
  ChartProOptions
} from '../klinecharts-pro-v0';

export type { KLineData, DeepPartial, Styles } from '../klinecharts-v9';

// K线数据接口
export interface KLineDataItem {
  timestamp: number;
  open: number;
  close: number;
  high: number;
  low: number;
  volume?: number;
  turnover?: number;
}

// 自定义数据源接口扩展
export interface CustomDatafeedConfig {
  // API 基础配置
  apiKey?: string;
  baseUrl?: string;
  timeout?: number;

  // 数据转换配置
  dataTransform?: {
    timestampField?: string;
    openField?: string;
    closeField?: string;
    highField?: string;
    lowField?: string;
    volumeField?: string;
  };
}

// 组件配置选项
export interface MyKLineChartProOptions {
  // 基础配置
  container?: string | HTMLElement;
  styles?: DeepPartial<Styles>;
  watermark?: string | Node;
  theme?: 'light' | 'dark';
  locale?: string;
  timezone?: string;

  // 功能配置
  drawingBarVisible?: boolean;
  mainIndicators?: string[];
  subIndicators?: string[];

  // 初始数据
  symbol?: SymbolInfo;
  period?: Period;
  periods?: Period[];

  // 数据源
  datafeed?: Datafeed;
  customDatafeedConfig?: CustomDatafeedConfig;

  // 事件回调
  onReady?: () => void;
  onSymbolChange?: (symbol: SymbolInfo) => void;
  onPeriodChange?: (period: Period) => void;
  onError?: (error: Error) => void;

  // 高度宽度
  height?: string | number;
  width?: string | number;

  // 自动调整大小
  autoResize?: boolean;
}

// 默认交易对配置
export const DEFAULT_SYMBOLS: SymbolInfo[] = [
  {
    ticker: 'BTCUSD',
    name: 'Bitcoin',
    shortName: 'BTC',
    exchange: 'Binance',
    market: 'crypto',
    pricePrecision: 2,
    volumePrecision: 4
  },
  {
    ticker: 'ETHUSD',
    name: 'Ethereum',
    shortName: 'ETH',
    exchange: 'Binance',
    market: 'crypto',
    pricePrecision: 2,
    volumePrecision: 4
  },
  {
    ticker: 'AAPL',
    name: 'Apple Inc.',
    shortName: 'AAPL',
    exchange: 'NASDAQ',
    market: 'stocks',
    pricePrecision: 2,
    volumePrecision: 0
  }
];

// 默认周期配置
export const DEFAULT_PERIODS: Period[] = [
  { multiplier: 1, timespan: 'minute', text: '1m' },
  { multiplier: 5, timespan: 'minute', text: '5m' },
  { multiplier: 15, timespan: 'minute', text: '15m' },
  { multiplier: 30, timespan: 'minute', text: '30m' },
  { multiplier: 1, timespan: 'hour', text: '1H' },
  { multiplier: 4, timespan: 'hour', text: '4H' },
  { multiplier: 1, timespan: 'day', text: '1D' },
  { multiplier: 1, timespan: 'week', text: '1W' },
  { multiplier: 1, timespan: 'month', text: '1M' }
];

// 默认主图指标
export const DEFAULT_MAIN_INDICATORS = ['MA', 'EMA', 'BOLL'];

// 默认副图指标
export const DEFAULT_SUB_INDICATORS = ['VOL', 'MACD', 'RSI', 'KDJ'];

// 组件默认配置
export const DEFAULT_OPTIONS: MyKLineChartProOptions = {
  theme: 'light',
  locale: 'zh-CN',
  drawingBarVisible: true,
  height: '600px',
  width: '100%',
  autoResize: true,
  symbol: DEFAULT_SYMBOLS[0],
  period: DEFAULT_PERIODS[6], // 1D
  periods: DEFAULT_PERIODS,
  mainIndicators: ['MA'],
  subIndicators: ['VOL']
};

// 模拟数据生成器配置
export interface MockDataConfig {
  symbol: string;
  startPrice: number;
  days: number;
  volatility: number;
  trend: 'up' | 'down' | 'sideways';
  volume: {
    min: number;
    max: number;
  };
}

// 默认模拟数据配置
export const DEFAULT_MOCK_CONFIG: MockDataConfig = {
  symbol: 'MOCK',
  startPrice: 50000,
  days: 365,
  volatility: 0.02,
  trend: 'up',
  volume: {
    min: 100,
    max: 1000
  }
};

// 组件实例暴露的方法接口
export interface MyKLineChartProInstance {
  // 图表实例
  chartInstance: ChartPro | null;

  // 基础方法
  dispose: () => void;
  resize: () => void;

  // 主题和样式
  setTheme: (theme: string) => void;
  getTheme: () => string;
  setStyles: (styles: DeepPartial<Styles>) => void;
  getStyles: () => Styles;

  // 语言和时区
  setLocale: (locale: string) => void;
  getLocale: () => string;
  setTimezone: (timezone: string) => void;
  getTimezone: () => string;

  // 交易对和周期
  setSymbol: (symbol: SymbolInfo) => void;
  getSymbol: () => SymbolInfo;
  setPeriod: (period: Period) => void;
  getPeriod: () => Period;

  // 图表状态
  isReady: () => boolean;
  getContainer: () => HTMLElement | null;
}
