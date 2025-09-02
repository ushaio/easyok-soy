/**
 * K线图技术指标配置
 * 包含所有支持的指标分类、参数配置和样式定义
 */

// 指标分类定义
export const INDICATOR_CATEGORIES = {
  // 主图指标（叠加在K线图上）
  MAIN_CHART: ['MA', 'EMA', 'SMA', 'BOLL', 'SAR', 'AVP', 'BBI', 'VWAP'],
  
  // 副图指标（独立窗格）
  SUB_CHART: [
    'VOL', 'MACD', 'RSI', 'KDJ', 'WR', 'CCI', 'DMI', 'BIAS', 
    'BRAR', 'PSY', 'MTM', 'ROC', 'CR', 'DMA', 'TRIX', 'OBV', 
    'VR', 'EMV', 'PVT', 'AO'
  ]
} as const;

// 指标参数配置
export const INDICATOR_CONFIGS = {
  // === 主图指标配置 ===
  MA: { 
    periods: [5, 10, 20, 30],
    styles: {
      lines: [
        { color: '#FF6600' }, // MA5 橙色
        { color: '#9932CC' }, // MA10 紫色  
        { color: '#32CD32' }, // MA20 绿色
        { color: '#1E90FF' }  // MA30 蓝色
      ]
    }
  },
  
  EMA: { 
    periods: [5, 10, 20, 30],
    styles: {
      lines: [
        { color: '#FF6600' },
        { color: '#9932CC' },
        { color: '#32CD32' },
        { color: '#1E90FF' }
      ]
    }
  }, 
  
  SMA: { 
    periods: [5, 10, 20, 30],
    styles: {
      lines: [
        { color: '#FF6600' },
        { color: '#9932CC' },
        { color: '#32CD32' },
        { color: '#1E90FF' }
      ]
    }
  },
  
  BOLL: { 
    period: 20, 
    standardDeviation: 2,
    styles: {
      lines: [
        { color: '#1E90FF' }, // 上轨
        { color: '#FF6600' }, // 中轨  
        { color: '#32CD32' }  // 下轨
      ]
    }
  },
  
  SAR: { 
    step: 0.02, 
    max: 0.2,
    styles: {
      circles: [
        { 
          color: '#FF6600',
          size: 2
        }
      ]
    }
  },
  
  AVP: { 
    period: 14,
    styles: {
      lines: [
        { color: '#9932CC' }
      ]
    }
  },
  
  // 修复BBI配置 - 使用源码默认参数
  BBI: { 
    periods: [3, 6, 12, 24], // 使用数组而不是对象
    styles: {
      lines: [
        { color: '#FF6600' }
      ]
    }
  },
  
  VWAP: { 
    period: 14,
    styles: {
      lines: [
        { color: '#32CD32' }
      ]
    }
  },
  
  // === 副图指标配置 ===
  VOL: { 
    periods: [5, 10, 20],
    styles: {
      bars: [
        { 
          upColor: '#FF6B6B',
          downColor: '#4ECDC4',
          noChangeColor: '#888888'
        }
      ],
      lines: [
        { color: '#FF6600' }, // VOL5
        { color: '#9932CC' }, // VOL10
        { color: '#32CD32' }  // VOL20
      ]
    }
  },
  
  MACD: { 
    fast: 12, 
    slow: 26, 
    signal: 9,
    styles: {
      bars: [
        { 
          upColor: '#FF6B6B',
          downColor: '#4ECDC4',
          noChangeColor: '#888888'
        }
      ],
      lines: [
        { color: '#1E90FF' }, // DIF
        { color: '#FF6600' }, // DEA
        { color: '#32CD32' }  // MACD
      ]
    }
  },
  
  RSI: { 
    period: 14,
    styles: {
      lines: [
        { color: '#FF6600' }
      ]
    }
  },
  
  KDJ: { 
    kPeriod: 14, 
    dPeriod: 3, 
    jPeriod: 3,
    styles: {
      lines: [
        { color: '#1E90FF' }, // K线
        { color: '#FF6600' }, // D线
        { color: '#32CD32' }  // J线
      ]
    }
  },
  
  WR: { 
    period: 14,
    styles: {
      lines: [
        { color: '#FF6600' }
      ]
    }
  },
  
  CCI: { 
    period: 14,
    styles: {
      lines: [
        { color: '#FF6600' }
      ]
    }
  },
  
  DMI: { 
    period: 14,
    styles: {
      lines: [
        { color: '#1E90FF' }, // +DI
        { color: '#FF6B6B' }, // -DI
        { color: '#32CD32' }  // ADX
      ]
    }
  },
  
  BIAS: { 
    periods: [6, 12, 24],
    styles: {
      lines: [
        { color: '#FF6600' }, // BIAS6
        { color: '#9932CC' }, // BIAS12
        { color: '#32CD32' }  // BIAS24
      ]
    }
  },
  
  BRAR: { 
    period: 26,
    styles: {
      lines: [
        { color: '#1E90FF' }, // BR
        { color: '#FF6600' }  // AR
      ]
    }
  },
  
  PSY: { 
    period: 12,
    styles: {
      lines: [
        { color: '#FF6600' }
      ]
    }
  },
  
  MTM: { 
    period: 12,
    styles: {
      lines: [
        { color: '#FF6600' }
      ]
    }
  },
  
  ROC: { 
    period: 12,
    styles: {
      lines: [
        { color: '#FF6600' }
      ]
    }
  },
  
  CR: { 
    period: 26,
    styles: {
      lines: [
        { color: '#FF6600' }
      ]
    }
  },
  
  DMA: { 
    short: 10, 
    long: 50, 
    mid: 10,
    styles: {
      lines: [
        { color: '#1E90FF' }, // DMA
        { color: '#FF6600' }  // AMA
      ]
    }
  },
  
  TRIX: { 
    period: 12, 
    signalPeriod: 9,
    styles: {
      lines: [
        { color: '#1E90FF' }, // TRIX
        { color: '#FF6600' }  // TRIX Signal
      ]
    }
  },
  
  OBV: {
    styles: {
      lines: [
        { color: '#FF6600' }
      ]
    }
  },
  
  VR: { 
    period: 24,
    styles: {
      lines: [
        { color: '#FF6600' }
      ]
    }
  },
  
  EMV: { 
    period: 14,
    styles: {
      lines: [
        { color: '#FF6600' }
      ]
    }
  },
  
  PVT: {
    styles: {
      lines: [
        { color: '#FF6600' }
      ]
    }
  },
  
  AO: { 
    shortPeriod: 5, 
    longPeriod: 34,
    styles: {
      bars: [
        { 
          upColor: '#FF6B6B',
          downColor: '#4ECDC4',
          noChangeColor: '#888888'
        }
      ]
    }
  }
} as const;

