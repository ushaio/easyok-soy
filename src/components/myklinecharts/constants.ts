/**
 * K线图组件常量定义
 */

import type { PeriodOption } from './types';

// 周期选项
export const PERIOD_OPTIONS: PeriodOption[] = [
  { label: '1分', value: '1m' },
  { label: '5分', value: '5m' },
  { label: '15分', value: '15m' },
  { label: '30分', value: '30m' },
  { label: '1小时', value: '1h' },
  { label: '4小时', value: '4h' },
  { label: '1天', value: '1d' },
  { label: '1周', value: '1w' },
  { label: '1月', value: '1M' }
];

// 主图指标列表
export const MAIN_INDICATORS = ['MA', 'EMA', 'SMA', 'BOLL', 'SAR', 'AVP', 'BBI', 'VWAP'];

// 副图指标列表
export const SUB_INDICATORS = [
  'VOL', 'MACD', 'RSI', 'KDJ', 'WR', 'CCI', 'DMI', 'BIAS', 'BRAR', 
  'PSY', 'MTM', 'ROC', 'CR', 'DMA', 'TRIX', 'OBV', 'VR', 'EMV', 'PVT', 'AO'
];

// 指标中文名称映射
export const INDICATOR_NAMES: Record<string, string> = {
  // 主图指标
  MA: '移动平均线',
  EMA: '指数移动平均',
  SMA: '简单移动平均',
  BOLL: '布林带',
  SAR: '抛物线指标',
  AVP: '平均价',
  BBI: '多空指数',
  VWAP: '成交量加权',
  
  // 副图指标
  VOL: '成交量',
  MACD: 'MACD',
  RSI: '相对强弱指标',
  KDJ: '随机指标',
  WR: '威廉指标',
  CCI: '顺势指标',
  DMI: '动向指标',
  BIAS: '乖离率',
  BRAR: 'BRAR',
  PSY: '心理线',
  MTM: '动量指标',
  ROC: '变化率',
  CR: 'CR指标',
  DMA: '平均差',
  TRIX: 'TRIX',
  OBV: '能量潮',
  VR: '成交量比率',
  EMV: '简易波动',
  PVT: '价量趋势',
  AO: '动量震荡'
};

// 存储键名
export const STORAGE_KEYS = {
  INDICATORS: 'kline_indicators',
  CHART_TYPE: 'kline_chart_type',
  PERIOD: 'kline_period',
  SHOW_GRID: 'kline_show_grid',
  SHOW_CROSSHAIR: 'kline_show_crosshair',
  AUTO_UPDATE: 'kline_auto_update',
  UPDATE_INTERVAL: 'kline_update_interval',
  SUB_INDICATORS: 'kline_sub_indicators'
};

// 默认配置
export const DEFAULT_CONFIG = {
  height: 500,
  period: '1d',
  symbol: 'BTC-USDT',
  chartType: 'candle' as const,
  showGrid: true,
  showCrosshair: true,
  theme: 'auto' as const,
  dataSource: 'api' as const
};

// 最大副图指标数量
export const MAX_SUB_INDICATORS = 3;

// 图表操作选项
export const CHART_ACTIONS = [
  { label: '导出图片', key: 'export', icon: 'i-carbon-download' },
  { label: '全屏', key: 'fullscreen', icon: 'i-carbon-maximize' },
  { label: '重置', key: 'reset', icon: 'i-carbon-reset' },
  { type: 'divider' as const, key: 'divider1' },
  { label: '显示网格', key: 'grid', icon: 'i-carbon-grid' },
  { label: '显示十字线', key: 'crosshair', icon: 'i-carbon-center-circle' },
  { type: 'divider' as const, key: 'divider2' },
  { label: 'K线', key: 'candle', icon: 'i-carbon-chart-candlestick' },
  { label: '线形图', key: 'line', icon: 'i-carbon-chart-line' },
  { label: '面积图', key: 'area', icon: 'i-carbon-chart-area' }
];

// 模拟数据生成配置
export const MOCK_DATA_CONFIG = {
  basePrice: 40000,
  priceRange: 5000,
  volumeBase: 1000000,
  volumeRange: 500000,
  dataPoints: 100
};