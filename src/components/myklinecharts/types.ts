// K线图组件的类型定义

export interface ChartData {
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  turnover?: number;
}

export interface PeriodOption {
  label: string;
  value: string;
  type: 'minute' | 'hour' | 'day' | 'week' | 'month';
  span: number;
}

export interface IndicatorConfig {
  [key: string]: any;
}

export interface KLineChartsProps {
  // 交易对信息
  symbol?: string;
  currency?: string;
  contractType?: string;
  
  // 价格数据
  currentPrice?: number;
  priceChange?: number;
  priceChangePercent?: number;
  high24h?: number;
  low24h?: number;
  volume24h?: number;
  
  // 图表配置
  initialPeriod?: string;
  showGrid?: boolean;
  showCrosshair?: boolean;
  enablePersistence?: boolean;
  height?: string;
  
  // 数据源配置
  dataSource?: ChartData[];
  autoUpdate?: boolean;
  updateInterval?: number;
}

export interface ChartEmits {
  periodChange: (period: string) => void;
  indicatorToggle: (indicator: string, enabled: boolean) => void;
  chartReady: (chart: any) => void;
  dataLoad: (data: ChartData[]) => void;
  error: (message: string) => void;
}

export interface ChartMethods {
  getChartInstance: () => any;
  refreshChart: () => Promise<void>;
  updateData: (data: ChartData[]) => void;
}

// 指标类型
export type IndicatorType = 'main' | 'sub';

export interface IndicatorInfo {
  name: string;
  type: IndicatorType;
  chineseName: string;
  config?: IndicatorConfig;
}

// 图表类型
export type ChartType = 'candle' | 'area' | 'line';

// 时间周期类型
export type PeriodType = '1m' | '5m' | '15m' | '30m' | '1h' | '4h' | '1d' | '1w' | '1M';