/**
 * myKLineChartsUtil
 * 纯工具方法与常量，供 K 线相关页面复用
 */

// 数值格式化
export function formatPrice(price: number): string {
  if (price == null || Number.isNaN(price as any)) return '--'
  return price.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })
}

export function formatPercent(percent: number): string {
  if (percent == null || Number.isNaN(percent as any)) return '--'
  const sign = percent >= 0 ? '+' : ''
  return `${sign}${percent.toFixed(2)}%`
}

export function formatPriceChange(change: number): string {
  if (change == null || Number.isNaN(change as any)) return '--'
  const sign = change >= 0 ? '+' : ''
  return `${sign}${change.toFixed(2)}`
}

export function formatVolume(volume: number): string {
  if (volume == null || Number.isNaN(volume as any)) return '--'
  if (volume >= 1e9) return `${(volume / 1e9).toFixed(2)}B`
  if (volume >= 1e6) return `${(volume / 1e6).toFixed(2)}M`
  if (volume >= 1e3) return `${(volume / 1e3).toFixed(2)}K`
  return volume.toFixed(2)
}

// 指标中文名映射
export const indicatorNames = {
  // 主图指标
  MA: '移动平均线',
  EMA: '指数移动平均线',
  SMA: '简单移动平均线',
  BOLL: '布林带',
  SAR: '抛物线转向',
  AVP: '平均价格线',
  BBI: '多空指标',
  VWAP: '成交量加权平均价',

  // 副图指标
  VOL: '成交量',
  MACD: '平滑异同移动平均',
  RSI: '相对强弱指标',
  KDJ: '随机指标',
  WR: '威廉指标',
  CCI: '顺势指标',
  DMI: '动向指标',
  BIAS: '乖离率',
  BRAR: '人气指标',
  PSY: '心理线',
  MTM: '动量指标',
  ROC: '变动率指标',
  CR: '带状能量线',
  DMA: '平行线差指标',
  TRIX: '三重指数平滑平均',
  OBV: '累积能量线',
  VR: '成交量变异率',
  EMV: '简易波动指标',
  PVT: '价量趋势',
  AO: '振荡器'
} as const

export type IndicatorCode = keyof typeof indicatorNames

export function getIndicatorChineseName(indicatorCode: string): string {
  return indicatorNames[indicatorCode as IndicatorCode] ?? indicatorCode
}

// 本地存储 Key
export const STORAGE_KEYS = {
  SELECTED_PERIOD: 'kline_selectedPeriod',
  CHART_TYPE: 'kline_chartType',
  INDICATORS: 'kline_indicators',
  CURRENT_TAB: 'kline_currentTab',
  SHOW_GRID: 'kline_showGrid',
  SHOW_CROSSHAIR: 'kline_showCrosshair',
  ACTIVE_SUB_INDICATORS: 'kline_activeSubIndicators'
} as const

// 本地存储工具
export function saveToStorage(key: string, value: any): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch (error) {
    console.warn(`保存${key}到localStorage失败:`, error)
  }
}

export function loadFromStorage<T>(key: string, defaultValue: T): T {
  try {
    const stored = localStorage.getItem(key)
    if (stored !== null) return JSON.parse(stored)
  } catch (error) {
    console.warn(`从localStorage读取${key}失败:`, error)
  }
  return defaultValue
}