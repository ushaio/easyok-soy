/**
 * K线图组件类型定义
 */

// K线数据结构
export interface KLineData {
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume?: number;
  turnover?: number;
}

// 周期选项
export interface PeriodOption {
  label: string;
  value: string;
}

// 指标配置
export interface IndicatorConfig {
  calcParams?: number[];
  precision?: number;
  styles?: any;
}

// 指标状态
export interface IndicatorState {
  [key: string]: {
    enabled: boolean;
    paneId?: string;
    config?: IndicatorConfig;
  };
}

// 图表配置
export interface ChartConfig {
  // 基础配置
  symbol: string;
  period: string;
  height?: number;
  
  // 显示控制
  showGrid?: boolean;
  showCrosshair?: boolean;
  chartType?: 'candle' | 'line' | 'area';
  
  // 主题
  theme?: 'light' | 'dark' | 'auto';
}

// 组件Props
export interface MyKlineChartsProps {
  // 基础配置
  symbol?: string;           // 交易对
  period?: string;          // 时间周期
  height?: number;         // 图表高度，默认500
  
  // 功能开关
  showHeader?: boolean;    // 显示头部信息，默认true
  showPeriodTabs?: boolean; // 显示周期切换，默认true
  showIndicators?: boolean; // 显示指标面板，默认true
  
  // 数据源
  dataSource?: 'websocket' | 'api' | 'custom'; // 默认'api'
  wsUrl?: string;
  apiUrl?: string;
  customData?: KLineData[]; // 自定义数据
  
  // 主题
  theme?: 'light' | 'dark' | 'auto'; // 默认'auto'
}

// 组件事件
export interface MyKlineChartsEmits {
  (e: 'period-change', period: string): void;
  (e: 'symbol-change', symbol: string): void;
  (e: 'data-loaded', data: KLineData[]): void;
  (e: 'indicator-change', indicators: IndicatorState): void;
}

// 组件暴露的方法
export interface MyKlineChartsExposed {
  // 图表操作
  updateData: (data: KLineData[]) => void;
  appendData: (data: KLineData | KLineData[]) => void;
  clearChart: () => void;
  exportImage: () => Promise<Blob>;
  
  // 指标操作
  addIndicator: (name: string, paneId?: string) => void;
  removeIndicator: (name: string) => void;
  updateIndicator: (name: string, options: IndicatorConfig) => void;
  
  // 配置操作
  updateConfig: (config: Partial<ChartConfig>) => void;
  getConfig: () => ChartConfig;
}

// 价格信息
export interface PriceInfo {
  currentPrice: number;
  priceChange: number;
  priceChangePercent: number;
  high24h: number;
  low24h: number;
  volume24h: number;
}

// WebSocket消息
export interface WSMessage {
  type: 'kline' | 'ticker' | 'trade';
  symbol: string;
  data: any;
}