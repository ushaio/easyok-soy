/**
 * K线图工具类
 * 提取自 klinechartsource demo 页面的工具函数
 */

// ===== 数据格式化工具 =====

/**
 * 格式化价格显示
 * @param price 价格数值
 * @returns 格式化后的价格字符串
 */
export const formatPrice = (price: number): string => {
  return price.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
};

/**
 * 格式化涨跌幅百分比
 * @param percent 百分比数值
 * @returns 带符号的百分比字符串
 */
export const formatPercent = (percent: number): string => {
  const sign = percent >= 0 ? '+' : '';
  return `${sign}${percent.toFixed(2)}%`;
};

/**
 * 格式化价格变化
 * @param change 价格变化数值
 * @returns 带符号的价格变化字符串
 */
export const formatPriceChange = (change: number): string => {
  const sign = change >= 0 ? '+' : '';
  return `${sign}${change.toFixed(2)}`;
};

/**
 * 格式化成交量显示
 * @param volume 成交量数值
 * @returns 格式化后的成交量字符串
 */
export const formatVolume = (volume: number): string => {
  if (volume >= 1e9) {
    return `${(volume / 1e9).toFixed(2)}B`;
  } else if (volume >= 1e6) {
    return `${(volume / 1e6).toFixed(2)}M`;
  } else if (volume >= 1e3) {
    return `${(volume / 1e3).toFixed(2)}K`;
  }
  return volume.toFixed(2);
};

// ===== 本地存储工具 =====

/**
 * 保存数据到localStorage
 * @param key 存储键名
 * @param value 要存储的值
 */
export const saveToStorage = (key: string, value: any) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.warn(`保存${key}到localStorage失败:`, error);
  }
};

/**
 * 从localStorage读取数据
 * @param key 存储键名
 * @param defaultValue 默认值
 * @returns 读取的数据或默认值
 */
export const loadFromStorage = <T>(key: string, defaultValue: T): T => {
  try {
    const stored = localStorage.getItem(key);
    if (stored !== null) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.warn(`从localStorage读取${key}失败:`, error);
  }
  return defaultValue;
};

// ===== localStorage存储键名常量 =====

export const STORAGE_KEYS = {
  SELECTED_PERIOD: 'kline_selectedPeriod',
  CHART_TYPE: 'kline_chartType',
  INDICATORS: 'kline_indicators',
  CURRENT_TAB: 'kline_currentTab',
  SHOW_GRID: 'kline_showGrid',
  SHOW_CROSSHAIR: 'kline_showCrosshair',
  ACTIVE_SUB_INDICATORS: 'kline_activeSubIndicators'
};

// ===== 工具函数 =====

/**
 * 防抖函数 - 优化版本，支持立即执行和取消
 * @param func 要防抖的函数
 * @param wait 等待时间（毫秒）
 * @param immediate 是否立即执行
 * @returns 防抖包装后的函数
 */
export const debounce = (func: Function, wait: number, immediate = false) => {
  let timeout: NodeJS.Timeout | null = null;
  let lastArgs: any[];

  const debounced = function executedFunction(...args: any[]) {
    lastArgs = args;

    const later = () => {
      timeout = null;
      if (!immediate) func.apply(null, lastArgs);
    };

    const callNow = immediate && !timeout;

    if (timeout) {
      clearTimeout(timeout);
    }
    timeout = setTimeout(later, wait);

    if (callNow) func.apply(null, lastArgs);
  } as any;

  // 添加取消方法
  debounced.cancel = () => {
    if (timeout) {
      clearTimeout(timeout);
      timeout = null;
    }
  };

  return debounced;
};

// ===== 测试数据生成工具 =====

/**
 * 生成K线测试数据
 * @param days 生成天数，默认100天
 * @param startPrice 起始价格，默认50000
 * @returns K线数据数组
 */
export const generateTestData = (days: number = 100, startPrice: number = 50000) => {
  const data = [];
  const startTime = Date.now() - days * 24 * 60 * 60 * 1000;
  let price = startPrice;

  for (let i = 0; i < days; i++) {
    const timestamp = startTime + i * 24 * 60 * 60 * 1000;
    
    const change = (Math.random() - 0.5) * 2000;
    price += change;
    
    const open = price;
    const high = open + Math.random() * 1000;
    const low = open - Math.random() * 1000;
    const close = low + Math.random() * (high - low);
    const volume = Math.floor(Math.random() * 10000000) + 1000000;

    data.push({
      timestamp,
      open: parseFloat(open.toFixed(2)),
      high: parseFloat(high.toFixed(2)),
      low: parseFloat(low.toFixed(2)),
      close: parseFloat(close.toFixed(2)),
      volume
    });

    price = close;
  }

  return data;
};

// ===== 时间周期配置 =====

/**
 * 时间周期选项配置
 */