// 副图窗格默认配置
export const SUB_PANE_CONFIG = {
  height: 100, // 减少高度，避免占用过多空间
  gap: { bottom: 4 },
  minHeight: 80
} as const;

// 主图窗格配置
export const MAIN_PANE_CONFIG = {
  id: 'candle_pane'
} as const;

// 副图指标管理配置
export const SUB_INDICATOR_LIMITS = {
  max: 3, // 最大副图指标数量
  autoRemoveOldest: true // 超出限制时自动移除最早的指标
} as const;

// 工具函数：检查是否为主图指标
export function isMainIndicator(indicatorName: string): boolean {
  return INDICATOR_CATEGORIES.MAIN_CHART.includes(indicatorName as any);
}

// 工具函数：检查是否为副图指标
export function isSubIndicator(indicatorName: string): boolean {
  return INDICATOR_CATEGORIES.SUB_CHART.includes(indicatorName as any);
}

// 工具函数：获取指标配置
export function getIndicatorConfig(indicatorName: string) {
  return INDICATOR_CONFIGS[indicatorName as keyof typeof INDICATOR_CONFIGS];
}

// 工具函数：获取所有主图指标
export function getMainChartIndicators(): string[] {
  return [...INDICATOR_CATEGORIES.MAIN_CHART];
}

// 工具函数：获取所有副图指标  
export function getSubChartIndicators(): string[] {
  return [...INDICATOR_CATEGORIES.SUB_CHART];
}