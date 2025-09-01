// Shared utilities for KLine chart demo

// Number/price formatters
export const formatPrice = (price: number): string => {
  return price.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
};

export const formatPercent = (percent: number): string => {
  const sign = percent >= 0 ? '+' : '';
  return `${sign}${percent.toFixed(2)}%`;
};

export const formatPriceChange = (change: number): string => {
  const sign = change >= 0 ? '+' : '';
  return `${sign}${change.toFixed(2)}`;
};

export const formatVolume = (volume: number): string => {
  if (volume >= 1e9) return `${(volume / 1e9).toFixed(2)}B`;
  if (volume >= 1e6) return `${(volume / 1e6).toFixed(2)}M`;
  if (volume >= 1e3) return `${(volume / 1e3).toFixed(2)}K`;
  return volume.toFixed(2);
};

// localStorage helpers
export const saveToStorage = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    // eslint-disable-next-line no-console
    console.warn(`保存 ${key} 到 localStorage 失败:`, error);
  }
};

export const loadFromStorage = <T>(key: string, defaultValue: T): T => {
  try {
    const stored = localStorage.getItem(key);
    if (stored !== null) return JSON.parse(stored) as T;
  } catch (error) {
    // eslint-disable-next-line no-console
    console.warn(`从 localStorage 读取 ${key} 失败:`, error);
  }
  return defaultValue;
};

// Debounce utility with cancel support
export function debounce<F extends (...args: any[]) => void>(
  func: F,
  wait: number,
  immediate = false
) {
  let timeout: ReturnType<typeof setTimeout> | null = null;
  let lastArgs: Parameters<F> | [] = [];

  const debounced = (...args: Parameters<F>) => {
    lastArgs = args;

    const later = () => {
      timeout = null;
      if (!immediate) func.apply(undefined, lastArgs);
    };

    const callNow = immediate && !timeout;
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(later, wait);
    if (callNow) func.apply(undefined, args);
  };

  (debounced as any).cancel = () => {
    if (timeout) {
      clearTimeout(timeout);
      timeout = null;
    }
  };

  return debounced as typeof debounced & { cancel: () => void };
}

// Indicator name mapping and helper
export const indicatorNames = {
  // 主图指标
  MA: '移动平均线',
  EMA: '指数移动平均线',
  SMA: '平滑移动平均',
  BOLL: '布林带',
  SAR: '抛物线指标',
  AVP: '平均价格线',
  BBI: '多空指标',
  VWAP: '成交量加权均价',

  // 副图指标
  VOL: '成交量',
  MACD: '平滑异同移动平均',
  RSI: '相对强弱指标',
  KDJ: '随机指标',
  WR: '威廉指标',
  CCI: '顺势指标',
  DMI: '动向指标',
  BIAS: '乖离率',
  BRAR: '人气意愿指标',
  PSY: '心理线',
  MTM: '动量指标',
  ROC: '变动率指标',
  CR: '能量指标',
  DMA: '平均线差指标',
  TRIX: '三重指数平滑平均',
  OBV: '能量潮',
  VR: '成交量比率',
  EMV: '简易波动指标',
  PVT: '价量趋势',
  AO: '震荡指标'
} as const;

export const getIndicatorChineseName = (indicatorCode: string): string => {
  return indicatorNames[indicatorCode as keyof typeof indicatorNames] || indicatorCode;
};

// Mock data generator for K-line charts
export interface MockDataOptions {
  basePrice?: number;
  volatility?: number;
  trend?: 'up' | 'down' | 'random';
}

export const generateMockData = (count: number, options: MockDataOptions = {}): any[] => {
  const {
    basePrice = 43000,
    volatility = 0.02,
    trend = 'random'
  } = options;

  const data = [];
  let currentPrice = basePrice;
  const now = Date.now();
  const intervalMs = 24 * 60 * 60 * 1000; // 1 day

  for (let i = 0; i < count; i++) {
    const timestamp = now - (count - 1 - i) * intervalMs;
    
    // 计算价格变化
    let priceChange = (Math.random() - 0.5) * 2 * volatility * currentPrice;
    
    // 根据趋势调整
    if (trend === 'up') {
      priceChange += volatility * currentPrice * 0.3;
    } else if (trend === 'down') {
      priceChange -= volatility * currentPrice * 0.3;
    }

    const open = currentPrice;
    const close = open + priceChange;
    const high = Math.max(open, close) + Math.random() * volatility * currentPrice * 0.5;
    const low = Math.min(open, close) - Math.random() * volatility * currentPrice * 0.5;
    const volume = Math.floor(Math.random() * 100000 + 10000);

    data.push({
      timestamp,
      open: Number(open.toFixed(2)),
      high: Number(high.toFixed(2)),
      low: Number(low.toFixed(2)),
      close: Number(close.toFixed(2)),
      volume
    });

    currentPrice = close;
  }

  return data;
};