export const periodOptions = [
  { label: '1分钟', value: '1m', type: 'minute', span: 1 },
  { label: '5分钟', value: '5m', type: 'minute', span: 5 },
  { label: '15分钟', value: '15m', type: 'minute', span: 15 },
  { label: '30分钟', value: '30m', type: 'minute', span: 30 },
  { label: '1小时', value: '1h', type: 'hour', span: 1 },
  { label: '4小时', value: '4h', type: 'hour', span: 4 },
  { label: '12小时', value: '12h', type: 'hour', span: 12 },
  { label: '日线', value: '1d', type: 'day', span: 1 },
  { label: '周线', value: '1w', type: 'week', span: 1 },
  { label: '月线', value: '1M', type: 'month', span: 1 }
];

// ===== 指标配置 =====

/**
 * 主图指标列表
 */
export const mainChartIndicators = ['MA', 'EMA', 'SMA', 'BOLL', 'SAR', 'AVP', 'BBI', 'VWAP'];

/**
 * 副图指标列表
 */
export const subChartIndicators = [
  'VOL', 'MACD', 'RSI', 'KDJ', 'WR', 'CCI', 'DMI', 'BIAS', 'BRAR', 
  'PSY', 'MTM', 'ROC', 'CR', 'DMA', 'TRIX', 'OBV', 'VR', 'EMV', 'PVT', 'AO'
];

/**
 * 指标中文名称映射表
 */
export const indicatorNames = {
  // 主图指标
  MA: '移动平均线',
  EMA: '指数移动平均线',
  SMA: '简单移动平均线',
  BOLL: '布林带',
  SAR: '抛物线指标',
  AVP: '平均价格线',
  BBI: '多空指标',
  VWAP: '成交量加权平均价',
  
  // 副图指标
  VOL: '成交量',
  MACD: 'MACD指标',
  RSI: 'RSI指标',
  KDJ: 'KDJ指标',
  WR: '威廉指标',
  CCI: '顺势指标',
  DMI: '动向指标',
  BIAS: '乖离率',
  BRAR: '人气指标',
  PSY: '心理线',
  MTM: '动量指标',
  ROC: '变动率指标',
  CR: '带状能量线',
  DMA: '平均线差',
  TRIX: '三重指数平滑指标',
  OBV: '成交量净额',
  VR: '成交量比率',
  EMV: '简易波动指标',
  PVT: '价量趋势',
  AO: '振荡指标'
};

// ===== 持久化状态管理类 =====

/**
 * K线图持久化状态管理类
 */
export class KLineChartPersistence {
  private keyPrefix: string;

  constructor(keyPrefix: string = 'kline') {
    this.keyPrefix = keyPrefix;
  }

  /**
   * 获取带前缀的存储键名
   */
  private getKey(key: string): string {
    return `${this.keyPrefix}_${key}`;
  }

  /**
   * 保存选中的时间周期
   */
  saveSelectedPeriod(period: string): void {
    saveToStorage(this.getKey('selectedPeriod'), period);
  }

  /**
   * 加载选中的时间周期
   */
  loadSelectedPeriod(defaultValue: string = '1d'): string {
    return loadFromStorage(this.getKey('selectedPeriod'), defaultValue);
  }

  /**
   * 保存图表类型
   */
  saveChartType(chartType: string): void {
    saveToStorage(this.getKey('chartType'), chartType);
  }

  /**
   * 加载图表类型
   */
  loadChartType(defaultValue: string = 'candle'): string {
    return loadFromStorage(this.getKey('chartType'), defaultValue);
  }

  /**
   * 保存指标状态
   */
  saveIndicators(indicators: Record<string, boolean>): void {
    saveToStorage(this.getKey('indicators'), indicators);
  }

  /**
   * 加载指标状态
   */
  loadIndicators(defaultValue: Record<string, boolean> = {}): Record<string, boolean> {
    return loadFromStorage(this.getKey('indicators'), defaultValue);
  }

  /**
   * 保存当前标签页
   */
  saveCurrentTab(tab: string): void {
    saveToStorage(this.getKey('currentTab'), tab);
  }

  /**
   * 加载当前标签页
   */
  loadCurrentTab(defaultValue: string = 'main'): string {
    return loadFromStorage(this.getKey('currentTab'), defaultValue);
  }

  /**
   * 保存网格显示状态
   */
  saveShowGrid(show: boolean): void {
    saveToStorage(this.getKey('showGrid'), show);
  }

  /**
   * 加载网格显示状态
   */
  loadShowGrid(defaultValue: boolean = true): boolean {
    return loadFromStorage(this.getKey('showGrid'), defaultValue);
  }

  /**
   * 保存十字线显示状态
   */
  saveShowCrosshair(show: boolean): void {
    saveToStorage(this.getKey('showCrosshair'), show);
  }

  /**
   * 加载十字线显示状态
   */
  loadShowCrosshair(defaultValue: boolean = true): boolean {
    return loadFromStorage(this.getKey('showCrosshair'), defaultValue);
  }

  /**
   * 清除所有持久化数据
   */
  clearAll(): void {
    Object.keys(localStorage).forEach(key => {
      if (key.startsWith(this.keyPrefix + '_')) {
        localStorage.removeItem(key);
      }
    });
  }
}