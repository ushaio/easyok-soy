// K线图组件类型定义

export interface SymbolInfo {
  ticker: string;           // 交易对代码，如 'BTC-USDT'
  pricePrecision?: number;  // 价格精度，默认2
  volumePrecision?: number; // 成交量精度，默认0
}

export interface ChartOptions {
  height?: number;          // 图表高度，默认400
  showGrid?: boolean;       // 显示网格，默认true
  showCrosshair?: boolean;  // 显示十字线，默认true
  locale?: string;          // 语言，默认'zh-CN'
  timezone?: string;        // 时区，默认'Asia/Shanghai'
}

export interface DataSourceConfig {
  loadData?: (symbol: string, period: string) => Promise<any[]>;
  enableRealtime?: boolean; // 启用实时数据，默认false
  updateInterval?: number;  // 更新间隔（毫秒），默认3000
}

export interface KLineChartProps {
  // 基础配置
  symbol: SymbolInfo;
  
  // 时间周期配置
  initialPeriod?: string;     // 初始周期，默认 '1d'
  
  // 图表配置
  chartOptions?: ChartOptions;
  
  // UI控制
  showControls?: boolean;     // 显示控制面板，默认true
  showPeriodTabs?: boolean;   // 显示周期切换，默认true
  showChartActions?: boolean; // 显示图表操作，默认true
  
  // 主题配置
  theme?: 'light' | 'dark' | 'auto'; // 主题模式，默认'auto'
  
  // 数据获取配置
  dataSource?: DataSourceConfig;
}

export interface KLineChartEmits {
  (e: 'periodChange', period: string): void;
  (e: 'chartTypeChange', type: string): void;
  (e: 'dataLoad', data: any[]): void;
  (e: 'error', error: Error): void;
  (e: 'ready', chartInstance: any): void;
}

export interface PeriodOption {
  label: string;
  value: string;
  type: string;
  span: number;
}

export interface ChartActionOption {
  key: string;
  label: string;
  icon?: any;
  children?: ChartActionOption[];
}

export type ChartType = 'candle' | 'area' | 'line' | 'ohlc';

// 指标配置类型
export interface IndicatorConfig {
  [key: string]: {
    visible: boolean;
    params?: Record<string, any>;
  };
}

// 图表实例接口（来自klinechart-source的类型）
export interface ChartInstance {
  setSymbol?: (symbol: SymbolInfo) => void;
  setPeriod?: (period: { type: string; span: number }) => void;
  setChartType?: (type: ChartType) => void;
  applyNewData?: (data: any[], more?: boolean, callback?: () => void) => void;
  updateData?: (data: any) => void;
  subscribeAction?: (type: string, callback: (data: any) => void) => void;
  unsubscribeAction?: (type: string, callback?: (data: any) => void) => void;
  createIndicator?: (value: string | any, isStack?: boolean, paneOptions?: any) => string | null;
  overrideIndicator?: (override: any, paneId?: string) => void;
  removeIndicator?: (paneId: string, name?: string) => void;
  getIndicatorByPaneId?: (paneId?: string, name?: string) => any;
  resize?: () => void;
  // 允许任何其他属性，因为klinechart库可能有更多方法
  [key: string]: any;
}